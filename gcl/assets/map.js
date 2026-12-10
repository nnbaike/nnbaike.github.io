/* 古城路 PIXEL WALK — 像素地图引擎 */
(function () {
  'use strict';
  var D = window.GUCHENG, O = D.meta.center;
  var MLAT = 110540, MLON = 111320 * Math.cos(O.lat * Math.PI / 180);
  var RH = 9, WALK = 6, LIGHTS = [660, 1000, 1345];
  var CATC = {
    '餐饮': '#ff8f5a', '米粉': '#ffc857', '小吃': '#ffd23f', '咖啡': '#c58cff',
    '烘焙': '#ffb3d1', '快餐': '#ff6b9d', '日料': '#7be0ff', '商场': '#5ee7ff',
    '住宿': '#7bff9a', '金融': '#9fb4ff', '零售': '#ffe08a', '服务': '#9aa8c8', '奶茶': '#ff9ecb'
  };
  var CATCH = {
    '餐饮': '食', '米粉': '粉', '小吃': '小', '咖啡': '咖', '烘焙': '包', '快餐': '堡',
    '日料': '寿', '商场': '商', '住宿': '宿', '金融': '银', '零售': '店', '服务': '服', '奶茶': '茶'
  };
  var P = { W: 0, H: 0, dpr: 1, cam: { x: 0, y: 0, scale: 2.3, target: 2.3 }, mode: 'street', follow: false };
  P.user = null; P.userWorld = null; P.userChain = null; P.userDist = null;
  P.sim = null; P.selected = null; P.onSelect = null; P.onMove = null;
  P.agents = []; P.blocks = []; P.trees = []; P.lamps = []; P.time = 0; P.lights = [];
  P.pointers = {}; P.drag = null; P.pinch = null;

  function llw(lat, lon) { return { x: (lon - O.lon) * MLON, y: (lat - O.lat) * MLAT }; }
  var SP = D.spine.map(function (p) { var w = llw(p.lat, p.lon); return { c: p.chainage, x: w.x, y: w.y }; });

  function cw(c) {
    c = Math.max(-120, Math.min(2010, c));
    var i = 0;
    if (c <= SP[0].c) i = 0;
    else if (c >= SP[SP.length - 1].c) i = SP.length - 2;
    else for (var k = 0; k < SP.length - 1; k++) if (c >= SP[k].c && c <= SP[k + 1].c) { i = k; break; }
    var a = SP[i], b = SP[i + 1], t = (c - a.c) / (b.c - a.c);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  function nearest(x, y) {
    var best = { c: 0, dist: 1e9, x: 0, y: 0 };
    for (var i = 0; i < SP.length - 1; i++) {
      var a = SP[i], b = SP[i + 1], dx = b.x - a.x, dy = b.y - a.y;
      var l2 = dx * dx + dy * dy || 1;
      var t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
      var px = a.x + dx * t, py = a.y + dy * t, d = Math.hypot(x - px, y - py);
      if (d < best.dist) best = { c: a.c + (b.c - a.c) * t, dist: d, x: px, y: py };
    }
    return best;
  }
  function rnd() { P.seed = (P.seed * 1664525 + 1013904223) >>> 0; return P.seed / 4294967296; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sx(x) { return P.W / 2 + (x - P.cam.x) * P.cam.scale; }
  function sy(y) { return P.H / 2 - (y - P.cam.y) * P.cam.scale; }
  function sw(m) { return m * P.cam.scale; }
  function rect(x, y, w, h, fill, line) {
    if (w <= 0 || h <= 0) return;
    var c = P.ctx, X = Math.round(x), Y = Math.round(y), W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
    c.fillStyle = fill; c.fillRect(X, Y, W, H);
    if (line) { c.strokeStyle = line; c.lineWidth = 1; c.strokeRect(X + .5, Y + .5, W - 1, H - 1); }
  }
  function txt(s, x, y, color, size, align, weight) {
    var c = P.ctx;
    c.font = (weight || 700) + ' ' + size + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = Math.max(2, size * .32); c.strokeStyle = 'rgba(3,7,16,.92)'; c.strokeText(s, x, y);
    c.fillStyle = color; c.fillText(s, x, y);
  }
  function mono(s, x, y, color, size, align) {
    var c = P.ctx;
    c.font = '700 ' + size + 'px "Courier New",monospace';
    c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.lineWidth = Math.max(2, size * .3); c.strokeStyle = 'rgba(3,7,16,.9)'; c.strokeText(s, x, y);
    c.fillStyle = color; c.fillText(s, x, y);
  }

  P.init = function (opts) {
    P.onSelect = opts && opts.onSelect; P.onMove = opts && opts.onMove;
    P.canvas = document.getElementById('map'); P.ctx = P.canvas.getContext('2d');
    P.mini = document.getElementById('minimap'); P.mctx = P.mini.getContext('2d');
    P.seed = 20261210; build(); resize();
    addEventListener('resize', resize); addEventListener('orientationchange', function () { setTimeout(resize, 250); });
    bind(); P.setStreet(D.meta.start.chainage, false); P.last = performance.now(); loop(P.last);
  };

  function resize() {
    P.dpr = Math.min(devicePixelRatio || 1, 2.5); P.W = innerWidth; P.H = innerHeight;
    [P.canvas, P.mini].forEach(function (cv) { cv.style.width = (cv === P.mini ? 38 : P.W) + 'px'; });
    P.canvas.style.height = P.H + 'px'; P.mini.style.height = Math.round(P.H * .38) + 'px';
    P.canvas.width = Math.round(P.W * P.dpr); P.canvas.height = Math.round(P.H * P.dpr);
    P.mini.width = Math.round(38 * P.dpr); P.mini.height = Math.round(P.H * .38 * P.dpr);
  }

  function build() {
    var by = { E: [], W: [] };
    D.shops.forEach(function (s) {
      var o = Object.assign({}, s); o.kind = 'shop'; o.bChain = s.chainage; o.width = 14; o.depth = 13;
      by[s.side === 'W' ? 'W' : 'E'].push(o);
    });
    ['E', 'W'].forEach(function (k) {
      by[k].sort(function (a, b) { return a.bChain - b.bChain; });
      for (var i = 1; i < by[k].length; i++) if (by[k][i].bChain - by[k][i - 1].bChain < 13.5) by[k][i].bChain = by[k][i - 1].bChain + 13.5;
    });
    P.shops = by.E.concat(by.W).sort(function (a, b) { return a.bChain - b.bChain; });
    P.places = D.places.map(function (p) {
      return Object.assign({}, p, { kind: 'place', bChain: p.chainage, width: 20, depth: 16 });
    });

    var bounds = [0, 300, 660, 1000, 1175, 1345, 1890];
    var pal = ['#18213c', '#1b2544', '#202a4e', '#151e37'];
    for (var i = 0; i < bounds.length - 1; i++) {
      ['E', 'W'].forEach(function (side) {
        var c = bounds[i] + 26;
        while (c < bounds[i + 1] - 25) {
          var w = 34 + rnd() * 26, d = 20 + rnd() * 22;
          P.blocks.push({ chain: c + w / 2, side: side, w: w, depth: d, color: pal[Math.floor(rnd() * 4)], win: rnd() > .35 });
          c += w + 9 + rnd() * 8;
        }
      });
    }
    for (var c1 = 18; c1 < 1890; c1 += 36) {
      if (D.crossStreets.some(function (x) { return Math.abs(x.chainage - c1) < 14; })) continue;
      P.trees.push({ c: c1, side: Math.floor(c1 / 36) % 2 ? 'E' : 'W' });
    }
    for (var c2 = 40; c2 < 1890; c2 += 72) P.lamps.push({ c: c2, side: Math.floor(c2 / 72) % 2 ? 'W' : 'E' });

    var i2;
    for (i2 = 0; i2 < 26; i2++) P.agents.push({
      type: 'ped', c: rnd() * 1890, dir: rnd() > .5 ? 1 : -1,
      lane: (rnd() > .5 ? 1 : -1) * (10.4 + rnd() * 2.2), speed: .8 + rnd() * .7, v: .8,
      frame: 0, color: ['#5ee7ff', '#ff6b9d', '#7bff9a', '#ffd23f', '#c58cff'][Math.floor(rnd() * 5)]
    });
    for (i2 = 0; i2 < 8; i2++) P.agents.push({
      type: 'bike', c: rnd() * 1890, dir: rnd() > .5 ? 1 : -1,
      lane: (rnd() > .5 ? 1 : -1) * (7.2 + rnd() * 1.2), speed: 4.2 + rnd() * 2, v: 4,
      color: ['#5ee7ff', '#ffd23f', '#ff8f5a', '#7bff9a'][Math.floor(rnd() * 4)]
    });
    for (i2 = 0; i2 < 10; i2++) P.agents.push({
      type: 'car', c: rnd() * 1890, dir: rnd() > .5 ? 1 : -1,
      lane: (rnd() > .5 ? 1 : -1) * (2.6 + rnd() * 3.4), speed: 6.5 + rnd() * 4, v: 6,
      color: ['#ff6b9d', '#5ee7ff', '#ffd23f', '#e9efff', '#ff8f5a', '#7bff9a'][Math.floor(rnd() * 6)]
    });
    for (i2 = 0; i2 < 3; i2++) P.agents.push({
      type: 'bus', c: 120 + i2 * 640, dir: i2 % 2 ? -1 : 1,
      lane: (i2 % 2 ? -1 : 1) * 6, speed: 5.2, v: 5.2, dwell: 0, lastStop: null, color: '#7bff9a'
    });
  }

  P.setStreet = function (chain, follow) {
    P.mode = 'street'; var p = cw(chain);
    P.cam.x = p.x; P.cam.y = p.y;
    P.cam.target = clamp(P.W / 165, 1.9, 2.6); P.cam.scale = P.cam.target; P.follow = !!follow;
  };
  P.setOverview = function () {
    P.mode = 'overview'; P.follow = false;
    var m = cw(945); P.cam.x = m.x; P.cam.y = m.y;
    P.cam.target = clamp(Math.min((P.H - 180) / 1990, (P.W - 80) / 150), .12, .9);
  };
  P.isOverview = function () { return P.mode === 'overview'; };
  P.focusShop = function (id) {
    var s = P.shops.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    P.selected = id; P.mode = 'street'; P.follow = false;
    var p = cw(s.bChain); P.cam.x = p.x; P.cam.y = p.y; P.cam.target = 2.6;
  };
  P.recenter = function () { P.follow = true; P.mode = 'street'; if (P.cam.target < 1.5) P.cam.target = 2.3; };
  P.focusChain = function (c) {
    P.mode = 'street'; P.follow = false;
    var p = cw(clamp(c, 0, 1890)); P.cam.x = p.x; P.cam.y = p.y; P.cam.target = 2.4;
  };
  P.zoomBy = function (f) { P.mode = 'street'; P.cam.target = clamp(P.cam.target * f, 1, 4.5); P.follow = false; };
  P.setUser = function (lat, lon, acc) {
    var w = llw(lat, lon), n = nearest(w.x, w.y);
    P.user = { lat: lat, lon: lon, accuracy: acc || 0 }; P.userWorld = w;
    P.userChain = n.c; P.userDist = n.dist; P.follow = true; P.mode = 'street';
    if (P.cam.target < 1.6) P.cam.target = 2.3;
    return { chainage: n.c, dist: n.dist };
  };
  P.clearUser = function () { P.user = null; P.userWorld = null; P.userChain = null; P.userDist = null; };
  P.setSim = function (c, walk) {
    P.user = null; P.userWorld = null; P.userChain = c; P.userDist = 0;
    P.sim = { chain: c, walk: !!walk }; P.follow = true;
    if (P.mode === 'overview') P.mode = 'street';
  };
  P.stopSim = function () { if (P.sim) P.sim.walk = false; };
  P.getState = function () {
    return {
      chainage: P.userChain, dist: P.userDist, accuracy: P.user ? P.user.accuracy : null,
      hasUser: !!P.user, sim: !!P.sim, overview: P.mode === 'overview', selected: P.selected
    };
  };

  function bind() {
    var cv = P.canvas;
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId); P.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(P.pointers);
      if (ids.length === 1) P.drag = { x: e.clientX, y: e.clientY, cx: P.cam.x, cy: P.cam.y, moved: 0, t: performance.now() };
      else if (ids.length === 2) {
        var a = P.pointers[ids[0]], b = P.pointers[ids[1]];
        P.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: P.cam.target }; P.drag = null;
      }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!P.pointers[e.pointerId]) return;
      P.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(P.pointers);
      if (ids.length >= 2 && P.pinch) {
        var a = P.pointers[ids[0]], b = P.pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        P.mode = 'street'; P.follow = false;
        P.cam.target = clamp(P.pinch.s * (d / P.pinch.d), .9, 4.5);
        P.cam.scale = P.cam.target; P.pinch.d = d;
      } else if (P.drag) {
        var dx = e.clientX - P.drag.x, dy = e.clientY - P.drag.y;
        P.drag.moved = Math.max(P.drag.moved, Math.abs(dx) + Math.abs(dy));
        P.cam.x = clamp(P.drag.cx - dx / P.cam.scale, -130, 130);
        P.cam.y = clamp(P.drag.cy + dy / P.cam.scale, -220, 2110);
        if (P.drag.moved > 6) { P.follow = false; P.mode = 'street'; }
      }
    });
    function up(e) {
      var d = P.drag; delete P.pointers[e.pointerId];
      if (Object.keys(P.pointers).length < 2) P.pinch = null;
      if (d && d.moved < 8 && performance.now() - d.t < 600) {
        var id = pick(e.clientX, e.clientY);
        if (P.onSelect) P.onSelect(id);
      }
      if (!Object.keys(P.pointers).length) { P.drag = null; P.pinch = null; }
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); P.mode = 'street'; P.follow = false;
      P.cam.target = clamp(P.cam.target * (e.deltaY > 0 ? .9 : 1.1), .9, 4.5);
    }, { passive: false });
    P.mini.addEventListener('pointerdown', function (e) {
      var r = P.mini.getBoundingClientRect(), t = clamp((e.clientY - r.top - 8) / (r.height - 16), 0, 1);
      var p = cw((1 - t) * 1890); P.mode = 'street'; P.follow = false;
      P.cam.x = p.x; P.cam.y = p.y; P.cam.target = Math.max(2, P.cam.target);
    });
  }
  function pick(cx, cy) {
    var best = null, bd = 999;
    P.shops.forEach(function (s) {
      var p = sPos(s), d = Math.hypot(p.x - cx, p.y - cy);
      var lim = P.mode === 'overview' ? 17 : 21;
      if (d < lim && d < bd) { bd = d; best = s.id; }
    });
    return best;
  }
  function sPos(s) {
    var p = cw(s.bChain), side = s.side === 'W' ? -1 : 1;
    return { x: sx(p.x + side * 20), y: sy(p.y) };
  }

  function loop(now) {
    var dt = Math.min(.05, (now - P.last) / 1000 || .016); P.last = now; P.time += dt;
    update(dt); render(); requestAnimationFrame(loop);
  }

  function update(dt) {
    P.cam.scale += (P.cam.target - P.cam.scale) * Math.min(1, dt * 7);
    var tx = P.cam.x, ty = P.cam.y;
    if (P.mode === 'overview') { var m = cw(945); tx = m.x; ty = m.y; }
    else if (P.follow && P.userChain != null) { var p = cw(P.userChain); tx = p.x; ty = p.y + 55; }
    P.cam.x += (tx - P.cam.x) * Math.min(1, dt * 6);
    P.cam.y += (ty - P.cam.y) * Math.min(1, dt * 6);
    P.cam.y = clamp(P.cam.y, -220, 2110);

    if (P.sim && P.sim.walk) {
      P.sim.chain = Math.min(1885, P.sim.chain + 1.35 * dt);
      P.userChain = P.sim.chain; P.userDist = 0; P.userWorld = cw(P.sim.chain);
    } else if (P.sim) {
      P.userChain = P.sim.chain; P.userWorld = cw(P.sim.chain);
    }
    P.lights = LIGHTS.map(function (c, i) {
      var t = (P.time + i * 3.9) % 18;
      return t < 8 ? 'green' : t < 10 ? 'yellow' : 'red';
    });
    agents(dt);
    if (P.onMove && performance.now() - (P.emit || 0) > 400) {
      P.emit = performance.now(); try { P.onMove(P.getState()); } catch (e) {}
    }
  }

  function lightAhead(c, dir) {
    var idx = -1;
    if (dir > 0) for (var i = 0; i < LIGHTS.length; i++) { if (LIGHTS[i] > c + 1) { idx = i; break; } }
    else for (var j = LIGHTS.length - 1; j >= 0; j--) { if (LIGHTS[j] < c - 1) { idx = j; break; } }
    return idx < 0 ? null : { c: LIGHTS[idx], s: P.lights[idx] };
  }
  function agents(dt) {
    var stops = D.busStops.map(function (b) { return b.chainage; });
    P.agents.forEach(function (a) {
      var target = a.speed;
      if (a.type !== 'ped') {
        var l = lightAhead(a.c, a.dir);
        if (l && l.s !== 'green') {
          var stopAt = l.c - a.dir * 13, d = (stopAt - a.c) * a.dir;
          if (d > 0 && d < 28) target = Math.min(target, Math.max(0, d * 1.5));
        }
      }
      if (a.type === 'bus') {
        if (a.dwell > 0) { a.dwell -= dt; target = 0; }
        else {
          var near = null, nd = 999;
          stops.forEach(function (s) { var d = (s - a.c) * a.dir; if (d > .5 && d < 60 && d < nd) { nd = d; near = s; } });
          if (near != null && nd < 2.5 && a.lastStop !== near) { a.dwell = 2.6; a.lastStop = near; }
        }
      }
      a.v += (target - a.v) * Math.min(1, dt * 3.2);
      a.c += a.dir * a.v * dt;
      if (a.type === 'ped') {
        a.frame = Math.floor(P.time * (a.v > .4 ? 4 : 1)) % 2;
        if (a.c > 1884) { a.c = 1884; a.dir = -1; }
        if (a.c < 6) { a.c = 6; a.dir = 1; }
      } else {
        if (a.c > 1960) a.c = -70;
        if (a.c < -70) a.c = 1960;
      }
    });
  }

  function render() {
    var c = P.ctx;
    c.setTransform(P.dpr, 0, 0, P.dpr, 0, 0); c.imageSmoothingEnabled = false;
    ground(); blocks(); places(); shops(0); cross(); road(); details(); furniture();
    metro(); agentsDraw(); lights(); shops(1); userDraw(); selection(); compass(); mini();
  }

  function ground() {
    var c = P.ctx, g = c.createLinearGradient(0, 0, 0, P.H);
    g.addColorStop(0, '#080d1e'); g.addColorStop(.55, '#0b1226'); g.addColorStop(1, '#070b18');
    c.fillStyle = g; c.fillRect(0, 0, P.W, P.H);
    c.fillStyle = 'rgba(94,231,255,.05)';
    for (var i = 0; i < 40; i++) c.fillRect((i * 97 + 13) % P.W, (i * 173 + 29) % P.H, 1, 1);
  }
  function blocks() {
    var tiny = P.cam.scale < .45;
    P.blocks.forEach(function (b) {
      var p = cw(b.chain), side = b.side === 'W' ? -1 : 1;
      var x = sx(p.x + side * 34), y = sy(p.y + b.w / 2);
      if (tiny) { rect(x, y, sw(b.depth), sw(b.w), 'rgba(28,38,70,.5)'); return; }
      rect(x, y, sw(b.depth), sw(b.w), b.color, '#070b18');
      if (b.win && P.cam.scale > .8) {
        var n = Math.max(2, Math.floor(b.w / 9));
        for (var i = 0; i < n; i++) {
          var wy = y + (i + .5) * sw(b.w) / n;
          rect(x + sw(b.depth) * .22, wy - 1, Math.max(2, sw(b.depth) * .18), 2, 'rgba(255,217,122,.35)');
          rect(x + sw(b.depth) * .58, wy - 1, Math.max(2, sw(b.depth) * .18), 2, 'rgba(255,217,122,.2)');
        }
      }
    });
  }
  function places() {
    if (P.cam.scale < .7) return;
    P.places.forEach(function (p) {
      var w = cw(p.bChain), side = p.side === 'W' ? -1 : 1;
      var x = sx(w.x + side * 31), y = sy(w.y + p.width / 2);
      var rw = sw(p.depth), rh = sw(p.width);
      rect(x, y, rw, rh, '#212c4f', '#0a1022');
      rect(x + rw * .35, y + rh * .25, Math.max(2, rw * .3), Math.max(2, rh * .3), '#2c3a63');
      if (P.cam.scale > 1.9) {
        var lx = side > 0 ? x + rw + 4 : x - 4;
        txt(p.name.length > 7 ? p.name.slice(0, 7) + '…' : p.name, lx, y + rh / 2, '#7d8db6', 8, side > 0 ? 'left' : 'right', 400);
      }
    });
  }
  function shops(phase) {
    P.shops.forEach(function (s) {
      var w = cw(s.bChain), side = s.side === 'W' ? -1 : 1;
      var front = w.x + side * 17, back = w.x + side * (17 + s.depth);
      var left = sx(Math.min(front, back)), top = sy(w.y + s.width / 2);
      var rw = sw(s.depth), rh = sw(s.width);
      if (phase === 0) {
        rect(left, top, rw, rh, '#29345a', '#05070f');
        rect(left + (side > 0 ? 0 : rw - 3), top, 3, rh, '#161f3c');
        if (P.cam.scale > .9) {
          rect(left + rw * .3, top + rh * .2, Math.max(2, rw * .28), Math.max(2, rh * .16), '#33436f');
          rect(left + rw * .3, top + rh * .58, Math.max(2, rw * .28), Math.max(2, rh * .16), '#33436f');
        }
        var awn = CATC[s.cat] || '#ffd23f';
        rect(left + (side > 0 ? 0 : rw - 4), top + rh * .16, 4, rh * .68, awn);
        rect(left + (side > 0 ? 1 : rw - 5), top + rh * .42, 4, Math.max(3, rh * .22), '#0a1020');
      } else {
        var color = CATC[s.cat] || '#ffd23f';
        var cx = sx(front + side * 1.5), cy = sy(w.y);
        var sel = P.selected === s.id;
        if (P.mode === 'overview') {
          rect(cx - 2, cy - 2, 4, 4, color, '#05070f');
        } else {
          rect(cx - 3.5, cy - 3.5, 7, 7, color, '#05070f');
          rect(cx - 1, cy + 3.5, 2, 2, '#05070f');
          if (P.cam.scale > 1.4) {
            rect(cx - 4, cy - 4, 8, 8, '#070b18', color);
            var c2 = P.ctx;
            c2.font = '700 6px "Microsoft YaHei",sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
            c2.fillStyle = color; c2.fillText(CATCH[s.cat] || '店', cx, cy + .5);
          }
        }
        if (P.cam.scale > 2.05 || sel) {
          var name = s.name.replace(/（.*?）/g, '');
          if (name.length > 9) name = name.slice(0, 9) + '…';
          var tx = side > 0 ? sx(back) + 6 : sx(back) - 6;
          txt(name, tx, cy - 1, sel ? '#ffd23f' : '#e9efff', 9, side > 0 ? 'left' : 'right', 700);
          if (sel) txt(s.doorNo, tx, cy + 11, '#5ee7ff', 8, side > 0 ? 'left' : 'right', 400);
        }
      }
    });
  }
  function cross() {
    var c = P.ctx;
    D.crossStreets.forEach(function (x) {
      var p = cw(x.chainage), y = sy(p.y + 9), h = sw(18);
      if (y < -50 || y > P.H + 50) return;
      var l = sx(p.x - 150), w = sw(300);
      c.fillStyle = '#262d4b'; c.fillRect(l, y, w, h);
      c.fillStyle = '#3a4266'; c.fillRect(l, y, w, 1); c.fillRect(l, y + h - 1, w, 1);
      if (P.cam.scale > .75) {
        c.fillStyle = 'rgba(232,217,138,.5)';
        for (var d = -140; d < 140; d += 10) c.fillRect(sx(p.x + d), y + h / 2, sw(5), 1);
      }
      if (P.cam.scale > .75) {
        var ty = y + h + 3;
        txt(x.name, sx(p.x + 100), ty, '#8fa0c8', 8, 'left', 400);
      }
    });
  }
  function band(a, b, color) {
    var c = P.ctx;
    c.beginPath();
    for (var i = 0; i < SP.length; i++) { var p = cw(SP[i].c); var x = sx(p.x + a), y = sy(p.y); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    for (var j = SP.length - 1; j >= 0; j--) { var q = cw(SP[j].c); c.lineTo(sx(q.x + b), sy(q.y)); }
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function road() {
    var c = P.ctx;
    band(-RH - WALK, -RH, '#4b5570');
    band(RH, RH + WALK, '#4b5570');
    band(-RH, RH, '#2a3050');
    [-RH, RH].forEach(function (off) {
      c.beginPath();
      for (var i = 0; i < SP.length; i++) { var p = cw(SP[i].c); var x = sx(p.x + off), y = sy(p.y); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = '#6d7896'; c.lineWidth = 1.2; c.stroke();
    });
    if (P.cam.scale > .45) {
      c.fillStyle = 'rgba(232,217,138,.75)';
      for (var cc = 0; cc < 1890; cc += 9) { var p2 = cw(cc); c.fillRect(sx(p2.x) - .5, sy(p2.y) - sw(3), Math.max(1, sw(.7)), sw(3)); }
    }
    if (P.cam.scale > 1.1) {
      c.fillStyle = 'rgba(233,239,255,.3)';
      [-4.5, 4.5].forEach(function (off) {
        for (var c3 = 4; c3 < 1890; c3 += 8) { var p3 = cw(c3); c.fillRect(sx(p3.x + off), sy(p3.y) - sw(2.4), Math.max(1, sw(.5)), sw(2.4)); }
      });
    }
    if (P.cam.scale > .8) {
      D.crossStreets.forEach(function (x) {
        [x.chainage - 13, x.chainage + 13].forEach(function (cc) {
          var p4 = cw(cc); c.fillStyle = 'rgba(233,239,255,.6)';
          for (var i = -7; i <= 7; i += 3.5) c.fillRect(sx(p4.x + i), sy(p4.y + 3), Math.max(1, sw(1.9)), sw(6));
        });
      });
    }
  }
  function details() {
    if (P.cam.scale < 1.15) return;
    var c = P.ctx; c.fillStyle = 'rgba(20,27,48,.35)';
    for (var cc = 0; cc < 1890; cc += 2.2) {
      var p = cw(cc), y = sy(p.y);
      c.fillRect(sx(p.x - 15), y, sw(6), 1); c.fillRect(sx(p.x + 9), y, sw(6), 1);
    }
  }
  function furniture() {
    if (P.cam.scale < .8) return;
    var c = P.ctx;
    P.trees.forEach(function (t) {
      var p = cw(t.c), side = t.side === 'W' ? -1 : 1, x = sx(p.x + side * 12.2), y = sy(p.y);
      if (x < -20 || x > P.W + 20) return;
      rect(x - 3, y - 3, 6, 6, '#1e6b3d', '#0a1c12'); rect(x - 1, y - 5, 4, 3, '#2f9e57');
      c.fillStyle = '#0a1c12'; c.fillRect(x - 1, y + 3, 2, 3);
    });
    P.lamps.forEach(function (l) {
      var p = cw(l.c), side = l.side === 'W' ? -1 : 1, x = sx(p.x + side * 10.2), y = sy(p.y);
      c.fillStyle = '#8a93b2'; c.fillRect(x, y - 6, 1, 12);
      c.fillStyle = '#ffd97a'; c.fillRect(x - 1, y - 7, 3, 2);
    });
    D.busStops.forEach(function (b) {
      var p = cw(b.chainage), side = b.side === 'W' ? -1 : 1, x = sx(p.x + side * 15.2), y = sy(p.y);
      if (x < -30 || x > P.W + 30) return;
      rect(x - 1, y - 8, 3, 16, '#8a93b2');
      rect(x - 4, y - 12, 9, 5, '#5ee7ff', '#05070f');
      if (P.cam.scale > 1.7) mono('BUS', x + (side > 0 ? 7 : -7), y - 9, '#5ee7ff', 6, side > 0 ? 'left' : 'right');
    });
  }
  function metro() {
    var m = D.metro, p = cw(m.chainage), x = sx(p.x + 16.5), y = sy(p.y);
    if (x > -40 && x < P.W + 40) {
      rect(x - 5, y + 4, 12, 9, '#123c4a', '#5ee7ff');
      rect(x - 2, y + 6, 6, 2, '#5ee7ff'); rect(x - 2, y + 9, 2, 2, '#5ee7ff'); rect(x + 2, y + 9, 2, 2, '#5ee7ff');
      txt('M 民族广场站', x + 9, y + 8, '#5ee7ff', 9, 'left', 700);
    }
    var by = sy(p.y);
    if (by > -20 && by < P.H + 20) {
      var c = P.ctx; c.save(); c.globalAlpha = .65; c.setLineDash([6, 5]);
      c.strokeStyle = '#5ee7ff'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, by + 12); c.lineTo(P.W, by + 12); c.stroke(); c.restore();
      var tt = P.time % 17;
      if (tt < 7) {
        var tx = -60 + (tt / 7) * (P.W + 120);
        for (var i = 0; i < 3; i++) {
          var cx = tx + i * 26;
          rect(cx, by + 6, 22, 8, '#1b4a63', '#5ee7ff');
          rect(cx + 3, by + 8, 5, 3, '#9ff3ff'); rect(cx + 11, by + 8, 5, 3, '#9ff3ff');
        }
        txt('地铁 1 号线 · 地下', Math.max(8, tx + 40), by + 22, '#5ee7ff', 7, 'left', 400);
      }
    }
  }
  function agentsDraw() {
    var camC = nearest(P.cam.x, P.cam.y).c, half = (P.H / P.cam.scale) / 2 + 50;
    if (P.cam.scale < .55) {
      P.agents.forEach(function (a) {
        var p = cw(a.c), col = a.type === 'bus' ? '#7bff9a' : a.type === 'car' ? '#ff6b9d' : '#5ee7ff';
        rect(sx(p.x + a.lane), sy(p.y), 2, 2, col);
      });
      return;
    }
    P.agents.forEach(function (a) {
      if (Math.abs(a.c - camC) > half) return;
      var p = cw(a.c), x = sx(p.x + a.lane), y = sy(p.y);
      if (x < -40 || x > P.W + 40) return;
      if (a.type === 'ped') ped(x, y, a); else if (a.type === 'bike') bike(x, y, a);
      else if (a.type === 'car') car(x, y, a); else bus(x, y, a);
    });
  }
  function ped(x, y, a) {
    rect(x - 2, y - 4, 4, 5, a.color, '#05070f');
    rect(x - 1, y - 8, 3, 3, '#ffd6b0', '#05070f');
    if (a.frame === 0) { rect(x - 2, y + 1, 2, 3, '#2b3350'); rect(x + 1, y + 1, 2, 2, '#2b3350'); }
    else { rect(x - 1, y + 1, 2, 3, '#2b3350'); rect(x + 1, y + 1, 2, 3, '#2b3350'); }
  }
  function bike(x, y, a) {
    var d = a.dir;
    rect(x - 5, y - 1, 10, 3, '#121a30', '#05070f');
    rect(x - 5, y + 2, 2, 2, '#9aa8c8'); rect(x + 3, y + 2, 2, 2, '#9aa8c8');
    rect(x - 1, y - 5, 3, 4, a.color, '#05070f');
    rect(x + d * 3, y - 6, 3, 2, '#ffd6b0');
    rect(x + d * 5, y - 1, 1, 2, '#fff3a0');
  }
  function car(x, y, a) {
    var d = a.dir;
    rect(x - 7, y - 4, 14, 8, a.color, '#05070f');
    rect(x - 3, y - 2, 6, 4, '#0d1730');
    rect(x + d * 5, y - 3, 2, 1, '#fff3a0');
    rect(x - d * 7, y - 3, 1, 2, '#ff5b5b');
    rect(x - 6, y + 4, 3, 2, '#05070f'); rect(x + 3, y + 4, 3, 2, '#05070f');
  }
  function bus(x, y, a) {
    rect(x - 12, y - 5, 24, 10, a.color, '#05070f');
    rect(x - 10, y - 3, 20, 3, '#123c4a');
    for (var i = -8; i < 9; i += 5) rect(x + i, y - 3, 3, 2, '#9ff3ff');
    rect(x + a.dir * 10, y - 2, 2, 1, '#fff3a0');
    rect(x - 11, y + 5, 4, 2, '#05070f'); rect(x + 7, y + 5, 4, 2, '#05070f');
    var c = P.ctx; c.font = '700 6px "Courier New",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#07120a'; c.fillText('B', x, y + 1);
  }
  function lights() {
    if (P.cam.scale < .7) return;
    var c = P.ctx, cols = ['#ff5b5b', '#ffd23f', '#7bff9a'];
    LIGHTS.forEach(function (ch, idx) {
      var p = cw(ch), st = P.lights[idx], active = st === 'red' ? 0 : st === 'yellow' ? 1 : 2;
      [1, -1].forEach(function (side) {
        var x = sx(p.x + side * 10.4), y = sy(p.y + 4);
        c.fillStyle = '#6d7896'; c.fillRect(x, y, 1, 14);
        rect(x - 3, y - 9, 7, 13, '#0a1020', '#5a6588');
        for (var i = 0; i < 3; i++) {
          c.fillStyle = i === active ? cols[i] : '#1c2440';
          c.fillRect(x - 1, y - 8 + i * 4, 3, 3);
        }
      });
    });
  }
  function userDraw() {
    if (P.userWorld == null) return;
    var c = P.ctx, x = sx(P.userWorld.x), y = sy(P.userWorld.y), pulse = (P.time * 1.6) % 1;
    if (P.user && P.user.accuracy > 0) {
      c.beginPath(); c.arc(x, y, Math.max(6, P.user.accuracy * P.cam.scale), 0, Math.PI * 2);
      c.fillStyle = 'rgba(94,231,255,.1)'; c.fill();
      c.strokeStyle = 'rgba(94,231,255,.35)'; c.lineWidth = 1; c.stroke();
    }
    if (P.userDist > 25) {
      var n = nearest(P.userWorld.x, P.userWorld.y);
      c.save(); c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,210,63,.7)';
      c.beginPath(); c.moveTo(x, y); c.lineTo(sx(n.x), sy(n.y)); c.stroke(); c.restore();
    }
    c.beginPath(); c.arc(x, y, 6 + pulse * 8, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(94,231,255,' + (.5 - pulse * .5) + ')'; c.lineWidth = 1; c.stroke();
    var sim = !!P.sim, col = sim ? '#ff6b9d' : '#5ee7ff';
    rect(x - 4, y - 4, 8, 8, col, '#04101a'); rect(x - 1, y - 1, 2, 2, '#04101a');
    txt(sim ? '模拟' : '你', x + 8, y - 8, col, 9, 'left', 900);
    if (P.userDist > 25) mono(Math.round(P.userDist) + 'm', x + 8, y + 3, '#ffd23f', 8, 'left');
  }
  function selection() {
    if (!P.selected) return;
    var s = P.shops.filter(function (x) { return x.id === P.selected; })[0]; if (!s) return;
    var p = cw(s.bChain), side = s.side === 'W' ? -1 : 1, x = sx(p.x + side * 24), y = sy(p.y);
    var b = Math.sin(P.time * 5) * 3, c = P.ctx;
    c.fillStyle = '#ffd23f'; c.beginPath();
    c.moveTo(x, y - 20 - b); c.lineTo(x - 4, y - 27 - b); c.lineTo(x + 4, y - 27 - b); c.closePath(); c.fill();
    c.strokeStyle = '#05070f'; c.stroke();
  }
  function compass() {
    var c = P.ctx, x = 20, y = P.H - 118;
    c.fillStyle = 'rgba(8,13,30,.8)'; c.fillRect(x - 10, y - 18, 28, 34);
    c.strokeStyle = '#23346b'; c.strokeRect(x - 9.5, y - 17.5, 27, 33);
    c.fillStyle = '#ff5b5b'; c.beginPath();
    c.moveTo(x + 4, y - 14); c.lineTo(x, y - 7); c.lineTo(x + 8, y - 7); c.closePath(); c.fill();
    c.fillStyle = '#8fa0c8'; c.fillRect(x + 3, y - 6, 2, 14);
    c.fillStyle = '#e9efff'; c.font = '700 7px "Courier New",monospace'; c.textAlign = 'center'; c.fillText('N', x + 4, y - 20);
  }
  function mini() {
    var c = P.mctx, w = P.mini.width, h = P.mini.height, d = P.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(6,10,24,.9)'; c.fillRect(0, 0, w, h);
    var top = 8 * d, bot = h - 8 * d, x = w / 2;
    c.strokeStyle = '#37436f'; c.lineWidth = 4 * d;
    c.beginPath(); c.moveTo(x, bot); c.lineTo(x, top); c.stroke();
    P.shops.forEach(function (s) {
      var ty = bot - (s.chainage / 1890) * (bot - top);
      var tx = x + (s.side === 'W' ? -1 : 1) * 5 * d;
      c.fillStyle = CATC[s.cat] || '#ffd23f';
      c.fillRect(tx - 1.2 * d, ty - 1.2 * d, 2.4 * d, 2.4 * d);
    });
    var half = (P.H / 2) / P.cam.scale, cc = nearest(P.cam.x, P.cam.y).c;
    var y1 = clamp(bot - ((cc + half) / 1890) * (bot - top), top, bot);
    var y2 = clamp(bot - ((cc - half) / 1890) * (bot - top), top, bot);
    c.strokeStyle = 'rgba(94,231,255,.8)'; c.lineWidth = d;
    c.strokeRect(x - 9 * d, Math.min(y1, y2), 18 * d, Math.max(2 * d, Math.abs(y2 - y1)));
    if (P.userChain != null) {
      var uy = bot - (P.userChain / 1890) * (bot - top);
      c.fillStyle = P.sim ? '#ff6b9d' : '#5ee7ff';
      c.fillRect(x - 3 * d, uy - 3 * d, 6 * d, 6 * d);
    }
    c.fillStyle = '#8fa0c8'; c.font = '700 ' + (7 * d) + 'px "Courier New",monospace';
    c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('N', x, d);
    c.textBaseline = 'bottom'; c.fillText('S', x, h - d);
  }

  window.PixelWalk = P;
})();
