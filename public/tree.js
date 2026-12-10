/**
 * 高密度电影级 3D 粒子松树引擎（5,000+ 粒子 · 真实分层下垂松枝结构）
 *
 * 视觉核心：
 * - 16 层自然下垂的 3D 松树轮盘枝桠 + 二级分枝针簇，塑造蓬松锯齿松树实体轮廓
 * - 三层渲染融合：体积云雾树芯光团（不透黑） + 3,800+ 细碎高密松针星尘（极速批渲染） + 枝梢碎钻闪光点
 * - 树底中心精致发光圣诞礼物盒 + 650+ 颗地面透视星尘雪海涟漪
 * - 完整开场分镜（底部礼物盒星光点亮 -> 螺旋光带升空 -> 5000+ 松枝粒子逐层聚拢成树 -> 挂饰与星尘闪耀 -> 底部浮现花体字）
 * - 默认「粉雪梦境」主视觉（还原霜雪粉银松树质感），支持一键切换「极光冰雪」/「香槟奢金」
 * - 完整保留：双击/按钮星云聚散变形、枝头 3D 拍立得祝福挂牌、夜空流光烟花、音乐脉动
 */

(function (global) {
  'use strict';

  const SPRITE_THEMES = {
    silver: ['rgba(255, 255, 255, 1)', 'rgba(224, 242, 254, 0.88)', 'rgba(147, 197, 253, 0.24)', 'rgba(147, 197, 253, 0)'],
    gold: ['rgba(255, 253, 242, 1)', 'rgba(255, 224, 140, 0.86)', 'rgba(245, 166, 35, 0.24)', 'rgba(245, 158, 11, 0)'],
    warmWhite: ['rgba(255, 255, 255, 1)', 'rgba(255, 244, 248, 0.85)', 'rgba(253, 210, 230, 0.22)', 'rgba(253, 210, 230, 0)'],
    rose: ['rgba(255, 248, 252, 1)', 'rgba(249, 178, 214, 0.88)', 'rgba(219, 112, 165, 0.26)', 'rgba(219, 112, 165, 0)'],
    roseDeep: ['rgba(244, 170, 206, 0.52)', 'rgba(186, 104, 154, 0.24)', 'rgba(110, 48, 92, 0.08)', 'rgba(80, 30, 70, 0)'],
    auroraDeep: ['rgba(147, 218, 253, 0.45)', 'rgba(56, 165, 218, 0.22)', 'rgba(20, 82, 136, 0.08)', 'rgba(10, 40, 80, 0)'],
    goldDeep: ['rgba(253, 218, 130, 0.46)', 'rgba(217, 140, 40, 0.22)', 'rgba(128, 68, 14, 0.08)', 'rgba(80, 40, 8, 0)'],
    crimson: ['rgba(255, 241, 242, 1)', 'rgba(251, 113, 133, 0.88)', 'rgba(225, 29, 72, 0.26)', 'rgba(225, 29, 72, 0)'],
    ice: ['rgba(240, 249, 255, 1)', 'rgba(125, 211, 252, 0.86)', 'rgba(56, 189, 248, 0.24)', 'rgba(56, 189, 248, 0)']
  };

  /** 三套高密度霜雪松树主题：默认 rose（参考图同款粉雪星尘松树） */
  const SCENE_THEMES = {
    rose: {
      name: '粉雪梦境',
      sky: ['#030207', '#080510', '#0e0818', '#090511', '#030206'],
      aurora: [
        ['rgba(244, 155, 200, 0)', 'rgba(232, 135, 188, 0.075)', 'rgba(176, 120, 216, 0.025)'],
        ['rgba(255, 210, 232, 0)', 'rgba(192, 132, 224, 0.055)', 'rgba(244, 155, 200, 0.02)']
      ],
      coreSprite: 'roseDeep',
      sparkSprite: 'rose',
      starSprite: 'warmWhite',
      // 4 档由内到外的松针色彩：暗调枝底 -> 柔雾粉 -> 珍珠粉白 -> 枝梢碎钻纯白
      needleColors: ['#9d5c82', '#d896ba', '#f7d4e6', '#ffffff'],
      groundColors: ['rgba(214, 150, 190,', 'rgba(255, 235, 246,'],
      haloInner: 'rgba(248, 192, 222,',
      haloOuter: 'rgba(186, 112, 168,',
      ribbonOuter: 'rgba(249, 180, 218,',
      ribbonCore: 'rgba(255, 248, 252,',
      rippleOuter: 'rgba(244, 172, 212,',
      rippleInner: 'rgba(255, 242, 249,',
      fireworkSprites: ['rose', 'warmWhite', 'gold', 'silver']
    },
    aurora: {
      name: '极光冰雪',
      sky: ['#020612', '#051126', '#081b38', '#051024', '#020610'],
      aurora: [
        ['rgba(56, 189, 248, 0)', 'rgba(45, 212, 191, 0.12)', 'rgba(56, 189, 248, 0.04)'],
        ['rgba(129, 140, 248, 0)', 'rgba(99, 102, 241, 0.09)', 'rgba(34, 211, 238, 0.035)']
      ],
      coreSprite: 'auroraDeep',
      sparkSprite: 'ice',
      starSprite: 'silver',
      needleColors: ['#2d6a8e', '#74b9d8', '#cbeeff', '#ffffff'],
      groundColors: ['rgba(125, 211, 252,', 'rgba(240, 249, 255,'],
      haloInner: 'rgba(186, 230, 253,',
      haloOuter: 'rgba(56, 189, 248,',
      ribbonOuter: 'rgba(147, 197, 253,',
      ribbonCore: 'rgba(255, 255, 255,',
      rippleOuter: 'rgba(125, 211, 252,',
      rippleInner: 'rgba(248, 252, 255,',
      fireworkSprites: ['silver', 'ice', 'gold', 'crimson']
    },
    gold: {
      name: '香槟奢金',
      sky: ['#06040a', '#100c14', '#18111a', '#0f0a12', '#040307'],
      aurora: [
        ['rgba(251, 191, 36, 0)', 'rgba(245, 166, 56, 0.085)', 'rgba(253, 224, 120, 0.03)'],
        ['rgba(254, 243, 199, 0)', 'rgba(217, 139, 36, 0.065)', 'rgba(251, 191, 36, 0.025)']
      ],
      coreSprite: 'goldDeep',
      sparkSprite: 'gold',
      starSprite: 'gold',
      needleColors: ['#966424', '#dfb062', '#fce6b3', '#fffdf5'],
      groundColors: ['rgba(245, 198, 118,', 'rgba(255, 248, 224,'],
      haloInner: 'rgba(255, 224, 150,',
      haloOuter: 'rgba(225, 154, 52,',
      ribbonOuter: 'rgba(251, 191, 36,',
      ribbonCore: 'rgba(255, 252, 240,',
      rippleOuter: 'rgba(251, 191, 36,',
      rippleInner: 'rgba(255, 248, 224,',
      fireworkSprites: ['gold', 'warmWhite', 'rose', 'crimson']
    }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function createGlowSprite(stops, size = 64) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const half = size / 2;
    const grad = c.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.24, stops[1]);
    grad.addColorStop(0.58, stops[2]);
    grad.addColorStop(1, stops[3]);
    c.fillStyle = grad;
    c.fillRect(0, 0, size, size);
    return off;
  }

  /** 离屏精绘：树脚中央发光小圣诞礼物盒（参考图点睛细节！） */
  function createGiftBoxSprite(size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 6;

    // 礼物盒四周溢出暖粉白柔光
    const glow = c.createRadialGradient(cx, cy - 2, 4, cx, cy - 2, size * 0.48);
    glow.addColorStop(0, 'rgba(255, 245, 250, 0.92)');
    glow.addColorStop(0.35, 'rgba(252, 206, 228, 0.45)');
    glow.addColorStop(0.7, 'rgba(244, 162, 202, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, size, size);

    const bw = 26;
    const bh = 22;
    const x = cx - bw / 2;
    const y = cy - bh / 2;

    // 盒身
    const boxGrad = c.createLinearGradient(x, y, x + bw, y + bh);
    boxGrad.addColorStop(0, '#fff9fc');
    boxGrad.addColorStop(0.55, '#f6dce9');
    boxGrad.addColorStop(1, '#d8adc4');
    c.fillStyle = boxGrad;
    c.fillRect(x, y + 4, bw, bh - 4);

    // 盒盖
    c.fillStyle = '#ffffff';
    c.fillRect(x - 2, y, bw + 4, 6);

    // 十字丝带
    c.fillStyle = '#f48fb1';
    c.fillRect(cx - 2.2, y, 4.4, bh);
    c.fillRect(x, y + 11, bw, 3.6);

    // 顶部丝带蝴蝶结
    c.strokeStyle = '#ffbdd6';
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(cx - 5, y - 3, 5, 2.8, -0.35, 0, Math.PI * 2);
    c.ellipse(cx + 5, y - 3, 5, 2.8, 0.35, 0, Math.PI * 2);
    c.stroke();

    return off;
  }

  /** 离屏精绘：六瓣微霜雪花（用于飘雪前景与枝头雪晶） */
  function createSnowflakeSprite(size = 64) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    const halo = c.createRadialGradient(cx, cy, 1, cx, cy, size * 0.45);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
    halo.addColorStop(0.5, 'rgba(230, 240, 255, 0.18)');
    halo.addColorStop(1, 'rgba(230, 240, 255, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    const arm = size * 0.26;
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((Math.PI / 3) * i);
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -arm);
      c.stroke();
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(0, -arm * 0.55);
      c.lineTo(-arm * 0.24, -arm * 0.76);
      c.moveTo(0, -arm * 0.55);
      c.lineTo(arm * 0.24, -arm * 0.76);
      c.stroke();
      c.restore();
    }
    c.restore();
    return off;
  }

  /** 离屏精绘：枝头迷你发光金边拍立得祝福挂牌 */
  function createWishTagSprite(accentColor = '#ffd479', size = 84) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 2;

    const halo = c.createRadialGradient(cx, cy, 4, cx, cy, size * 0.46);
    halo.addColorStop(0, 'rgba(255, 240, 225, 0.55)');
    halo.addColorStop(0.55, 'rgba(249, 178, 214, 0.16)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);

    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -22);
    c.lineTo(0, -14);
    c.stroke();

    const w = 24;
    const h = 30;
    const x = -w / 2;
    const y = -h / 2 + 1;

    c.fillStyle = 'rgba(255, 252, 248, 0.94)';
    c.strokeStyle = accentColor;
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, 3.5) : c.rect(x, y, w, h);
    c.fill();
    c.stroke();

    const innerGrad = c.createLinearGradient(0, y + 3, 0, y + 21);
    innerGrad.addColorStop(0, '#1e1032');
    innerGrad.addColorStop(1, '#3b184e');
    c.fillStyle = innerGrad;
    c.fillRect(x + 3, y + 3, w - 6, 17);

    c.fillStyle = accentColor;
    c.beginPath();
    c.arc(0, y + 11.5, 2.5, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = 'rgba(100, 116, 139, 0.5)';
    c.fillRect(x + 5, y + 24, w - 10, 1.8);
    c.restore();
    return off;
  }

  class StarlightTreeScene {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.onSequenceStage = typeof options.onSequenceStage === 'function' ? options.onSequenceStage : () => {};
      this.onWishCardClick = typeof options.onWishCardClick === 'function' ? options.onWishCardClick : () => {};
      this.onNebulaChange = typeof options.onNebulaChange === 'function' ? options.onNebulaChange : () => {};

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      // 默认使用参考图同款「粉雪梦境」超密霜雪松树
      this.themeKey = options.initialTheme && SCENE_THEMES[options.initialTheme] ? options.initialTheme : 'rose';

      this.sprites = {};
      Object.keys(SPRITE_THEMES).forEach((key) => {
        this.sprites[key] = createGlowSprite(SPRITE_THEMES[key], 64);
      });

      this.giftSprite = createGiftBoxSprite(96);
      this.snowSprite = createSnowflakeSprite(64);
      this.wishTagSprites = {
        gold: createWishTagSprite('#ffd479', 84),
        snow: createWishTagSprite('#f8fafc', 84),
        crimson: createWishTagSprite('#fda4af', 84),
        ice: createWishTagSprite('#7dd3fc', 84)
      };

      this.time = 0;
      this.seqTime = 0;
      this.lastFrame = 0;
      this.rafId = null;

      this.stageFlags = {
        topLit: false,
        titleRevealed: false,
        readyForDanmaku: false
      };

      this.rotationY = 0;
      this.autoSpeed = 0.21;
      this.velocityY = 0;
      this.tiltX = 0.065;
      this.targetTiltX = 0.065;

      // 🌌 聚散变形状态（0 = 饱满松树，1 = 漫天旋转银河星云）
      this.nebulaMode = false;
      this.nebulaMix = 0;

      this.musicPulse = 0;
      this.waveProgress = -1;
      this.waveColor = 'warmWhite';
      this.starFlare = 0;

      // 粒子池
      this.bgStars = [];
      this.snowflakes = [];
      this.ambientDust = [];
      this.trailDust = [];
      this.coreClouds = [];       // ~260 个内部柔和体积光团（让树身厚实不透黑）
      this.needles = [];          // ~3,800+ 颗真实分层下垂松枝微粒（高性能分桶绘制）
      this.tipSparkles = [];      // ~320 颗枝梢碎钻星芒高光
      this.groundDust = [];       // ~620 颗树底星尘银河雪海
      this.wishNodes = [];
      this.renderedWishHits = [];
      this.lakeRipples = [];
      this.burstParticles = [];
      this.wishComets = [];
      this.fireworkRockets = [];
      this.fireworkSparks = [];

      this.nextRippleIn = 0.25;
      this.starScreenPos = { x: 0, y: 0 };

      this.pointer = {
        active: false,
        lastX: 0,
        lastY: 0,
        moved: 0,
        lastTapTime: 0,
        lastTapX: 0,
        lastTapY: 0
      };

      this.resize();
      this.initBackground();
      this.initDensePineTree();
      this.bindEvents();
      this.start();
    }

    getTheme() {
      return SCENE_THEMES[this.themeKey] || SCENE_THEMES.rose;
    }

    setTheme(key) {
      if (!SCENE_THEMES[key]) return this.themeKey;
      this.themeKey = key;
      this.triggerTreeWave(SCENE_THEMES[key].starSprite);
      this.spawnLakeRipple(0.95);
      return this.themeKey;
    }

    toggleNebula(forceState) {
      if (this.seqTime < 8.4) {
        this.seqTime = 9.0;
        if (!this.stageFlags.topLit) {
          this.stageFlags.topLit = true;
          this.onSequenceStage('topLit');
        }
        if (!this.stageFlags.titleRevealed) {
          this.stageFlags.titleRevealed = true;
          this.onSequenceStage('titleReveal');
        }
        if (!this.stageFlags.readyForDanmaku) {
          this.stageFlags.readyForDanmaku = true;
          this.onSequenceStage('readyForDanmaku');
        }
      }
      const next = typeof forceState === 'boolean' ? forceState : !this.nebulaMode;
      this.nebulaMode = next;
      this.starFlare = 1.1;
      this.spawnLakeRipple(1.0);
      this.onNebulaChange(this.nebulaMode);
      return this.nebulaMode;
    }

    setWishes(wishes) {
      if (!Array.isArray(wishes)) return;
      const visibleWishes = wishes.slice(-14);
      const count = visibleWishes.length;
      this.wishNodes = visibleWishes.map((wish, idx) => {
        const ratio = count <= 1 ? 0.45 : idx / (count - 1);
        const hNorm = 0.14 + ratio * 0.68;
        const tFromTop = 1 - hNorm;
        const angle = idx * 2.39996 + 1.15;
        const radiusNorm = (0.08 + Math.pow(tFromTop, 0.85) * 0.94) * 1.08;

        const nebTheta = idx * 2.39996 + 0.5;
        const nebPhi = Math.acos(1 - 2 * ((idx + 0.5) / Math.max(count, 1)));
        const nebR = 165 + (idx % 3) * 48;

        return {
          wish,
          hNorm,
          tFromTop,
          angle,
          radiusNorm,
          appearAt: 6.4 + ratio * 1.4,
          phase: idx * 1.17,
          nebX: Math.sin(nebPhi) * Math.cos(nebTheta) * nebR,
          nebY: Math.cos(nebPhi) * nebR * 0.82,
          nebZ: Math.sin(nebPhi) * Math.sin(nebTheta) * nebR
        };
      });
    }

    launchFireworks(count = 3) {
      const sprites = this.getTheme().fireworkSprites;
      for (let i = 0; i < count; i++) {
        const sideSpread = count === 1
          ? (Math.random() < 0.5 ? 0.25 : 0.75)
          : lerp(0.18, 0.82, i / Math.max(count - 1, 1)) + (Math.random() - 0.5) * 0.08;
        const startX = clamp(sideSpread, 0.14, 0.86) * this.width;
        const targetY = this.height * (0.12 + Math.random() * 0.22);
        this.fireworkRockets.push({
          delay: i * 0.26,
          x: startX + (Math.random() - 0.5) * 30,
          y: this.lakeY - 8,
          targetX: startX,
          targetY,
          progress: 0,
          duration: 0.62 + Math.random() * 0.22,
          sprite: sprites[Math.floor(Math.random() * sprites.length)],
          trail: []
        });
      }
    }

    replayOpening() {
      this.nebulaMode = false;
      this.nebulaMix = 0;
      this.onNebulaChange(false);

      this.seqTime = 0;
      this.rotationY = 0;
      this.velocityY = 0;
      this.targetTiltX = 0.065;
      this.trailDust = [];
      this.lakeRipples = [];
      this.burstParticles = [];
      this.starFlare = 0;
      this.waveProgress = -1;
      this.stageFlags = {
        topLit: false,
        titleRevealed: false,
        readyForDanmaku: false
      };
      this.onSequenceStage('reset');
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(rect.width || window.innerWidth, 320);
      this.height = Math.max(rect.height || window.innerHeight, 480);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const stageWidth = Math.min(this.width, this.height * 0.64);
      this.treeHeight = clamp(this.height * 0.53, 300, 540);
      this.treeRadius = clamp(stageWidth * 0.42, 126, 224);
      this.centerX = this.width * 0.5;
      this.centerY = this.height * 0.455;
      this.lakeY = this.centerY + this.treeHeight * 0.525;
      this.fov = Math.max(600, this.treeHeight * 1.58);

      this.starScreenPos = {
        x: this.centerX,
        y: this.centerY - this.treeHeight * 0.52
      };

      if (this.bgStars.length > 0) {
        this.initBackground();
      }
    }

    initBackground() {
      // 深邃夜空细碎星辰
      const starCount = this.width < 600 ? 150 : 220;
      this.bgStars = [];
      for (let i = 0; i < starCount; i++) {
        const cRoll = Math.random();
        let tint = '#ffffff';
        if (cRoll < 0.35) tint = '#fde2ef';
        else if (cRoll < 0.60) tint = '#dbeafe';
        this.bgStars.push({
          x: Math.random() * this.width,
          y: Math.random() * (this.lakeY + 12),
          r: 0.4 + Math.random() * 1.15,
          alpha: 0.14 + Math.random() * 0.58,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 2.2,
          tint
        });
      }

      // 开场底部礼物盒/六角星周围漂浮星尘
      this.ambientDust = [];
      for (let i = 0; i < 32; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 76;
        this.ambientDust.push({
          offsetX: Math.cos(angle) * dist,
          offsetY: Math.sin(angle) * dist * 0.52 - Math.random() * 26,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.2,
          driftY: 6 + Math.random() * 14,
          size: 3.0 + Math.random() * 4.0,
          alpha: 0.35 + Math.random() * 0.52
        });
      }

      // 细腻飘雪
      const snowCount = this.width < 600 ? 95 : 135;
      this.snowflakes = [];
      for (let i = 0; i < snowCount; i++) {
        const depth = Math.random();
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: lerp(0.65, 2.4, depth * depth),
          speedY: lerp(12, 42, depth),
          driftAmp: lerp(9, 26, depth),
          driftFreq: lerp(0.35, 1.15, Math.random()),
          phase: Math.random() * Math.PI * 2,
          alpha: lerp(0.18, 0.78, depth),
          isCrystal: depth > 0.87
        });
      }
    }

    /** 螺旋起飞轨迹：u 从 0（底）到 1（顶），起飞初期立即向右上方盘旋 */
    getSpiralPoint(u, radiusScale = 1.0) {
      const halfH = this.treeHeight * 0.5;
      const turns = 5.4;
      const coneProfile = Math.pow(1 - u, 0.85);
      const liftRadius = u < 0.08 ? lerp(0.16, 1.0, u / 0.08) : 1.0;
      const r = this.treeRadius * (0.04 + 0.96 * coneProfile) * liftRadius * radiusScale;
      const theta = u * Math.PI * 2 * turns;
      return {
        x: Math.sin(theta) * r,
        y: halfH - u * this.treeHeight,
        z: Math.cos(theta) * r
      };
    }

    /**
     * 核心升级：生成 5,000+ 超密真实分层下垂松枝圣诞树！
     * 1. 16 层错落松枝轮盘，每层伸出 6~12 根向外下垂的实体松枝
     * 2. 每根树枝密布成簇松针微粒 + 枝梢霜雪高光
     * 3. 树芯体积云雾光团填充，让树拥有真实厚重立体感（绝不稀疏透黑！）
     * 4. 树底 620+ 颗透视星尘雪海
     */
    initDensePineTree() {
      this.coreClouds = [];
      this.needles = [];
      this.tipSparkles = [];
      this.groundDust = [];

      const isCompact = this.width < 520;
      const numLayers = 17;
      const needlesPerUnit = isCompact ? 1.0 : 1.28;

      const makeNebulaCoord = (idx, total) => {
        const arm = (idx % 3) * ((Math.PI * 2) / 3);
        const dist = 55 + Math.pow(Math.random(), 0.62) * 280;
        const th = arm + dist * 0.015 + (Math.random() - 0.5) * 0.95;
        const ny = (Math.random() - 0.5) * 250 * (1 - dist / 430) + (Math.random() - 0.5) * 95;
        return { nx: Math.cos(th) * dist, ny, nz: Math.sin(th) * dist };
      };

      let needleIndex = 0;

      // === 1. 17 层真实下垂松枝与二级针簇 ===
      for (let layer = 0; layer < numLayers; layer++) {
        // tFromTop: 0.015 (树尖) -> 0.985 (最底层大松枝)
        const tFromTop = 0.015 + (layer / (numLayers - 1)) * 0.97;
        const hNorm = 1 - tFromTop; // 0 底 -> 1 顶

        // 真实云杉/冷杉外廓：顶部尖锐优雅，中下部丰满外张，最底一层略微舒展
        const layerMaxR = 0.05 + Math.pow(tFromTop, 0.84) * 0.98;
        const branchCount = Math.round(5 + tFromTop * 8); // 顶层 5 枝 -> 底层 13 枝
        const layerAngleOffset = layer * 0.92; // 黄金错位，上下层枝条交错填满缝隙

        // 每一层的核心柔光体积团（填实树芯立体感）
        const cloudCount = Math.round(6 + tFromTop * 14);
        for (let c = 0; c < cloudCount; c++) {
          const cAng = (Math.PI * 2 * c) / cloudCount + layerAngleOffset + (Math.random() - 0.5) * 0.4;
          const cRad = layerMaxR * (0.22 + Math.random() * 0.62);
          const { nx, ny, nz } = makeNebulaCoord(c + layer * 17, 300);
          this.coreClouds.push({
            hNorm,
            xNorm: Math.cos(cAng) * cRad,
            yNorm: tFromTop - 0.5 + (Math.random() - 0.5) * 0.045,
            zNorm: Math.sin(cAng) * cRad,
            nx, ny, nz,
            size: (24 + tFromTop * 32) * (0.78 + Math.random() * 0.45),
            alpha: 0.16 + Math.random() * 0.14,
            phase: Math.random() * Math.PI * 2
          });
        }

        // 为每一根主树枝生成密集针叶与下垂枝梢
        for (let b = 0; b < branchCount; b++) {
          const baseAngle = layerAngleOffset + (Math.PI * 2 * b) / branchCount + (Math.random() - 0.5) * 0.24;
          const branchLen = layerMaxR * (0.86 + Math.random() * 0.22);
          // 下垂弧度：中下层松枝像挂满白雪一样优雅微垂，形成真实锯齿树裙！
          const droopAmt = 0.018 + tFromTop * 0.068;

          // 每根主枝上的松针密度（越宽越密，总计 3,600 ~ 4,600 颗！）
          const ptsOnBranch = Math.round((11 + tFromTop * 25) * needlesPerUnit);

          for (let k = 0; k < ptsOnBranch; k++) {
            const s = Math.pow(Math.random(), 0.62); // 0 树干 -> 1 枝梢（偏向中后段更浓密）
            const r = branchLen * s;
            // 沿枝条两侧自然展开的小松针羽叶（形成立体枝簇）
            const spreadWidth = (0.028 + s * 0.075) * (0.55 + tFromTop * 0.65);
            const sideOffset = (Math.random() - 0.5) * 2 * spreadWidth;
            const perpAngle = baseAngle + Math.PI * 0.5;

            const xNorm = Math.cos(baseAngle) * r + Math.cos(perpAngle) * sideOffset;
            const zNorm = Math.sin(baseAngle) * r + Math.sin(perpAngle) * sideOffset;
            // 枝条抛物线下垂 + 枝簇厚度
            const yDroop = droopAmt * s * s;
            const yCluster = (Math.random() - 0.42) * (0.022 + s * 0.028);
            const yNorm = (tFromTop - 0.5) + yDroop + yCluster;

            // 颜色层级：越靠近枝梢和外层越亮、越白（模拟枝头挂满霜雪与碎钻！）
            const outerScore = s * 0.72 + (1 - Math.abs(yCluster) * 14) * 0.18 + Math.random() * 0.22;
            let bucket = 0; // 0:暗底 1:主粉 2:珠光浅白 3:纯白碎钻高光
            if (outerScore > 0.88) bucket = 3;
            else if (outerScore > 0.62) bucket = 2;
            else if (outerScore > 0.34) bucket = 1;
            else bucket = 0;

            const scatterAng = baseAngle + (Math.random() - 0.5) * 1.5;
            const scatterDist = 28 + Math.random() * 72;
            const { nx, ny, nz } = makeNebulaCoord(needleIndex++, 4200);

            this.needles.push({
              hNorm,
              xNorm,
              yNorm,
              zNorm,
              sx: Math.cos(scatterAng) * scatterDist,
              sy: (Math.random() - 0.3) * 32,
              sz: Math.sin(scatterAng) * scatterDist,
              nx, ny, nz,
              bucket,
              size: bucket === 3 ? (1.35 + Math.random() * 1.55) : (1.1 + Math.random() * 1.45),
              alpha: bucket === 3 ? (0.72 + Math.random() * 0.28) : (0.42 + Math.random() * 0.48),
              phase: Math.random() * Math.PI * 2,
              speed: 1.8 + Math.random() * 3.8
            });
          }

          // 枝梢外端镶嵌 1~2 颗碎钻星芒高光点（还原参考图满树细碎星芒感！）
          const tipCount = tFromTop > 0.35 ? 2 : 1;
          for (let tp = 0; tp < tipCount; tp++) {
            const s = tp === 0 ? (0.94 + Math.random() * 0.08) : (0.64 + Math.random() * 0.24);
            const r = branchLen * s;
            const xNorm = Math.cos(baseAngle) * r + (Math.random() - 0.5) * 0.035;
            const zNorm = Math.sin(baseAngle) * r + (Math.random() - 0.5) * 0.035;
            const yNorm = (tFromTop - 0.5) + droopAmt * s * s + (Math.random() - 0.5) * 0.015;
            const { nx, ny, nz } = makeNebulaCoord(needleIndex++, 4200);

            this.tipSparkles.push({
              hNorm,
              xNorm,
              yNorm,
              zNorm,
              nx, ny, nz,
              size: 5.5 + Math.random() * 7.0,
              alpha: 0.62 + Math.random() * 0.38,
              phase: Math.random() * Math.PI * 2,
              speed: 2.2 + Math.random() * 3.6,
              isWhite: Math.random() < 0.62
            });
          }
        }
      }

      // === 2. 树芯内部填充细碎星尘（确保任何角度旋转都饱满丰盈） ===
      const fillCount = isCompact ? 520 : 720;
      for (let i = 0; i < fillCount; i++) {
        const tFromTop = Math.pow(Math.random(), 0.72);
        const hNorm = 1 - tFromTop;
        const maxR = (0.04 + Math.pow(tFromTop, 0.85) * 0.92) * Math.sqrt(Math.random()) * 0.88;
        const ang = Math.random() * Math.PI * 2;
        const { nx, ny, nz } = makeNebulaCoord(needleIndex++, 4800);
        this.needles.push({
          hNorm,
          xNorm: Math.cos(ang) * maxR,
          yNorm: tFromTop - 0.5 + (Math.random() - 0.5) * 0.02,
          zNorm: Math.sin(ang) * maxR,
          sx: Math.cos(ang) * 45,
          sy: (Math.random() - 0.5) * 26,
          sz: Math.sin(ang) * 45,
          nx, ny, nz,
          bucket: Math.random() < 0.45 ? 0 : (Math.random() < 0.7 ? 1 : 2),
          size: 1.2 + Math.random() * 1.6,
          alpha: 0.36 + Math.random() * 0.46,
          phase: Math.random() * Math.PI * 2,
          speed: 1.6 + Math.random() * 3.2
        });
      }

      // === 3. 树底地面 650+ 颗透视星尘雪海（还原参考图底部梦幻粉银星海！） ===
      const groundCount = isCompact ? 540 : 740;
      for (let i = 0; i < groundCount; i++) {
        const arm = (i % 4) * (Math.PI * 0.5);
        const distNorm = 0.22 + Math.pow(Math.random(), 0.68) * 1.78;
        const angle = arm + distNorm * 1.9 + (Math.random() - 0.5) * 1.65;
        this.groundDust.push({
          distNorm,
          angle,
          speed: 0.055 + Math.random() * 0.065,
          size: 0.95 + Math.random() * 1.85,
          alpha: clamp((1.15 - distNorm * 0.52) * (0.28 + Math.random() * 0.62), 0.08, 0.9),
          phase: Math.random() * Math.PI * 2,
          bright: Math.random() < 0.42
        });
      }
    }

    findHitWishCard(x, y) {
      for (let i = this.renderedWishHits.length - 1; i >= 0; i--) {
        const hit = this.renderedWishHits[i];
        if (Math.hypot(x - hit.x, y - hit.y) <= hit.hitRadius) {
          return hit.wish;
        }
      }
      return null;
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      const el = this.canvas;
      const onDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        this.pointer.active = true;
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;
        this.pointer.moved = 0;
      };

      const onMove = (e) => {
        if (!this.pointer.active) return;
        const dx = e.clientX - this.pointer.lastX;
        const dy = e.clientY - this.pointer.lastY;
        this.pointer.moved += Math.hypot(dx, dy);
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;

        if (this.seqTime > 5.4) {
          this.rotationY += dx * 0.008;
          this.velocityY = clamp(dx * 0.042, -2.4, 2.4);
          this.targetTiltX = clamp(this.targetTiltX + dy * 0.0014, -0.15, 0.22);
        }
      };

      const onUp = (e) => {
        if (!this.pointer.active) return;
        this.pointer.active = false;
        if (this.pointer.moved < 10) {
          const x = e.clientX;
          const y = e.clientY;
          const now = performance.now();

          const hitWish = this.findHitWishCard(x, y);
          if (hitWish) {
            this.spawnTapSparkles(x, y, 22, 'gold');
            this.onWishCardClick(hitWish);
            return;
          }

          const isDoubleTap =
            now - this.pointer.lastTapTime < 340 &&
            Math.hypot(x - this.pointer.lastTapX, y - this.pointer.lastTapY) < 42;
          this.pointer.lastTapTime = now;
          this.pointer.lastTapX = x;
          this.pointer.lastTapY = y;

          if (isDoubleTap && this.seqTime > 5.4) {
            this.spawnTapSparkles(x, y, 28, this.getTheme().starSprite);
            this.toggleNebula();
            return;
          }

          this.spawnTapSparkles(x, y, 18, this.getTheme().starSprite);
          if (this.seqTime > 5.4) {
            const dx = Math.abs(x - this.centerX);
            const dy = Math.abs(y - this.centerY);
            if (dx < this.treeRadius * 1.25 && dy < this.treeHeight * 0.6) {
              this.triggerTreeWave(this.getTheme().starSprite);
              this.spawnLakeRipple(1.0);
            }
          }
        }
      };

      el.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    setMusicPulse(amount) {
      this.musicPulse = Math.max(this.musicPulse, clamp(amount, 0, 1));
    }

    triggerTreeWave(theme = 'warmWhite') {
      this.waveProgress = 0.001;
      this.waveColor = SPRITE_THEMES[theme] ? theme : 'warmWhite';
      this.starFlare = Math.max(this.starFlare, 0.85);
    }

    spawnLakeRipple(strength = 0.85) {
      this.lakeRipples.push({ age: 0, maxAge: 3.4, strength });
    }

    spawnTapSparkles(x, y, count = 18, sprite = 'warmWhite') {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 26 + Math.random() * 92;
        this.burstParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 16,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.52,
          size: 3.5 + Math.random() * 5.5,
          sprite: Math.random() < 0.42 ? 'warmWhite' : sprite
        });
      }
    }

    launchWishStar(theme = 'gold') {
      const spriteMap = { gold: 'gold', snow: 'silver', crimson: 'crimson', ice: 'ice' };
      const sprite = spriteMap[theme] || 'gold';
      this.wishComets.push({
        t: 0,
        duration: 1.22,
        startX: this.centerX + (Math.random() - 0.5) * 70,
        startY: this.height - 84,
        swirlSign: Math.random() < 0.5 ? 1 : -1,
        sprite,
        trail: []
      });
    }

    drawSkyAndAurora() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const theme = this.getTheme();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, theme.sky[0]);
      skyGrad.addColorStop(0.32, theme.sky[1]);
      skyGrad.addColorStop(0.65, theme.sky[2]);
      skyGrad.addColorStop(0.80, theme.sky[3]);
      skyGrad.addColorStop(1, theme.sky[4]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 柔缓微光极光幕布（克制通透，不抢饱满霜雪松树的高光对比度）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const configs = [
        { baseY: h * 0.20, bandH: h * 0.24, freq1: 0.0052, freq2: 0.011, speed1: 0.22, speed2: -0.15 },
        { baseY: h * 0.27, bandH: h * 0.21, freq1: 0.0066, freq2: 0.009, speed1: -0.17, speed2: 0.25 }
      ];
      const colStep = w < 600 ? 12 : 16;
      for (let cIdx = 0; cIdx < configs.length; cIdx++) {
        const cur = configs[cIdx];
        const pal = theme.aurora[cIdx];
        for (let x = 0; x <= w; x += colStep) {
          const wave =
            Math.sin(x * cur.freq1 + this.time * cur.speed1 + cIdx * 1.9) * 0.55 +
            Math.cos(x * cur.freq2 + this.time * cur.speed2 - cIdx) * 0.45;
          const fold = clamp(0.45 + 0.55 * Math.sin(x * cur.freq1 * 1.4 - this.time * 0.2 + cIdx), 0.14, 1);
          const yTop = cur.baseY + wave * 30 - cur.bandH * 0.45;
          const yBot = yTop + cur.bandH * (0.75 + 0.42 * fold);

          const colGrad = ctx.createLinearGradient(x, yTop, x, yBot);
          colGrad.addColorStop(0, pal[0]);
          colGrad.addColorStop(0.48, pal[1]);
          colGrad.addColorStop(0.82, pal[2]);
          colGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.globalAlpha = fold;
          ctx.fillStyle = colGrad;
          ctx.fillRect(x, yTop, colStep + 2, yBot - yTop);
        }
      }
      ctx.restore();

      // 树身背后梦幻氛围柔光晕
      const growthAlpha = clamp((this.seqTime - 1.8) / 3.6, 0, 1);
      if (growthAlpha > 0.01) {
        const glowBoost = growthAlpha * (0.20 + this.musicPulse * 0.06 + this.starFlare * 0.08);
        const halo = ctx.createRadialGradient(
          this.centerX,
          this.centerY + this.treeHeight * 0.05,
          14,
          this.centerX,
          this.centerY + this.treeHeight * 0.05,
          this.treeHeight * 0.68
        );
        halo.addColorStop(0, `${theme.haloInner} ${(glowBoost * 0.85).toFixed(3)})`);
        halo.addColorStop(0.48, `${theme.haloOuter} ${(glowBoost * 0.38).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(3, 2, 7, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);
      }
    }

    drawBgStars() {
      const ctx = this.ctx;
      for (let i = 0; i < this.bgStars.length; i++) {
        const s = this.bgStars[i];
        const twinkle = 0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.fillRect(s.x, s.y, s.r * 1.4, s.r * 1.4);
      }
      ctx.globalAlpha = 1;
    }

    drawFireworks(dt) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
        const rk = this.fireworkRockets[i];
        if (rk.delay > 0) {
          rk.delay -= dt;
          continue;
        }
        rk.progress += dt / rk.duration;
        const p = clamp(rk.progress, 0, 1);
        const ease = 1 - Math.pow(1 - p, 2.1);
        const cx = lerp(rk.x, rk.targetX, ease);
        const cy = lerp(rk.y, rk.targetY, ease);

        rk.trail.push({ x: cx, y: cy });
        if (rk.trail.length > 12) rk.trail.shift();

        const spr = this.sprites[rk.sprite] || this.sprites.gold;
        for (let k = 0; k < rk.trail.length; k++) {
          const pt = rk.trail[k];
          const rRatio = (k + 1) / rk.trail.length;
          const s = 5 + rRatio * 10;
          ctx.globalAlpha = rRatio * 0.8;
          ctx.drawImage(spr, pt.x - s * 0.5, pt.y - s * 0.5, s, s);
        }

        if (rk.progress >= 1) {
          const primaryCount = 46;
          const secondarySprite = rk.sprite === 'gold' ? 'warmWhite' : 'gold';
          for (let j = 0; j < primaryCount; j++) {
            const ang = (Math.PI * 2 * j) / primaryCount + (Math.random() - 0.5) * 0.14;
            const ring = j % 3 === 0 ? 0.58 : 1.0;
            const spd = (55 + Math.random() * 88) * ring;
            this.fireworkSparks.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 1.05 + Math.random() * 0.65,
              size: ring < 0.7 ? 5.5 : 7.5,
              sprite: ring < 0.7 ? secondarySprite : rk.sprite,
              twinkle: Math.random() * Math.PI * 2
            });
          }
          this.fireworkRockets.splice(i, 1);
        }
      }

      for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
        const sp = this.fireworkSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.fireworkSparks.splice(i, 1);
          continue;
        }
        sp.vx *= Math.pow(0.28, dt);
        sp.vy = sp.vy * Math.pow(0.32, dt) + 54 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        const ratio = sp.life / sp.maxLife;
        const fade = Math.pow(1 - ratio, 1.5);
        const shimmer = ratio > 0.45 ? (0.45 + 0.55 * Math.sin(this.time * 24 + sp.twinkle)) : 1;
        const s = sp.size * (1.25 - ratio * 0.55) * 2.1;

        ctx.globalAlpha = clamp(fade * shimmer, 0, 1);
        ctx.drawImage(this.sprites[sp.sprite] || this.sprites.gold, sp.x - s * 0.5, sp.y - s * 0.5, s, s);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /** 树底星尘银河雪海 + 环形光纹 + 中央发光圣诞礼物盒 */
    drawGroundGalaxyAndRipples(dt, cosY, sinY, cosX, sinX) {
      const ctx = this.ctx;
      const theme = this.getTheme();
      const baseY3D = this.treeHeight * 0.5 + 8;
      const R = this.treeRadius;
      const fov = this.fov;
      const cx = this.centerX;
      const cy = this.centerY;

      // 1. 地面柔和粉白光晕基底
      const groundGlow = ctx.createRadialGradient(
        this.centerX,
        this.lakeY,
        6,
        this.centerX,
        this.lakeY,
        this.treeRadius * 2.15
      );
      const lit = clamp((this.seqTime - 1.2) / 3.5, 0.25, 1) * (1 - this.nebulaMix * 0.45);
      groundGlow.addColorStop(0, `${theme.haloInner} ${(0.34 * lit).toFixed(3)})`);
      groundGlow.addColorStop(0.42, `${theme.haloOuter} ${(0.12 * lit).toFixed(3)})`);
      groundGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(this.centerX, this.lakeY);
      ctx.scale(1, 0.25);
      ctx.translate(-this.centerX, -this.lakeY);
      ctx.fillStyle = groundGlow;
      ctx.fillRect(
        this.centerX - this.treeRadius * 2.2,
        this.lakeY - this.treeRadius * 2.2,
        this.treeRadius * 4.4,
        this.treeRadius * 4.4
      );
      ctx.restore();

      // 2. 620+ 颗地面星尘雪海（极速渲染）
      const dustAlphaGlobal = clamp((this.seqTime - 1.5) / 3.0, 0.2, 1) * (1 - this.nebulaMix * 0.65);
      if (dustAlphaGlobal > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.groundDust.length; i++) {
          const g = this.groundDust[i];
          g.angle += g.speed * dt;
          const rad = g.distNorm * R;
          const x = Math.cos(g.angle) * rad;
          const z = Math.sin(g.angle) * rad;

          const rx = x * cosY - z * sinY;
          const rz1 = x * sinY + z * cosY;
          const ry = baseY3D * cosX - rz1 * sinX;
          const rz = baseY3D * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;

          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;
          const tw = 0.55 + 0.45 * Math.sin(this.time * 2.6 + g.phase);
          const a = g.alpha * tw * dustAlphaGlobal;
          const s = g.size * scale;

          ctx.fillStyle = `${g.bright ? theme.groundColors[1] : theme.groundColors[0]} ${a.toFixed(3)})`;
          ctx.fillRect(sx, sy, s, s);
        }
        ctx.restore();
      }

      // 3. 湖面向外扩散的柔和环形光纹
      if (this.seqTime >= 5.6) {
        this.nextRippleIn -= dt;
        if (this.nextRippleIn <= 0) {
          this.spawnLakeRipple(0.72);
          this.nextRippleIn = 1.95;
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.lakeRipples.length - 1; i >= 0; i--) {
        const rp = this.lakeRipples[i];
        rp.age += dt;
        if (rp.age >= rp.maxAge) {
          this.lakeRipples.splice(i, 1);
          continue;
        }
        const p = rp.age / rp.maxAge;
        const ease = 1 - Math.pow(1 - p, 2.2);
        const rx = lerp(this.treeRadius * 0.28, this.treeRadius * 1.95, ease);
        const ry = rx * 0.22;
        const alpha = Math.sin(p * Math.PI) * 0.42 * rp.strength * (1 - p * 0.35);

        ctx.strokeStyle = `${theme.rippleOuter} ${(alpha * 0.42).toFixed(3)})`;
        ctx.lineWidth = 3.2 * (1 - p * 0.45);
        ctx.beginPath();
        ctx.ellipse(this.centerX, this.lakeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `${theme.rippleInner} ${(alpha * 0.82).toFixed(3)})`;
        ctx.lineWidth = 1.15 * (1 - p * 0.35);
        ctx.beginPath();
        ctx.ellipse(this.centerX, this.lakeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 4. 树脚中央精致发光小圣诞礼物盒（参考图灵魂点缀！）
      if (this.nebulaMix < 0.85) {
        const giftY3D = baseY3D - 6;
        const ry = giftY3D * cosX;
        const rz = giftY3D * sinX;
        const scale = fov / (fov + rz);
        const gx = cx;
        const gy = cy + ry * scale;
        const giftSize = 54 * scale * (1 - this.nebulaMix * 0.5);
        ctx.save();
        ctx.globalAlpha = clamp(1 - this.nebulaMix * 1.2, 0, 1);
        ctx.drawImage(this.giftSprite, gx - giftSize * 0.5, gy - giftSize * 0.5, giftSize, giftSize);
        ctx.restore();
      }
    }

    drawSixPointStar(x, y, radius, alpha = 1, rot = 0, glowBoost = 0) {
      const ctx = this.ctx;
      const starSpr = this.sprites[this.getTheme().starSprite] || this.sprites.warmWhite;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const outerR = radius * (2.5 + glowBoost * 0.85);
      ctx.globalAlpha = clamp(alpha * (0.64 + glowBoost * 0.25), 0, 1);
      ctx.drawImage(starSpr, x - outerR, y - outerR, outerR * 2, outerR * 2);

      const coreR = radius * (1.1 + glowBoost * 0.32);
      ctx.globalAlpha = clamp(alpha * 0.95, 0, 1);
      ctx.drawImage(this.sprites.warmWhite, x - coreR, y - coreR, coreR * 2, coreR * 2);

      ctx.translate(x, y);
      ctx.rotate(rot);

      const drawBeam = (len, width, angle, a) => {
        ctx.save();
        ctx.rotate(angle);
        ctx.globalAlpha = clamp(alpha * a, 0, 1);
        const grad = ctx.createLinearGradient(-len, 0, len, 0);
        grad.addColorStop(0, 'rgba(255, 225, 240, 0)');
        grad.addColorStop(0.35, 'rgba(255, 245, 250, 0.86)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.65, 'rgba(255, 245, 250, 0.86)');
        grad.addColorStop(1, 'rgba(255, 225, 240, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -width, len, 0);
        ctx.quadraticCurveTo(0, width, -len, 0);
        ctx.fill();
        ctx.restore();
      };

      const mainLen = radius * (1.35 + glowBoost * 0.32);
      const subLen = radius * (1.02 + glowBoost * 0.22);
      drawBeam(mainLen, radius * 0.115, Math.PI * 0.5, 1.0);
      drawBeam(subLen, radius * 0.10, Math.PI * 0.5 + Math.PI / 3, 0.9);
      drawBeam(subLen, radius * 0.10, Math.PI * 0.5 - Math.PI / 3, 0.9);

      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.8, radius * 0.13), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /** 阶段 1 & 2：底部礼物盒星光悬浮呼吸 -> 螺旋光带起飞盘旋散开星尘 */
    drawOpeningStarAndRibbon(dt, cosY, sinY, cosX, sinX) {
      const ctx = this.ctx;
      const theme = this.getTheme();
      const halfH = this.treeHeight * 0.5;
      const fov = this.fov;
      const cx = this.centerX;
      const cy = this.centerY;

      const project = (x, y, z) => {
        const rx = x * cosY - z * sinY;
        const rz1 = x * sinY + z * cosY;
        const ry = y * cosX - rz1 * sinX;
        const rz = y * sinX + rz1 * cosX;
        const d = fov + rz;
        if (d <= 40) return null;
        const s = fov / d;
        return { x: cx + rx * s, y: cy + ry * s, scale: s };
      };

      // 0 ~ 1.6s：银白六角星在中央底部礼物盒上方呼吸闪烁，少量星尘飘浮
      if (this.seqTime < 1.6) {
        const hoverY = halfH - 14 + Math.sin(this.seqTime * 3.2) * 5;
        const proj = project(0, hoverY, 0);
        if (!proj) return;

        const breathe = 0.72 + 0.28 * Math.sin(this.seqTime * 4.5);
        const launchAnticipate = this.seqTime > 1.25 ? (this.seqTime - 1.25) / 0.35 : 0;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.ambientDust.length; i++) {
          const d = this.ambientDust[i];
          const px = proj.x + d.offsetX + Math.sin(this.time * d.speed + d.phase) * 7;
          const py = proj.y + d.offsetY - ((this.time * d.driftY + d.phase * 10) % 42);
          ctx.globalAlpha = d.alpha * (0.45 + 0.55 * Math.sin(this.time * 2.8 + d.phase));
          const s = d.size * 2.1;
          ctx.drawImage(this.sprites.warmWhite, px - s * 0.5, py - s * 0.5, s, s);
        }
        ctx.restore();

        this.drawSixPointStar(
          proj.x,
          proj.y,
          (18 + launchAnticipate * 6) * proj.scale,
          breathe + launchAnticipate * 0.28,
          Math.sin(this.seqTime * 0.9) * 0.08,
          launchAnticipate * 0.65
        );
        return;
      }

      // 1.6s ~ 5.1s：星光起飞，拖出由细变亮的银粉粒子光带向右上方盘旋
      const rawFly = clamp((this.seqTime - 1.6) / 3.5, 0, 1);
      const flyU = easeInOutCubic(rawFly);

      const ribbonFade = this.seqTime < 5.1 ? 1 : clamp(1 - (this.seqTime - 5.1) / 1.5, 0, 1);
      if (ribbonFade > 0.01) {
        const samples = Math.max(8, Math.floor(flyU * 180));
        const pts = [];
        for (let i = 0; i <= samples; i++) {
          const u = (i / samples) * flyU;
          const sp = this.getSpiralPoint(u, 1.02);
          const proj = project(sp.x, sp.y, sp.z);
          if (proj) pts.push(proj);
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const prog = i / pts.length;
          const intensity = Math.pow(prog, 1.2) * (0.35 + 0.65 * flyU) * ribbonFade;
          ctx.strokeStyle = `${theme.ribbonOuter} ${(intensity * 0.44).toFixed(3)})`;
          ctx.lineWidth = (2.0 + prog * 6.5) * b.scale;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = `${theme.ribbonCore} ${(intensity * 0.96).toFixed(3)})`;
          ctx.lineWidth = (0.8 + prog * 2.1) * b.scale;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (rawFly < 1) {
        const head3D = this.getSpiralPoint(flyU, 1.02);
        const headProj = project(head3D.x, head3D.y, head3D.z);
        if (headProj) {
          for (let k = 0; k < 4; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 14 + Math.random() * 48;
            this.trailDust.push({
              x: headProj.x + (Math.random() - 0.5) * 6,
              y: headProj.y + (Math.random() - 0.5) * 6,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd + 10,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.85,
              size: 3.2 + Math.random() * 5.0,
              sprite: Math.random() < 0.65 ? 'warmWhite' : theme.sparkSprite
            });
          }

          this.drawSixPointStar(
            headProj.x,
            headProj.y,
            (16 + flyU * 8) * headProj.scale,
            1,
            this.seqTime * 1.1,
            0.35 + flyU * 0.55
          );
        }
      }

      if (this.trailDust.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = this.trailDust.length - 1; i >= 0; i--) {
          const p = this.trailDust[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            this.trailDust.splice(i, 1);
            continue;
          }
          p.vx *= Math.pow(0.42, dt);
          p.vy *= Math.pow(0.48, dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          const ratio = p.life / p.maxLife;
          const alpha = (1 - ratio) * (0.65 + 0.35 * Math.sin(this.time * 12 + i));
          const s = p.size * (1.2 - ratio * 0.5) * 2.1;
          ctx.globalAlpha = clamp(alpha, 0, 1);
          ctx.drawImage(this.sprites[p.sprite] || this.sprites.warmWhite, p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
        ctx.restore();
      }
    }

    /** 5,000+ 超密真实分层松树核心渲染：体积云雾层 + 4色分桶松针微粒 + 枝梢碎钻高光 + 拍立得祝福挂牌 */
    drawDensePineTree(dt, cosY, sinY, cosX, sinX) {
      const ctx = this.ctx;
      const theme = this.getTheme();
      const H = this.treeHeight;
      const R = this.treeRadius;
      const fov = this.fov;
      const cx = this.centerX;
      const cy = this.centerY;

      const nebEased = easeInOutCubic(this.nebulaMix);
      const growU = easeInOutCubic(clamp((this.seqTime - 1.6) / 3.5, 0, 1));

      if (this.waveProgress > 0) {
        this.waveProgress += dt * 0.85;
        if (this.waveProgress > 1.35) this.waveProgress = -1;
      }

      if (growU > 0.005) {
        // === 层 1：树芯体积柔光云团（赋予松树饱满厚实、不透黑底的实体感！） ===
        const coreSpr = this.sprites[theme.coreSprite] || this.sprites.roseDeep;
        const cloudNebFade = clamp(1 - nebEased * 0.72, 0.25, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.coreClouds.length; i++) {
          const cl = this.coreClouds[i];
          const localA = clamp((growU - (cl.hNorm - 0.06)) / 0.16, 0, 1);
          if (localA <= 0.01) continue;

          const x = lerp(cl.xNorm * R, cl.nx, nebEased);
          const y = lerp(cl.yNorm * H, cl.ny, nebEased);
          const z = lerp(cl.zNorm * R, cl.nz, nebEased);

          const rx = x * cosY - z * sinY;
          const rz1 = x * sinY + z * cosY;
          const ry = y * cosX - rz1 * sinX;
          const rz = y * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;

          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;
          const size = cl.size * scale * 2.4;
          const breathe = 0.88 + 0.12 * Math.sin(this.time * 1.8 + cl.phase) + this.musicPulse * 0.15;

          ctx.globalAlpha = clamp(cl.alpha * localA * breathe * cloudNebFade, 0, 0.55);
          ctx.drawImage(coreSpr, sx - size * 0.5, sy - size * 0.5, size, size);
        }
        ctx.restore();

        // === 层 2：3,800+ 颗真实松枝微粒（按 4 阶色阶极速分桶批渲染，60fps 丝滑满帧！） ===
        const buckets = [[], [], [], []];
        const hasWave = this.waveProgress > 0;

        for (let i = 0; i < this.needles.length; i++) {
          const n = this.needles[i];
          const localA = clamp((growU - (n.hNorm - 0.06)) / 0.16, 0, 1);
          if (localA <= 0.01) continue;

          const settle = localA < 0.99 ? easeInOutCubic(localA) : 1;
          const invSettle = 1 - settle;
          const tx = n.xNorm * R + n.sx * invSettle;
          const ty = n.yNorm * H + n.sy * invSettle;
          const tz = n.zNorm * R + n.sz * invSettle;

          const px = nebEased > 0.001 ? lerp(tx, n.nx, nebEased) : tx;
          const py = nebEased > 0.001
            ? lerp(ty, n.ny + Math.sin(this.time * 1.1 + n.phase) * 9, nebEased)
            : ty;
          const pz = nebEased > 0.001 ? lerp(tz, n.nz, nebEased) : tz;

          const rx = px * cosY - pz * sinY;
          const rz1 = px * sinY + pz * cosY;
          const ry = py * cosX - rz1 * sinX;
          const rz = py * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;

          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;

          // 前景更亮、背面略暗产生超强 3D 体积明暗！
          const depthLight = clamp((R * 1.15 - rz) / (R * 2.2), 0.22, 1.0);
          const twinkle = 0.58 + 0.42 * Math.sin(this.time * n.speed + n.phase);
          let bIdx = n.bucket;
          let size = n.size * scale;

          if (hasWave) {
            const tTop = 1 - n.hNorm;
            const dist = Math.abs(tTop - this.waveProgress);
            if (dist < 0.14) {
              bIdx = 3;
              size *= 1.45;
            }
          }

          // 背面极暗粒子降一档色阶，立体层次炸裂
          if (rz > R * 0.25 && bIdx > 0 && nebEased < 0.5) {
            bIdx -= 1;
          }

          const alpha = clamp(n.alpha * twinkle * depthLight * localA + invSettle * 0.4, 0.08, 1);
          buckets[bIdx].push(sx, sy, size, alpha);
        }

        // 分桶极速绘制松针星尘（高光桶用 additive 叠出晶莹碎钻光感！）
        ctx.save();
        for (let b = 0; b < 4; b++) {
          const arr = buckets[b];
          if (arr.length === 0) continue;
          ctx.globalCompositeOperation = b >= 2 ? 'lighter' : 'source-over';
          ctx.fillStyle = theme.needleColors[b];
          for (let j = 0; j < arr.length; j += 4) {
            ctx.globalAlpha = arr[j + 3];
            const sz = arr[j + 2];
            ctx.fillRect(arr[j] - sz * 0.5, arr[j + 1] - sz * 0.5, sz, sz);
          }
        }
        ctx.restore();

        // === 层 3：枝梢 320+ 颗霜雪碎钻星芒（让每一层枝缘波光粼粼！） ===
        const sparkSpr = this.sprites[theme.sparkSprite] || this.sprites.rose;
        const whiteSpr = this.sprites.warmWhite;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.tipSparkles.length; i++) {
          const sp = this.tipSparkles[i];
          const localA = clamp((growU - (sp.hNorm - 0.04)) / 0.16, 0, 1);
          if (localA <= 0.01) continue;

          const px = nebEased > 0.001 ? lerp(sp.xNorm * R, sp.nx, nebEased) : sp.xNorm * R;
          const py = nebEased > 0.001 ? lerp(sp.yNorm * H, sp.ny, nebEased) : sp.yNorm * H;
          const pz = nebEased > 0.001 ? lerp(sp.zNorm * R, sp.nz, nebEased) : sp.zNorm * R;

          const rx = px * cosY - pz * sinY;
          const rz1 = px * sinY + pz * cosY;
          const ry = py * cosX - rz1 * sinX;
          const rz = py * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;

          // 仅突出树正面与侧面边缘的碎钻高光，增强剪影通透感
          const depthFade = clamp((R * 1.2 - rz) / (R * 2.1), 0.16, 1.0);
          const flash = Math.pow(0.5 + 0.5 * Math.sin(this.time * sp.speed + sp.phase), 2.0);
          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;
          const sz = sp.size * scale * (0.75 + flash * 0.9 + this.musicPulse * 0.35);

          ctx.globalAlpha = clamp(sp.alpha * (0.28 + flash * 0.72) * depthFade * localA, 0.04, 0.96);
          ctx.drawImage(sp.isWhite ? whiteSpr : sparkSpr, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
        }
        ctx.restore();
      }

      // === 层 4：好友 3D 拍立得祝福挂牌（可点击放大查看） ===
      this.renderedWishHits = [];
      if (this.seqTime >= 6.0 && this.wishNodes.length > 0) {
        const cards = [];
        for (let i = 0; i < this.wishNodes.length; i++) {
          const wn = this.wishNodes[i];
          const elapsed = this.seqTime - wn.appearAt;
          if (elapsed <= 0) continue;
          const popT = clamp(elapsed / 0.55, 0, 1);
          const popScale = easeOutBack(popT);

          const treeY = -H * 0.5 + wn.tFromTop * H;
          const rad = wn.radiusNorm * R;
          const px = lerp(Math.cos(wn.angle) * rad, wn.nebX, nebEased);
          const py = lerp(treeY, wn.nebY + Math.sin(this.time * 1.2 + wn.phase) * 9, nebEased);
          const pz = lerp(Math.sin(wn.angle) * rad, wn.nebZ, nebEased);

          const rx = px * cosY - pz * sinY;
          const rz1 = px * sinY + pz * cosY;
          const ry = py * cosX - rz1 * sinX;
          const rz = py * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;

          const scale = fov / depth;
          const depthFade = clamp((R * 1.35 - rz) / (R * 2.2), 0.32, 1.0);
          const size = (26 + nebEased * 16) * scale * popScale;

          cards.push({
            wish: wn.wish,
            x: cx + rx * scale,
            y: cy + ry * scale,
            z: rz,
            size,
            alpha: clamp(depthFade * clamp(popT * 1.6, 0, 1), 0.25, 1),
            rot: Math.sin(this.time * 1.1 + wn.phase) * 0.11
          });
        }

        cards.sort((a, b) => b.z - a.z);
        for (let i = 0; i < cards.length; i++) {
          const cItem = cards[i];
          const tagImg = this.wishTagSprites[cItem.wish.theme] || this.wishTagSprites.gold;
          ctx.save();
          ctx.translate(cItem.x, cItem.y);
          ctx.rotate(cItem.rot);
          ctx.globalAlpha = cItem.alpha;
          ctx.drawImage(tagImg, -cItem.size * 0.5, -cItem.size * 0.5, cItem.size, cItem.size);
          ctx.restore();

          if (cItem.alpha > 0.5) {
            this.renderedWishHits.push({
              wish: cItem.wish,
              x: cItem.x,
              y: cItem.y,
              hitRadius: Math.max(18, cItem.size * 0.55)
            });
          }
        }
      }

      // === 层 5：树顶星芒（精致柔亮，不喧宾夺主） ===
      const starY3D = lerp(-H * 0.5 - 8, 0, nebEased);
      const topRy = starY3D * cosX;
      const topRz = starY3D * sinX;
      const topScale = fov / (fov + topRz);
      const topX = cx;
      const topY = cy + topRy * topScale;
      this.starScreenPos.x = topX;
      this.starScreenPos.y = topY;

      if (this.seqTime >= 5.05) {
        const igniteT = clamp((this.seqTime - 5.05) / 0.65, 0, 1);
        const breathe = 1 + 0.10 * Math.sin(this.time * 2.6) + this.musicPulse * 0.2 + this.starFlare * 0.4;
        const pop = easeOutBack(igniteT);

        if (!this.stageFlags.topLit) {
          this.stageFlags.topLit = true;
          this.starFlare = 1.15;
          this.spawnTapSparkles(topX, topY, 34, theme.starSprite);
          this.spawnLakeRipple(1.0);
          this.onSequenceStage('topLit');
        }

        this.drawSixPointStar(
          topX,
          topY,
          (22 + nebEased * 8) * topScale * pop * breathe,
          1,
          Math.sin(this.time * 0.75) * 0.06 + nebEased * this.time * 0.25,
          0.25 + this.starFlare * 0.75 + this.musicPulse * 0.25
        );
      }

      // === 层 6：点击火花与许愿流星 ===
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this.drawBurstParticles(dt);
      this.drawWishComets(dt);
      ctx.restore();
    }

    drawBurstParticles(dt) {
      const ctx = this.ctx;
      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const b = this.burstParticles[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.burstParticles.splice(i, 1);
          continue;
        }
        b.vx *= Math.pow(0.24, dt);
        b.vy = b.vy * Math.pow(0.28, dt) + 26 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        const p = b.life / b.maxLife;
        const alpha = (1 - p) * (1 - p);
        const s = b.size * (1.2 - p * 0.5) * 2.1;
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.sprites[b.sprite] || this.sprites.warmWhite, b.x - s * 0.5, b.y - s * 0.5, s, s);
      }
      ctx.globalAlpha = 1;
    }

    drawWishComets(dt) {
      const ctx = this.ctx;
      for (let i = this.wishComets.length - 1; i >= 0; i--) {
        const c = this.wishComets[i];
        c.t += dt / c.duration;
        if (c.t >= 1) {
          this.spawnTapSparkles(this.starScreenPos.x, this.starScreenPos.y, 32, c.sprite);
          this.triggerTreeWave(c.sprite);
          this.spawnLakeRipple(1.0);
          this.launchFireworks(2);
          this.starFlare = 1.15;
          this.wishComets.splice(i, 1);
          continue;
        }

        const ease = 1 - Math.pow(1 - c.t, 3);
        const swirlRadius = Math.sin(c.t * Math.PI) * this.treeRadius * 0.68;
        const swirlAngle = c.t * Math.PI * 3.1 * c.swirlSign;
        const x = lerp(c.startX, this.starScreenPos.x, ease) + Math.cos(swirlAngle) * swirlRadius;
        const y = lerp(c.startY, this.starScreenPos.y, ease);

        c.trail.push({ x, y });
        if (c.trail.length > 26) c.trail.shift();

        const spr = this.sprites[c.sprite] || this.sprites.warmWhite;
        for (let k = 0; k < c.trail.length; k++) {
          const pt = c.trail[k];
          const ratio = (k + 1) / c.trail.length;
          const size = 8 + ratio * 16;
          ctx.globalAlpha = ratio * 0.85;
          ctx.drawImage(spr, pt.x - size * 0.5, pt.y - size * 0.5, size, size);
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(this.sprites.warmWhite, x - 18, y - 18, 36, 36);
      }
    }

    drawSnow(dt) {
      const ctx = this.ctx;
      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        f.y += f.speedY * dt;
        f.x += Math.sin(this.time * f.driftFreq + f.phase) * f.driftAmp * dt;

        if (f.y > this.height + 12) {
          f.y = -12;
          f.x = Math.random() * this.width;
        }
        if (f.x < -14) f.x = this.width + 14;
        if (f.x > this.width + 14) f.x = -14;

        ctx.globalAlpha = f.alpha;
        if (f.isCrystal) {
          const s = f.r * 5.2;
          ctx.drawImage(this.snowSprite, f.x - s * 0.5, f.y - s * 0.5, s, s);
        } else {
          ctx.fillStyle = '#fff7fb';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    frame(now) {
      if (!this.lastFrame) this.lastFrame = now;
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      this.time += dt;
      this.seqTime += dt;

      if (!this.stageFlags.titleRevealed && this.seqTime >= 6.8) {
        this.stageFlags.titleRevealed = true;
        this.onSequenceStage('titleReveal');
      }
      if (!this.stageFlags.readyForDanmaku && this.seqTime >= 7.6) {
        this.stageFlags.readyForDanmaku = true;
        this.onSequenceStage('readyForDanmaku');
      }

      const targetNebula = this.nebulaMode ? 1 : 0;
      const morphSpeed = this.nebulaMode ? 1.55 : 1.85;
      if (Math.abs(this.nebulaMix - targetNebula) > 0.001) {
        this.nebulaMix += (targetNebula - this.nebulaMix) * Math.min(1, dt * morphSpeed * 2.4);
      } else {
        this.nebulaMix = targetNebula;
      }

      if (this.seqTime > 5.4 && !this.pointer.active) {
        const spinRamp = clamp((this.seqTime - 5.4) / 2.0, 0, 1);
        const speedMul = this.nebulaMode ? 0.55 : 1.0;
        this.rotationY += (this.autoSpeed * speedMul * spinRamp + this.velocityY) * dt;
        this.velocityY *= Math.pow(0.08, dt);
        this.targetTiltX = lerp(this.targetTiltX, 0.065, dt * 1.4);
      }
      this.tiltX = lerp(this.tiltX, this.targetTiltX, Math.min(1, dt * 8));
      this.musicPulse = Math.max(0, this.musicPulse - dt * 2.4);
      this.starFlare = Math.max(0, this.starFlare - dt * 1.25);

      const cosY = Math.cos(this.rotationY);
      const sinY = Math.sin(this.rotationY);
      const cosX = Math.cos(this.tiltX);
      const sinX = Math.sin(this.tiltX);

      this.drawSkyAndAurora();
      this.drawBgStars();
      this.drawFireworks(dt);
      this.drawGroundGalaxyAndRipples(dt, cosY, sinY, cosX, sinX);
      this.drawDensePineTree(dt, cosY, sinY, cosX, sinX);
      this.drawOpeningStarAndRibbon(dt, cosY, sinY, cosX, sinX);
      this.drawSnow(dt);

      this.rafId = requestAnimationFrame((ts) => this.frame(ts));
    }

    start() {
      if (this.rafId) return;
      this.lastFrame = 0;
      this.rafId = requestAnimationFrame((ts) => this.frame(ts));
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  global.StarlightTreeScene = StarlightTreeScene;
  global.SCENE_THEMES = SCENE_THEMES;
})(window);
