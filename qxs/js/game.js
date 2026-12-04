/** 游戏主逻辑：状态、主循环、交互 */
(function () {
  /* ---------- 配色主题 ---------- */

  // 把 map.js 中当前主题的 ui 配色写入 CSS 变量，供 style.css 使用
  (function applyUiTheme() {
    const ui = MAP_CONFIG.themeUi || {};
    const root = document.documentElement;
    Object.keys(ui).forEach((key) => {
      const cssVar = '--' + key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
      root.style.setProperty(cssVar, ui[key]);
    });
  })();

  const canvas = document.getElementById('board');
  const hintEl = document.getElementById('hint');
  const statusEl = document.getElementById('status');
  const btnStart = document.getElementById('btn-start');
  const btnPause = document.getElementById('btn-pause');
  const btnReverse = document.getElementById('btn-reverse');
  const btnBack = document.getElementById('btn-back');
  const btnForward = document.getElementById('btn-forward');
  const btnReset = document.getElementById('btn-reset');
  const btnSlower = document.getElementById('btn-slower');
  const btnFaster = document.getElementById('btn-faster');
  const btnHideTrack = document.getElementById('btn-hide-track');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnFollow = document.getElementById('btn-follow');
  const speedEl = document.getElementById('speed');
  const speedBars = Array.prototype.slice.call(document.querySelectorAll('#speed-bars i'));
  const speedValueEl = document.getElementById('speed-value');
  const btnShare = document.getElementById('btn-share');
  const btnSave = document.getElementById('btn-save');
  const btnLoad = document.getElementById('btn-load');
  const btnResize = document.getElementById('btn-resize');
  const btnExportMap = document.getElementById('btn-export-map');
  const mapSizeEl = document.getElementById('map-size');
  const mapSizeRows = document.getElementById('map-size-rows');
  const mapSizeCols = document.getElementById('map-size-cols');
  const mapSizeApply = document.getElementById('map-size-apply');
  const mapSizeCancel = document.getElementById('map-size-cancel');

  const Train = {
    state: null,
    running: true,
    facing: 1, // 车头朝向：1 朝行进方向，-1 反向（车头朝后倒着开）
    speedIndex: MAP_CONFIG.train.defaultSpeedIndex, // 当前速度挡位（0 ~ 4）
    jogRemain: 0,
    jogDir: 1,
    odometer: 0, // 车头带符号净位移（前进为正、后退为负），用于交替道岔锁闭
    trail: [] // 车头走过的路径记录
  };

  let hover = null;
  let suppressClick = false; // 拖动地图后抑制紧随其后的 click

  /* ---------- 初始化 ---------- */

  MapModel.init();
  Render.init(canvas);
  spawnTrain();
  updateSpeedUI();
  updateButtons();
  setStatus('火车运行中', 'run');

  function spawnTrain() {
    const spawn = MAP_CONFIG.train.spawn;
    const seg = getSegment(spawn.x, spawn.y, spawn.fromSide);
    Train.state = {
      x: spawn.x,
      y: spawn.y,
      fromSide: spawn.fromSide,
      toSide: seg ? seg.toSide : spawn.fromSide,
      dist: seg ? seg.length * spawn.t : 0,
      length: seg ? seg.length : MAP_CONFIG.cellSize
    };
    // 路径记录：车头走过的格子，供车厢定位与道岔占用判断
    Train.trail = [{
      x: Train.state.x, y: Train.state.y,
      fromSide: Train.state.fromSide, toSide: Train.state.toSide,
      length: Train.state.length, shape: seg ? seg.shape : 'straight'
    }];
  }

  /* ---------- 状态与按钮 ---------- */

  function setStatus(text, tone) {
    statusEl.textContent = text;
    if (tone) statusEl.dataset.tone = tone;
    else delete statusEl.dataset.tone;
  }

  function updateButtons() {
    btnStart.disabled = Train.running;
    btnPause.disabled = !Train.running;
    btnBack.disabled = false;
    btnForward.disabled = false;

    const last = MAP_CONFIG.train.speeds.length - 1;
    btnSlower.disabled = Train.speedIndex <= 0;
    btnFaster.disabled = Train.speedIndex >= last;
  }

  /** 当前速度挡位对应的像素速度 */
  function getCurrentSpeed() {
    return MAP_CONFIG.train.speeds[Train.speedIndex];
  }

  /** 刷新速度挡位指示条 */
  function updateSpeedUI() {
    const total = MAP_CONFIG.train.speeds.length;
    speedBars.forEach((bar, i) => bar.classList.toggle('on', i <= Train.speedIndex));
    speedValueEl.textContent = (Train.speedIndex + 1) + '/' + total;
    speedEl.classList.toggle('speed--fast', Train.speedIndex >= total - 2);
  }

  /** 加减速：dir 为 1 升挡，-1 降挡 */
  function changeSpeed(dir) {
    const last = MAP_CONFIG.train.speeds.length - 1;
    const next = Math.max(0, Math.min(last, Train.speedIndex + dir));
    if (next === Train.speedIndex) {
      setStatus(dir > 0 ? '已是最快挡位' : '已是最慢挡位', 'pause');
      return;
    }
    Train.speedIndex = next;
    updateSpeedUI();
    updateButtons();
    setStatus(`速度挡位 ${next + 1}/${last + 1}`, Train.running ? 'run' : 'pause');
  }

  function startTrain() {
    Train.jogRemain = 0;
    Train.running = true;
    setStatus('火车运行中', 'run');
    updateButtons();
  }

  function pauseTrain() {
    Train.running = false;
    Train.jogRemain = 0;
    setStatus('火车已暂停', 'pause');
    updateButtons();
  }

  /** 反向：火车沿轨道朝相反方向行驶 */
  function reverseTrain() {
    const st = Train.state;
    const seg = getSegment(st.x, st.y, st.toSide);
    if (!seg) {
      setStatus('当前格轨道无法通行，无法反向', 'warn');
      return;
    }

    Train.jogRemain = 0;
    Train.facing = -Train.facing; // 车头掉头，车厢跟到另一侧

    // 交换入口 / 出口，并把格内进度翻转，位置保持不变
    const oldLength = st.length;
    st.fromSide = st.toSide;
    st.toSide = seg.toSide;
    st.dist = oldLength - st.dist;
    st.length = seg.length;

    setStatus(Train.running ? '火车反向行驶' : '已反向，等待启动', Train.running ? 'run' : 'pause');
    updateButtons();
  }

  /** 手动前进 / 后退一格（dir: 1 前进，-1 后退） */
  function jog(dir) {
    Train.running = false;
    if (Train.jogDir !== dir) Train.jogRemain = 0;
    Train.jogDir = dir;

    const cellSize = MAP_CONFIG.cellSize;
    const maxJog = cellSize * MAP_CONFIG.train.maxJogCells;
    Train.jogRemain = Math.min(Train.jogRemain + cellSize, maxJog);

    setStatus(dir > 0 ? '手动前进' : '手动后退', 'pause');
    updateButtons();
  }

  /** 重置列车：随机移动到地图上的另一条轨道 */
  function resetTrainToRandomTrack() {
    const cells = [];
    for (let y = 0; y < MAP_CONFIG.rows; y++) {
      for (let x = 0; x < MAP_CONFIG.cols; x++) {
        const type = MapModel.get(x, y);
        if (type && TRACK_TYPES[type]) cells.push({ x, y, type });
      }
    }

    // 优先选当前所在格以外的轨道
    const st = Train.state;
    const others = cells.filter((c) => !st || c.x !== st.x || c.y !== st.y);
    const pool = others.length ? others : cells;
    if (!pool.length) {
      setStatus('地图上没有轨道，无法重置列车', 'warn');
      return;
    }

    // 随机挑一个轨道格子，再从它的入口端随机选一个方向
    for (let i = 0; i < 40; i++) {
      const cell = pool[Math.floor(Math.random() * pool.length)];
      const links = TRACK_TYPES[cell.type].links;
      if (!links || !links.length) continue;
      const link = links[Math.floor(Math.random() * links.length)];
      const fromSide = Math.random() < 0.5 ? link[0] : link[1];
      const seg = getSegment(cell.x, cell.y, fromSide);
      if (!seg) continue;

      Train.state = {
        x: cell.x,
        y: cell.y,
        fromSide,
        toSide: seg.toSide,
        dist: seg.length * (seg.shape === 'uturn' ? 0.35 : 0.5),
        length: seg.length
      };
      Train.trail = [{
        x: cell.x, y: cell.y, fromSide, toSide: seg.toSide,
        length: seg.length, shape: seg.shape
      }];
      Train.jogRemain = 0;
      Train.odometer = 0;
      Train.facing = 1;
      // 里程归零后清掉旧的交替道岔锁闭，避免道岔一直不动作
      MapModel.switches.forEach((row) => {
        row.forEach((s) => { if (s) s.freeAt = 0; });
      });
      closePicker();
      setStatus(
        `列车已重置到第 ${cell.x + 1} 列 / 第 ${cell.y + 1} 行`,
        Train.running ? 'run' : 'pause'
      );
      return;
    }

    setStatus('未找到可用的轨道，重置失败', 'warn');
  }

  btnStart.addEventListener('click', startTrain);
  btnPause.addEventListener('click', pauseTrain);
  btnReverse.addEventListener('click', reverseTrain);
  btnForward.addEventListener('click', () => jog(1));
  btnBack.addEventListener('click', () => jog(-1));
  btnReset.addEventListener('click', resetTrainToRandomTrack);
  btnSlower.addEventListener('click', () => changeSpeed(-1));
  btnFaster.addEventListener('click', () => changeSpeed(1));

  // 隐藏 / 显示轨道
  btnHideTrack.addEventListener('click', () => {
    Render.hideTracks = !Render.hideTracks;
    btnHideTrack.textContent = Render.hideTracks ? '显示轨道' : '隐藏轨道';
    btnHideTrack.classList.toggle('is-active', Render.hideTracks);
    btnHideTrack.setAttribute('aria-pressed', String(Render.hideTracks));
    setStatus(Render.hideTracks ? '轨道已隐藏' : '轨道已显示', Render.hideTracks ? 'pause' : 'run');
  });

  /* ---------- 地图缩放与拖动 ---------- */

  const stageEl = canvas.parentElement;
  const viewCfg = MAP_CONFIG.view || {};

  // 缩放 / 平移通过 CSS transform 作用在画布上，
  // 输入坐标仍由 getBoundingClientRect 换算，缩放拖动后点击位置依旧准确
  const View = {
    zoom: Math.max(
      viewCfg.zoomMin || 0.6,
      Math.min(viewCfg.zoomMax || 3, viewCfg.initialZoom || 1)
    ),
    x: 0,
    y: 0,
    min: viewCfg.zoomMin || 0.6,
    max: viewCfg.zoomMax || 3,
    step: viewCfg.zoomStep || 0.25
  };

  function applyView() {
    canvas.style.transform = `translate(${View.x}px, ${View.y}px) scale(${View.zoom})`;
  }

  /** 限制平移范围：放大后的地图不会被拖出舞台 */
  function clampView() {
    const maxX = Math.max(0, (canvas.clientWidth * View.zoom - stageEl.clientWidth) / 2);
    const maxY = Math.max(0, (canvas.clientHeight * View.zoom - stageEl.clientHeight) / 2);
    View.x = Math.max(-maxX, Math.min(maxX, View.x));
    View.y = Math.max(-maxY, Math.min(maxY, View.y));
  }

  function updateZoomButtons() {
    btnZoomOut.disabled = View.zoom <= View.min + 1e-3;
    btnZoomIn.disabled = View.zoom >= View.max - 1e-3;
  }

  /** dir 为 1 放大，-1 缩小 */
  function zoomBy(dir) {
    const next = Math.max(View.min, Math.min(View.max, View.zoom + dir * View.step));
    if (Math.abs(next - View.zoom) < 1e-3) return;
    View.zoom = next;
    Render.resize(View.zoom); // 放大时提高画布分辨率，图片保持清晰
    clampView();
    applyView();
    updateZoomButtons();
    setStatus(`地图缩放 ${Math.round(View.zoom * 100)}%`, 'pause');
  }

  btnZoomIn.addEventListener('click', () => zoomBy(1));
  btnZoomOut.addEventListener('click', () => zoomBy(-1));

  /* ---------- 跟随模式 ---------- */

  let followOn = false;

  function setFollow(on) {
    followOn = on;
    btnFollow.classList.toggle('is-active', on);
    btnFollow.setAttribute('aria-pressed', String(on));
  }

  /** 列车车头在画布逻辑坐标中的位置 */
  function getTrainPosition() {
    const st = Train.state;
    const seg = getSegment(st.x, st.y, st.fromSide);
    if (!seg) return cellCenter(st.x, st.y);
    const t = Math.max(0, Math.min(1, st.dist / st.length));
    return seg.pointAt(t);
  }

  /** 跟随目标：把列车位置换算成画布需要的平移量，使其落在舞台中心 */
  function followTarget() {
    const p = getTrainPosition();
    const kx = canvas.clientWidth / Render.width;
    const ky = canvas.clientHeight / Render.height;
    return {
      x: -(p.x * kx - canvas.clientWidth / 2) * View.zoom,
      y: -(p.y * ky - canvas.clientHeight / 2) * View.zoom
    };
  }

  /** 每帧向目标平移量平滑靠拢，形成“镜头跟随”的感觉 */
  function updateFollow(dt) {
    if (!followOn) return;
    const target = followTarget();
    const k = 1 - Math.exp(-(viewCfg.followSmoothing || 6) * dt);
    View.x += (target.x - View.x) * k;
    View.y += (target.y - View.y) * k;
    clampView();
    applyView();
  }

  btnFollow.addEventListener('click', () => {
    setFollow(!followOn);
    setStatus(followOn ? '跟随列车' : '已取消跟随', followOn ? 'run' : 'pause');
  });

  // 鼠标 / 触摸拖动地图
  let panning = false;
  let panMoved = false;
  let panStart = null;

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    panning = true;
    panMoved = false;
    suppressClick = false;
    panStart = { x: event.clientX, y: event.clientY, vx: View.x, vy: View.y };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!panning) return;
    const dx = event.clientX - panStart.x;
    const dy = event.clientY - panStart.y;
    // 移动超过 4 像素才算拖动，避免影响普通点击
    if (!panMoved && Math.hypot(dx, dy) > 4) {
      panMoved = true;
      canvas.classList.add('is-panning');
      closePicker();
      // 手动拖动时自动退出跟随，避免地图被跟随逻辑抢回
      if (followOn) setFollow(false);
    }
    if (!panMoved) return;
    View.x = panStart.vx + dx;
    View.y = panStart.vy + dy;
    clampView();
    applyView();
  });

  function endPan(event) {
    if (!panning) return;
    panning = false;
    canvas.classList.remove('is-panning');
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (panMoved) suppressClick = true;
  }

  canvas.addEventListener('pointerup', endPan);
  canvas.addEventListener('pointercancel', endPan);

  window.addEventListener('resize', () => {
    clampView();
    applyView();
  });

  Render.resize(View.zoom);
  clampView();
  applyView();
  updateZoomButtons();

  // 浏览器限制：必须用户交互后才能创建 / 播放音频
  ['pointerdown', 'keydown', 'touchstart'].forEach((type) => {
    document.addEventListener(type, () => Sound.ensure(), { passive: true });
  });

  /* ---------- 鼠标交互 ---------- */

  function pickCell(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const scaleX = Render.width / rect.width;
    const scaleY = Render.height / rect.height;
    const px = (event.clientX - rect.left) * scaleX;
    const py = (event.clientY - rect.top) * scaleY;
    const cellSize = MAP_CONFIG.cellSize;
    const x = Math.floor((px - MAP_CONFIG.padding) / cellSize);
    const y = Math.floor((py - MAP_CONFIG.padding) / cellSize);
    if (!MapModel.inBounds(x, y)) return null;
    return { x, y };
  }

  function describeCell(cell) {
    const cur = MapModel.get(cell.x, cell.y);
    const curLabel = cur ? TRACK_TYPES[cur].label : '空地';
    return `第 ${cell.x + 1} 列 / 第 ${cell.y + 1} 行：${curLabel}`;
  }

  /* ---------- 轨道选择面板 ---------- */

  const picker = document.createElement('div');
  picker.className = 'picker';
  picker.hidden = true;

  const pickerTitle = document.createElement('div');
  pickerTitle.className = 'picker-head';
  picker.appendChild(pickerTitle);

  const pickerGrid = document.createElement('div');
  pickerGrid.className = 'picker-grid';
  picker.appendChild(pickerGrid);

  // 一次性生成所有轨道缩略图
  TRACK_ORDER.forEach((type) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-item';
    btn.title = TRACK_TYPES[type].label;
    btn.dataset.type = type;
    const icon = document.createElement('canvas');
    btn.appendChild(icon);
    pickerGrid.appendChild(btn);
    Render.drawTypeIcon(icon, type);
  });

  // 删除轨道
  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'picker-item picker-del';
  delBtn.title = '删除轨道';
  delBtn.textContent = '✕';
  pickerGrid.appendChild(delBtn);

  document.body.appendChild(picker);

  let pickerCell = null;

  function openPicker(cell, event) {
    pickerCell = cell;
    const cur = MapModel.get(cell.x, cell.y);
    pickerTitle.textContent = `第 ${cell.x + 1} 列 / 第 ${cell.y + 1} 行`;
    Array.prototype.forEach.call(pickerGrid.children, (btn) => {
      const t = btn.dataset.type || null;
      btn.classList.toggle('active', !!t && t === cur);
    });

    picker.hidden = false;

    // 在点击位置旁边弹出，靠近窗口边缘时自动翻转
    const gap = 12;
    const w = picker.offsetWidth;
    const h = picker.offsetHeight;
    let left = event.clientX + gap;
    let top = event.clientY + gap;
    if (left + w > window.innerWidth - 8) left = event.clientX - w - gap;
    if (top + h > window.innerHeight - 8) top = event.clientY - h - gap;
    picker.style.left = Math.max(8, left) + 'px';
    picker.style.top = Math.max(8, top) + 'px';
  }

  function closePicker() {
    picker.hidden = true;
    pickerCell = null;
  }

  picker.addEventListener('click', (event) => {
    const btn = event.target.closest('.picker-item');
    if (!btn || !pickerCell) return;
    const type = btn.dataset.type || null;
    const cur = MapModel.get(pickerCell.x, pickerCell.y);
    MapModel.set(pickerCell.x, pickerCell.y, type);
    // 只有格子内容真正改变时才发声 / 震动，重复点同一轨道不响
    if (type !== cur) {
      Sound.playPlace(!!type);
      Bridge.vibrate(type ? 'light' : 'medium');
    }
    hintEl.textContent = describeCell(pickerCell);
    closePicker();
  });

  // 点击面板以外的地方关闭
  document.addEventListener('pointerdown', (event) => {
    if (!picker.hidden && !picker.contains(event.target)) closePicker();
    if (labelEditor && !labelEditor.box.contains(event.target)) requestLabelCommit();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePicker();
  });

  canvas.addEventListener('mousemove', (event) => {
    hover = pickCell(event);
    if (hover) hintEl.textContent = describeCell(hover);
    else hintEl.textContent = '点击格子选择轨道，双击编辑文字与图片';
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
    hintEl.textContent = '点击格子选择轨道，双击编辑文字与图片';
  });

  /* ---------- 格子文字编辑（双击）：多行文字 + 样式 ---------- */

  let labelEditor = null;

  function closeLabelEditor(commit) {
    if (!labelEditor) return;
    const { box, cell, getValue, getBg, getImage } = labelEditor;
    labelEditor = null;
    if (commit) {
      MapModel.setLabel(cell.x, cell.y, getValue());
      MapModel.setCellBg(cell.x, cell.y, getBg());
      MapModel.setCellImage(cell.x, cell.y, getImage());
      hintEl.textContent = describeCell(cell);
      Bridge.vibrate('selection');
    }
    box.remove();
  }

  /** 提交格子文字前先做敏感词检测，通过后再写入地图 */
  function requestLabelCommit() {
    if (!labelEditor || labelEditor.checking) return;
    const editor = labelEditor;
    const value = editor.getValue();
    if (!value.text) {
      closeLabelEditor(true);
      return;
    }
    editor.checking = true;
    Bridge.checkSensitive(value.text, (passed, message) => {
      // 检测期间可能已打开其他格子的编辑器，避免误关新面板
      if (labelEditor !== editor) return;
      editor.checking = false;
      if (!passed) {
        hintEl.textContent = message || '内容包含敏感词，请修改';
        return;
      }
      closeLabelEditor(true);
    });
  }

  function openLabelEditor(cell) {
    closeLabelEditor(true);

    const cfg = MAP_CONFIG.label;
    const cur = MapModel.getLabel(cell.x, cell.y) || {
      text: '', color: cfg.defaultColor, size: cfg.defaultSize, bold: false
    };
    let color = cur.color;
    let size = cur.size;
    let bold = cur.bold;
    let bg = MapModel.getCellBg(cell.x, cell.y);

    const curImage = MapModel.getCellImage(cell.x, cell.y);
    let image = curImage ? { src: curImage.src } : null;
    let imageLayer = curImage ? curImage.layer : MAP_CONFIG.cellImage.defaultLayer;

    const box = document.createElement('div');
    box.className = 'label-editor';

    const ta = document.createElement('textarea');
    ta.className = 'label-editor__text';
    ta.rows = 3;
    ta.maxLength = 60;
    ta.value = cur.text;
    ta.placeholder = '格子文字，可换行';
    box.appendChild(ta);

    // 颜色
    const colorRow = document.createElement('div');
    colorRow.className = 'label-editor__row';
    const colorLabel = document.createElement('span');
    colorLabel.className = 'label-editor__tag';
    colorLabel.textContent = '颜色';
    colorRow.appendChild(colorLabel);

    const swatches = cfg.colors.map((c) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'label-editor__swatch' + (c === color ? ' is-active' : '');
      sw.style.background = c;
      sw.dataset.color = c;
      sw.addEventListener('click', () => {
        color = c;
        Array.prototype.forEach.call(colorRow.querySelectorAll('.label-editor__swatch'), (el) => {
          el.classList.toggle('is-active', el.dataset.color === c);
        });
      });
      colorRow.appendChild(sw);
      return sw;
    });
    box.appendChild(colorRow);

    // 格子背景颜色
    const bgRow = document.createElement('div');
    bgRow.className = 'label-editor__row label-editor__row--wrap';
    const bgTag = document.createElement('span');
    bgTag.className = 'label-editor__tag';
    bgTag.textContent = '背景';
    bgRow.appendChild(bgTag);

    const noneBtn = document.createElement('button');
    noneBtn.type = 'button';
    noneBtn.className = 'label-editor__chip' + (bg ? '' : ' is-active');
    noneBtn.textContent = '无';
    noneBtn.dataset.bg = 'none';
    noneBtn.addEventListener('click', () => {
      bg = null;
      Array.prototype.forEach.call(bgRow.querySelectorAll('[data-bg]'), (el) => {
        el.classList.toggle('is-active', el.dataset.bg === 'none');
      });
    });
    bgRow.appendChild(noneBtn);

    cfg.bgColors.forEach(({ name, color: c }) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.title = name;
      sw.className = 'label-editor__swatch' + (c === bg ? ' is-active' : '');
      sw.style.background = c;
      sw.dataset.bg = c;
      sw.addEventListener('click', () => {
        bg = c;
        Array.prototype.forEach.call(bgRow.querySelectorAll('[data-bg]'), (el) => {
          el.classList.toggle('is-active', el.dataset.bg === c);
        });
      });
      bgRow.appendChild(sw);
    });
    box.appendChild(bgRow);

    // 格子图片（来源 pic 文件夹）
    const imgRow = document.createElement('div');
    imgRow.className = 'label-editor__row label-editor__row--wrap';
    const imgTag = document.createElement('span');
    imgTag.className = 'label-editor__tag';
    imgTag.textContent = '图片';
    imgRow.appendChild(imgTag);

    const noImgBtn = document.createElement('button');
    noImgBtn.type = 'button';
    noImgBtn.className = 'label-editor__chip' + (image ? '' : ' is-active');
    noImgBtn.textContent = '无';
    noImgBtn.dataset.img = 'none';
    noImgBtn.addEventListener('click', () => {
      image = null;
      refreshImageActive();
    });
    imgRow.appendChild(noImgBtn);

    function refreshImageActive() {
      Array.prototype.forEach.call(imgRow.querySelectorAll('[data-img]'), (el) => {
        el.classList.toggle('is-active', el.dataset.img === (image ? image.src : 'none'));
      });
    }

    (MAP_CONFIG.cellImage.options || []).forEach(({ name, src }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = name;
      btn.className = 'label-editor__thumb' + (image && image.src === src ? ' is-active' : '');
      btn.dataset.img = src;
      const preview = document.createElement('img');
      preview.src = src;
      preview.alt = name;
      btn.appendChild(preview);
      btn.addEventListener('click', () => {
        image = { src };
        refreshImageActive();
      });
      imgRow.appendChild(btn);
    });
    box.appendChild(imgRow);

    // 图片层级：决定火车从图片下方穿过还是压过图片
    const layerRow = document.createElement('div');
    layerRow.className = 'label-editor__row';
    const layerTag = document.createElement('span');
    layerTag.className = 'label-editor__tag';
    layerTag.textContent = '层级';
    layerRow.appendChild(layerTag);

    const layerBtns = [
      { key: 'front', text: '图片在上', title: '图片盖住火车，火车从格子底部穿过' },
      { key: 'back', text: '图片在下', title: '图片垫在火车下方，火车压过格子' }
    ].map(({ key, text, title }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = title;
      btn.className = 'label-editor__chip' + (key === imageLayer ? ' is-active' : '');
      btn.textContent = text;
      btn.dataset.layer = key;
      btn.addEventListener('click', () => {
        imageLayer = key;
        layerBtns.forEach((el) => el.classList.toggle('is-active', el.dataset.layer === key));
      });
      layerRow.appendChild(btn);
      return btn;
    });
    box.appendChild(layerRow);

    // 字号 + 加粗
    const styleRow = document.createElement('div');
    styleRow.className = 'label-editor__row';
    const sizeTag = document.createElement('span');
    sizeTag.className = 'label-editor__tag';
    sizeTag.textContent = '字号';
    styleRow.appendChild(sizeTag);

    [['s', '小'], ['m', '中'], ['l', '大']].forEach(([key, text]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'label-editor__chip' + (key === size ? ' is-active' : '');
      btn.textContent = text;
      btn.dataset.size = key;
      btn.addEventListener('click', () => {
        size = key;
        Array.prototype.forEach.call(styleRow.querySelectorAll('[data-size]'), (el) => {
          el.classList.toggle('is-active', el.dataset.size === key);
        });
      });
      styleRow.appendChild(btn);
    });

    const boldBtn = document.createElement('button');
    boldBtn.type = 'button';
    boldBtn.className = 'label-editor__chip label-editor__bold' + (bold ? ' is-active' : '');
    boldBtn.textContent = 'B';
    boldBtn.addEventListener('click', () => {
      bold = !bold;
      boldBtn.classList.toggle('is-active', bold);
    });
    styleRow.appendChild(boldBtn);
    box.appendChild(styleRow);

    // 操作
    const actions = document.createElement('div');
    actions.className = 'label-editor__actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'label-editor__btn';
    cancelBtn.textContent = '取消';
    cancelBtn.addEventListener('click', () => closeLabelEditor(false));

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'label-editor__btn label-editor__btn--primary';
    okBtn.textContent = '确定';
    okBtn.addEventListener('click', requestLabelCommit);

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    box.appendChild(actions);

    // 定位到格子旁边
    box.style.visibility = 'hidden';
    document.body.appendChild(box);
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / Render.width;
    const o = cellOrigin(cell.x, cell.y);
    const bw = box.offsetWidth;
    const bh = box.offsetHeight;
    let left = rect.left + o.x * scale + MAP_CONFIG.cellSize * scale + 8;
    let top = rect.top + o.y * scale;
    if (left + bw > window.innerWidth - 8) left = rect.left + o.x * scale - bw - 8;
    left = Math.max(8, Math.min(window.innerWidth - bw - 8, left));
    top = Math.max(8, Math.min(window.innerHeight - bh - 8, top));
    box.style.left = left + 'px';
    box.style.top = top + 'px';
    box.style.visibility = 'visible';

    ta.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key === 'Escape') closeLabelEditor(false);
      else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) requestLabelCommit();
    });

    labelEditor = {
      box, cell, ta,
      getValue: () => ({ text: ta.value.trim(), color, size, bold }),
      getBg: () => bg,
      getImage: () => (image ? { src: image.src, layer: imageLayer } : null)
    };

    ta.focus();
    ta.select();
  }

  canvas.addEventListener('click', (event) => {
    // 刚刚拖动过地图，不触发格子选择
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const cell = pickCell(event);
    if (!cell) return;
    hintEl.textContent = describeCell(cell);
    openPicker(cell, event);
  });

  // 双击格子：编辑该格的背景文字
  canvas.addEventListener('dblclick', (event) => {
    const cell = pickCell(event);
    if (!cell) return;
    closePicker();
    openLabelEditor(cell);
  });

  /* ---------- 地图存档与分享 ---------- */

  const MAP_STORAGE_KEY = 'rail.map.v1';

  function cellAt(matrix, x, y) {
    return matrix && matrix[y] ? matrix[y][x] : null;
  }

  /** 序列化当前地图（轨道、文字、背景色、格子图片） */
  function serializeMap() {
    return JSON.stringify({
      v: 1,
      cols: MAP_CONFIG.cols,
      rows: MAP_CONFIG.rows,
      tracks: MapModel.grid,
      labels: MapModel.labels,
      cellBg: MapModel.cellBg,
      cellImages: MapModel.cellImages
    });
  }

  /** 应用存档；尺寸不一致或数据损坏时返回 false */
  function applySavedMap(raw) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      return false;
    }
    if (!data || data.v !== 1 ||
        data.cols !== MAP_CONFIG.cols || data.rows !== MAP_CONFIG.rows) {
      return false;
    }

    MapModel.init();
    for (let y = 0; y < MAP_CONFIG.rows; y++) {
      for (let x = 0; x < MAP_CONFIG.cols; x++) {
        MapModel.set(x, y, cellAt(data.tracks, x, y) || null);
        MapModel.setLabel(x, y, cellAt(data.labels, x, y) || null);
        MapModel.setCellBg(x, y, cellAt(data.cellBg, x, y) || null);
        MapModel.setCellImage(x, y, cellAt(data.cellImages, x, y) || null);
      }
    }

    // 轨道变化后让列车回到初始位置，避免停在已断开的格子上
    closePicker();
    Train.jogRemain = 0;
    Train.odometer = 0;
    Train.facing = 1;
    spawnTrain();
    updateButtons();
    return true;
  }

  btnSave.addEventListener('click', () => {
    Bridge.storageSet(MAP_STORAGE_KEY, serializeMap(), (res) => {
      setStatus(res && res.local ? '地图已保存到本地' : '地图已保存', 'run');
    });
  });

  btnLoad.addEventListener('click', () => {
    Bridge.storageGet(MAP_STORAGE_KEY, (res) => {
      if (!res || !res.value) {
        setStatus('暂无地图存档', 'warn');
        return;
      }
      if (!applySavedMap(res.value)) {
        setStatus('存档与当前地图尺寸不一致，无法读取', 'warn');
        return;
      }
      const spawn = MAP_CONFIG.train.spawn;
      const seg = getSegment(spawn.x, spawn.y, spawn.fromSide);
      setStatus(seg ? '已读取地图存档' : '已读取存档，但列车起点缺少轨道', seg ? 'run' : 'warn');
    });
  });

  // 把当前地图的轨道按 initialExtraTracks 的格式输出到控制台，方便复制回 map.js
  btnExportMap.addEventListener('click', () => {
    const tracks = [];
    for (let y = 0; y < MAP_CONFIG.rows; y++) {
      for (let x = 0; x < MAP_CONFIG.cols; x++) {
        const type = MapModel.get(x, y);
        if (type && TRACK_TYPES[type]) tracks.push({ x, y, type });
      }
    }
    const lines = tracks.map(({ x, y, type }) => `  { x: ${x}, y: ${y}, type: '${type}' }`);
    console.log(`initialExtraTracks: [\n${lines.join(',\n')}\n]`);
    setStatus(`已在控制台输出 ${tracks.length} 条轨道数据`, 'run');
  });

  btnShare.addEventListener('click', () => {
    Bridge.share({
      title: '高铁模拟器',
      desc: '铺轨道、开列车，玩转你的铁路网'
    }, (ok, info) => {
      if (info === 'copied') setStatus('链接已复制，可分享给好友', 'run');
      else if (ok) setStatus('分享成功', 'run');
      else setStatus('分享已取消', 'pause');
    });
  });

  /* ---------- 增减地图 ---------- */

  const MAP_SIZE_MIN = 1;
  const MAP_SIZE_MAX = 100;

  function clampMapSize(value, fallback) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(MAP_SIZE_MIN, Math.min(MAP_SIZE_MAX, n));
  }

  function openResizeDialog() {
    closePicker();
    closeLabelEditor(false);
    mapSizeRows.value = MAP_CONFIG.rows;
    mapSizeCols.value = MAP_CONFIG.cols;
    mapSizeEl.hidden = false;
    mapSizeRows.focus();
    mapSizeRows.select();
  }

  function closeResizeDialog() {
    mapSizeEl.hidden = true;
  }

  function applyMapSize() {
    const rows = clampMapSize(mapSizeRows.value, MAP_CONFIG.rows);
    const cols = clampMapSize(mapSizeCols.value, MAP_CONFIG.cols);
    mapSizeRows.value = rows;
    mapSizeCols.value = cols;
    closeResizeDialog();
    if (rows === MAP_CONFIG.rows && cols === MAP_CONFIG.cols) {
      setStatus('地图尺寸未变化', 'pause');
      return;
    }

    // 先按新尺寸保留重叠区域的内容，再同步配置并重绘画布
    MapModel.resize(cols, rows);
    MAP_CONFIG.cols = cols;
    MAP_CONFIG.rows = rows;
    Render.resize(View.zoom);
    clampView();
    applyView();

    // 尺寸变化后列车回到初始位置，避免停在已被裁掉的格子上
    Train.running = false;
    Train.jogRemain = 0;
    Train.odometer = 0;
    Train.facing = 1;
    spawnTrain();
    updateButtons();
    setStatus(`地图已调整为 ${cols} 列 × ${rows} 行`, 'run');
  }

  btnResize.addEventListener('click', openResizeDialog);

  mapSizeEl.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeResizeDialog();
  });

  mapSizeEl.querySelectorAll('.map-size__step').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.dataset.target === 'rows' ? mapSizeRows : mapSizeCols;
      const dir = Number(btn.dataset.dir) || 0;
      input.value = clampMapSize(Number(input.value) + dir, 1);
    });
  });

  [mapSizeRows, mapSizeCols].forEach((input) => {
    input.addEventListener('change', () => {
      input.value = clampMapSize(input.value, 1);
    });
  });

  mapSizeCancel.addEventListener('click', closeResizeDialog);
  mapSizeApply.addEventListener('click', applyMapSize);

  mapSizeEl.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeResizeDialog();
    else if (event.key === 'Enter') applyMapSize();
  });

  /* ---------- 主循环 ---------- */

  function update(dt) {
    const st = Train.state;
    const seg = getSegment(st.x, st.y, st.fromSide);

    // 脚下的轨道被改动后无法通行 → 停车
    if (!seg) {
      Sound.setMotion(0);
      if (Train.running) {
        Train.running = false;
        setStatus('当前格轨道已断开，火车停车', 'warn');
        updateButtons();
      }
      return;
    }

    // 同步格子内最新的路径信息
    st.toSide = seg.toSide;
    st.length = seg.length;
    if (st.dist > st.length) st.dist = st.length;

    let delta = 0;
    let speed = 0;
    if (Train.jogRemain > 0) {
      const step = Math.min(Train.jogRemain, MAP_CONFIG.train.jogSpeed * dt);
      Train.jogRemain -= step;
      delta = Train.jogDir * step;
      speed = MAP_CONFIG.train.jogSpeed;
    } else if (Train.running) {
      delta = getCurrentSpeed() * dt;
      speed = getCurrentSpeed();
    }

    // 音效跟随实际行驶速度
    Sound.setMotion(speed);

    if (delta) applyMove(delta);
  }

  function applyMove(delta) {
    Train.odometer += delta; // 带符号：后退会抵消，反复前后微调不会“耗掉”道岔锁闭
    const result = advance(Train.state, delta, true, Train.odometer, Train.trail);
    Train.state = result.state;

    if (result.blocked) {
      Train.jogRemain = 0;
      if (delta > 0) {
        Train.running = false;
        setStatus('前方没有轨道，火车停车', 'warn');
      } else {
        setStatus('后方没有轨道', 'warn');
      }
      updateButtons();
    }
  }

  let lastTime = 0;
  let elapsed = 0;

  function frame(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    update(dt);
    updateFollow(dt);
    Sound.update();
    Render.draw(Train, hover, elapsed);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
