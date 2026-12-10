/**
 * 电影级 3D 霜雪松枝粒子圣诞树引擎（参考图同款：蓬松真实松树剪影 + 4,500+ 极细碎钻星尘）
 *
 * 彻底告别“雾状/稀疏散点”的 3 大图形核心：
 * 1. 离屏精绘「3D 羽毛状霜雪松枝针簇」贴图（深色树影底 + 细密针叶纹理 + 枝梢积雪高光），
 *    按 11 层错落大松枝裙摆 360° 排布并严格深度排序与前后明暗着色，呈现无可挑剔的真实松树层次！
 * 2. 4,500+ 颗极细碎（0.8~1.8px）圆润霜雪碎钻微粒紧密贴附于每一层松枝表面与枝梢外缘，
 *    搭配 150 颗锐利十字星芒微闪，毛茸茸、亮晶晶，绝不发雾发糊。
 * 3. 深邃纯黑星空 + 丝滑无竖纹柔光极光 + 树底 900+ 颗绵密粉银星尘雪海 + 发光丝带小礼物盒。
 */

(function (global) {
  'use strict';

  const SPRITE_THEMES = {
    silver: ['rgba(255, 255, 255, 1)', 'rgba(224, 242, 254, 0.85)', 'rgba(147, 197, 253, 0.22)', 'rgba(147, 197, 253, 0)'],
    gold: ['rgba(255, 253, 242, 1)', 'rgba(255, 224, 140, 0.85)', 'rgba(245, 166, 35, 0.22)', 'rgba(245, 158, 11, 0)'],
    warmWhite: ['rgba(255, 255, 255, 1)', 'rgba(255, 244, 249, 0.88)', 'rgba(250, 200, 226, 0.20)', 'rgba(250, 200, 226, 0)'],
    rose: ['rgba(255, 248, 252, 1)', 'rgba(248, 182, 216, 0.88)', 'rgba(214, 114, 168, 0.22)', 'rgba(214, 114, 168, 0)'],
    crimson: ['rgba(255, 241, 242, 1)', 'rgba(251, 113, 133, 0.88)', 'rgba(225, 29, 72, 0.24)', 'rgba(225, 29, 72, 0)'],
    ice: ['rgba(240, 249, 255, 1)', 'rgba(125, 211, 252, 0.86)', 'rgba(56, 189, 248, 0.22)', 'rgba(56, 189, 248, 0)']
  };

  /** 三套高保真霜雪松树主题（默认 rose：100% 对标参考图粉白霜雪松树） */
  const SCENE_THEMES = {
    rose: {
      name: '粉雪梦境',
      sky: ['#020105', '#06040b', '#0b0612', '#050309'],
      auroraColors: ['rgba(224, 132, 186, 0.08)', 'rgba(168, 112, 210, 0.06)'],
      boughPalette: {
        shadow: '#2b1323',
        mid: '#874b6d',
        light: '#d89ec0',
        frost: '#fff3f9',
        tip: '#ffffff'
      },
      sparkSprite: 'rose',
      starSprite: 'warmWhite',
      needleColors: ['#b56e96', '#e6b2d0', '#fce6f2', '#ffffff'],
      groundColors: ['rgba(220, 152, 194,', 'rgba(255, 240, 249,'],
      haloInner: 'rgba(248, 192, 224,',
      haloOuter: 'rgba(176, 98, 154,',
      ribbonOuter: 'rgba(248, 180, 218,',
      ribbonCore: 'rgba(255, 250, 253,',
      rippleOuter: 'rgba(244, 172, 212,',
      rippleInner: 'rgba(255, 242, 249,',
      fireworkSprites: ['rose', 'warmWhite', 'gold', 'silver']
    },
    aurora: {
      name: '极光冰雪',
      sky: ['#02050d', '#040d1e', '#07162e', '#030814'],
      auroraColors: ['rgba(45, 212, 191, 0.10)', 'rgba(56, 189, 248, 0.08)'],
      boughPalette: {
        shadow: '#0c2338',
        mid: '#28648a',
        light: '#7cc4e8',
        frost: '#e4f6ff',
        tip: '#ffffff'
      },
      sparkSprite: 'ice',
      starSprite: 'silver',
      needleColors: ['#4a8eb2', '#8fd0f0', '#ddf4ff', '#ffffff'],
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
      sky: ['#040306', '#0a070d', '#120d14', '#050408'],
      auroraColors: ['rgba(245, 178, 72, 0.08)', 'rgba(217, 134, 48, 0.06)'],
      boughPalette: {
        shadow: '#2b1b09',
        mid: '#8c5d22',
        light: '#dfb263',
        frost: '#fff2cf',
        tip: '#fffdf5'
      },
      sparkSprite: 'gold',
      starSprite: 'gold',
      needleColors: ['#ad7830', '#e5ba6e', '#fce9bc', '#fffdf6'],
      groundColors: ['rgba(245, 198, 118,', 'rgba(255, 248, 224,'],
      haloInner: 'rgba(255, 224, 150,',
      haloOuter: 'rgba(215, 146, 46,',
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

  function createGlowSprite(stops, size = 48) {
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

  /**
   * 离屏精绘：羽毛状霜雪松枝针簇（核心秘诀！）
   * 带有真实松树枝条扇形骨架、数百根细密松针、下缘深色阴影与枝梢纯白碎霜高光
   * depthShade: 0 (背面较暗，构建深邃立体树影) / 1 (中景主枝) / 2 (前景迎光霜雪高亮枝)
   */
  function createPineBoughSprite(palette, depthShade = 1, seed = 1) {
    const w = 136;
    const h = 104;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');

    // 确定性伪随机，让每套变体形态自然不同
    let s = seed * 9301 + 49297;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    const ox = w * 0.5;
    const oy = h * 0.24;

    // 1. 极微弱的枝底阴影体（让上下层树枝产生真实立体层次，不是大团亮雾！）
    const baseGrad = c.createRadialGradient(ox, oy + 26, 4, ox, oy + 28, 46);
    baseGrad.addColorStop(0, palette.shadow);
    baseGrad.addColorStop(0.65, depthShade === 0 ? 'rgba(20, 10, 22, 0.55)' : 'rgba(40, 20, 36, 0.35)');
    baseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = baseGrad;
    c.beginPath();
    c.ellipse(ox, oy + 28, 48, 30, 0, 0, Math.PI * 2);
    c.fill();

    // 2. 绘制 7 根呈扇形自然下垂的松树小枝，并在每根小枝上密密麻麻画出真实松针
    const twigs = 7;
    c.lineCap = 'round';
    for (let t = 0; t < twigs; t++) {
      const frac = (t / (twigs - 1)) * 2 - 1; // -1 左 -> +1 右
      const angle = Math.PI * 0.5 + frac * 0.92 + (rand() - 0.5) * 0.14;
      const len = (36 + (1 - Math.abs(frac) * 0.38) * 26) * (0.88 + rand() * 0.22);

      // 沿单根小枝从根部到枝梢生成 22 对羽毛状松针
      const needlePairs = 22;
      for (let i = 0; i < needlePairs; i++) {
        const u = i / (needlePairs - 1); // 0 根部 -> 1 枝尖
        // 微微向下弯曲的自然下垂曲线
        const bx = ox + Math.cos(angle) * (len * u);
        const by = oy + Math.sin(angle) * (len * u) + u * u * 10;

        const nLen = (1 - u * 0.55) * (9 + rand() * 7);
        const sideSign = i % 2 === 0 ? 1 : -1;
        const nAngle = angle + sideSign * (0.55 + rand() * 0.45);
        const nx = bx + Math.cos(nAngle) * nLen;
        const ny = by + Math.sin(nAngle) * nLen;

        // 严格按立体受光分层着色：根部暗 -> 中段主粉/冰蓝 -> 枝梢纯白霜雪！
        let strokeColor = palette.shadow;
        if (depthShade === 0) {
          strokeColor = u > 0.72 ? palette.mid : palette.shadow;
        } else if (depthShade === 1) {
          strokeColor = u > 0.78 ? palette.frost : (u > 0.36 ? palette.light : palette.mid);
        } else {
          strokeColor = u > 0.72 ? palette.tip : (u > 0.32 ? palette.frost : palette.light);
        }

        c.strokeStyle = strokeColor;
        c.lineWidth = u > 0.7 ? 1.05 : 1.35;
        c.globalAlpha = depthShade === 0 ? 0.62 : (0.55 + u * 0.42);
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(nx, ny);
        c.stroke();

        // 枝梢针尖洒上极细小的晶莹雪霜颗粒（毛茸茸的粉雪质感来源！）
        if (depthShade >= 1 && u > 0.48 && rand() < (depthShade === 2 ? 0.78 : 0.48)) {
          c.fillStyle = u > 0.78 ? palette.tip : palette.frost;
          c.globalAlpha = 0.68 + rand() * 0.32;
          const r = 0.8 + rand() * 1.15;
          c.beginPath();
          c.arc(nx, ny, r, 0, Math.PI * 2);
          c.fill();
        }
      }
    }

    c.globalAlpha = 1;
    return off;
  }

  /** 离屏精绘：极锐利的小十字碎钻星芒（替代之前模糊的大圆斑！） */
  function createDiamondGlintSprite(color = '#ffffff', size = 36) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const mid = size / 2;

    // 极小核心微晕
    const g = c.createRadialGradient(mid, mid, 0, mid, mid, mid * 0.55);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);

    // 纤细锐利的四向十字碎钻芒
    const drawRay = (angle, len, thickness) => {
      c.save();
      c.translate(mid, mid);
      c.rotate(angle);
      const lg = c.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, '#ffffff');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(-len, 0);
      c.quadraticCurveTo(0, -thickness, len, 0);
      c.quadraticCurveTo(0, thickness, -len, 0);
      c.fill();
      c.restore();
    };

    drawRay(0, mid * 0.92, 1.0);
    drawRay(Math.PI * 0.5, mid * 0.92, 1.0);
    return off;
  }

  /** 离屏精绘：树脚中央发光小圣诞礼物盒 */
  function createGiftBoxSprite(size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 6;

    const glow = c.createRadialGradient(cx, cy - 2, 4, cx, cy - 2, size * 0.48);
    glow.addColorStop(0, 'rgba(255, 248, 252, 0.95)');
    glow.addColorStop(0.32, 'rgba(252, 206, 228, 0.48)');
    glow.addColorStop(0.68, 'rgba(244, 162, 202, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, size, size);

    const bw = 24;
    const bh = 20;
    const x = cx - bw / 2;
    const y = cy - bh / 2;

    const boxGrad = c.createLinearGradient(x, y, x + bw, y + bh);
    boxGrad.addColorStop(0, '#ffffff');
    boxGrad.addColorStop(0.55, '#f6dce9');
    boxGrad.addColorStop(1, '#d2a2bc');
    c.fillStyle = boxGrad;
    c.fillRect(x, y + 4, bw, bh - 4);

    c.fillStyle = '#ffffff';
    c.fillRect(x - 2, y, bw + 4, 5.5);

    c.fillStyle = '#f48fb1';
    c.fillRect(cx - 2, y, 4, bh);
    c.fillRect(x, y + 10, bw, 3.2);

    c.strokeStyle = '#ffc2d9';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(cx - 4.5, y - 2.8, 4.6, 2.5, -0.35, 0, Math.PI * 2);
    c.ellipse(cx + 4.5, y - 2.8, 4.6, 2.5, 0.35, 0, Math.PI * 2);
    c.stroke();
    return off;
  }

  /** 离屏精绘：六瓣微霜雪花 */
  function createSnowflakeSprite(size = 56) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    const arm = size * 0.28;
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((Math.PI / 3) * i);
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -arm);
      c.stroke();
      c.lineWidth = 1.1;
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

  /** 离屏精绘：枝头迷你发光拍立得祝福挂牌 */
  function createWishTagSprite(accentColor = '#ffd479', size = 76) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 2;

    const halo = c.createRadialGradient(cx, cy, 3, cx, cy, size * 0.44);
    halo.addColorStop(0, 'rgba(255, 244, 232, 0.48)');
    halo.addColorStop(0.55, 'rgba(249, 178, 214, 0.14)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -19);
    c.lineTo(0, -12);
    c.stroke();

    const w = 21;
    const h = 26;
    const x = -w / 2;
    const y = -h / 2 + 1;
    c.fillStyle = 'rgba(255, 252, 248, 0.94)';
    c.strokeStyle = accentColor;
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, 3) : c.rect(x, y, w, h);
    c.fill();
    c.stroke();

    c.fillStyle = '#231133';
    c.fillRect(x + 2.8, y + 2.8, w - 5.6, 14.5);
    c.fillStyle = accentColor;
    c.beginPath();
    c.arc(0, y + 10, 2.2, 0, Math.PI * 2);
    c.fill();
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
      this.themeKey = options.initialTheme && SCENE_THEMES[options.initialTheme] ? options.initialTheme : 'rose';

      // 预渲染光晕与三套主题的真实羽毛松枝针簇贴图
      this.sprites = {};
      Object.keys(SPRITE_THEMES).forEach((key) => {
        this.sprites[key] = createGlowSprite(SPRITE_THEMES[key], 48);
      });

      this.boughSprites = {};
      Object.keys(SCENE_THEMES).forEach((tKey) => {
        const pal = SCENE_THEMES[tKey].boughPalette;
        this.boughSprites[tKey] = {
          dark: [createPineBoughSprite(pal, 0, 1), createPineBoughSprite(pal, 0, 2)],
          mid: [createPineBoughSprite(pal, 1, 3), createPineBoughSprite(pal, 1, 4)],
          bright: [createPineBoughSprite(pal, 2, 5), createPineBoughSprite(pal, 2, 6)]
        };
      });

      this.glintWhite = createDiamondGlintSprite('rgba(255, 240, 248, 0.9)', 36);
      this.glintGold = createDiamondGlintSprite('rgba(255, 224, 150, 0.9)', 36);
      this.glintIce = createDiamondGlintSprite('rgba(186, 230, 253, 0.9)', 36);
      this.giftSprite = createGiftBoxSprite(96);
      this.snowSprite = createSnowflakeSprite(56);
      this.wishTagSprites = {
        gold: createWishTagSprite('#ffd479', 76),
        snow: createWishTagSprite('#f8fafc', 76),
        crimson: createWishTagSprite('#fda4af', 76),
        ice: createWishTagSprite('#7dd3fc', 76)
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
      this.autoSpeed = 0.20;
      this.velocityY = 0;
      this.tiltX = 0.06;
      this.targetTiltX = 0.06;

      this.nebulaMode = false;
      this.nebulaMix = 0;

      this.musicPulse = 0;
      this.waveProgress = -1;
      this.starFlare = 0;

      // 场景数据池
      this.bgStars = [];
      this.snowflakes = [];
      this.ambientDust = [];
      this.trailDust = [];
      this.boughs = [];        // ~230 簇 3D 立体羽毛松枝（决定 unmistakable 的真实圣诞树形态！）
      this.stardust = [];      // ~4,200 颗贴附在枝面的极细碎钻霜雪粒子
      this.glints = [];        // ~150 颗锐利十字星芒闪点
      this.groundDust = [];    // ~900 颗树底绵密星尘银河雪海
      this.wishNodes = [];
      this.renderedWishHits = [];
      this.lakeRipples = [];
      this.burstParticles = [];
      this.wishComets = [];
      this.fireworkRockets = [];
      this.fireworkSparks = [];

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
      this.initRealisticPineTree();
      this.bindEvents();
      this.start();
    }

    getTheme() {
      return SCENE_THEMES[this.themeKey] || SCENE_THEMES.rose;
    }

    setTheme(key) {
      if (!SCENE_THEMES[key]) return this.themeKey;
      this.themeKey = key;
      this.triggerTreeWave();
      this.spawnLakeRipple(0.85);
      return this.themeKey;
    }

    toggleNebula(forceState) {
      if (this.seqTime < 7.8) {
        this.seqTime = 8.4;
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
      this.spawnLakeRipple(0.9);
      this.onNebulaChange(this.nebulaMode);
      return this.nebulaMode;
    }

    setWishes(wishes) {
      if (!Array.isArray(wishes)) return;
      const visibleWishes = wishes.slice(-12);
      const count = visibleWishes.length;
      this.wishNodes = visibleWishes.map((wish, idx) => {
        const ratio = count <= 1 ? 0.45 : idx / (count - 1);
        const hNorm = 0.14 + ratio * 0.68;
        const tFromTop = 1 - hNorm;
        const angle = idx * 2.39996 + 1.15;
        const radiusNorm = (0.08 + Math.pow(tFromTop, 0.86) * 0.94) * 1.07;

        const nebTheta = idx * 2.39996 + 0.5;
        const nebPhi = Math.acos(1 - 2 * ((idx + 0.5) / Math.max(count, 1)));
        const nebR = 165 + (idx % 3) * 48;

        return {
          wish,
          hNorm,
          tFromTop,
          angle,
          radiusNorm,
          appearAt: 6.2 + ratio * 1.3,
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
      this.targetTiltX = 0.06;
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

      const stageWidth = Math.min(this.width, this.height * 0.62);
      this.treeHeight = clamp(this.height * 0.52, 300, 530);
      this.treeRadius = clamp(stageWidth * 0.40, 122, 212);
      this.centerX = this.width * 0.5;
      this.centerY = this.height * 0.455;
      this.lakeY = this.centerY + this.treeHeight * 0.525;
      this.fov = Math.max(620, this.treeHeight * 1.62);

      this.starScreenPos = {
        x: this.centerX,
        y: this.centerY - this.treeHeight * 0.515
      };

      if (this.bgStars.length > 0) {
        this.initBackground();
      }
    }

    initBackground() {
      const starCount = this.width < 600 ? 180 : 260;
      this.bgStars = [];
      for (let i = 0; i < starCount; i++) {
        const cRoll = Math.random();
        let tint = '#ffffff';
        if (cRoll < 0.35) tint = '#fce7f3';
        else if (cRoll < 0.58) tint = '#e0f2fe';
        this.bgStars.push({
          x: Math.random() * this.width,
          y: Math.random() * (this.lakeY + 14),
          r: 0.45 + Math.random() * 1.0,
          alpha: 0.14 + Math.random() * 0.56,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 2.2,
          tint
        });
      }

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

      const snowCount = this.width < 600 ? 88 : 128;
      this.snowflakes = [];
      for (let i = 0; i < snowCount; i++) {
        const depth = Math.random();
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: lerp(0.55, 2.0, depth * depth),
          speedY: lerp(12, 38, depth),
          driftAmp: lerp(8, 24, depth),
          driftFreq: lerp(0.35, 1.15, Math.random()),
          phase: Math.random() * Math.PI * 2,
          alpha: lerp(0.18, 0.72, depth),
          isCrystal: depth > 0.89
        });
      }
    }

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
     * 核心：构建 11 层真实立体羽毛松枝树冠 + 4,200 颗贴枝碎钻霜雪粒子 + 900 颗绵密地面星海
     */
    initRealisticPineTree() {
      this.boughs = [];
      this.stardust = [];
      this.glints = [];
      this.groundDust = [];

      const isCompact = this.width < 520;
      const numTiers = 11; // 11 层极其分明的大松树枝裙摆！
      const dustScale = isCompact ? 1.0 : 1.25;

      const makeNebulaCoord = (idx) => {
        const arm = (idx % 3) * ((Math.PI * 2) / 3);
        const dist = 55 + Math.pow(Math.random(), 0.62) * 280;
        const th = arm + dist * 0.015 + (Math.random() - 0.5) * 0.95;
        const ny = (Math.random() - 0.5) * 250 * (1 - dist / 430) + (Math.random() - 0.5) * 95;
        return { nx: Math.cos(th) * dist, ny, nz: Math.sin(th) * dist };
      };

      let idxCounter = 0;

      // === 1. 11 层错落有致的真实松枝裙摆（形成一眼可辨的饱满蓬松圣诞树轮廓！） ===
      for (let tier = 0; tier < numTiers; tier++) {
        const tFromTop = 0.03 + (tier / (numTiers - 1)) * 0.92; // 0.03 树尖 -> 0.95 树裙底
        const hNorm = 1 - tFromTop;
        const tierR = 0.09 + Math.pow(tFromTop, 0.88) * 0.92;
        const tierAngleOffset = tier * 0.78;

        // 每一层由内外两圈立体松枝构成（内圈填实树身不透黑，外圈伸展锯齿松枝！）
        const outerCount = Math.round(6 + tFromTop * 14); // 顶层 6 簇 -> 底层 20 簇
        const innerCount = Math.max(3, Math.round(outerCount * 0.5));

        // 1a. 内圈暗部枝簇（衬托前景亮枝，立体阴影层次爆棚）
        for (let i = 0; i < innerCount; i++) {
          const ang = tierAngleOffset + (Math.PI * 2 * i) / innerCount + 0.3;
          const rNorm = tierR * (0.32 + Math.random() * 0.25);
          this.boughs.push({
            hNorm,
            xNorm: Math.cos(ang) * rNorm,
            yNorm: (tFromTop - 0.5) - 0.01 + (Math.random() - 0.5) * 0.02,
            zNorm: Math.sin(ang) * rNorm,
            scale: (0.42 + tFromTop * 0.68) * (0.9 + Math.random() * 0.2),
            variant: i % 2,
            isInner: true,
            tilt: (Math.random() - 0.5) * 0.18
          });
        }

        // 1b. 外圈羽毛霜雪松枝（打造参考图毛茸茸的锯齿枝叶剪影！）
        for (let i = 0; i < outerCount; i++) {
          const ang = tierAngleOffset + (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.16;
          const rNorm = tierR * (0.72 + Math.random() * 0.26);
          const bx = Math.cos(ang) * rNorm;
          const bz = Math.sin(ang) * rNorm;
          const by = (tFromTop - 0.5) + (Math.random() - 0.5) * 0.022;

          this.boughs.push({
            hNorm,
            xNorm: bx,
            yNorm: by,
            zNorm: bz,
            scale: (0.40 + tFromTop * 0.72) * (0.86 + Math.random() * 0.28),
            variant: i % 2,
            isInner: false,
            tilt: (Math.random() - 0.5) * 0.22
          });

          // 沿着这簇外圈松枝紧密撒上 24~36 颗极细碎（0.8~1.8px）霜雪碎钻粒子！
          const specks = Math.round((14 + tFromTop * 18) * dustScale);
          for (let k = 0; k < specks; k++) {
            const u = Math.pow(Math.random(), 0.65); // 偏向枝梢更亮更密
            const spread = (Math.random() - 0.5) * 0.22 * (0.4 + tFromTop * 0.6);
            const perp = ang + Math.PI * 0.5;
            const px = Math.cos(ang) * (rNorm * (0.55 + u * 0.56)) + Math.cos(perp) * spread;
            const pz = Math.sin(ang) * (rNorm * (0.55 + u * 0.56)) + Math.sin(perp) * spread;
            const py = by + u * (0.028 + tFromTop * 0.032) + (Math.random() - 0.4) * 0.032;

            let bucket = 0;
            const score = u * 0.75 + Math.random() * 0.35;
            if (score > 0.92) bucket = 3;      // 纯白碎钻点
            else if (score > 0.64) bucket = 2; // 粉白霜点
            else if (score > 0.34) bucket = 1; // 柔粉星尘
            else bucket = 0;

            const scatterAng = ang + (Math.random() - 0.5) * 1.4;
            const scatterDist = 26 + Math.random() * 64;
            const { nx, ny, nz } = makeNebulaCoord(idxCounter++);

            this.stardust.push({
              hNorm,
              xNorm: px,
              yNorm: py,
              zNorm: pz,
              sx: Math.cos(scatterAng) * scatterDist,
              sy: (Math.random() - 0.3) * 28,
              sz: Math.sin(scatterAng) * scatterDist,
              nx, ny, nz,
              bucket,
              size: bucket === 3 ? (1.05 + Math.random() * 0.95) : (0.85 + Math.random() * 0.95),
              alpha: bucket === 3 ? (0.78 + Math.random() * 0.22) : (0.48 + Math.random() * 0.45),
              phase: Math.random() * Math.PI * 2,
              speed: 2.0 + Math.random() * 4.2
            });
          }

          // 每隔一簇松枝尖端挂 1 颗锐利小十字碎钻闪点（参考图闪耀感！）
          if (i % 2 === 0 || tier < 3) {
            const { nx, ny, nz } = makeNebulaCoord(idxCounter++);
            this.glints.push({
              hNorm,
              xNorm: Math.cos(ang) * (rNorm * 1.06),
              yNorm: by + 0.02 + tFromTop * 0.022,
              zNorm: Math.sin(ang) * (rNorm * 1.06),
              nx, ny, nz,
              size: 10 + Math.random() * 11,
              phase: Math.random() * Math.PI * 2,
              speed: 1.8 + Math.random() * 3.2
            });
          }
        }
      }

      // === 2. 树顶尖梢细腻粒子束（让树尖利落修长如真云杉） ===
      for (let i = 0; i < 160; i++) {
        const u = Math.random();
        const tFromTop = u * 0.14;
        const r = (0.015 + u * 0.13) * (0.4 + Math.random() * 0.7);
        const ang = Math.random() * Math.PI * 2;
        const { nx, ny, nz } = makeNebulaCoord(idxCounter++);
        this.stardust.push({
          hNorm: 1 - tFromTop,
          xNorm: Math.cos(ang) * r,
          yNorm: tFromTop - 0.5,
          zNorm: Math.sin(ang) * r,
          sx: Math.cos(ang) * 24,
          sy: -12,
          sz: Math.sin(ang) * 24,
          nx, ny, nz,
          bucket: Math.random() < 0.45 ? 3 : 2,
          size: 0.9 + Math.random() * 0.9,
          alpha: 0.65 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          speed: 2.2 + Math.random() * 3.5
        });
      }

      // === 3. 树底绵密星尘雪海（900+ 颗细粉银星粒，彻底替代生硬单线大圆圈！） ===
      const groundCount = isCompact ? 760 : 1050;
      for (let i = 0; i < groundCount; i++) {
        const arm = (i % 5) * ((Math.PI * 2) / 5);
        const distNorm = 0.14 + Math.pow(Math.random(), 0.75) * 1.95;
        const angle = arm + distNorm * 2.1 + (Math.random() - 0.5) * 1.8;
        this.groundDust.push({
          distNorm,
          angle,
          speed: 0.045 + Math.random() * 0.055,
          size: 0.8 + Math.random() * 1.35,
          alpha: clamp((1.18 - distNorm * 0.52) * (0.25 + Math.random() * 0.68), 0.06, 0.92),
          phase: Math.random() * Math.PI * 2,
          bright: Math.random() < 0.46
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
          this.targetTiltX = clamp(this.targetTiltX + dy * 0.0014, -0.14, 0.20);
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

          this.spawnTapSparkles(x, y, 16, this.getTheme().starSprite);
          if (this.seqTime > 5.4) {
            const dx = Math.abs(x - this.centerX);
            const dy = Math.abs(y - this.centerY);
            if (dx < this.treeRadius * 1.25 && dy < this.treeHeight * 0.6) {
              this.triggerTreeWave();
              this.spawnLakeRipple(0.85);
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

    triggerTreeWave() {
      this.waveProgress = 0.001;
      this.starFlare = Math.max(this.starFlare, 0.85);
    }

    spawnLakeRipple(strength = 0.75) {
      this.lakeRipples.push({ age: 0, maxAge: 3.0, strength });
    }

    spawnTapSparkles(x, y, count = 16, sprite = 'warmWhite') {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 26 + Math.random() * 88;
        this.burstParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 16,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.52,
          size: 3.0 + Math.random() * 4.5,
          sprite: Math.random() < 0.45 ? 'warmWhite' : sprite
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

    /** 深邃纯黑星空 + 丝滑无竖纹的宽幅极光薄雾 */
    drawSkyAndAurora() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const theme = this.getTheme();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, theme.sky[0]);
      skyGrad.addColorStop(0.38, theme.sky[1]);
      skyGrad.addColorStop(0.72, theme.sky[2]);
      skyGrad.addColorStop(1, theme.sky[3]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 丝滑宽幅斜向极光柔晕（彻底无任何竖条纹！）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const ax = w * (0.3 + i * 0.4) + Math.sin(this.time * (0.18 + i * 0.08) + i * 2) * w * 0.14;
        const ay = h * (0.18 + i * 0.08) + Math.cos(this.time * 0.14 + i) * 26;
        const rx = Math.max(w * 0.65, 360);
        const ry = h * 0.22;

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(-0.12 + i * 0.22);
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 10, 0, 0, rx);
        g.addColorStop(0, theme.auroraColors[i]);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 树身背后克制柔光晕（衬托松树轮廓而不发雾）
      const growthAlpha = clamp((this.seqTime - 1.8) / 3.6, 0, 1);
      if (growthAlpha > 0.01) {
        const glowBoost = growthAlpha * (0.14 + this.musicPulse * 0.04 + this.starFlare * 0.06);
        const halo = ctx.createRadialGradient(
          this.centerX,
          this.centerY + this.treeHeight * 0.08,
          10,
          this.centerX,
          this.centerY + this.treeHeight * 0.08,
          this.treeHeight * 0.58
        );
        halo.addColorStop(0, `${theme.haloInner} ${(glowBoost * 0.72).toFixed(3)})`);
        halo.addColorStop(0.5, `${theme.haloOuter} ${(glowBoost * 0.24).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(2, 1, 5, 0)');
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
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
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
          const s = 5 + rRatio * 9;
          ctx.globalAlpha = rRatio * 0.8;
          ctx.drawImage(spr, pt.x - s * 0.5, pt.y - s * 0.5, s, s);
        }

        if (rk.progress >= 1) {
          const primaryCount = 44;
          const secondarySprite = rk.sprite === 'gold' ? 'warmWhite' : 'gold';
          for (let j = 0; j < primaryCount; j++) {
            const ang = (Math.PI * 2 * j) / primaryCount + (Math.random() - 0.5) * 0.14;
            const ring = j % 3 === 0 ? 0.58 : 1.0;
            const spd = (52 + Math.random() * 86) * ring;
            this.fireworkSparks.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 1.05 + Math.random() * 0.65,
              size: ring < 0.7 ? 5 : 7,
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
        sp.vy = sp.vy * Math.pow(0.32, dt) + 52 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        const ratio = sp.life / sp.maxLife;
        const fade = Math.pow(1 - ratio, 1.5);
        const shimmer = ratio > 0.45 ? (0.45 + 0.55 * Math.sin(this.time * 24 + sp.twinkle)) : 1;
        const s = sp.size * (1.25 - ratio * 0.55) * 2.0;

        ctx.globalAlpha = clamp(fade * shimmer, 0, 1);
        ctx.drawImage(this.sprites[sp.sprite] || this.sprites.gold, sp.x - s * 0.5, sp.y - s * 0.5, s, s);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /** 树底绵密星尘雪海 + 轻柔互动涟漪 + 发光礼物盒（去掉生硬常驻椭圆大环！） */
    drawGroundGalaxyAndGift(dt, cosY, sinY, cosX, sinX) {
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
        4,
        this.centerX,
        this.lakeY,
        this.treeRadius * 2.1
      );
      const lit = clamp((this.seqTime - 1.2) / 3.2, 0.28, 1) * (1 - this.nebulaMix * 0.45);
      groundGlow.addColorStop(0, `${theme.haloInner} ${(0.38 * lit).toFixed(3)})`);
      groundGlow.addColorStop(0.38, `${theme.haloOuter} ${(0.12 * lit).toFixed(3)})`);
      groundGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(this.centerX, this.lakeY);
      ctx.scale(1, 0.23);
      ctx.translate(-this.centerX, -this.lakeY);
      ctx.fillStyle = groundGlow;
      ctx.fillRect(
        this.centerX - this.treeRadius * 2.2,
        this.lakeY - this.treeRadius * 2.2,
        this.treeRadius * 4.4,
        this.treeRadius * 4.4
      );
      ctx.restore();

      // 2. 900+ 颗绵密地面星尘雪海
      const dustAlphaGlobal = clamp((this.seqTime - 1.4) / 2.8, 0.22, 1) * (1 - this.nebulaMix * 0.65);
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
          const r = g.size * scale * 0.72;

          ctx.fillStyle = `${g.bright ? theme.groundColors[1] : theme.groundColors[0]} ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. 仅在点亮/点击/发祝福时荡开一圈极轻柔的星光涟漪（不再常驻生硬铁丝大圈）
      if (this.lakeRipples.length > 0) {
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
          const rx = lerp(this.treeRadius * 0.35, this.treeRadius * 1.75, ease);
          const ry = rx * 0.21;
          const alpha = Math.sin(p * Math.PI) * 0.32 * rp.strength * (1 - p * 0.4);

          ctx.strokeStyle = `${theme.rippleInner} ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1 * (1 - p * 0.4);
          ctx.beginPath();
          ctx.ellipse(this.centerX, this.lakeY, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. 树脚中央精致发光小圣诞礼物盒
      if (this.nebulaMix < 0.85) {
        const giftY3D = baseY3D - 5;
        const ry = giftY3D * cosX;
        const rz = giftY3D * sinX;
        const scale = fov / (fov + rz);
        const gx = cx;
        const gy = cy + ry * scale;
        const giftSize = 52 * scale * (1 - this.nebulaMix * 0.5);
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

      const outerR = radius * (2.3 + glowBoost * 0.75);
      ctx.globalAlpha = clamp(alpha * (0.58 + glowBoost * 0.24), 0, 1);
      ctx.drawImage(starSpr, x - outerR, y - outerR, outerR * 2, outerR * 2);

      const coreR = radius * (1.0 + glowBoost * 0.28);
      ctx.globalAlpha = clamp(alpha * 0.94, 0, 1);
      ctx.drawImage(this.sprites.warmWhite, x - coreR, y - coreR, coreR * 2, coreR * 2);

      ctx.translate(x, y);
      ctx.rotate(rot);

      const drawBeam = (len, width, angle, a) => {
        ctx.save();
        ctx.rotate(angle);
        ctx.globalAlpha = clamp(alpha * a, 0, 1);
        const grad = ctx.createLinearGradient(-len, 0, len, 0);
        grad.addColorStop(0, 'rgba(255, 225, 240, 0)');
        grad.addColorStop(0.35, 'rgba(255, 245, 250, 0.85)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.65, 'rgba(255, 245, 250, 0.85)');
        grad.addColorStop(1, 'rgba(255, 225, 240, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -width, len, 0);
        ctx.quadraticCurveTo(0, width, -len, 0);
        ctx.fill();
        ctx.restore();
      };

      const mainLen = radius * (1.32 + glowBoost * 0.30);
      const subLen = radius * (0.98 + glowBoost * 0.22);
      drawBeam(mainLen, radius * 0.11, Math.PI * 0.5, 1.0);
      drawBeam(subLen, radius * 0.095, Math.PI * 0.5 + Math.PI / 3, 0.9);
      drawBeam(subLen, radius * 0.095, Math.PI * 0.5 - Math.PI / 3, 0.9);

      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.6, radius * 0.12), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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

      if (this.seqTime < 1.5) {
        const hoverY = halfH - 14 + Math.sin(this.seqTime * 3.2) * 5;
        const proj = project(0, hoverY, 0);
        if (!proj) return;

        const breathe = 0.72 + 0.28 * Math.sin(this.seqTime * 4.5);
        const launchAnticipate = this.seqTime > 1.15 ? (this.seqTime - 1.15) / 0.35 : 0;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.ambientDust.length; i++) {
          const d = this.ambientDust[i];
          const px = proj.x + d.offsetX + Math.sin(this.time * d.speed + d.phase) * 7;
          const py = proj.y + d.offsetY - ((this.time * d.driftY + d.phase * 10) % 42);
          ctx.globalAlpha = d.alpha * (0.45 + 0.55 * Math.sin(this.time * 2.8 + d.phase));
          const s = d.size * 2.0;
          ctx.drawImage(this.sprites.warmWhite, px - s * 0.5, py - s * 0.5, s, s);
        }
        ctx.restore();

        this.drawSixPointStar(
          proj.x,
          proj.y,
          (17 + launchAnticipate * 5) * proj.scale,
          breathe + launchAnticipate * 0.28,
          Math.sin(this.seqTime * 0.9) * 0.08,
          launchAnticipate * 0.6
        );
        return;
      }

      const rawFly = clamp((this.seqTime - 1.5) / 3.4, 0, 1);
      const flyU = easeInOutCubic(rawFly);

      const ribbonFade = this.seqTime < 4.9 ? 1 : clamp(1 - (this.seqTime - 4.9) / 1.4, 0, 1);
      if (ribbonFade > 0.01) {
        const samples = Math.max(8, Math.floor(flyU * 180));
        const pts = [];
        for (let i = 0; i <= samples; i++) {
          const u = (i / samples) * flyU;
          const sp = this.getSpiralPoint(u, 1.03);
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
          ctx.strokeStyle = `${theme.ribbonOuter} ${(intensity * 0.42).toFixed(3)})`;
          ctx.lineWidth = (1.8 + prog * 5.8) * b.scale;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = `${theme.ribbonCore} ${(intensity * 0.94).toFixed(3)})`;
          ctx.lineWidth = (0.7 + prog * 1.9) * b.scale;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (rawFly < 1) {
        const head3D = this.getSpiralPoint(flyU, 1.03);
        const headProj = project(head3D.x, head3D.y, head3D.z);
        if (headProj) {
          for (let k = 0; k < 4; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 14 + Math.random() * 46;
            this.trailDust.push({
              x: headProj.x + (Math.random() - 0.5) * 6,
              y: headProj.y + (Math.random() - 0.5) * 6,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd + 10,
              life: 0,
              maxLife: 0.72 + Math.random() * 0.8,
              size: 3.0 + Math.random() * 4.5,
              sprite: Math.random() < 0.65 ? 'warmWhite' : theme.sparkSprite
            });
          }

          this.drawSixPointStar(
            headProj.x,
            headProj.y,
            (15 + flyU * 7) * headProj.scale,
            1,
            this.seqTime * 1.1,
            0.35 + flyU * 0.5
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
          const s = p.size * (1.2 - ratio * 0.5) * 2.0;
          ctx.globalAlpha = clamp(alpha, 0, 1);
          ctx.drawImage(this.sprites[p.sprite] || this.sprites.warmWhite, p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
        ctx.restore();
      }
    }

    /**
     * 核心渲染：
     * 1. 严格远->近排序的 3D 立体羽毛霜雪松枝（打造 100% 逼真蓬松松树轮廓与明暗层次！）
     * 2. 4,200+ 颗贴附于枝梢的极细圆润霜雪碎钻微粒
     * 3. 150 颗锐利十字星芒碎闪
     * 4. 枝头可点击的 3D 拍立得祝福挂牌 + 树顶精致六角星
     */
    drawRealisticPineTree(dt, cosY, sinY, cosX, sinX) {
      const ctx = this.ctx;
      const theme = this.getTheme();
      const H = this.treeHeight;
      const R = this.treeRadius;
      const fov = this.fov;
      const cx = this.centerX;
      const cy = this.centerY;

      const nebEased = easeInOutCubic(this.nebulaMix);
      const growU = easeInOutCubic(clamp((this.seqTime - 1.5) / 3.4, 0, 1));

      if (this.waveProgress > 0) {
        this.waveProgress += dt * 0.85;
        if (this.waveProgress > 1.35) this.waveProgress = -1;
      }

      if (growU > 0.005) {
        // === 层 1：3D 羽毛霜雪松枝实体冠层（星云散开时优雅淡出，聚拢成树时清晰呈现！） ===
        const boughAlphaMul = clamp(1 - nebEased * 1.4, 0, 1);
        if (boughAlphaMul > 0.01) {
          const spriteSet = this.boughSprites[this.themeKey] || this.boughSprites.rose;
          const boughDrawList = [];

          for (let i = 0; i < this.boughs.length; i++) {
            const b = this.boughs[i];
            const localA = clamp((growU - (b.hNorm - 0.04)) / 0.16, 0, 1);
            if (localA <= 0.01) continue;

            const x = b.xNorm * R;
            const y = b.yNorm * H;
            const z = b.zNorm * R;

            const rx = x * cosY - z * sinY;
            const rz1 = x * sinY + z * cosY;
            const ry = y * cosX - rz1 * sinX;
            const rz = y * sinX + rz1 * cosX;
            const depth = fov + rz;
            if (depth <= 40) continue;

            const scale = fov / depth;
            const pop = localA < 0.99 ? easeOutBack(localA) : 1;

            // 根据真实 3D 深度选不同明暗的松枝贴图（背面暗影 -> 侧面柔光 -> 正面雪霜高亮！）
            let img;
            if (b.isInner || rz > R * 0.22) {
              img = spriteSet.dark[b.variant];
            } else if (rz < -R * 0.24) {
              img = spriteSet.bright[b.variant];
            } else {
              img = spriteSet.mid[b.variant];
            }

            const wDraw = 136 * b.scale * scale * pop * (this.width < 520 ? 0.68 : 0.86);
            const hDraw = 104 * b.scale * scale * pop * (this.width < 520 ? 0.68 : 0.86);

            boughDrawList.push({
              x: cx + rx * scale,
              y: cy + ry * scale,
              z: rz,
              img,
              w: wDraw,
              h: hDraw,
              tilt: b.tilt,
              alpha: clamp(localA * boughAlphaMul * (b.isInner ? 0.85 : 0.96), 0, 1)
            });
          }

          // 严格从远（z 大）到近（z 小）绘制，前后松枝完美遮挡、立体感爆棚！
          boughDrawList.sort((a, b) => b.z - a.z);
          for (let i = 0; i < boughDrawList.length; i++) {
            const item = boughDrawList[i];
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.tilt);
            ctx.globalAlpha = item.alpha;
            ctx.drawImage(item.img, -item.w * 0.5, -item.h * 0.28, item.w, item.h);
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }

        // === 层 2：4,200+ 颗贴附于松枝的极细圆润霜雪碎钻粒子（星云散开时化作漫天银河！） ===
        const buckets = [[], [], [], []];
        const hasWave = this.waveProgress > 0;

        for (let i = 0; i < this.stardust.length; i++) {
          const n = this.stardust[i];
          const localA = clamp((growU - (n.hNorm - 0.05)) / 0.16, 0, 1);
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

          // 在合拢态下，隐藏树背面被实体松枝遮住的粒子，只留正面+边缘碎钻，层次清晰百倍！
          if (nebEased < 0.35 && rz > R * 0.22) continue;

          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;

          const depthLight = clamp((R * 1.1 - rz) / (R * 1.8), 0.25, 1.0);
          const twinkle = 0.45 + 0.55 * Math.sin(this.time * n.speed + n.phase);
          let bIdx = n.bucket;
          let sz = n.size * scale * (1 + nebEased * 0.35);

          if (hasWave) {
            const tTop = 1 - n.hNorm;
            if (Math.abs(tTop - this.waveProgress) < 0.12) {
              bIdx = 3;
              sz *= 1.4;
            }
          }

          const alpha = clamp(n.alpha * twinkle * depthLight * localA + invSettle * 0.35, 0.1, 1);
          buckets[bIdx].push(sx, sy, sz, alpha);
        }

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

        // === 层 3：150 颗极锐利小十字碎钻星芒（波光粼粼的枝梢闪耀！） ===
        const glintImg = this.themeKey === 'gold'
          ? this.glintGold
          : this.themeKey === 'aurora'
            ? this.glintIce
            : this.glintWhite;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.glints.length; i++) {
          const g = this.glints[i];
          const localA = clamp((growU - (g.hNorm - 0.03)) / 0.16, 0, 1);
          if (localA <= 0.01) continue;

          const px = nebEased > 0.001 ? lerp(g.xNorm * R, g.nx, nebEased) : g.xNorm * R;
          const py = nebEased > 0.001 ? lerp(g.yNorm * H, g.ny, nebEased) : g.yNorm * H;
          const pz = nebEased > 0.001 ? lerp(g.zNorm * R, g.nz, nebEased) : g.zNorm * R;

          const rx = px * cosY - pz * sinY;
          const rz1 = px * sinY + pz * cosY;
          const ry = py * cosX - rz1 * sinX;
          const rz = py * sinX + rz1 * cosX;
          const depth = fov + rz;
          if (depth <= 40) continue;
          if (nebEased < 0.35 && rz > R * 0.15) continue;

          const flash = Math.pow(0.5 + 0.5 * Math.sin(this.time * g.speed + g.phase), 3.2);
          if (flash < 0.08) continue;

          const scale = fov / depth;
          const sx = cx + rx * scale;
          const sy = cy + ry * scale;
          const sz = g.size * scale * (0.65 + flash * 0.85 + this.musicPulse * 0.3);

          ctx.globalAlpha = clamp(flash * localA * 0.95, 0, 1);
          ctx.drawImage(glintImg, sx - sz * 0.5, sy - sz * 0.5, sz, sz);
        }
        ctx.restore();
      }

      // === 层 4：好友 3D 拍立得祝福挂牌 ===
      this.renderedWishHits = [];
      if (this.seqTime >= 5.8 && this.wishNodes.length > 0) {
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
          if (nebEased < 0.35 && rz > R * 0.15) continue;

          const scale = fov / depth;
          const size = (24 + nebEased * 16) * scale * popScale;
          cards.push({
            wish: wn.wish,
            x: cx + rx * scale,
            y: cy + ry * scale,
            z: rz,
            size,
            alpha: clamp(popT * 1.5, 0.25, 0.95),
            rot: Math.sin(this.time * 1.1 + wn.phase) * 0.10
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

          this.renderedWishHits.push({
            wish: cItem.wish,
            x: cItem.x,
            y: cItem.y,
            hitRadius: Math.max(18, cItem.size * 0.55)
          });
        }
      }

      // === 层 5：树顶精致银白星芒 ===
      const starY3D = lerp(-H * 0.5 - 6, 0, nebEased);
      const topRy = starY3D * cosX;
      const topRz = starY3D * sinX;
      const topScale = fov / (fov + topRz);
      const topX = cx;
      const topY = cy + topRy * topScale;
      this.starScreenPos.x = topX;
      this.starScreenPos.y = topY;

      if (this.seqTime >= 4.85) {
        const igniteT = clamp((this.seqTime - 4.85) / 0.65, 0, 1);
        const breathe = 1 + 0.09 * Math.sin(this.time * 2.5) + this.musicPulse * 0.2 + this.starFlare * 0.35;
        const pop = easeOutBack(igniteT);

        if (!this.stageFlags.topLit) {
          this.stageFlags.topLit = true;
          this.starFlare = 1.0;
          this.spawnTapSparkles(topX, topY, 30, theme.starSprite);
          this.spawnLakeRipple(0.85);
          this.onSequenceStage('topLit');
        }

        this.drawSixPointStar(
          topX,
          topY,
          (18 + nebEased * 8) * topScale * pop * breathe,
          1,
          Math.sin(this.time * 0.75) * 0.06 + nebEased * this.time * 0.25,
          0.22 + this.starFlare * 0.65 + this.musicPulse * 0.2
        );
      }

      // === 层 6：交互火花与许愿流星 ===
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
        const s = b.size * (1.2 - p * 0.5) * 2.0;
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
          this.spawnTapSparkles(this.starScreenPos.x, this.starScreenPos.y, 30, c.sprite);
          this.triggerTreeWave();
          this.spawnLakeRipple(0.9);
          this.launchFireworks(2);
          this.starFlare = 1.1;
          this.wishComets.splice(i, 1);
          continue;
        }

        const ease = 1 - Math.pow(1 - c.t, 3);
        const swirlRadius = Math.sin(c.t * Math.PI) * this.treeRadius * 0.68;
        const swirlAngle = c.t * Math.PI * 3.1 * c.swirlSign;
        const x = lerp(c.startX, this.starScreenPos.x, ease) + Math.cos(swirlAngle) * swirlRadius;
        const y = lerp(c.startY, this.starScreenPos.y, ease);

        c.trail.push({ x, y });
        if (c.trail.length > 24) c.trail.shift();

        const spr = this.sprites[c.sprite] || this.sprites.warmWhite;
        for (let k = 0; k < c.trail.length; k++) {
          const pt = c.trail[k];
          const ratio = (k + 1) / c.trail.length;
          const size = 7 + ratio * 15;
          ctx.globalAlpha = ratio * 0.85;
          ctx.drawImage(spr, pt.x - size * 0.5, pt.y - size * 0.5, size, size);
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(this.sprites.warmWhite, x - 16, y - 16, 32, 32);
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
          const s = f.r * 5.0;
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

      if (!this.stageFlags.titleRevealed && this.seqTime >= 6.4) {
        this.stageFlags.titleRevealed = true;
        this.onSequenceStage('titleReveal');
      }
      if (!this.stageFlags.readyForDanmaku && this.seqTime >= 7.2) {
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

      if (this.seqTime > 5.2 && !this.pointer.active) {
        const spinRamp = clamp((this.seqTime - 5.2) / 2.0, 0, 1);
        const speedMul = this.nebulaMode ? 0.55 : 1.0;
        this.rotationY += (this.autoSpeed * speedMul * spinRamp + this.velocityY) * dt;
        this.velocityY *= Math.pow(0.08, dt);
        this.targetTiltX = lerp(this.targetTiltX, 0.06, dt * 1.4);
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
      this.drawGroundGalaxyAndGift(dt, cosY, sinY, cosX, sinX);
      this.drawRealisticPineTree(dt, cosY, sinY, cosX, sinX);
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
