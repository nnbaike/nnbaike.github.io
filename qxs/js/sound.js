/**
 * 火车行驶音效：使用 Web Audio 实时合成，项目内无需任何音频素材
 *
 * 声音构成（越接近真实列车）：
 *   1) 低频隆隆声：棕噪声 + 低通，配合车身共鸣与缓慢起伏，模拟车厢与钢轨的低频震动
 *   2) 钢轨摩擦声：高通白噪声，速度越快越明显
 *   3) 过轨缝声：每节车厢经过时 4 声「咔嗒-咔嗒」，每一下的音高、音量、时值都带随机抖动，
 *      并叠加低频闷响与金属余音，避免机械重复感
 *   4) 末端压缩器：让多层声音叠加时不爆音，动态更自然
 */
const Sound = {
  ctx: null,
  master: null,
  motionGain: null,
  comp: null,
  rumbleGain: null,
  rumbleFilter: null,
  bodyGain: null,
  hissGain: null,
  hissFilter: null,
  brown: null,
  white: null,
  ready: false,

  moving: false,
  speed: 0,
  clackTimer: 0,
  clackInterval: 0.4,
  clackGain: 0.3,

  /** 首次用户交互时创建 / 恢复音频上下文（浏览器自动播放限制） */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;

    const cfg = MAP_CONFIG.sound;
    const ctx = new AC();
    this.ctx = ctx;

    // 主音量 → 压缩器 → 输出
    const master = ctx.createGain();
    master.gain.value = cfg.volume;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 3;
    comp.attack.value = 0.006;
    comp.release.value = 0.2;

    master.connect(comp);
    comp.connect(ctx.destination);
    this.master = master;
    this.comp = comp;

    // 行驶声音总开关：停车时整体静音
    const motion = ctx.createGain();
    motion.gain.value = 0;
    motion.connect(master);
    this.motionGain = motion;

    this.brown = this.createNoise(ctx, 3, 'brown');
    this.white = this.createNoise(ctx, 2, 'white');

    // 低频隆隆声
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.brown;
    rumbleSrc.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = cfg.rumbleHz[0];
    rumbleFilter.Q.value = 0.8;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;

    rumbleSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(motion);
    rumbleSrc.start();

    // 车厢共鸣：从隆隆声里再切出一段低频带通，做出「闷响」
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.value = cfg.bodyHz;
    bodyFilter.Q.value = 2.2;

    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0;

    rumbleFilter.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(motion);

    // 钢轨高频摩擦声
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = this.white;
    hissSrc.loop = true;

    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.value = cfg.hissHz[0];
    hissFilter.Q.value = 0.5;

    const hissGain = ctx.createGain();
    hissGain.gain.value = 0;

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(motion);
    hissSrc.start();

    // 车身轻微起伏：极慢的正弦调制隆隆声音量
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = cfg.swayHz;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = cfg.swayDepth;
    lfo.connect(lfoDepth);
    lfoDepth.connect(rumbleGain.gain);
    lfo.start();

    this.rumbleFilter = rumbleFilter;
    this.rumbleGain = rumbleGain;
    this.bodyGain = bodyGain;
    this.hissFilter = hissFilter;
    this.hissGain = hissGain;
    this.ready = true;

    // 上下文创建前已记录的运动状态，立即生效
    this.adaptToSpeed();
  },

  /** 生成噪声缓冲：brown 更低沉，white 更明亮 */
  createNoise(ctx, seconds, type) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
    } else {
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  },

  /**
   * 设置运动状态，speed 为当前速度（像素/秒），0 表示停车
   * 只在状态变化时由主循环调用
   */
  setMotion(speed) {
    const moving = speed > 0;
    if (moving === this.moving && speed === this.speed) return;
    this.moving = moving;
    this.speed = speed;
    this.adaptToSpeed();
  },

  /** 按速度调整音色与节奏 */
  adaptToSpeed() {
    if (!this.ready) return;

    const cfg = MAP_CONFIG.sound;
    const t = Math.max(0, Math.min(1, this.speed / cfg.referenceSpeed));
    const now = this.ctx.currentTime;
    const smooth = 0.15;

    this.rumbleFilter.frequency.setTargetAtTime(lerpRange(cfg.rumbleHz, t), now, smooth);
    this.rumbleGain.gain.setTargetAtTime(lerpRange(cfg.rumbleGain, t), now, smooth);
    this.bodyGain.gain.setTargetAtTime(lerpRange(cfg.bodyGain, t), now, smooth);
    this.hissFilter.frequency.setTargetAtTime(lerpRange(cfg.hissHz, t), now, smooth);
    this.hissGain.gain.setTargetAtTime(lerpRange(cfg.hissGain, t), now, smooth);

    this.clackInterval = lerpRange(cfg.clackInterval, t);
    this.clackGain = lerpRange(cfg.clackGain, t);

    // 停车时约 60ms 内静音（含已提前排期的撞击声），启动时淡入
    this.motionGain.gain.cancelScheduledValues(now);
    this.motionGain.gain.setTargetAtTime(this.moving ? 1 : 0, now, this.moving ? 0.08 : 0.012);

    if (this.moving) this.clackTimer = Math.max(this.clackTimer, now + 0.02);
  },

  /**
   * 轨道放置 / 移除音效：金属卡扣 + 落地闷响
   * placing 为 true 时是「咔—嗒」两声压轨声，false 时是低沉的拆卸声
   */
  playPlace(placing) {
    this.ensure();
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const cfg = (MAP_CONFIG.sound && MAP_CONFIG.sound.place) || {};
    const volume = cfg.volume == null ? 0.5 : cfg.volume;
    const now = ctx.currentTime + 0.002;
    const jitter = 0.95 + Math.random() * 0.1; // 每次轻微变调，避免重复感

    // 单声金属卡扣：带通噪声的极短冲击
    const click = (time, level, freq, decay) => {
      const src = ctx.createBufferSource();
      src.buffer = this.white;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = freq * jitter;
      band.Q.value = 5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);

      src.connect(band);
      band.connect(gain);
      gain.connect(this.master);
      src.start(time, Math.random() * 1.5, decay + 0.03);
      src.stop(time + decay + 0.04);
    };

    // 落地闷响：三角形波快速下滑，给轨道一点重量感
    const thud = (time, level, f0, decay) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0 * jitter, time);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, time + decay);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(level, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + decay);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(time);
      osc.stop(time + decay + 0.02);
    };

    if (placing) {
      // 「咔—嗒」：钢轨先压入卡槽，再被道钉固定
      click(now, volume, 2600, 0.05);
      click(now + 0.052, volume * 0.72, 1900, 0.07);
      thud(now, volume * 0.75, 150, 0.1);
      click(now + 0.056, volume * 0.18, 4200, 0.16); // 金属余音
    } else {
      click(now, volume * 0.65, 1600, 0.06);
      thud(now + 0.01, volume * 0.55, 105, 0.13);
    }
  },

  /** 每帧调用：提前调度车轮撞击声 */
  update() {
    if (!this.ready || !this.moving) return;
    const ctx = this.ctx;
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    if (this.clackTimer < now) this.clackTimer = now + 0.02;

    const horizon = now + 0.15;
    let guard = 0;
    while (this.clackTimer < horizon && guard++ < 8) {
      this.playCarriagePass(this.clackTimer);
      // 周期加一点随机抖动，避免节拍器般的机械感
      this.clackTimer += this.clackInterval * (0.94 + Math.random() * 0.12);
    }
  },

  /** 一节车厢经过轨缝：前转向架两声 + 后转向架两声 */
  playCarriagePass(time) {
    const gap = Math.min(0.07, this.clackInterval * 0.22);
    const pairGap = this.clackInterval * 0.5;
    const jitter = () => (Math.random() - 0.5) * 0.01;

    this.playHit(time + jitter(), 1);
    this.playHit(time + gap + jitter(), 0.6);
    this.playHit(time + pairGap + jitter(), 0.82);
    this.playHit(time + pairGap + gap + jitter(), 0.5);
  },

  /** 单次撞击：高频冲击 + 低频闷响 + 金属余音 */
  playHit(time, strength) {
    const ctx = this.ctx;
    if (!ctx) return;

    const level = Math.max(0.0002, this.clackGain * strength);

    // 钢轨接缝的高频冲击
    const src = ctx.createBufferSource();
    src.buffer = this.white;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1850 + Math.random() * 950;
    band.Q.value = 1.2 + Math.random() * 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05 + Math.random() * 0.035);

    src.connect(band);
    band.connect(gain);
    gain.connect(this.motionGain);
    src.start(time, Math.random() * 1.5, 0.1);
    src.stop(time + 0.12);

    // 车轮压过接缝的低频闷响
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const f0 = 104 + Math.random() * 18;
    osc.frequency.setValueAtTime(f0, time);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.52, time + 0.09);

    const thud = ctx.createGain();
    thud.gain.setValueAtTime(level * 0.7, time);
    thud.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    osc.connect(thud);
    thud.connect(this.motionGain);
    osc.start(time);
    osc.stop(time + 0.13);

    // 钢轨金属余音（只在较重的一击上出现）
    if (strength > 0.7) {
      const ringSrc = ctx.createBufferSource();
      ringSrc.buffer = this.white;

      const ring = ctx.createBiquadFilter();
      ring.type = 'bandpass';
      ring.frequency.value = 3200 + Math.random() * 900;
      ring.Q.value = 9;

      const ringGain = ctx.createGain();
      ringGain.gain.setValueAtTime(0.0001, time);
      ringGain.gain.linearRampToValueAtTime(level * 0.22, time + 0.006);
      ringGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);

      ringSrc.connect(ring);
      ring.connect(ringGain);
      ringGain.connect(this.motionGain);
      ringSrc.start(time, Math.random() * 1.5, 0.18);
      ringSrc.stop(time + 0.2);
    }
  }
};

/** 在 [慢, 快] 区间内按 0~1 插值 */
function lerpRange(range, t) {
  return range[0] + (range[1] - range[0]) * t;
}
