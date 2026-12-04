/**
 * 轨道几何与火车推进
 * 每个格子内的轨道被看作一段路径：从「入口端点」走到「出口端点」。
 * 端点分两类：四边中点（N/E/S/W）与格子四角（NE/SE/SW/NW）。
 * 支持直线、四分之一圆弧、直边与斜角之间的平滑曲线、掉头原路返回。
 */

/** 格子左上角像素坐标 */
function cellOrigin(x, y) {
  const s = MAP_CONFIG.cellSize;
  const p = MAP_CONFIG.padding;
  return { x: p + x * s, y: p + y * s };
}

/** 格子中心像素坐标 */
function cellCenter(x, y) {
  const s = MAP_CONFIG.cellSize;
  const o = cellOrigin(x, y);
  return { x: o.x + s / 2, y: o.y + s / 2 };
}

/**
 * 格子某一方向的端点像素坐标
 * N/E/S/W → 边中点；NE/SE/SW/NW → 格子角
 */
function portPoint(x, y, side) {
  const c = cellCenter(x, y);
  const h = MAP_CONFIG.cellSize / 2;
  const v = DIR_VEC[side];
  return { x: c.x + v.x * h, y: c.y + v.y * h };
}

/** 从该端点进入格子内部的单位方向 */
function inwardDir(side) {
  const v = DIR_VEC[OPPOSITE[side]];
  const len = Math.hypot(v.x, v.y);
  return { x: v.x / len, y: v.y / len };
}

/** 四分之一圆弧的圆心：两条相邻边共用的那个格子角 */
function cornerPoint(x, y, a, b) {
  const c = cellCenter(x, y);
  const h = MAP_CONFIG.cellSize / 2;
  const sides = [a, b];
  return {
    x: c.x + (sides.indexOf('E') !== -1 ? h : -h),
    y: c.y + (sides.indexOf('S') !== -1 ? h : -h)
  };
}

/** 在轨道定义中找出包含指定端点的连线 */
function findLink(def, side) {
  for (let i = 0; i < def.links.length; i++) {
    const link = def.links[i];
    if (link[0] === side || link[1] === side) return link;
  }
  return null;
}

/** 连线的另一端 */
function linkOther(link, side) {
  return link[0] === side ? link[1] : link[0];
}

/**
 * 取格子内的一段轨道
 * @param {number} x 列
 * @param {number} y 行
 * @param {string} fromSide 进入方向（8 个方向之一）
 * @returns {null|{fromSide:string,toSide:string,shape:string,length:number,
 *                pointAt:(t:number)=>{x:number,y:number},
 *                angleAt:(t:number)=>number}}
 */
function getSegment(x, y, fromSide) {
  const type = MapModel.get(x, y);
  if (!type) return null;
  const def = TRACK_TYPES[type];
  if (!def) return null;

  let link = null;
  if (def.alternate) {
    // 从分叉端驶入：走本次已定的分支；从支路驶入：汇入分叉端
    const shared = def.links[0][0];
    link = fromSide === shared
      ? def.links[MapModel.getSwitchBranch(x, y)]
      : findLink(def, fromSide);
  } else {
    link = findLink(def, fromSide);
  }
  if (!link) return null;

  return buildSegment(x, y, def, fromSide, linkOther(link, fromSide));
}

/**
 * 按指定连线构造路径（用于绘制三通等多分支轨道，避免共用端口时重复取到同一分支）
 * @param {object} def 轨道类型定义
 * @param {string} fromSide 起始端点
 * @param {string} toSide 结束端点
 */
function buildSegment(x, y, def, fromSide, toSide) {
  const p0 = portPoint(x, y, fromSide);
  const p1 = portPoint(x, y, toSide);
  const size = MAP_CONFIG.cellSize;

  let length;
  let pointAt;

  if (def.shape === 'straight') {
    length = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    pointAt = (t) => ({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t
    });
  } else if (def.shape === 'curve') {
    // 四分之一圆弧：圆心为两条边共用的格子角
    const corner = cornerPoint(x, y, fromSide, toSide);
    const r = size / 2;
    const a0 = Math.atan2(p0.y - corner.y, p0.x - corner.x);
    const a1 = Math.atan2(p1.y - corner.y, p1.x - corner.x);
    let delta = a1 - a0;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    length = Math.abs(delta) * r;
    pointAt = (t) => {
      const a = a0 + delta * t;
      return { x: corner.x + Math.cos(a) * r, y: corner.y + Math.sin(a) * r };
    };
  } else if (def.shape === 'slant') {
    // 直边端点 ↔ 格子斜角：用三次贝塞尔，两端切线分别沿各自法向
    const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const k = dist * 0.36;
    const d0 = inwardDir(fromSide);
    const d1 = inwardDir(toSide);
    const c0 = { x: p0.x + d0.x * k, y: p0.y + d0.y * k };
    const c1 = { x: p1.x + d1.x * k, y: p1.y + d1.y * k };

    pointAt = (t) => {
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      return {
        x: a * p0.x + b * c0.x + c * c1.x + d * p1.x,
        y: a * p0.y + b * c0.y + c * c1.y + d * p1.y
      };
    };

    // 曲线长度用折线近似
    length = 0;
    let prev = pointAt(0);
    for (let i = 1; i <= 32; i++) {
      const q = pointAt(i / 32);
      length += Math.hypot(q.x - prev.x, q.y - prev.y);
      prev = q;
    }
  } else {
    // 掉头：驶入格内再原路返回
    const dir = inwardDir(fromSide);
    const d = size * 0.5;
    length = d * 2;
    pointAt = (t) => {
      const f = t <= 0.5 ? t * 2 : (1 - t) * 2;
      return { x: p0.x + dir.x * d * f, y: p0.y + dir.y * d * f };
    };
  }

  const angleAt = (t) => {
    const a = pointAt(Math.max(0, t - 0.02));
    const b = pointAt(Math.min(1, t + 0.02));
    return Math.atan2(b.y - a.y, b.x - a.x);
  };

  return { fromSide, toSide, shape: def.shape, length, pointAt, angleAt };
}

/** 沿路径采样点，用于绘制 */
function sampleSegment(seg, count) {
  const pts = [];
  for (let i = 0; i <= count; i++) pts.push(seg.pointAt(i / count));
  return pts;
}

/**
 * 取当前格子的下一个格子（火车从 toSide 驶出）
 * @returns {null|{x:number,y:number,fromSide:string,toSide:string,dist:number,length:number}}
 */
function nextState(st) {
  const nx = st.x + DIR_VEC[st.toSide].x;
  const ny = st.y + DIR_VEC[st.toSide].y;
  const fromSide = OPPOSITE[st.toSide];
  const seg = getSegment(nx, ny, fromSide);
  if (!seg) return null;
  return { x: nx, y: ny, fromSide, toSide: seg.toSide, dist: 0, length: seg.length };
}

/**
 * 取当前格子的上一个格子（火车从 fromSide 倒出）
 * @returns {null|{x:number,y:number,fromSide:string,toSide:string,dist:number,length:number}}
 */
function prevState(st) {
  const px = st.x + DIR_VEC[st.fromSide].x;
  const py = st.y + DIR_VEC[st.fromSide].y;
  const toSide = OPPOSITE[st.fromSide];
  const type = MapModel.get(px, py);
  const def = type ? TRACK_TYPES[type] : null;
  if (!def) return null;

  const link = findLink(def, toSide);
  if (!link) return null;

  const fromSide = linkOther(link, toSide);
  const seg = getSegment(px, py, fromSide);
  if (!seg || seg.toSide !== toSide) return null;

  return { x: px, y: py, fromSide, toSide, dist: seg.length, length: seg.length };
}

/**
 * 沿轨道推进 delta 像素（正数前进，负数后退），可跨越多个格子
 * @param {object} st 当前状态
 * @param {number} delta 位移
 * @param {boolean} countSwitch 是否计入交替轨道的分支判定（仅车头传 true）
 * @param {number} odometer 车头带符号净位移（前进为正、后退为负）
 * @param {Array} trail 车头走过的路径记录（按顺序，最后一项为当前格）
 * @returns {{state:object, blocked:boolean}}
 */
function advance(st, delta, countSwitch, odometer, trail) {
  let x = st.x;
  let y = st.y;
  let fromSide = st.fromSide;
  let toSide = st.toSide;
  let dist = st.dist;
  let length = st.length;
  let remain = delta;
  let blocked = false;
  let guard = 0;

  while (Math.abs(remain) > 1e-6 && guard++ < 2000) {
    if (remain > 0) {
      const room = length - dist;
      if (remain <= room) {
        dist += remain;
        remain = 0;
        break;
      }
      remain -= room;
      dist = length;

      const nx = x + DIR_VEC[toSide].x;
      const ny = y + DIR_VEC[toSide].y;
      const nfs = OPPOSITE[toSide];

      // 车头驶入交替轨道：整列车未驶离时道岔锁死，保持本次分支
      const nType = MapModel.get(nx, ny);
      const nDef = nType ? TRACK_TYPES[nType] : null;
      // 只有从分叉端驶入才会选择分支并拨动道岔；从支路驶入是汇入，不应消耗一次切换
      const isForkEntry = !!(nDef && nDef.alternate && nfs === nDef.links[0][0]);
      const isSwitch = !!(countSwitch && isForkEntry);
      if (isSwitch) MapModel.enterSwitch(nx, ny, odometer);

      const seg = getSegment(nx, ny, nfs);
      if (!seg) {
        blocked = true;
        break;
      }

      // 锁闭到「净位移 + 整列车长度 + 本段长度」，整列车驶离前不再切换
      if (isSwitch) {
        MapModel.holdSwitch(nx, ny, odometer + MAP_CONFIG.train.length + seg.length);
      }

      if (countSwitch && trail) {
        trail.push({
          x: nx, y: ny, fromSide: nfs, toSide: seg.toSide,
          length: seg.length, shape: seg.shape
        });
        if (trail.length > 160) trail.shift();
      }
      x = nx;
      y = ny;
      fromSide = nfs;
      toSide = seg.toSide;
      length = seg.length;
      dist = 0;
    } else {
      if (remain + dist >= 0) {
        dist += remain;
        remain = 0;
        break;
      }
      remain += dist;
      dist = 0;

      const px = x + DIR_VEC[fromSide].x;
      const py = y + DIR_VEC[fromSide].y;
      const pts = OPPOSITE[fromSide];

      // 后退跨格：优先沿已走过的路径原路返回，分支与曲率都与来时完全一致
      let seg = null;
      if (countSwitch && trail && trail.length > 1) {
        const rec = trail[trail.length - 2];
        if (rec && rec.x === px && rec.y === py && rec.toSide === pts) seg = recordSegment(rec);
      }
      if (!seg) {
        const type = MapModel.get(px, py);
        const def = type ? TRACK_TYPES[type] : null;
        const link = def ? findLink(def, pts) : null;
        if (!link) {
          blocked = true;
          break;
        }
        seg = getSegment(px, py, linkOther(link, pts));
      }
      if (!seg || seg.toSide !== pts) {
        blocked = true;
        break;
      }

      if (countSwitch && trail && trail.length > 1) trail.pop();
      x = px;
      y = py;
      fromSide = seg.fromSide;
      toSide = pts;
      length = seg.length;
      dist = length;
    }
  }

  return { state: { x, y, fromSide, toSide, dist, length }, blocked };
}

/** 用路径记录还原某一段的几何 */
function recordSegment(rec) {
  return buildSegment(rec.x, rec.y, { shape: rec.shape || 'straight' }, rec.fromSide, rec.toSide);
}

/**
 * 沿已走过的路径从车头往回退 back 像素，取绘制位置
 * @returns {null|{seg:object, t:number}}
 */
function trailBack(head, trail, back) {
  if (!trail || !trail.length) return null;
  const headSeg = getSegment(head.x, head.y, head.fromSide);
  if (!headSeg) return null;

  if (back <= head.dist) {
    return { seg: headSeg, t: Math.max(0, Math.min(1, (head.dist - back) / head.length)) };
  }

  let d = back - head.dist;
  for (let i = trail.length - 2; i >= 0; i--) {
    const c = trail[i];
    if (d <= c.length) {
      return { seg: recordSegment(c), t: Math.max(0, Math.min(1, (c.length - d) / c.length)) };
    }
    d -= c.length;
  }
  return null;
}
