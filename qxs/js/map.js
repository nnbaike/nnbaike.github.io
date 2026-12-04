/**
 * 地图与玩法配置
 * 调整格子尺寸、配色、火车速度、初始地图等，改这里即可
 */
const MAP_CONFIG = {
  cols: 15, // 网格列数
  rows: 25, // 网格行数
  cellSize: 38, // 单格像素尺寸
  padding: 12, // 画布内边距
  background: 'img/bg.png', // 地图背景图
  backgroundGrid: 25, // 背景图自带的网格行数（img/bg.png 为 801×1201，即 20 列 × 30 行）

  // 初始轨道：一个顺时针闭环轨道（圆角矩形，近似圆形）占用的格子范围
  // 在 20×30 网格中居中，左右各留 4 列、上下各留 10 行
  //        ┌──────┐
  //    ┌───┘      └───┐
  //    └───┐      ┌───┘
  //        └──────┘
  //initialTrack: { left: 4, right: 15, top: 10, bottom: 19 },
  //test
  initialTrack: {  },

  // 初始额外轨道：主闭环之外单独放置的轨道，格式 { x, y, type }
  // type 取值同 TRACK_TYPES 的键名；这里为火车初始位置所在的轨道
  initialExtraTracks: [
   { x: 3, y: 3, type: 'cw_dr' },
  { x: 4, y: 3, type: 'h' },
  { x: 5, y: 3, type: 'cw_ld' },
  { x: 6, y: 3, type: 'cw_dr' },
  { x: 7, y: 3, type: 'h' },
  { x: 8, y: 3, type: 'cw_ld' },
  { x: 9, y: 3, type: 'cw_dr' },
  { x: 10, y: 3, type: 'cw_ld' },
  { x: 11, y: 3, type: 'uturn' },
  { x: 2, y: 4, type: 'cw_dr' },
  { x: 3, y: 4, type: 'ccw_lu' },
  { x: 5, y: 4, type: 'ccw_ur' },
  { x: 6, y: 4, type: 'ccw_lu' },
  { x: 8, y: 4, type: 'ccw_ur' },
  { x: 9, y: 4, type: 'ccw_lu' },
  { x: 10, y: 4, type: 'ccw_ur' },
  { x: 11, y: 4, type: 'ccw_lu' },
  { x: 2, y: 5, type: 'v' },
  { x: 2, y: 6, type: 'v' },
  { x: 5, y: 6, type: 'sl_esw' },
  { x: 6, y: 6, type: 'cw_ld' },
  { x: 2, y: 7, type: 'sl_nse' },
  { x: 4, y: 7, type: 'sl_sne' },
  { x: 6, y: 7, type: 'j_n' },
  { x: 3, y: 8, type: 'sl_snw' },
  { x: 4, y: 8, type: 'sl_nse' },
  { x: 5, y: 8, type: 'diag_ne' },
  { x: 7, y: 8, type: 'alt_e' },
  { x: 8, y: 8, type: 'sl_wse' },
  { x: 3, y: 9, type: 'sl_nsw' },
  { x: 4, y: 9, type: 'sl_sne' },
  { x: 5, y: 9, type: 'j_nw' },
  { x: 6, y: 9, type: 'j_w' },
  { x: 9, y: 9, type: 'alt_e' },
  { x: 10, y: 9, type: 'sl_wse' },
  { x: 2, y: 10, type: 'sl_sne' },
  { x: 4, y: 10, type: 'v' },
  { x: 5, y: 10, type: 'v' },
  { x: 7, y: 10, type: 'sl_snw' },
  { x: 8, y: 10, type: 'sl_ene' },
  { x: 9, y: 10, type: 'sl_wsw' },
  { x: 11, y: 10, type: 'sl_snw' },
  { x: 2, y: 11, type: 'sl_nse' },
  { x: 4, y: 11, type: 'j_n' },
  { x: 5, y: 11, type: 'sl_nse' },
  { x: 6, y: 11, type: 'j_e' },
  { x: 7, y: 11, type: 'j_nwe' },
  { x: 8, y: 11, type: 'j_ne' },
  { x: 11, y: 11, type: 'v' },
  { x: 3, y: 12, type: 'alt_s' },
  { x: 5, y: 12, type: 'alt_s' },
  { x: 6, y: 12, type: 'sl_enw' },
  { x: 7, y: 12, type: 'sl_wse' },
  { x: 8, y: 12, type: 'sl_nsw' },
  { x: 11, y: 12, type: 'v' },
  { x: 3, y: 13, type: 'sl_nse' },
  { x: 5, y: 13, type: 'v' },
  { x: 8, y: 13, type: 'j_nw' },
  { x: 9, y: 13, type: 'sl_wse' },
  { x: 11, y: 13, type: 'v' },
  { x: 4, y: 14, type: 'j_nw' },
  { x: 5, y: 14, type: 'j_nwe' },
  { x: 6, y: 14, type: 'sl_wse' },
  { x: 8, y: 14, type: 'sl_nsw' },
  { x: 10, y: 14, type: 'sl_snw' },
  { x: 11, y: 14, type: 'v' },
  { x: 12, y: 14, type: 'uturn' },
  { x: 13, y: 14, type: 'sl_wsw' },
  { x: 4, y: 15, type: 'v' },
  { x: 7, y: 15, type: 'j_s' },
  { x: 9, y: 15, type: 'sl_esw' },
  { x: 10, y: 15, type: 'cross' },
  { x: 11, y: 15, type: 'j_nwe' },
  { x: 12, y: 15, type: 'sl_wne' },
  { x: 4, y: 16, type: 'sl_nse' },
  { x: 7, y: 16, type: 'j_n' },
  { x: 8, y: 16, type: 'sl_esw' },
  { x: 9, y: 16, type: 'sl_wnw' },
  { x: 10, y: 16, type: 'ccw_ur' },
  { x: 11, y: 16, type: 'cw_ld' },
  { x: 5, y: 17, type: 'alt_e' },
  { x: 6, y: 17, type: 'alt_w' },
  { x: 11, y: 17, type: 'uturn' },
  { x: 4, y: 18, type: 'diag_ne' },
  { x: 7, y: 18, type: 'sl_snw' },
  { x: 3, y: 19, type: 'sl_sne' },
  { x: 7, y: 19, type: 'v' },
  { x: 3, y: 20, type: 'uturn' },
  { x: 7, y: 20, type: 'sl_nsw' },
  { x: 6, y: 21, type: 'diag_ne' },
  { x: 5, y: 22, type: 'diag_ne' },
  { x: 3, y: 23, type: 'uturn' },
  { x: 4, y: 23, type: 'sl_wne' }
  
 /*{ x: 8, y: 0, type: 'uturn' },
    { x: 8, y: 1, type: 'j_se' },
    { x: 7, y: 1, type: 'h' },
    { x: 6, y: 1, type: 'ccw_rd' },
    { x: 9, y: 2, type: 'sl_snw' },
    { x: 9, y: 3, type: 'cw_ul' },
    { x: 8, y: 3, type: 'ccw_rd' },
	
    { x: 8, y: 4, type: 'v' },
    { x: 8, y: 5, type: 'v' },
    { x: 8, y: 6, type: 'cw_ul' },
    { x: 7, y: 6, type: 'sl_ese' },
    { x: 8, y: 7, type: 'sl_wnw' },
    { x: 7, y: 7, type: 'h' },
    { x: 6, y: 7, type: 'ccw_rd' },
    { x: 6, y: 8, type: 'sl_nsw' },
    { x: 5, y: 9, type: 'sl_wne' },
    { x: 4, y: 9, type: 'sl_enw' },
    { x: 3, y: 8, type: 'sl_wse' },
    { x: 2, y: 8, type: 'h' },
    { x: 1, y: 8, type: 'cw_ru' },
    { x: 1, y: 7, type: 'sl_sne' },
    { x: 2, y: 6, type: 'sl_wsw' },
    { x: 1, y: 6, type: 'cw_ru' },
    { x: 1, y: 5, type: 'alt_s' },
    { x: 2, y: 4, type: 'sl_esw' },
    { x: 3, y: 4, type: 'ccw_lu' },
    { x: 3, y: 3, type: 'sl_snw' }, // 两个交替轨道的分支都汇入此格，缺了它列车会在此断轨
	
	
	
    { x: 0, y: 4, type: 'sl_nse' },
    { x: 0, y: 3, type: 'cw_dr' },
    { x: 1, y: 3, type: 'sl_wne' },
    { x: 2, y: 2, type: 'alt_n' },
    { x: 2, y: 1, type: 'cw_ld' },
    { x: 1, y: 1, type: 'h' },
 { x: 0, y: 1, type: 'uturn' },
 
 
 { x: 3, y: 3, type: 'j_nw' },
 { x: 4, y: 3, type: 'ccw_lu' },
 { x: 4, y: 2, type: 'cw_dr' },
 { x: 5, y: 2, type: 'h' },
 { x: 6, y: 2, type: 'ccw_lu' },*/
 
	
	
	
  ],
  /*
  h: { links: [['W', 'E']], shape: 'straight', label: '横行轨道' },
  cw_dr: { links: [['S', 'E']], shape: 'curve', label: '顺时针 下→右' },
  cw_ld: { links: [['W', 'S']], shape: 'curve', label: '顺时针 左→下' },
  cw_ul: { links: [['N', 'W']], shape: 'curve', label: '顺时针 上→左' },
  cw_ru: { links: [['E', 'N']], shape: 'curve', label: '顺时针 右→上' },
  ccw_dl: { links: [['S', 'W']], shape: 'curve', label: '逆时针 下→左' },
  ccw_rd: { links: [['E', 'S']], shape: 'curve', label: '逆时针 右→下' },
  ccw_ur: { links: [['N', 'E']], shape: 'curve', label: '逆时针 上→右' },
  ccw_lu: { links: [['W', 'N']], shape: 'curve', label: '逆时针 左→上' },
  v: { links: [['N', 'S']], shape: 'straight', label: '竖行轨道' },

  // 十字与斜向直轨
  cross: { links: [['N', 'S'], ['E', 'W']], shape: 'straight', label: '十字轨道' },
  diag_ne: { links: [['SW', 'NE']], shape: 'straight', label: '斜轨道 左下→右上' },
  diag_nw: { links: [['SE', 'NW']], shape: 'straight', label: '斜轨道 右下→左上' },
  x_cross: { links: [['SW', 'NE'], ['SE', 'NW']], shape: 'straight', label: '斜十字轨道' },

  // 横斜轨道：直边端点与格子斜角相连
  sl_enw: { links: [['E', 'NW']], shape: 'slant', label: '横斜轨道 右→左上' },
  sl_wne: { links: [['W', 'NE']], shape: 'slant', label: '横斜轨道 左→右上' },
  sl_wse: { links: [['W', 'SE']], shape: 'slant', label: '横斜轨道 左→右下' },
  sl_esw: { links: [['E', 'SW']], shape: 'slant', label: '横斜轨道 右→左下' },
  sl_snw: { links: [['S', 'NW']], shape: 'slant', label: '横斜轨道 下→左上' },
  sl_sne: { links: [['S', 'NE']], shape: 'slant', label: '横斜轨道 下→右上' },
  sl_nse: { links: [['N', 'SE']], shape: 'slant', label: '横斜轨道 上→右下' },
  sl_nsw: { links: [['N', 'SW']], shape: 'slant', label: '横斜轨道 上→左下' },
  sl_ese: { links: [['E', 'SE']], shape: 'slant', label: '横斜轨道 右→右下' },
  sl_ene: { links: [['E', 'NE']], shape: 'slant', label: '横斜轨道 右→右上' },
  sl_wnw: { links: [['W', 'NW']], shape: 'slant', label: '横斜轨道 左→左上' },
  sl_wsw: { links: [['W', 'SW']], shape: 'slant', label: '横斜轨道 左→左下' },

  // 掉头轨道：四个方向都可驶入，进格后原路返回
  uturn: {
    links: [['N', 'N'], ['E', 'E'], ['S', 'S'], ['W', 'W']],
    shape: 'uturn',
    label: '掉头轨道'
  },

  // 三通轨道：一个端点分叉连另外两个端点（从分叉端驶入时默认走第一条）
  j_n: { links: [['N', 'SW'], ['N', 'SE']], shape: 'slant', label: '三通 上→左下+右下' },
  j_nwe: { links: [['N', 'E'], ['N', 'W']], shape: 'curve', label: '三通 上→右+左' },
  j_s: { links: [['S', 'NE'], ['S', 'NW']], shape: 'slant', label: '三通 下→右上+左上' },
  j_w: { links: [['W', 'NE'], ['W', 'SE']], shape: 'slant', label: '三通 左→右上+右下' },
  j_e: { links: [['E', 'SW'], ['E', 'NW']], shape: 'slant', label: '三通 右→左下+左上' },
  j_sw: { links: [['SW', 'N'], ['SW', 'E']], shape: 'slant', label: '三通 左下→上+右' },
  j_se: { links: [['SE', 'N'], ['SE', 'W']], shape: 'slant', label: '三通 右下→上+左' },
  j_ne: { links: [['NE', 'W'], ['NE', 'S']], shape: 'slant', label: '三通 右上→左+下' },
  j_nw: { links: [['NW', 'E'], ['NW', 'S']], shape: 'slant', label: '三通 左上→右+下' },

  // 交替轨道：每次驶入时在两个分支间轮流切换（奇数次走第一条，偶数次走第二条）
  alt_w: { links: [['W', 'NE'], ['W', 'SE']], shape: 'slant', alternate: true, label: '交替 左→右上/右下' },
  alt_e: { links: [['E', 'NW'], ['E', 'SW']], shape: 'slant', alternate: true, label: '交替 右→左上/左下' },
  alt_n: { links: [['N', 'SW'], ['N', 'SE']], shape: 'slant', alternate: true, label: '交替 上→左下/右下' },
  alt_s: { links: [['S', 'NW'], ['S', 'NE']], shape: 'slant', alternate: true, label: '交替 下→左上/右上' }*/
  train: {
    speeds: [48, 100, 200, 380, 580], // 5 挡速度（像素/秒）
    defaultSpeedIndex: 1, // 默认挡位（0 起算，2 即第 3 挡）
    jogSpeed: 260, // 手动前进 / 后退速度（像素/秒）
    maxJogCells: 3, // 连续点击前进 / 后退最多叠加的格数
    length: 210, // 整列火车长度（像素），用于交替道岔的锁闭距离
    // 初始位置：格子 (5,5) 的 cw_ld 轨道，从左（W）驶入、向下（S）驶出，t 为格内进度 “N”
    spawn: { x: 3, y: 3, fromSide: 'S', t: 1 },
	
    loco: { length: 34, width: 17 },
    wagons: [
      { length: 27, width: 15, offset: 38 },
      { length: 27, width: 15, offset: 70 },
      { length: 27, width: 15, offset: 102 },
      { length: 27, width: 15, offset: 134 },
      //{ length: 27, width: 15, offset: 166 }
    ]
  },

  // 行驶音效：全部由 Web Audio 实时合成，不依赖音频素材
  sound: {
    volume: 0.45, // 总音量
    referenceSpeed: 180, // 速度归一化上限（即最高挡速度）

    // 车轮过轨缝：一节车厢经过时连续 4 声「咔嗒-咔嗒」
    clackInterval: [0.72, 0.3], // 每节车厢经过的周期（秒）：速度最慢 → 最快
    clackGain: [0.16, 0.3], // 撞击声强度：速度最慢 → 最快

    rumbleHz: [130, 340], // 低频隆隆声的低通截止频率：最慢 → 最快
    rumbleGain: [0.1, 0.2], // 隆隆声音量：最慢 → 最快
    bodyHz: 82, // 车厢共鸣的带通中心频率
    bodyGain: [0.015, 0.04], // 车厢共鸣音量：最慢 → 最快

    hissHz: [4800, 7000], // 钢轨高频摩擦声的高通频率：最慢 → 最快
    hissGain: [0.005, 0.022], // 高频摩擦声音量：最慢 → 最快

    swayHz: 0.55, // 车身轻微起伏的频率（Hz）
    swayDepth: 0.012, // 车身起伏对隆隆声音量的调制深度

    // 轨道放置 / 移除（点击格子选择轨道时触发）
    place: {
      volume: 0.5 // 放置音量
    }
  },

  // 格子文字（双击格子编辑）
  label: {
    defaultColor: '#17324f',
    colors: ['#17324f', '#b91c1c', '#15803d', '#1d4ed8', '#7c3aed', '#111827', '#ffffff'],
    sizes: { s: 0.78, m: 1, l: 1.35 }, // 小 / 中 / 大（相对字号系数）
    defaultSize: 'm',
    // 格子背景颜色（双击格子可设置）
    bgColors: [
      { name: '白', color: '#ffffff' },
      { name: '黑', color: '#000000' },
      { name: '红', color: '#e53935' },
      { name: '黄', color: '#fdd835' },
      { name: '蓝', color: '#1e88e5' },
      { name: '绿', color: '#43a047' },
      { name: '紫蓝', color: '#6a5acd' },
      { name: '橙', color: '#fb8c00' },
      { name: '紫红', color: '#c2185b' },
      { name: '紫', color: '#8e24aa' },
      { name: '褐', color: '#795548' },
      { name: '灰', color: '#9e9e9e' },
      { name: '深灰', color: '#616161' },
      { name: '浅蓝', color: '#90caf9' },
      { name: '深蓝', color: '#1a237e' },
      { name: '浅绿', color: '#a5d6a7' },
      { name: '深绿', color: '#1b5e20' },
      { name: '浅红', color: '#ef9a9a' },
      { name: '深红', color: '#b71c1c' },
      { name: '玫红', color: '#b60d5f' }
    ]
  },

  // 格子图片（双击格子可设置），图片来自 pic 文件夹
  // layer：'front' 图片盖在火车上方（火车从格子底部穿过）；'back' 图片垫在火车下方（火车压过格子）
  cellImage: {
    defaultLayer: 'front',
    // 双击格子时可选的图片
    options: [
      { name: '图片 0', src: 'pic/game0.png' },
      { name: '图片 1', src: 'pic/game1.png' },
      { name: '图片 2', src: 'pic/game2.png' },
      { name: '图片 3', src: 'pic/game3.png' },
      { name: '图片 4', src: 'pic/game4.png' }
    ],
    // 初始格子图片：x 为 1 起的列号，y 为行号（与 INITIAL_LABELS 一致）
    initial: [
      // { x: 1, y: 1, src: 'pic/game0.png', layer: 'front' }
    ]
  },

  // 地图缩放与拖动：控制区的「放大 / 缩小」按钮和鼠标拖拽都会用到
  view: {
    zoomMin: 0.6, // 最小缩放倍数
    zoomMax: 3, // 最大缩放倍数
    zoomStep: 0.25, // 每次点击放大 / 缩小的幅度
    initialZoom: 1, // 初始缩放倍数
    followSmoothing: 6 // 跟随模式平滑系数：越大跟得越紧（0 为不跟随）
  },

  // 配色主题：填下方 THEME_PRESETS 里的键名（dark / light / ocean / forest）
  // 想新增主题时，在 THEME_PRESETS 中按同样结构追加一套即可
  themeName: 'light'
};

/**
 * 配色主题预设
 * theme：画布配色（地面、格子、轨道、火车、格子文字）
 * ui：页面外壳配色，启动时写入 CSS 变量（变量名见 style.css）
 */
const THEME_PRESETS = {
  // 深灰（默认）：现有深色配色
  dark: {
    theme: {
      useBackground: true, // 是否使用 img/bg.png 作为画布背景
      groundTop: '#141b27',
      groundBottom: '#0a0e15',
      cellA: '#141a24',
      cellB: '#161d29',
      hoverFill: 'rgba(64, 170, 255, 0.18)',
      hoverStroke: 'rgba(28, 128, 220, 0.85)',
      ballast: '#2a3242',
      sleeper: '#5c6c88',
      rail: '#cfdcf2',
      altOn: '#3ddc84', // 交替轨道：当前可通行分支
      altOff: '#e2564a', // 交替轨道：当前不可通行分支
      altOnBallast: '#1b3a2b',
      altOffBallast: '#3a2320',
      labelText: '#17324f',

      loco: {
        light: '#ffffff',
        mid: '#f3f6fa',
        dark: '#d2dbe8',
        window: '#4a6b8f',
        stripe: '#aebccf'
      },
      wagon: {
        light: '#ffffff',
        mid: '#f0f4fa',
        dark: '#cfd8e6',
        window: '#5b7fa6'
      }
    },
    ui: {
      pageBg: 'radial-gradient(1100px 700px at 50% -15%, #1d2b45 0%, #0a0e15 62%), #080b11',
      text: '#e6edf7',
      muted: '#7f8ea8',
      panelBg: 'linear-gradient(180deg, rgba(28, 38, 56, 0.96) 0%, rgba(14, 19, 28, 0.98) 100%)',
      panelBorder: 'rgba(122, 168, 255, 0.14)',
      stageBg: '#0d1117',
      accent: '#4dd4ac',
      accentGlow: 'rgba(77, 212, 172, 0.9)',
      accentGradient: 'linear-gradient(180deg, #6ee7bd, #3fbd96)',
      accentGradientHover: 'linear-gradient(180deg, #84f0c9, #4acc9f)',
      onAccent: '#072019',
      accentBorder: 'rgba(77, 212, 172, 0.5)',
      accentShadow: 'rgba(63, 189, 150, 0.28)',
      divider: 'rgba(133, 176, 255, 0.18)',
      btnText: '#d6e3f7',
      btnBorder: 'rgba(133, 176, 255, 0.22)',
      btnBg: 'linear-gradient(180deg, rgba(50, 63, 86, 0.95), rgba(33, 43, 61, 0.95))',
      btnBgHover: 'linear-gradient(180deg, rgba(64, 80, 108, 0.98), rgba(41, 53, 74, 0.98))',
      fieldBg: 'rgba(120, 160, 220, 0.06)',
      fieldBorder: 'rgba(120, 160, 220, 0.12)',
      fieldText: '#9fb3cf',
      popupBg: 'rgba(16, 22, 32, 0.97)',
      popupBorder: 'rgba(122, 168, 255, 0.24)',
      popupText: '#8fa3bf',
      inputBg: 'rgba(255, 255, 255, 0.06)',
      inputBorder: 'rgba(122, 168, 255, 0.28)',
      inputText: '#e6f0ff',
      chipBg: 'rgba(255, 255, 255, 0.05)',
      chipText: '#cfe0f5',
      chipHoverBg: 'rgba(96, 200, 255, 0.16)',
      chipActiveBg: 'rgba(96, 200, 255, 0.22)',
      pickerHoverBg: 'rgba(96, 200, 255, 0.18)',
      pickerHoverBorder: 'rgba(96, 200, 255, 0.65)',
      pickerActive: '#4fd1c5',
      pickerActiveBg: 'rgba(79, 209, 197, 0.18)',
      speedOnGradient: 'linear-gradient(180deg, #7bf0c8, #3fbd96)'
    }
  },

  // 浅色：白底纸张风格
  light: {
    theme: {
      //useBackground: false,
	  useBackground: true,
      groundTop: '#f4f7fb',
      groundBottom: '#e2e8f2',
      cellA: '#f7fafc',
      cellB: '#eef3f9',
      hoverFill: 'rgba(20, 120, 220, 0.12)',
      hoverStroke: 'rgba(20, 110, 200, 0.8)',
      ballast: '#c9d3e2',
      sleeper: '#93a2b8',
      rail: '#4a5a72',
      altOn: '#1f9d63',
      altOff: '#d2463a',
      altOnBallast: '#d8efe3',
      altOffBallast: '#f6dcd8',
      labelText: '#17324f',

      loco: {
        light: '#ffffff',
        mid: '#eef2f7',
        dark: '#d3dbe6',
        window: '#5b7fa6',
        stripe: '#9fb0c6'
      },
      wagon: {
        light: '#ffffff',
        mid: '#eff3f8',
        dark: '#d5dde8',
        window: '#6b8bab'
      }
    },
    ui: {
      pageBg: 'radial-gradient(1100px 700px at 50% -15%, #ffffff 0%, #e8eef7 62%), #dfe6f0',
      text: '#1c2533',
      muted: '#66748c',
      panelBg: 'linear-gradient(180deg, #ffffff 0%, #f3f6fb 100%)',
      panelBorder: 'rgba(60, 90, 140, 0.16)',
      stageBg: '#e6ecf5',
      accent: '#2f9e7a',
      accentGlow: 'rgba(47, 158, 122, 0.55)',
      accentGradient: 'linear-gradient(180deg, #5fd3ac, #2f9e7a)',
      accentGradientHover: 'linear-gradient(180deg, #74e0ba, #37ad85)',
      onAccent: '#04211a',
      accentBorder: 'rgba(47, 158, 122, 0.55)',
      accentShadow: 'rgba(47, 158, 122, 0.28)',
      divider: 'rgba(60, 90, 140, 0.18)',
      btnText: '#31405a',
      btnBorder: 'rgba(60, 90, 140, 0.22)',
      btnBg: 'linear-gradient(180deg, #ffffff, #edf2f9)',
      btnBgHover: 'linear-gradient(180deg, #ffffff, #e2eaf5)',
      fieldBg: 'rgba(60, 90, 140, 0.07)',
      fieldBorder: 'rgba(60, 90, 140, 0.14)',
      fieldText: '#4a5b76',
      popupBg: 'rgba(255, 255, 255, 0.98)',
      popupBorder: 'rgba(60, 90, 140, 0.22)',
      popupText: '#66748c',
      inputBg: '#ffffff',
      inputBorder: 'rgba(60, 90, 140, 0.3)',
      inputText: '#1c2533',
      chipBg: 'rgba(60, 90, 140, 0.06)',
      chipText: '#31405a',
      chipHoverBg: 'rgba(60, 150, 220, 0.14)',
      chipActiveBg: 'rgba(60, 150, 220, 0.2)',
      pickerHoverBg: 'rgba(60, 150, 220, 0.14)',
      pickerHoverBorder: 'rgba(40, 130, 210, 0.6)',
      pickerActive: '#1f9d7a',
      pickerActiveBg: 'rgba(31, 157, 122, 0.16)',
      speedOnGradient: 'linear-gradient(180deg, #5fd3ac, #2f9e7a)'
    }
  },

  // 海洋：深蓝 + 青色
  ocean: {
    theme: {
      useBackground: true,
      groundTop: '#0d2438',
      groundBottom: '#061423',
      cellA: '#0e2233',
      cellB: '#102838',
      hoverFill: 'rgba(64, 220, 255, 0.16)',
      hoverStroke: 'rgba(45, 200, 235, 0.85)',
      ballast: '#17405a',
      sleeper: '#4a86a8',
      rail: '#bfe9ff',
      altOn: '#43e0b8',
      altOff: '#ff7a63',
      altOnBallast: '#0f3b38',
      altOffBallast: '#3d211c',
      labelText: '#0b2b3f',

      loco: {
        light: '#ffffff',
        mid: '#dff6ff',
        dark: '#a9d8ea',
        window: '#2f6d8f',
        stripe: '#8ed0e8'
      },
      wagon: {
        light: '#ffffff',
        mid: '#e2f5fc',
        dark: '#b6dced',
        window: '#3d7fa0'
      }
    },
    ui: {
      pageBg: 'radial-gradient(1100px 700px at 50% -15%, #123a57 0%, #061423 62%), #04101c',
      text: '#e3f5ff',
      muted: '#84a9c4',
      panelBg: 'linear-gradient(180deg, rgba(14, 45, 66, 0.96) 0%, rgba(5, 18, 30, 0.98) 100%)',
      panelBorder: 'rgba(90, 200, 255, 0.16)',
      stageBg: '#071a29',
      accent: '#3fd0e8',
      accentGlow: 'rgba(63, 208, 232, 0.85)',
      accentGradient: 'linear-gradient(180deg, #6fe6f7, #2aa9c4)',
      accentGradientHover: 'linear-gradient(180deg, #8cf0ff, #34bdd9)',
      onAccent: '#04212a',
      accentBorder: 'rgba(63, 208, 232, 0.5)',
      accentShadow: 'rgba(42, 169, 196, 0.3)',
      divider: 'rgba(90, 180, 230, 0.2)',
      btnText: '#d4ecfa',
      btnBorder: 'rgba(90, 180, 230, 0.24)',
      btnBg: 'linear-gradient(180deg, rgba(28, 68, 94, 0.95), rgba(16, 44, 64, 0.95))',
      btnBgHover: 'linear-gradient(180deg, rgba(38, 88, 120, 0.98), rgba(22, 56, 80, 0.98))',
      fieldBg: 'rgba(90, 180, 230, 0.07)',
      fieldBorder: 'rgba(90, 180, 230, 0.16)',
      fieldText: '#9fc6dd',
      popupBg: 'rgba(7, 24, 37, 0.97)',
      popupBorder: 'rgba(90, 200, 255, 0.26)',
      popupText: '#8fb6cd',
      inputBg: 'rgba(255, 255, 255, 0.06)',
      inputBorder: 'rgba(90, 200, 255, 0.3)',
      inputText: '#e3f5ff',
      chipBg: 'rgba(255, 255, 255, 0.05)',
      chipText: '#cfe9f7',
      chipHoverBg: 'rgba(80, 210, 255, 0.16)',
      chipActiveBg: 'rgba(80, 210, 255, 0.22)',
      pickerHoverBg: 'rgba(80, 210, 255, 0.18)',
      pickerHoverBorder: 'rgba(80, 210, 255, 0.65)',
      pickerActive: '#3fd0e8',
      pickerActiveBg: 'rgba(63, 208, 232, 0.18)',
      speedOnGradient: 'linear-gradient(180deg, #7ff0fd, #3fc4dc)'
    }
  },

  // 森林：深绿 + 草绿
  forest: {
    theme: {
      useBackground: true,
      groundTop: '#0f2018',
      groundBottom: '#07110c',
      cellA: '#10251a',
      cellB: '#122a1d',
      hoverFill: 'rgba(120, 235, 150, 0.16)',
      hoverStroke: 'rgba(90, 205, 130, 0.85)',
      ballast: '#24402e',
      sleeper: '#5d8569',
      rail: '#d6efd9',
      altOn: '#59e08a',
      altOff: '#e2685a',
      altOnBallast: '#1a3524',
      altOffBallast: '#3a211d',
      labelText: '#12301f',

      loco: {
        light: '#ffffff',
        mid: '#f0faf2',
        dark: '#cfe6d5',
        window: '#3f7a58',
        stripe: '#a9cdb4'
      },
      wagon: {
        light: '#ffffff',
        mid: '#eefaf1',
        dark: '#c9e3d0',
        window: '#4a8664'
      }
    },
    ui: {
      pageBg: 'radial-gradient(1100px 700px at 50% -15%, #1d3b2a 0%, #07130c 62%), #050e08',
      text: '#e4f3e8',
      muted: '#86a893',
      panelBg: 'linear-gradient(180deg, rgba(24, 50, 36, 0.96) 0%, rgba(8, 20, 13, 0.98) 100%)',
      panelBorder: 'rgba(110, 220, 150, 0.14)',
      stageBg: '#0a1a11',
      accent: '#4fce7e',
      accentGlow: 'rgba(79, 206, 126, 0.85)',
      accentGradient: 'linear-gradient(180deg, #7fe6a4, #3aa862)',
      accentGradientHover: 'linear-gradient(180deg, #95f0b6, #44bb70)',
      onAccent: '#052012',
      accentBorder: 'rgba(79, 206, 126, 0.5)',
      accentShadow: 'rgba(58, 168, 98, 0.3)',
      divider: 'rgba(110, 200, 150, 0.18)',
      btnText: '#d6ecdd',
      btnBorder: 'rgba(110, 200, 150, 0.22)',
      btnBg: 'linear-gradient(180deg, rgba(40, 72, 52, 0.95), rgba(24, 46, 32, 0.95))',
      btnBgHover: 'linear-gradient(180deg, rgba(52, 90, 65, 0.98), rgba(30, 58, 40, 0.98))',
      fieldBg: 'rgba(110, 200, 150, 0.07)',
      fieldBorder: 'rgba(110, 200, 150, 0.14)',
      fieldText: '#a3c4ae',
      popupBg: 'rgba(12, 28, 18, 0.97)',
      popupBorder: 'rgba(110, 220, 150, 0.24)',
      popupText: '#8fae98',
      inputBg: 'rgba(255, 255, 255, 0.06)',
      inputBorder: 'rgba(110, 220, 150, 0.28)',
      inputText: '#e4f3e8',
      chipBg: 'rgba(255, 255, 255, 0.05)',
      chipText: '#d0e8d8',
      chipHoverBg: 'rgba(110, 230, 150, 0.16)',
      chipActiveBg: 'rgba(110, 230, 150, 0.22)',
      pickerHoverBg: 'rgba(110, 230, 150, 0.18)',
      pickerHoverBorder: 'rgba(110, 230, 150, 0.65)',
      pickerActive: '#4fce7e',
      pickerActiveBg: 'rgba(79, 206, 126, 0.18)',
      speedOnGradient: 'linear-gradient(180deg, #8ef0b4, #44bb70)'
    }
  }
};

/** 按 themeName 选定主题；键名无效时回退到 dark */
const ACTIVE_THEME_PRESET = THEME_PRESETS[MAP_CONFIG.themeName] || THEME_PRESETS.dark;
MAP_CONFIG.theme = ACTIVE_THEME_PRESET.theme;
MAP_CONFIG.themeUi = ACTIVE_THEME_PRESET.ui;

/** 方向向量（4 个正向 + 4 个斜向） */
const DIR_VEC = {
  N: { x: 0, y: -1 },
  NE: { x: 1, y: -1 },
  E: { x: 1, y: 0 },
  SE: { x: 1, y: 1 },
  S: { x: 0, y: 1 },
  SW: { x: -1, y: 1 },
  W: { x: -1, y: 0 },
  NW: { x: -1, y: -1 }
};

/** 相反方向 */
const OPPOSITE = {
  N: 'S', NE: 'SW', E: 'W', SE: 'NW',
  S: 'N', SW: 'NE', W: 'E', NW: 'SE'
};

/**
 * 轨道类型定义
 * links：该轨道连通的若干组端点，如 [['W','E']] 表示左右贯通；
 *        十字轨道为 [['N','S'],['E','W']]，两条线在格内交叉互不转弯。
 *        N/E/S/W 表示格子四边中点，NE/SE/SW/NW 表示格子四角。
 * shape：straight 直线 / curve 四分之一圆弧 / slant 直边与斜角之间的平滑曲线 /
 *        uturn 掉头（驶入后原路返回）
 * label：状态栏显示的名字
 */
const TRACK_TYPES = {
  h: { links: [['W', 'E']], shape: 'straight', label: '横行轨道' },
  cw_dr: { links: [['S', 'E']], shape: 'curve', label: '顺时针 下→右' },
  cw_ld: { links: [['W', 'S']], shape: 'curve', label: '顺时针 左→下' },
  cw_ul: { links: [['N', 'W']], shape: 'curve', label: '顺时针 上→左' },
  cw_ru: { links: [['E', 'N']], shape: 'curve', label: '顺时针 右→上' },
  ccw_dl: { links: [['S', 'W']], shape: 'curve', label: '逆时针 下→左' },
  ccw_rd: { links: [['E', 'S']], shape: 'curve', label: '逆时针 右→下' },
  ccw_ur: { links: [['N', 'E']], shape: 'curve', label: '逆时针 上→右' },
  ccw_lu: { links: [['W', 'N']], shape: 'curve', label: '逆时针 左→上' },
  v: { links: [['N', 'S']], shape: 'straight', label: '竖行轨道' },

  // 十字与斜向直轨
  cross: { links: [['N', 'S'], ['E', 'W']], shape: 'straight', label: '十字轨道' },
  diag_ne: { links: [['SW', 'NE']], shape: 'straight', label: '斜轨道 左下→右上' },
  diag_nw: { links: [['SE', 'NW']], shape: 'straight', label: '斜轨道 右下→左上' },
  x_cross: { links: [['SW', 'NE'], ['SE', 'NW']], shape: 'straight', label: '斜十字轨道' },

  // 横斜轨道：直边端点与格子斜角相连
  sl_enw: { links: [['E', 'NW']], shape: 'slant', label: '横斜轨道 右→左上' },
  sl_wne: { links: [['W', 'NE']], shape: 'slant', label: '横斜轨道 左→右上' },
  sl_wse: { links: [['W', 'SE']], shape: 'slant', label: '横斜轨道 左→右下' },
  sl_esw: { links: [['E', 'SW']], shape: 'slant', label: '横斜轨道 右→左下' },
  sl_snw: { links: [['S', 'NW']], shape: 'slant', label: '横斜轨道 下→左上' },
  sl_sne: { links: [['S', 'NE']], shape: 'slant', label: '横斜轨道 下→右上' },
  sl_nse: { links: [['N', 'SE']], shape: 'slant', label: '横斜轨道 上→右下' },
  sl_nsw: { links: [['N', 'SW']], shape: 'slant', label: '横斜轨道 上→左下' },
  sl_ese: { links: [['E', 'SE']], shape: 'slant', label: '横斜轨道 右→右下' },
  sl_ene: { links: [['E', 'NE']], shape: 'slant', label: '横斜轨道 右→右上' },
  sl_wnw: { links: [['W', 'NW']], shape: 'slant', label: '横斜轨道 左→左上' },
  sl_wsw: { links: [['W', 'SW']], shape: 'slant', label: '横斜轨道 左→左下' },

  // 掉头轨道：四个方向都可驶入，进格后原路返回
  uturn: {
    links: [['N', 'N'], ['E', 'E'], ['S', 'S'], ['W', 'W']],
    shape: 'uturn',
    label: '掉头轨道'
  },

  // 三通轨道：一个端点分叉连另外两个端点（从分叉端驶入时默认走第一条）
  j_n: { links: [['N', 'SW'], ['N', 'SE']], shape: 'slant', label: '三通 上→左下+右下' },
  j_nwe: { links: [['N', 'E'], ['N', 'W']], shape: 'curve', label: '三通 上→右+左' },
  j_s: { links: [['S', 'NE'], ['S', 'NW']], shape: 'slant', label: '三通 下→右上+左上' },
  j_w: { links: [['W', 'NE'], ['W', 'SE']], shape: 'slant', label: '三通 左→右上+右下' },
  j_e: { links: [['E', 'SW'], ['E', 'NW']], shape: 'slant', label: '三通 右→左下+左上' },
  j_sw: { links: [['SW', 'N'], ['SW', 'E']], shape: 'slant', label: '三通 左下→上+右' },
  j_se: { links: [['SE', 'N'], ['SE', 'W']], shape: 'slant', label: '三通 右下→上+左' },
  j_ne: { links: [['NE', 'W'], ['NE', 'S']], shape: 'slant', label: '三通 右上→左+下' },
  j_nw: { links: [['NW', 'E'], ['NW', 'S']], shape: 'slant', label: '三通 左上→右+下' },

  // 交替轨道：每次驶入时在两个分支间轮流切换（奇数次走第一条，偶数次走第二条）
  alt_w: { links: [['W', 'NE'], ['W', 'SE']], shape: 'slant', alternate: true, label: '交替 左→右上/右下' },
  alt_e: { links: [['E', 'NW'], ['E', 'SW']], shape: 'slant', alternate: true, label: '交替 右→左上/左下' },
  alt_n: { links: [['N', 'SW'], ['N', 'SE']], shape: 'slant', alternate: true, label: '交替 上→左下/右下' },
  alt_s: { links: [['S', 'NW'], ['S', 'NE']], shape: 'slant', alternate: true, label: '交替 下→左上/右上' }
};

/** 点击格子时依次切换的类型顺序 */
const TRACK_ORDER = [
  'h', 'cw_dr', 'cw_ld', 'cw_ul', 'cw_ru', 'ccw_dl', 'ccw_rd', 'ccw_ur', 'ccw_lu', 'v',
  'cross', 'diag_ne', 'diag_nw',
  'sl_enw', 'sl_wne', 'sl_wse', 'sl_esw', 'sl_snw', 'sl_sne', 'sl_nse', 'sl_nsw',
  'sl_ese', 'sl_ene', 'sl_wnw', 'sl_wsw',
  'x_cross', 'uturn',
  'j_n', 'j_nwe', 'j_s', 'j_w', 'j_e', 'j_sw', 'j_se', 'j_ne', 'j_nw',
  'alt_w', 'alt_e', 'alt_n', 'alt_s'
];

/**
 * 初始格子文字与配色（列 x / 行 y）
 * text：文字内容；color：字体颜色；bg：格子背景颜色（null 表示不设置）
 */
const INITIAL_LABELS = [ 
  /*
  { x: 1, y: 0, text: '乌鲁\n木齐', bold: true, color: '#17324f', bg: '' },
  { x: 2, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 0, text: '黑龙\n江', bold: true, color: '#17324f', bg: '' },
  { x: 11, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 0, text: '', bold: true, color: '#17324f', bg: null },
  

  { x: 1, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 1, text: '呼和\n浩特', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 1, text: '长    \n春    ', bold: true, color: '#17324f', bg: '' },
  { x: 11, y: 1, text: '', bold: true, color: '#FFFFFF', bg: '' },
  { x: 12, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 1, text: '', bold: true, color: '#17324f', bg: null },
  
 
  { x: 1, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 2, text: '西宁', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 2, text: '银川', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 2, text: '北京', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 2, text: '沈阳', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 2, text: '', bold: true, color: '#17324f', bg: '' },
  { x: 11, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 2, text: '', bold: true, color: '#17324f', bg: null },
  
    { x: 1, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 3, text: '兰州', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 3, text: '太原', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 3, text: '石家\n庄', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 3, text: '天津', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 3, text: '', bold: true, color: '#ffffff', bg: '' },
  { x: 11, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 3, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 4, text: '西安', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 4, text: '郑州', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 4, text: '济南', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 4, text: '', bold: true, color: '#ffffff', bg: '' },
  { x: 11, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 4, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 5, text: '拉萨', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 5, text: '成都', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 5, text: '重庆', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 5, text: '武汉', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 5, text: '合肥', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 5, text: '南京', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 5, text: '上海', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 5, text: '', bold: true, color: '#ffffff', bg: '' },
  { x: 11, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 5, text: '', bold: true, color: '#17324f', bg: null },
  
    
  { x: 1, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 6, text: '贵阳', bold: true, color: '#17324f', bg: null },

  { x: 5, y: 6, text: '长沙', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 6, text: '南昌', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 6, text: '杭州', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 6, text: '', bold: true, color: '#ffffff', bg: '' },
  { x: 11, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 6, text: '', bold: true, color: '#17324f', bg: null },
  
  
  
  { x: 1, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 7, text: '昆明', bold: true, color: '#17324f', bg: null },

  { x: 4, y: 7, text: '南宁', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 7, text: '广州', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 7, text: '福州', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 7, text: '台北', bold: true, color: '#17324f', bg: '' },
  { x: 11, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 7, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 7, text: '', bold: true, color: '#17324f', bg: null }, 
  
  { x: 1, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 8, text: '澳门', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 8, text: '香港', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 8, text: '', bold: true, color: '#17324f', bg: '' },
  { x: 11, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 8, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 8, text: '', bold: true, color: '#17324f', bg: null },
 
  { x: 1, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 9, text: '海口', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 9, text: '', bold: true, color: '#ffffff', bg: '' },
  { x: 11, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 9, text: '', bold: true, color: '#17324f', bg: null },
  
  { x: 1, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 10, text: '', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 10, text: '', bold: true, color: '#17324f', bg: null },
  

  { x: 1, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 11, text: '', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 11, text: '', bold: true, color: '#17324f', bg: null },
  
 
  { x: 1, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 12, text: '', bold: true, color: '#ffffff', bg: null },
  { x: 6, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 12, text: '', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 12, text: '', bold: true, color: '#17324f', bg: null },
  
    { x: 1, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 13, text: '', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 13, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 14, text: '市中\n医院', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 14, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 15, text: '北湖\n南路', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 15, text: '', bold: true, color: '#17324f', bg: null },
  
    
  { x: 1, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 16, text: '火车\n站', bold: true, color: '#ffffff', bg: '#FF00FF' },
  { x: 11, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 16, text: '', bold: true, color: '#17324f', bg: null },
  
  
  
  { x: 1, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 17, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 17, text: '', bold: true, color: '#17324f', bg: null }, 
  
  { x: 1, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 18, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 18, text: '', bold: true, color: '#17324f', bg: null },
 
  { x: 1, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 19, text: '', bold: true, color: '#17324f', bg: null },
  
  { x: 1, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 20, text: '', bold: true, color: '#17324f', bg: null },
  

  { x: 1, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 21, text: '', bold: true, color: '#17324f', bg: null },
  
 
  { x: 1, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 22, text: '', bold: true, color: '#17324f', bg: null },
  
    { x: 1, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 23, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 24, text: '', bold: true, color: '#17324f', bg: null },
  
  
  { x: 1, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 25, text: '', bold: true, color: '#17324f', bg: null },
  
    
  { x: 1, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 26, text: '', bold: true, color: '#17324f', bg: null },
  
  
  
  { x: 1, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 27, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 27, text: '', bold: true, color: '#17324f', bg: null }, 
  
  { x: 1, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 28, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 28, text: '', bold: true, color: '#17324f', bg: null },
 
  { x: 1, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 2, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 3, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 4, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 5, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 6, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 7, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 8, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 9, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 10, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 11, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 12, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 13, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 14, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 15, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 16, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 17, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 18, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 19, y: 30, text: '', bold: true, color: '#17324f', bg: null },
  { x: 20, y: 30, text: '', bold: true, color: '#17324f', bg: null },*/
];

/**
 * 初始轨道：根据 MAP_CONFIG.initialTrack 的范围生成一个顺时针闭环
 * （左上角右转 → 顶边横行 → 右上角下转 → 右边竖行 → ... 回到左上角）
 * 配置缺省时回退到默认范围，保证地图始终可生成
 */
const INITIAL_TRACKS = (function buildInitialTracks() {
	
  const list = [];
  const push = (x, y, type) => list.push({ x, y, type });
/*test
  const { left, right, top, bottom } = Object.assign(
    { left: 4, right: 15, top: 10, bottom: 19 },
    MAP_CONFIG.initialTrack
  );

  // 顶边：左上角右转，接着横行，右上角右转
  push(left, top, 'cw_dr');
  for (let x = left + 1; x < right; x++) push(x, top, 'h');
  push(right, top, 'cw_ld');

  // 右边：竖行，右下角右转
  for (let y = top + 1; y < bottom; y++) push(right, y, 'v');
  push(right, bottom, 'cw_ul');

  // 底边：横行，左下角右转
  for (let x = right - 1; x > left; x--) push(x, bottom, 'h');
  push(left, bottom, 'cw_ru');

  // 左边：竖行，回到左上角
  for (let y = bottom - 1; y > top; y--) push(left, y, 'v');
*/
  // 额外轨道：主闭环之外单独放置的轨道（如火车初始位置所在格）
  (MAP_CONFIG.initialExtraTracks || []).forEach(({ x, y, type }) => push(x, y, type));

  return list;
})();

/** 地图数据模型：二维数组，存放每个格子的轨道类型（null 表示空地） */
const MapModel = {
  grid: [],
  switches: [], // 交替轨道状态：{ current, next }
  labels: [], // 格子文字
  cellBg: [], // 格子背景颜色
  cellImages: [], // 格子图片：{ src, layer }

  init() {
    this.grid = Array.from({ length: MAP_CONFIG.rows }, () => new Array(MAP_CONFIG.cols).fill(null));
    this.switches = Array.from({ length: MAP_CONFIG.rows }, () => new Array(MAP_CONFIG.cols).fill(null));
    this.labels = Array.from({ length: MAP_CONFIG.rows }, () => new Array(MAP_CONFIG.cols).fill(null));
    this.cellBg = Array.from({ length: MAP_CONFIG.rows }, () => new Array(MAP_CONFIG.cols).fill(null));
    this.cellImages = Array.from({ length: MAP_CONFIG.rows }, () => new Array(MAP_CONFIG.cols).fill(null));
    INITIAL_TRACKS.forEach(({ x, y, type }) => {
      // 用 set() 写入，保证交替轨道的道岔状态一并初始化
      this.set(x, y, type);
    });
    INITIAL_LABELS.forEach(({ x, y, text, bold, color, bg }) => {
      // INITIAL_LABELS 里的 x 是 1 起的列号，转成 0 起的网格坐标
      this.setLabel(x - 1, y, {
        text,
        color: color || MAP_CONFIG.label.defaultColor,
        size: MAP_CONFIG.label.defaultSize,
        bold: !!bold
      });
      this.setCellBg(x - 1, y, bg);
    });
    // 初始格子图片（x 同样是 1 起的列号）
    (MAP_CONFIG.cellImage.initial || []).forEach(({ x, y, src, layer }) => {
      this.setCellImage(x - 1, y, { src, layer });
    });
  },

  /** 调整地图尺寸：保留左上角范围内的原有内容，超出部分裁掉，新增部分留空 */
  resize(cols, rows) {
    const old = {
      grid: this.grid,
      switches: this.switches,
      labels: this.labels,
      cellBg: this.cellBg,
      cellImages: this.cellImages
    };
    const pick = (matrix, x, y) => (matrix[y] ? matrix[y][x] : null);
    const build = (matrix) => Array.from({ length: rows }, (_, y) =>
      Array.from({ length: cols }, (_, x) => pick(matrix, x, y))
    );

    this.grid = build(old.grid);
    this.switches = build(old.switches);
    this.labels = build(old.labels);
    this.cellBg = build(old.cellBg);
    this.cellImages = build(old.cellImages);
  },

  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < MAP_CONFIG.cols && y < MAP_CONFIG.rows;
  },

  get(x, y) {
    if (!this.inBounds(x, y)) return null;
    return this.grid[y][x];
  },

  set(x, y, type) {
    if (!this.inBounds(x, y)) return;
    this.grid[y][x] = type;
    this.switches[y][x] = { current: 0, next: 0, freeAt: 0 }; // 换轨道后道岔回到初始分支
  },

  /** 取格子文字（含样式），未设置时返回 null */
  getLabel(x, y) {
    if (!this.inBounds(x, y)) return null;
    return this.labels[y][x];
  },

  /** 设置格子文字：{ text, color, size, bold }，文字为空则清除 */
  setLabel(x, y, label) {
    if (!this.inBounds(x, y)) return;
    if (!label || !label.text) {
      this.labels[y][x] = null;
      return;
    }
    this.labels[y][x] = {
      text: label.text,
      color: label.color || MAP_CONFIG.label.defaultColor,
      size: label.size || 'm',
      bold: !!label.bold
    };
  },

  /** 取格子背景颜色，未设置时返回 null */
  getCellBg(x, y) {
    if (!this.inBounds(x, y)) return null;
    return this.cellBg[y][x] || null;
  },

  /** 设置格子背景颜色，传 null / 空值即清除 */
  setCellBg(x, y, color) {
    if (!this.inBounds(x, y)) return;
    this.cellBg[y][x] = color || null;
  },

  /** 取格子图片（含层级），未设置时返回 null */
  getCellImage(x, y) {
    if (!this.inBounds(x, y)) return null;
    return this.cellImages[y][x] || null;
  },

  /** 设置格子图片：{ src, layer }，src 为空即清除；layer 缺省使用配置的默认层级 */
  setCellImage(x, y, image) {
    if (!this.inBounds(x, y)) return;
    if (!image || !image.src) {
      this.cellImages[y][x] = null;
      return;
    }
    const layer = image.layer === 'back' ? 'back' : (
      image.layer === 'front' ? 'front' : MAP_CONFIG.cellImage.defaultLayer
    );
    this.cellImages[y][x] = { src: image.src, layer };
  },

  /** 交替轨道本次行驶使用的分支（0 / 1） */  getSwitchBranch(x, y) {
    if (!this.inBounds(x, y)) return 0;
    const s = this.switches[y][x];
    return s ? s.current : 0;
  },

  /**
   * 车头驶入交替轨道
   * @param {number} odometer 车头带符号净位移（前进为正、后退为负）
   */
  enterSwitch(x, y, odometer) {
    if (!this.inBounds(x, y)) return 0;
    const s = this.switches[y][x];
    if (!s) return 0;
    // 整列火车尚未驶离（净位移没过锁闭点）时道岔不动作
    if (odometer >= s.freeAt) {
      s.current = s.next;
      s.next = 1 - s.next;
    }
    return s.current;
  },

  /** 锁闭道岔：整列火车驶离之前不再动作 */
  holdSwitch(x, y, until) {
    if (!this.inBounds(x, y)) return;
    const s = this.switches[y][x];
    if (s) s.freeAt = Math.max(s.freeAt, until);
  }
};
