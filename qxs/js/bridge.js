/**
 * 爱奇艺轻互动 JSBridge 封装
 *
 * 规范要求：需先引入 iqiyi.js，再通过 window.iqiyi.nativeCallback 调用端内能力。
 * 所有能力在普通浏览器、低版本端或用户拒绝授权时都必须降级，不能阻断页面。
 */
(function () {
  'use strict';

  var CALL_TIMEOUT = 2500; // 端能力无回调时的兜底时间，避免页面流程卡死

  function hasBridge() {
    return typeof window.iqiyi === 'object' &&
      window.iqiyi !== null &&
      typeof window.iqiyi.nativeCallback === 'function';
  }

  /**
   * 统一 Bridge 调用
   * @param {string} module 模块名，如 Storage / Device / Share / apiCall
   * @param {string} method 方法名，大小写敏感
   * @param {object} params 参数
   * @param {function} onResult (data, error) 回调，抛错与超时都会进入 error
   */
  function invoke(module, method, params, onResult) {
    if (!hasBridge()) {
      onResult(null, { message: 'bridge unavailable' });
      return;
    }

    var done = false;
    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      onResult(null, { message: 'bridge timeout' });
    }, CALL_TIMEOUT);

    function finish(data, error) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      onResult(data, error || null);
    }

    try {
      window.iqiyi.nativeCallback(module, method, params, finish);
    } catch (e) {
      finish(null, { message: (e && e.message) || 'bridge error' });
    }
  }

  function readLocal(key) {
    try {
      return window.localStorage.getItem(key) || '';
    } catch (e) {
      return '';
    }
  }

  function writeLocal(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  /**
   * 读本地存储：Native Storage 优先，低版本 / 失败 / 空值时回退 localStorage
   * 回调统一为 { value: string }
   */
  function storageGet(key, callback) {
    function fromLocal() {
      callback({ value: readLocal(key) });
    }

    if (!hasBridge()) {
      fromLocal();
      return;
    }

    invoke('Storage', 'get', { key: key }, function (data, error) {
      if (error) {
        fromLocal();
        return;
      }
      if (data && data.value) {
        callback({ value: data.value });
        return;
      }
      // 成功但为空：可能是低版本升级前写在 localStorage 的旧数据
      fromLocal();
    });
  }

  /** 写本地存储：Native Storage 成功即止，失败再写 localStorage */
  function storageSet(key, value, callback) {
    function toLocal() {
      writeLocal(key, value);
      if (callback) callback({ value: value, local: true });
    }

    if (!hasBridge()) {
      toLocal();
      return;
    }

    invoke('Storage', 'set', { key: key, value: value }, function (data, error) {
      if (error) {
        toLocal();
        return;
      }
      if (callback) callback(data || { value: value });
    });
  }

  /** 一次性触感反馈，失败静默，不影响业务 */
  function vibrate(type) {
    invoke('Device', 'vibrate', { type: type || 'selection' }, function () {});
  }

  /**
   * 分享当前页面
   * @param {object} options { title, desc, link, imgUrl }
   * @param {function} callback (ok, info) info 为 copied 时表示已复制链接
   */
  function share(options, callback) {
    var opts = options || {};
    var params = {
      title: opts.title || document.title,
      desc: opts.desc || '',
      link: opts.link || window.location.href,
      shareType: 1 // 1 = 网页
    };
    if (opts.imgUrl) params.imgUrl = opts.imgUrl;

    function localShare() {
      if (navigator.share) {
        navigator.share({
          title: params.title,
          text: params.desc,
          url: params.link
        }).then(function () {
          if (callback) callback(true);
        }, function () {
          if (callback) callback(false);
        });
        return;
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(params.link).then(function () {
            if (callback) callback(true, 'copied');
          }, function () {
            if (callback) callback(false);
          });
          return;
        }
      } catch (e) {}
      if (callback) callback(false);
    }

    if (!hasBridge()) {
      localShare();
      return;
    }

    invoke('Share', 'share', params, function (data, error) {
      // 分享取消 / 失败按 error 返回，不当作页面故障
      if (callback) callback(!error, error ? (error.message || 'share failed') : '');
    });
  }

  /**
   * 敏感词检测：通过后才允许提交用户输入的文字。
   * 普通浏览器或端能力不可用时降级放行，避免页面不可用。
   * @param {string} text 待检测文本
   * @param {function} callback (passed, message)
   */
  function checkSensitive(text, callback) {
    if (!text) {
      callback(true);
      return;
    }

    if (!hasBridge()) {
      callback(true, 'degraded');
      return;
    }

    invoke('apiCall', 'sensitive_word.check', { content: text }, function (data, error) {
      // 网络 / Bridge 失败或业务错误（如未登录）：不阻断本地编辑
      if (error) {
        callback(true, 'degraded');
        return;
      }
      if (!data || data.code !== 0 || !data.data) {
        if (window.console && console.warn) {
          console.warn('敏感词检测不可用', data && data.msg);
        }
        callback(true, 'degraded');
        return;
      }
      // 检测成功但未通过：禁止写入
      if (data.data.passed !== true) {
        callback(false, (data.data.hitting && data.data.hitting.length)
          ? '内容包含敏感词，请修改'
          : '内容未通过检测，请修改');
        return;
      }
      callback(true);
    });
  }

  window.Bridge = {
    available: hasBridge,
    storageGet: storageGet,
    storageSet: storageSet,
    vibrate: vibrate,
    share: share,
    checkSensitive: checkSensitive
  };
})();
