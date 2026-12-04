/** 地图背景图：加载成功后铺满网格区域，加载失败则回退到原来的深色网格 */
const Background = {
  img: null,
  ready: false,

  load(src) {
    const image = new Image();
    image.onload = () => {
      this.img = image;
      this.ready = true;
    };
    image.onerror = () => {
      this.img = null;
      this.ready = false;
    };
    image.src = src;
  }
};

/** 格子图片缓存：按 src 懒加载，加载完成后才会绘制 */
const CellImages = {
  cache: Object.create(null),

  get(src) {
    if (!src) return null;
    let entry = this.cache[src];
    if (!entry) {
      entry = { img: new Image(), ready: false };
      entry.img.onload = () => { entry.ready = true; };
      entry.img.src = src;
      this.cache[src] = entry;
    }
    return entry.ready ? entry.img : null;
  }
};

/** 画布渲染：网格、轨道、悬停预览、火车 */
const Render = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  hideTracks: false, // 隐藏轨道（只保留火车与网格）

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    Background.load(MAP_CONFIG.background);
  },

  resize(zoom) {
    const { cols, rows, cellSize, padding } = MAP_CONFIG;
    const w = cols * cellSize + padding * 2;
    const h = rows * cellSize + padding * 2;
    // 画布内部分辨率随缩放倍数一起提高，放大后图片/轨道仍按原始像素清晰显示
    const z = Math.max(1, zoom || 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * z;
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    // 画布按逻辑尺寸布局，缩放仍由 CSS transform 负责
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  },

  draw(train, hover, time) {
    const ctx = this.ctx;
    const { cols, rows, cellSize, padding, theme } = MAP_CONFIG;

    ctx.clearRect(0, 0, this.width, this.height);

    if (Background.ready && theme.useBackground !== false) {
      // 背景图铺满网格区域：图片自带网格行数为 backgroundGrid，
      // 超出部分按行纵向续接，保证图片网格线与游戏格子始终对齐
      const img = Background.img;
      const gridRows = MAP_CONFIG.backgroundGrid || rows;
      ctx.fillStyle = theme.groundBottom;
      ctx.fillRect(0, 0, this.width, this.height);

      for (let r = 0; r < rows; r += gridRows) {
        const usedRows = Math.min(gridRows, rows - r);
        const drawH = usedRows * cellSize;
        const srcH = (usedRows / gridRows) * img.height;
        ctx.drawImage(
          img,
          0, 0, img.width, srcH,
          padding, padding + r * cellSize, cols * cellSize, drawH
        );
      }
    } else {
      // 背景图未就绪时的兜底：深色渐变 + 棋盘格
      const bg = ctx.createLinearGradient(0, 0, 0, this.height);
      bg.addColorStop(0, theme.groundTop);
      bg.addColorStop(1, theme.groundBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const o = cellOrigin(x, y);
          ctx.fillStyle = (x + y) % 2 === 0 ? theme.cellA : theme.cellB;
          roundRect(ctx, o.x + 1.5, o.y + 1.5, cellSize - 3, cellSize - 3, 8);
          ctx.fill();
        }
      }
    }

    // 格子背景颜色（双击格子可设置，压在文字与轨道下面）
    this.drawCellBgs();

    // 格子文字（背景文字，压在轨道下面）
    this.drawLabels();

    // 层级在下的格子图片（火车压过图片）
    this.drawCellImages('back');

    // 轨道
    if (!this.hideTracks) {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const type = MapModel.get(x, y);
          if (type) this.drawTrack(x, y, type, 1);
        }
      }
    }

    // 悬停预览
    if (hover && MapModel.inBounds(hover.x, hover.y)) {
      this.drawHover(hover);
    }

    // 火车
    this.drawTrain(train);

    // 层级在上的格子图片（盖住火车，火车从格子底部穿过）
    this.drawCellImages('front');

    // 画布描边
    ctx.strokeStyle = 'rgba(60, 84, 116, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padding - 1, padding - 1, cols * cellSize + 2, rows * cellSize + 2);
  },

  /** 绘制各格的背景颜色（双击格子可设置） */
  drawCellBgs() {
    const ctx = this.ctx;
    const { rows, cols, cellSize } = MAP_CONFIG;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const color = MapModel.getCellBg(x, y);
        if (!color) continue;
        const o = cellOrigin(x, y);
        ctx.fillStyle = color;
        ctx.fillRect(o.x, o.y, cellSize, cellSize);
      }
    }
  },

  /** 绘制指定层级的格子图片（双击格子可设置） */
  drawCellImages(layer) {
    const ctx = this.ctx;
    const { rows, cols, cellSize } = MAP_CONFIG;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const pic = MapModel.getCellImage(x, y);
        if (!pic || pic.layer !== layer) continue;
        const img = CellImages.get(pic.src);
        if (!img || !img.width || !img.height) continue;

        // 等比裁剪铺满格子，避免图片被拉伸变形
        const scale = Math.max(cellSize / img.width, cellSize / img.height);
        const sw = cellSize / scale;
        const sh = cellSize / scale;
        const o = cellOrigin(x, y);
        ctx.drawImage(
          img,
          (img.width - sw) / 2, (img.height - sh) / 2, sw, sh,
          o.x, o.y, cellSize, cellSize
        );
      }
    }
  },

  /** 绘制各格的文字（双击格子可编辑文字与样式） */
  drawLabels() {
    const ctx = this.ctx;
    const { rows, cols, cellSize } = MAP_CONFIG;
    const sizeScale = MAP_CONFIG.label.sizes;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const label = MapModel.getLabel(x, y);
        if (!label || !label.text) continue;

        const lines = label.text.split('\n');
        const fs = Math.max(9, Math.round(cellSize * 0.4 * (sizeScale[label.size] || 1)));
        const lh = fs * 1.16;
        const c = cellCenter(x, y);
        const top = c.y - ((lines.length - 1) * lh) / 2;

        ctx.font = `${label.bold ? 700 : 500} ${fs}px "Microsoft YaHei", "PingFang SC", sans-serif`;
        ctx.fillStyle = label.color;

        lines.forEach((line, i) => {
          ctx.fillText(line, c.x, top + i * lh);
        });
      }
    }
    ctx.restore();
  },

  drawTrack(x, y, type, alpha, colorize) {
    const ctx = this.ctx;
    const { cellSize, theme } = MAP_CONFIG;
    const def = TRACK_TYPES[type];
    if (!def) return;

    const railOffset = cellSize * 0.105;
    // 交替轨道：当前可通行的分支标绿、另一条标红
    const useColor = !!def.alternate && colorize !== false;
    const activeBranch = useColor ? MapModel.getSwitchBranch(x, y) : -1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    def.links.forEach((link, i) => {
      const seg = buildSegment(x, y, def, link[0], link[1]);
      if (!seg) return;

      // 掉头轨道只画驶入的那半段，终点在格子中心
      const pts = def.shape === 'uturn'
        ? [0, 0.25, 0.5].map((u) => seg.pointAt(u))
        : sampleSegment(seg, def.shape === 'straight' ? 1 : 18);

      const on = useColor ? i === activeBranch : true;
      const railColor = useColor ? (on ? theme.altOn : theme.altOff) : theme.rail;
      const ballastColor = useColor
        ? (on ? theme.altOnBallast : theme.altOffBallast)
        : theme.ballast;

      // 道砟
      strokePolyline(ctx, pts, ballastColor, cellSize * 0.42);

      // 枕木
      ctx.setLineDash([3, 6]);
      strokePolyline(ctx, pts, theme.sleeper, cellSize * 0.34);
      ctx.setLineDash([]);

      // 钢轨
      if (useColor) {
        ctx.save();
        ctx.shadowColor = on ? 'rgba(61, 220, 132, 0.75)' : 'rgba(226, 86, 74, 0.5)';
        ctx.shadowBlur = on ? 7 : 4;
        strokePolyline(ctx, offsetPolyline(pts, railOffset), railColor, 1.5);
        strokePolyline(ctx, offsetPolyline(pts, -railOffset), railColor, 1.5);
        ctx.restore();
      } else {
        strokePolyline(ctx, offsetPolyline(pts, railOffset), railColor, 1.4);
        strokePolyline(ctx, offsetPolyline(pts, -railOffset), railColor, 1.4);
      }
    });

    // 掉头轨道的转盘
    if (def.shape === 'uturn') {
      const c = cellCenter(x, y);
      ctx.beginPath();
      ctx.arc(c.x, c.y, cellSize * 0.17, 0, Math.PI * 2);
      ctx.fillStyle = theme.ballast;
      ctx.fill();
      ctx.strokeStyle = theme.rail;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.restore();
  },

  drawHover(cell) {
    const ctx = this.ctx;
    const { cellSize, theme } = MAP_CONFIG;
    const o = cellOrigin(cell.x, cell.y);

    roundRect(ctx, o.x + 2, o.y + 2, cellSize - 4, cellSize - 4, 8);
    ctx.fillStyle = theme.hoverFill;
    ctx.fill();
    ctx.strokeStyle = theme.hoverStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  },

  /** 在独立小画布上绘制某种轨道的缩略图（供选择面板使用） */
  drawTypeIcon(canvas, type) {
    const { cellSize, padding } = MAP_CONFIG;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(cellSize * dpr);
    canvas.height = Math.round(cellSize * dpr);
    canvas.style.width = cellSize + 'px';
    canvas.style.height = cellSize + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // 把 (0,0) 格子的左上角对齐到画布原点
    ctx.setTransform(dpr, 0, 0, dpr, -padding * dpr, -padding * dpr);

    const main = this.ctx;
    this.ctx = ctx;
    // 交替轨道缩略图用红绿区分两条分支，普通轨道仍用常规配色
    this.drawTrack(0, 0, type, 1, !!TRACK_TYPES[type].alternate);
    this.ctx = main;
  },

  drawTrain(train) {
    const ctx = this.ctx;
    const cfg = MAP_CONFIG.train;
    const head = train.state;

    // 反向行驶时车头朝后，车厢跑到行进方向前方
    const back = train.facing === -1 ? -1 : 1;
    const flip = train.facing === -1 ? Math.PI : 0;

    const headSeg = getSegment(head.x, head.y, head.fromSide);
    if (!headSeg) {
      // 轨道被拆掉时，火车停在格子中央
      const c = cellCenter(head.x, head.y);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(flip);
      this.drawUnit(cfg.loco, 'loco');
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    // 先画后面的车厢，再画车头，保证车头在最上层
    for (let i = cfg.wagons.length - 1; i >= 0; i--) {
      const w = cfg.wagons[i];
      const t0 = w.offset * back; // 反向时车厢在车头前方

      // 优先沿车头已走过的路径回退定位，分支/曲率不会因道岔状态变化而跳变
      let seg = null;
      let t = 0;
      const pos = trailBack(head, train.trail, Math.abs(t0));
      if (pos) {
        seg = pos.seg;
        t = pos.t;
      } else {
        const st = advance(head, -t0).state;
        seg = getSegment(st.x, st.y, st.fromSide);
        if (!seg) continue;
        t = Math.max(0, Math.min(1, st.dist / st.length));
      }

      const p = seg.pointAt(t);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(seg.angleAt(t) + flip);
      this.drawUnit(w, 'wagon');
      ctx.restore();
    }

    const t = Math.max(0, Math.min(1, head.dist / head.length));
    const p = headSeg.pointAt(t);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(headSeg.angleAt(t) + flip);
    this.drawUnit(cfg.loco, 'loco');
    ctx.restore();

    ctx.restore();
  },

  drawUnit(cfg, kind) {
    const ctx = this.ctx;
    const theme = MAP_CONFIG.theme;
    const L = cfg.length;
    const W = cfg.width;
    const colors = kind === 'loco' ? theme.loco : theme.wagon;

    // 车身
    roundRect(ctx, -L / 2, -W / 2, L, W, 4);
    const g = ctx.createLinearGradient(0, -W / 2, 0, W / 2);
    g.addColorStop(0, colors.light);
    g.addColorStop(0.5, colors.mid);
    g.addColorStop(1, colors.dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 28, 42, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (kind === 'loco') {
      // 前窗
      roundRect(ctx, L / 2 - 12, -W / 2 + 2.5, 8, W - 5, 2);
      ctx.fillStyle = colors.window;
      ctx.fill();
      // 后窗
      roundRect(ctx, -L / 2 + 4, -W / 2 + 3.5, 6, W - 7, 2);
      ctx.fillStyle = 'rgba(74,107,143,0.8)';
      ctx.fill();
      // 车顶条纹
      ctx.fillStyle = colors.stripe;
      ctx.fillRect(-4, -1.4, 9, 2.8);
      // 烟囱
      ctx.beginPath();
      ctx.arc(-L / 2 + 15, 0, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#9aa7bb';
      ctx.fill();
    } else {
      // 车窗
      ctx.fillStyle = colors.window;
      for (let i = -1; i <= 1; i++) {
        roundRect(ctx, i * 7 - 2.4, -W / 2 + 3.5, 4.8, W - 7, 1.6);
        ctx.fill();
      }
      // 连接件
      ctx.fillStyle = '#1a2130';
      ctx.fillRect(L / 2 - 1.5, -2, 3, 4);
    }
  }
};

/** 圆角矩形路径 */
function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** 折线描边 */
function strokePolyline(ctx, pts, color, width) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** 沿法线方向偏移折线（用来画两条钢轨） */
function offsetPolyline(pts, offset) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x - (dy / len) * offset, y: p.y + (dx / len) * offset };
  });
}
