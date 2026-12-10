/* 古城路 PIXEL WALK — 界面 / GPS / 降级 */
(function () {
  'use strict';
  var D = window.GUCHENG, PW = window.PixelWalk;
  var $ = function (id) { return document.getElementById(id); };
  var state = {
    tab: 'near',
    sheetOpen: false,
    gps: 'idle',
    gpsMsg: '',
    acc: null,
    watchId: null,
    fallbackTimer: 0,
    modalShop: null,
    lastNearBuild: 0
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }
  function priceText(s) {
    if (s.avg && s.avg.value != null) return '¥' + s.avg.value;
    return '';
  }
  function priceCell(s) {
    if (s.avg && s.avg.value != null) {
      return '<div class="price-value">' + s.avg.value + '<span style="font-size:8px"> 元/人</span></div>' +
        '<div class="row-door">人均 · 公开页</div>';
    }
    var priced = (s.products || []).filter(function (p) { return p.price != null; });
    if (priced.length) {
      var min = Math.min.apply(null, priced.map(function (p) { return p.price; }));
      return '<div class="price-value">¥' + min + '<span style="font-size:8px"> 起</span></div>' +
        '<div class="row-door">单品价</div>';
    }
    if (s.avg && s.avg.note === '不适用') return '<span class="price-none">不适用</span>';
    return '<span class="price-none">价格未获取</span>';
  }
  function distLabel(c) {
    if (c == null) return '';
    var m = Math.round(Math.abs(c));
    return '距起点 ' + m + ' m';
  }

  /* ---------- 初始化 ---------- */
  function boot() {
    PW.init({ onSelect: onMapSelect, onMove: onMove });
    bindUI();
    clock();
    setInterval(clock, 15000);
    renderSheet();
    startGeo();
    if (!window.isSecureContext) {
      setFallback('insecure');
    }
  }

  function clock() {
    var d = new Date();
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    $('clock').textContent = p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function bindUI() {
    $('sheetHandle').addEventListener('click', toggleSheet);
    $('sheetTitle').addEventListener('click', function () {
      if (!state.sheetOpen) toggleSheet();
      else if (state.tab !== 'near') { switchTab('near'); }
    });
    document.querySelectorAll('.tab').forEach(function (t) {
      t.addEventListener('click', function () { switchTab(t.dataset.tab); });
    });
    $('btnLocate').addEventListener('click', function () {
      if (state.gps === 'ok') { PW.recenter(); toast('已回到 GPS 位置'); }
      else { startGeo(); }
    });
    $('btnZoomIn').addEventListener('click', function () { PW.zoomBy(1.25); });
    $('btnZoomOut').addEventListener('click', function () { PW.zoomBy(0.8); });
    $('btnOverview').addEventListener('click', function () {
      if (PW.isOverview()) {
        PW.setStreet(PW.getState().chainage != null ? PW.getState().chainage : 1000, true);
        $('streetTag').textContent = '街景 · 约 300 m';
      } else {
        PW.setOverview();
        $('streetTag').textContent = '全览 · 约 1.9 km';
      }
    });
    $('gpsChip').addEventListener('click', function () {
      if (state.gps !== 'ok') startGeo();
      else toast('GPS 正常 · 精度 ±' + Math.round(state.acc || 0) + ' m');
    });
    $('btnSim').addEventListener('click', toggleSimWalk);
    $('simSlider').addEventListener('input', function (e) {
      var c = +e.target.value;
      PW.setSim(c, false);
      $('simPos').textContent = c + 'm';
      PW.stopSim();
      $('btnSim').textContent = '开始漫游';
      updateGPSUI('sim');
      renderSheet();
    });
    $('mClose').addEventListener('click', closeModal);
    $('mBackdrop').addEventListener('click', closeModal);
    $('mShow').addEventListener('click', function () {
      if (state.modalShop) {
        PW.focusShop(state.modalShop.id);
        closeModal();
        toast('已在地图上定位：' + state.modalShop.name);
      }
    });
  }

  function toggleSheet() {
    state.sheetOpen = !state.sheetOpen;
    $('sheet').classList.toggle('expanded', state.sheetOpen);
    $('sheet').classList.toggle('collapsed', !state.sheetOpen);
    document.body.classList.toggle('sheet-open', state.sheetOpen);
    renderSheet();
  }
  function openSheet() {
    if (!state.sheetOpen) {
      state.sheetOpen = true;
      $('sheet').classList.add('expanded');
      $('sheet').classList.remove('collapsed');
      document.body.classList.add('sheet-open');
    }
  }
  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('active', t.dataset.tab === tab); });
    openSheet();
    renderSheet();
  }

  /* ---------- 列表 ---------- */
  function currentChain() {
    var s = PW.getState();
    return s.chainage != null ? s.chainage : 1000;
  }
  function nearShops() {
    var c = currentChain();
    return D.shops.slice().sort(function (a, b) {
      return Math.abs(a.chainage - c) - Math.abs(b.chainage - c);
    });
  }
  function renderSheet() {
    var body = $('sheetBody');
    if (!state.sheetOpen) {
      $('sheetSub').textContent = '已收录 ' + D.shops.length + ' 家商铺 · 数据快照 ' + D.meta.snapshotAt;
      return;
    }
    if (state.tab === 'near') {
      $('sheetTitle').textContent = '附近';
      $('sheetSub').textContent = '按当前链程由近到远 · 当前 ' + Math.round(currentChain()) + ' m';
      body.innerHTML = rows(nearShops().slice(0, 10), true);
    } else if (state.tab === 'all') {
      $('sheetTitle').textContent = '全部收录';
      $('sheetSub').textContent = D.shops.length + ' 家商铺 / ' + D.places.length + ' 处门牌单位 · 按链程排序';
      body.innerHTML = rows(D.shops.slice().sort(function (a, b) { return a.chainage - b.chainage; }), false) +
        '<div class="group-h">门牌号 / 单位 · 公开网页可核验</div>' + placeRows();
    } else {
      $('sheetTitle').textContent = '数据台账';
      $('sheetSub').textContent = '来源、缺口与运行方式';
      body.innerHTML = ledger();
    }
    body.querySelectorAll('[data-shop]').forEach(function (el) {
      el.addEventListener('click', function () { openShop(el.dataset.shop); });
    });
    body.querySelectorAll('[data-place]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = D.places.filter(function (x) { return x.id === el.dataset.place; })[0];
        if (!p) return;
        PW.focusChain(p.chainage);
        toast(p.name + ' · ' + p.doorNo);
      });
    });
    body.querySelectorAll('[data-source]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var s = D.sources[el.dataset.source];
        if (s) window.open(s.url, '_blank', 'noopener');
      });
    });
    body.scrollTop = 0;
  }

  function rows(list, withDist) {
    var html = '';
    list.forEach(function (s) {
      var color = catColor(s.cat);
      html += '<div class="row" data-shop="' + esc(s.id) + '">' +
        '<div class="row-icon" style="background:' + color + '">' + esc(catChar(s.cat)) + '</div>' +
        '<div class="row-main"><div class="row-name">' + esc(s.name) + '</div>' +
        '<div class="row-meta">' + esc(s.cat) + ' · ' + esc(s.doorNo) + (withDist ? ' · ' + distLabel(s.chainage - currentChain()) : '') + '</div></div>' +
        '<div class="row-right">' + priceCell(s) + '</div></div>';
    });
    return html || '<div class="ledger-lead">暂无数据。</div>';
  }

  function placeRows() {
    var html = '';
    D.places.slice().sort(function (a, b) { return a.chainage - b.chainage; }).forEach(function (p) {
      html += '<div class="row place" data-place="' + esc(p.id) + '">' +
        '<div class="row-icon" style="background:#5b6a96;color:#e9efff">址</div>' +
        '<div class="row-main"><div class="row-name">' + esc(p.name) + '</div>' +
        '<div class="row-meta">' + esc(p.doorNo) + (p.note ? ' · ' + esc(p.note) : '') + '</div></div>' +
        '<div class="row-right"><span class="price-none">门牌</span></div></div>';
    });
    return html;
  }

  function catColor(c) {
    return {
      '餐饮': '#ff8f5a', '米粉': '#ffc857', '小吃': '#ffd23f', '咖啡': '#c58cff', '烘焙': '#ffb3d1',
      '快餐': '#ff6b9d', '日料': '#7be0ff', '商场': '#5ee7ff', '住宿': '#7bff9a', '金融': '#9fb4ff',
      '零售': '#ffe08a', '服务': '#9aa8c8', '奶茶': '#ff9ecb'
    }[c] || '#ffd23f';
  }
  function catChar(c) {
    return {
      '餐饮': '食', '米粉': '粉', '小吃': '小', '咖啡': '咖', '烘焙': '包', '快餐': '堡',
      '日料': '寿', '商场': '商', '住宿': '宿', '金融': '银', '零售': '店', '服务': '服', '奶茶': '茶'
    }[c] || '店';
  }

  function ledger() {
    var doors = {};
    D.shops.concat(D.places).forEach(function (x) {
      if (x.doorNo && x.doorNo.indexOf('未获取') < 0) {
        var k = x.doorNo.split(' ')[0];
        doors[k] = 1;
      }
    });
    var doorCount = Object.keys(doors).length;
    var products = 0, missing = 0, priced = 0;
    D.shops.forEach(function (s) {
      if (s.avg && s.avg.value != null) priced++;
      (s.products || []).forEach(function (p) { products++; if (p.price == null) missing++; });
    });
    var srcs = Object.keys(D.sources).map(function (k) { return Object.assign({ id: k }, D.sources[k]); });
    srcs.sort(function (a, b) { return a.label.localeCompare(b.label, 'zh'); });

    var html = '<div class="ledger-lead">本页只录入公开网页可检索到的信息，抓取时间 ' + esc(D.meta.snapshotTime) +
      '。未检索到的门牌、商户、菜单价不补造，统一显示“未获取/待补充”。地图为示意底图，GPS 按最近路段投影。</div>';
    html += '<div class="stat-grid">' +
      stat(D.shops.length, '商铺条目') + stat(doorCount, '门牌/单位') +
      stat(priced, '有人均价') + stat(products, '菜品/产品行') +
      stat(missing, '单品价缺失') + stat(D.gaps.length, '数据缺口') + '</div>';

    html += '<div class="ledger-h">数据缺口（显式标注）</div>';
    D.gaps.forEach(function (g) {
      html += '<div class="gap-item"><b>' + esc(g.title) + '</b><p>' + esc(g.detail) + '</p></div>';
    });

    html += '<div class="ledger-h">运行与预览（手机访问）</div>' +
      '<div class="runbox">1. 在电脑本项目目录运行：<br><code>python serve.py</code><br>' +
      '2. 终端会打印 <code>https://&lt;局域网IP&gt;:8443</code>，手机连同一 Wi-Fi 后打开。<br>' +
      '3. 首次会提示证书不受信任：Android Chrome 选“高级 → 继续前往”；iOS Safari 选“显示详细信息 → 访问此网站”。<br>' +
      '4. 浏览器定位要求 HTTPS 或 localhost；若用 <code>http://</code> 打开，定位会被禁用，页面自动进入模拟漫游。<br>' +
      '5. 本页不联网请求地图服务；除首次加载页面外可离线显示。GPS 坐标只在本机浏览器内计算。</div>';

    html += '<div class="ledger-h">道路事实来源</div>';
    D.meta.roadFacts.forEach(function (f) {
      var s = D.sources[f.sourceId];
      html += '<div class="src-item"><a href="' + esc(s ? s.url : '#') + '" target="_blank" rel="noopener">' + esc(f.text) + '</a>' +
        (s ? '<div class="src-meta">' + esc(s.label) + ' · 抓取 ' + esc(s.accessed) + '</div>' : '') + '</div>';
    });

    html += '<div class="ledger-h">全部来源（' + srcs.length + '）</div>';
    srcs.forEach(function (s) {
      var name = s.url
        ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>'
        : '<span class="src-text">' + esc(s.label) + '</span>';
      html += '<div class="src-item">' + name +
        '<div class="src-meta">抓取 ' + esc(s.accessed) + (s.note ? ' · ' + esc(s.note) : '') + '</div></div>';
    });

    html += '<div class="ledger-h">免责声明</div>';
    D.meta.disclaimer.forEach(function (t) {
      html += '<div class="gap-item"><p>' + esc(t) + '</p></div>';
    });
    return html;
  }
  function stat(n, label) {
    return '<div class="stat"><b>' + n + '</b><span>' + esc(label) + '</span></div>';
  }

  /* ---------- 店铺详情 ---------- */
  function openShop(id) {
    var s = D.shops.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    state.modalShop = s;
    $('mCat').textContent = s.cat;
    $('mCat').style.background = catColor(s.cat);
    $('mName').textContent = s.name;
    $('mAddr').textContent = s.addr + (s.doorNo && s.doorNo.indexOf('未获取') < 0 ? '' : '（门牌号未获取）');

    var facts = [
      ['门牌', s.doorNo, /未获取/.test(s.doorNo)],
      ['人均', s.avg && s.avg.value != null ? '¥' + s.avg.value + ' ' + (s.avg.unit || '') : (s.avg && s.avg.note === '不适用' ? '不适用' : '未获取'), !(s.avg && s.avg.value != null) && !(s.avg && s.avg.note === '不适用')],
      ['营业时间', s.hours || '未获取', !s.hours],
      ['电话', s.phone || '未获取', !s.phone],
      ['位置精度', s.coordNote || '按门牌号估算，未实地核验', !s.lat],
      ['地图落点', s.lat ? s.lat.toFixed(6) + ', ' + s.lon.toFixed(6) : '未获取精确坐标', !s.lat]
    ];
    $('mFacts').innerHTML = facts.map(function (f) {
      return '<div class="fact"><span class="k">' + esc(f[0]) + '</span><span class="v ' + (f[2] ? 'missing' : '') + '">' + esc(f[1]) + '</span></div>';
    }).join('');

    var phtml = '';
    if (s.products && s.products.length) {
      phtml = '<table class="ptable">' + s.products.map(function (p) {
        return '<tr><td>' + esc(p.name) + (p.note ? '<span class="pt-note">' + esc(p.note) + '</span>' : '') + '</td>' +
          '<td class="pt-price ' + (p.price == null ? 'none' : '') + '">' + (p.price == null ? '未获取' : '¥' + p.price) + '</td></tr>';
      }).join('') + '</table>';
    } else {
      phtml = '<table class="ptable"><tr><td>菜单 / 产品</td><td class="pt-price none">未获取</td></tr></table>';
    }
    if (s.productNote) phtml += '<div class="m-note">' + esc(s.productNote) + '</div>';
    if (s.notes) phtml += '<div class="m-note">备注：' + esc(s.notes) + '</div>';
    if (s.avg && s.avg.note) phtml += '<div class="m-note">人均口径：' + esc(s.avg.note) + '</div>';
    $('mProducts').innerHTML = phtml;

    var sh = '';
    (s.sources || []).forEach(function (k) {
      var src = D.sources[k];
      if (!src) return;
      var meta = '<span class="src-meta">抓取 ' + esc(src.accessed) + (src.note ? ' · ' + esc(src.note) : '') + '</span>';
      if (src.url) {
        sh += '<a class="src-link" href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.label) +
          meta + '<span class="src-url">' + esc(src.url) + '</span></a>';
      } else {
        sh += '<div class="src-link">' + esc(src.label) + meta +
          '<span class="src-url">用户本机补充，无公开链接</span></div>';
      }
    });
    $('mSources').innerHTML = sh || '<div class="m-note">来源未获取。</div>';

    $('modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    $('modal').classList.add('hidden');
    state.modalShop = null;
  }
  function onMapSelect(id) {
    if (id) { openShop(id); PW.selected = id; }
    else PW.selected = null;
  }

  /* ---------- GPS ---------- */
  function setStatus(kind, text, dotClass) {
    state.gps = kind;
    $('gpsText').textContent = text;
    $('gpsDot').className = 'dot ' + (dotClass || '');
  }
  function updateGPSUI(kind, acc) {
    if (kind === 'ok') {
      setStatus('ok', 'GPS 已定位', 'ok');
      $('accChip').textContent = acc != null ? '±' + Math.round(acc) + ' m' : '±-- m';
    } else if (kind === 'locating') {
      setStatus('locating', '定位中…', 'warn');
      $('accChip').textContent = '±-- m';
    } else if (kind === 'sim') {
      setStatus('sim', '模拟漫游 · 非 GPS', 'sim');
      $('accChip').textContent = '模拟';
    }
  }

  function startGeo() {
    if (!navigator.geolocation) { setFallback('unsupported'); return; }
    if (!window.isSecureContext) { setFallback('insecure'); return; }
    updateGPSUI('locating');
    hideBanner();
    if (state.watchId != null) {
      try { navigator.geolocation.clearWatch(state.watchId); } catch (e) {}
      state.watchId = null;
    }
    state.fallbackTimer = setTimeout(function () {
      if (state.gps === 'locating') setFallback('timeout');
    }, 14000);

    try {
      state.watchId = navigator.geolocation.watchPosition(onPos, onErr, {
        enableHighAccuracy: true, timeout: 12000, maximumAge: 2000
      });
    } catch (e) {
      setFallback('unsupported');
    }
  }

  function onPos(pos) {
    clearTimeout(state.fallbackTimer);
    var c = pos.coords;
    state.acc = c.accuracy;
    state.gps = 'ok';
    PW.sim = null;
    PW.setUser(c.latitude, c.longitude, c.accuracy);
    updateGPSUI('ok', c.accuracy);
    hideBanner();
    if (state.tab === 'near' && state.sheetOpen) {
      var now = performance.now();
      if (now - state.lastNearBuild > 2200) { state.lastNearBuild = now; renderSheet(); }
    }
    if (state.acc > 80) $('accChip').textContent = '±' + Math.round(c.accuracy) + ' m 弱';
  }

  function onErr(err) {
    clearTimeout(state.fallbackTimer);
    if (err.code === 1) setFallback('denied');
    else if (err.code === 2) setFallback('unavailable');
    else setFallback('timeout');
  }

  function setFallback(reason) {
    state.gps = reason;
    var accChip = $('accChip');
    var texts = {
      insecure: 'HTTP 禁用定位',
      denied: '权限被拒 · 模拟',
      unavailable: '定位不可用 · 模拟',
      timeout: '定位超时 · 模拟',
      unsupported: '不支持定位 · 模拟'
    };
    setStatus(reason, texts[reason] || '定位不可用 · 模拟', 'sim');
    accChip.textContent = '模拟';
    var msg = {
      insecure: '当前页面不是 HTTPS/localhost，浏览器禁止 geolocation。请用 serve.py 打印的 https 地址打开；现在已降级为模拟漫游。',
      denied: '定位权限被拒绝。可在浏览器站点设置中重新允许，点定位按钮重试；现在已降级为模拟漫游。',
      unavailable: '系统定位服务不可用或信号弱。可重试，或拖动滑杆模拟位置。',
      timeout: '定位超时。可点定位按钮重试，或拖动滑杆模拟位置。',
      unsupported: '此浏览器不支持 geolocation。已降级为模拟漫游。'
    }[reason] || '定位不可用，已降级为模拟漫游。';
    showBanner(msg);
    if (!PW.sim) {
      var start = PW.getState().chainage != null ? PW.getState().chainage : 700;
      PW.setSim(start, true);
      $('simSlider').value = start;
      $('simPos').textContent = Math.round(start) + 'm';
      $('btnSim').textContent = '暂停漫游';
    }
    updateGPSUI('sim');
  }

  function showBanner(text) {
    $('fallbackText').textContent = text;
    $('fallbackBanner').classList.remove('hidden');
    document.documentElement.style.setProperty('--banner-off', '1');
  }
  function hideBanner() {
    $('fallbackBanner').classList.add('hidden');
  }
  function toggleSimWalk() {
    if (!PW.sim) {
      PW.setSim(parseFloat($('simSlider').value) || 700, true);
      $('btnSim').textContent = '暂停漫游';
      updateGPSUI('sim');
      return;
    }
    PW.sim.walk = !PW.sim.walk;
    $('btnSim').textContent = PW.sim.walk ? '暂停漫游' : '开始漫游';
  }

  function onMove(s) {
    if (PW.sim && s.chainage != null) {
      $('simSlider').value = Math.round(s.chainage);
      $('simPos').textContent = Math.round(s.chainage) + 'm';
    }
    if (state.sheetOpen && state.tab === 'near') {
      var now = performance.now();
      if (now - state.lastNearBuild > 2000) { state.lastNearBuild = now; renderSheet(); }
    }
  }

  var toastTimer = 0;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
