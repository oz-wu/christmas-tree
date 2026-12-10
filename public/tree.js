/**
 * 圣诞主题电影级 3D 粒子光效与多维互动引擎
 *
 * 开场分镜时间轴（固定镜头开场）：
 * - 0.0s ~ 1.8s：深蓝夜空与极光缓动，中央底部银白色六角星悬浮呼吸闪烁，周围少量星尘漂浮
 * - 1.8s ~ 5.3s：星光起飞，拖出由细变亮的银白粒子光带向右上方螺旋盘旋，星尘沿路散开，粒子沿螺旋线逐层聚拢长成锥形圣诞树
 * - 4.6s ~ 6.5s：白色霓虹灯带沿树身螺旋缠绕，树顶六角星芒盛大点亮
 * - 6.2s ~ 8.6s：金色铃铛、红绿金立体圆球、雪花挂饰与好友 3D 祝福挂牌依次在枝头出现并点亮闪烁；树底湖面环形光纹向外扩散
 * - 8.2s+      ：底部浮现花体字 "Merry Christmas"，进入全树微闪、极光缓动、飘雪常驻循环
 *
 * 借鉴 GitHub 高人气 3D 圣诞树开源项目的 5 大触控互动增强：
 * 1. 粒子聚散变形：合拢成树 ⇄ 炸裂成漫天旋转银河星云（按钮或双击画布触发）
 * 2. 树上 3D 拍立得祝福挂牌：好友祝福实时化作枝头发光挂牌，点击命中可弹出拍立得卡片细看
 * 3. 三套高级氛围主题切换：aurora（极光蓝银）/ gold（香槟奢金）/ rose（粉金梦境）
 * 4. 夜空多层粒子流光烟花：支持手动燃放及发送祝福自动绽放
 * 5. 支持导出高清晰度画布画面用于合成 9:16 朋友圈纪念海报
 */

(function (global) {
  'use strict';

  const SPRITE_THEMES = {
    silver: ['rgba(255, 255, 255, 1)', 'rgba(224, 242, 254, 0.90)', 'rgba(147, 197, 253, 0.28)', 'rgba(147, 197, 253, 0)'],
    gold: ['rgba(255, 253, 240, 1)', 'rgba(255, 224, 140, 0.88)', 'rgba(245, 166, 35, 0.28)', 'rgba(245, 158, 11, 0)'],
    warmWhite: ['rgba(255, 255, 255, 1)', 'rgba(255, 248, 228, 0.86)', 'rgba(253, 230, 138, 0.22)', 'rgba(253, 230, 138, 0)'],
    emerald: ['rgba(236, 253, 245, 0.96)', 'rgba(74, 222, 128, 0.78)', 'rgba(16, 185, 129, 0.26)', 'rgba(16, 185, 129, 0)'],
    crimson: ['rgba(255, 241, 242, 1)', 'rgba(251, 113, 133, 0.90)', 'rgba(225, 29, 72, 0.30)', 'rgba(225, 29, 72, 0)'],
    ice: ['rgba(240, 249, 255, 1)', 'rgba(125, 211, 252, 0.88)', 'rgba(56, 189, 248, 0.28)', 'rgba(56, 189, 248, 0)'],
    rose: ['rgba(255, 245, 250, 1)', 'rgba(249, 168, 212, 0.88)', 'rgba(236, 72, 153, 0.28)', 'rgba(236, 72, 153, 0)']
  };

  /** 三套高级氛围主题配置 */
  const SCENE_THEMES = {
    aurora: {
      name: '极光蓝银',
      sky: ['#020714', '#061530', '#091f42', '#051228', '#020712'],
      aurora: [
        ['rgba(56, 189, 248, 0)', 'rgba(45, 212, 191, 0.145)', 'rgba(56, 189, 248, 0.055)'],
        ['rgba(129, 140, 248, 0)', 'rgba(99, 102, 241, 0.105)', 'rgba(34, 211, 238, 0.05)'],
        ['rgba(16, 185, 129, 0)', 'rgba(52, 211, 153, 0.115)', 'rgba(125, 211, 252, 0.03)']
      ],
      haloInner: 'rgba(186, 230, 253,',
      haloOuter: 'rgba(255, 214, 130,',
      neonOuter: 'rgba(186, 230, 253,',
      neonMid: 'rgba(240, 249, 255,',
      neonCore: 'rgba(255, 255, 255,',
      rippleOuter: 'rgba(125, 211, 252,',
      rippleInner: 'rgba(248, 252, 255,',
      starSprite: 'silver',
      foliagePalette: ['silver', 'warmWhite', 'gold', 'emerald', 'ice'],
      fireworkSprites: ['silver', 'gold', 'ice', 'crimson']
    },
    gold: {
      name: '香槟奢金',
      sky: ['#07050c', '#140f1e', '#1f1624', '#120d19', '#050408'],
      aurora: [
        ['rgba(251, 191, 36, 0)', 'rgba(245, 158, 11, 0.12)', 'rgba(253, 224, 71, 0.045)'],
        ['rgba(244, 114, 182, 0)', 'rgba(217, 119, 6, 0.09)', 'rgba(251, 191, 36, 0.04)'],
        ['rgba(254, 243, 199, 0)', 'rgba(252, 211, 77, 0.095)', 'rgba(180, 83, 9, 0.03)']
      ],
      haloInner: 'rgba(255, 220, 138,',
      haloOuter: 'rgba(245, 158, 11,',
      neonOuter: 'rgba(251, 191, 36,',
      neonMid: 'rgba(254, 243, 199,',
      neonCore: 'rgba(255, 253, 242,',
      rippleOuter: 'rgba(251, 191, 36,',
      rippleInner: 'rgba(255, 248, 220,',
      starSprite: 'gold',
      foliagePalette: ['gold', 'warmWhite', 'gold', 'crimson', 'silver'],
      fireworkSprites: ['gold', 'warmWhite', 'crimson', 'rose']
    },
    rose: {
      name: '粉金梦境',
      sky: ['#090514', '#190d2a', '#26133a', '#160b26', '#07040f'],
      aurora: [
        ['rgba(244, 114, 182, 0)', 'rgba(244, 114, 182, 0.14)', 'rgba(192, 132, 252, 0.055)'],
        ['rgba(167, 139, 250, 0)', 'rgba(192, 132, 252, 0.11)', 'rgba(251, 207, 232, 0.05)'],
        ['rgba(253, 164, 175, 0)', 'rgba(251, 113, 133, 0.10)', 'rgba(186, 230, 253, 0.03)']
      ],
      haloInner: 'rgba(251, 207, 232,',
      haloOuter: 'rgba(192, 132, 252,',
      neonOuter: 'rgba(249, 168, 212,',
      neonMid: 'rgba(253, 242, 248,',
      neonCore: 'rgba(255, 255, 255,',
      rippleOuter: 'rgba(249, 168, 212,',
      rippleInner: 'rgba(255, 245, 250,',
      starSprite: 'rose',
      foliagePalette: ['rose', 'warmWhite', 'gold', 'silver', 'crimson'],
      fireworkSprites: ['rose', 'gold', 'silver', 'ice']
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
    grad.addColorStop(0.22, stops[1]);
    grad.addColorStop(0.55, stops[2]);
    grad.addColorStop(1, stops[3]);
    c.fillStyle = grad;
    c.fillRect(0, 0, size, size);
    return off;
  }

  /** 离屏精绘：红 / 绿 / 金 玻璃质感圣诞圆球挂饰 */
  function createBaubleSprite(palette, size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 4;
    const r = size * 0.26;

    const halo = c.createRadialGradient(cx, cy, r * 0.4, cx, cy, size * 0.48);
    halo.addColorStop(0, palette.glowInner);
    halo.addColorStop(0.55, palette.glowOuter);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.strokeStyle = '#fde68a';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(cx, cy - r - 5, 4, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = '#f59e0b';
    c.fillRect(cx - 5, cy - r - 3, 10, 5);
    c.fillStyle = '#fef3c7';
    c.fillRect(cx - 3, cy - r - 3, 3, 5);

    const sphereGrad = c.createRadialGradient(cx - r * 0.36, cy - r * 0.36, r * 0.1, cx, cy, r);
    sphereGrad.addColorStop(0, palette.highlight);
    sphereGrad.addColorStop(0.32, palette.mid);
    sphereGrad.addColorStop(0.82, palette.dark);
    sphereGrad.addColorStop(1, palette.rim);

    c.fillStyle = sphereGrad;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();

    c.save();
    c.translate(cx - r * 0.34, cy - r * 0.34);
    c.rotate(-0.55);
    c.fillStyle = 'rgba(255, 255, 255, 0.85)';
    c.beginPath();
    c.ellipse(0, 0, r * 0.28, r * 0.14, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    c.fillStyle = 'rgba(255, 255, 255, 0.24)';
    c.beginPath();
    c.ellipse(cx + r * 0.12, cy + r * 0.56, r * 0.35, r * 0.11, -0.15, 0, Math.PI * 2);
    c.fill();

    return off;
  }

  /** 离屏精绘：金色铃铛挂饰 */
  function createBellSprite(size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 2;

    const halo = c.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    halo.addColorStop(0, 'rgba(255, 232, 150, 0.65)');
    halo.addColorStop(0.55, 'rgba(245, 158, 11, 0.20)');
    halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);
    c.rotate(-0.12);

    c.strokeStyle = '#fef3c7';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, -21, 4.5, 0, Math.PI * 2);
    c.stroke();

    const bellGrad = c.createLinearGradient(-16, -16, 18, 16);
    bellGrad.addColorStop(0, '#fffbeb');
    bellGrad.addColorStop(0.28, '#fde047');
    bellGrad.addColorStop(0.62, '#f59e0b');
    bellGrad.addColorStop(1, '#92400e');

    c.fillStyle = bellGrad;
    c.beginPath();
    c.moveTo(0, -17);
    c.bezierCurveTo(11, -17, 13, -4, 16, 8);
    c.quadraticCurveTo(19, 13, 21, 15);
    c.quadraticCurveTo(0, 21, -21, 15);
    c.quadraticCurveTo(-19, 13, -16, 8);
    c.bezierCurveTo(-13, -4, -11, -17, 0, -17);
    c.closePath();
    c.fill();

    c.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4, -11);
    c.quadraticCurveTo(-9, 0, -12, 10);
    c.stroke();

    c.fillStyle = '#78350f';
    c.beginPath();
    c.ellipse(0, 16, 15, 3.8, 0, 0, Math.PI * 2);
    c.fill();

    const clapperGrad = c.createRadialGradient(-1, 18, 1, 0, 19, 5);
    clapperGrad.addColorStop(0, '#fffbeb');
    clapperGrad.addColorStop(0.55, '#fbbf24');
    clapperGrad.addColorStop(1, '#b45309');
    c.fillStyle = clapperGrad;
    c.beginPath();
    c.arc(0, 19, 4.6, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#f43f5e';
    c.beginPath();
    c.ellipse(-6, -16, 5.5, 3, -0.35, 0, Math.PI * 2);
    c.ellipse(6, -16, 5.5, 3, 0.35, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fda4af';
    c.beginPath();
    c.arc(0, -16, 2.6, 0, Math.PI * 2);
    c.fill();

    c.restore();
    return off;
  }

  /** 离屏精绘：银白晶莹六瓣雪花挂饰 */
  function createSnowflakeOrnamentSprite(size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    const halo = c.createRadialGradient(cx, cy, 2, cx, cy, size * 0.46);
    halo.addColorStop(0, 'rgba(224, 242, 254, 0.78)');
    halo.addColorStop(0.45, 'rgba(125, 211, 252, 0.25)');
    halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#f8fafc';
    c.lineCap = 'round';
    c.shadowColor = 'rgba(186, 230, 253, 0.9)';
    c.shadowBlur = 8;

    const armLen = size * 0.27;
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((Math.PI / 3) * i);
      c.lineWidth = 2.1;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -armLen);
      c.stroke();

      c.lineWidth = 1.6;
      [0.46, 0.74].forEach((ratio) => {
        const y = -armLen * ratio;
        const bLen = armLen * (ratio < 0.6 ? 0.28 : 0.20);
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(-bLen * 0.72, y - bLen * 0.68);
        c.moveTo(0, y);
        c.lineTo(bLen * 0.72, y - bLen * 0.68);
        c.stroke();
      });
      c.restore();
    }

    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(0, 0, 3.4, 0, Math.PI * 2);
    c.fill();
    c.restore();

    return off;
  }

  /** 离屏精绘：挂在树枝上的发光金边拍立得许愿挂牌 */
  function createWishTagSprite(accentColor = '#ffd479', size = 96) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 2;

    // 柔和外光晕
    const halo = c.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    halo.addColorStop(0, 'rgba(255, 240, 195, 0.62)');
    halo.addColorStop(0.55, 'rgba(186, 230, 253, 0.18)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);

    // 顶部金色挂绳
    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -25);
    c.lineTo(0, -17);
    c.stroke();

    // 迷你金边拍立得相框
    const w = 30;
    const h = 36;
    const x = -w / 2;
    const y = -h / 2 + 1;

    c.fillStyle = 'rgba(255, 252, 245, 0.96)';
    c.strokeStyle = accentColor;
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, 4) : c.rect(x, y, w, h);
    c.fill();
    c.stroke();

    // 拍立得内部深蓝星空画心
    const innerGrad = c.createLinearGradient(0, y + 4, 0, y + 25);
    innerGrad.addColorStop(0, '#0f254a');
    innerGrad.addColorStop(1, '#1d3c6e');
    c.fillStyle = innerGrad;
    c.fillRect(x + 3.5, y + 3.5, w - 7, 21);

    // 画心里的发光小六芒星
    c.fillStyle = accentColor;
    c.beginPath();
    c.arc(0, y + 14, 3.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-6, y + 14);
    c.lineTo(6, y + 14);
    c.moveTo(0, y + 8);
    c.lineTo(0, y + 20);
    c.stroke();

    // 拍立得底部微缩文字线条
    c.fillStyle = 'rgba(100, 116, 139, 0.55)';
    c.fillRect(x + 6, y + 29, w - 12, 2);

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
      this.themeKey = 'aurora';

      // 预渲染光晕与精致挂饰贴图缓存
      this.sprites = {};
      Object.keys(SPRITE_THEMES).forEach((key) => {
        this.sprites[key] = createGlowSprite(SPRITE_THEMES[key], 64);
      });

      this.ornamentSprites = {
        bell: createBellSprite(96),
        ballRed: createBaubleSprite({
          highlight: '#ffe4e6',
          mid: '#f43f5e',
          dark: '#be123c',
          rim: '#881337',
          glowInner: 'rgba(251, 113, 133, 0.52)',
          glowOuter: 'rgba(225, 29, 72, 0.14)'
        }),
        ballGreen: createBaubleSprite({
          highlight: '#d1fae5',
          mid: '#10b981',
          dark: '#047857',
          rim: '#064e3b',
          glowInner: 'rgba(74, 222, 128, 0.50)',
          glowOuter: 'rgba(16, 185, 129, 0.14)'
        }),
        ballGold: createBaubleSprite({
          highlight: '#fefce8',
          mid: '#fbbf24',
          dark: '#d97706',
          rim: '#92400e',
          glowInner: 'rgba(253, 224, 71, 0.55)',
          glowOuter: 'rgba(245, 158, 11, 0.16)'
        }),
        snowflake: createSnowflakeOrnamentSprite(96)
      };

      this.wishTagSprites = {
        gold: createWishTagSprite('#ffd479', 96),
        snow: createWishTagSprite('#e0f2fe', 96),
        crimson: createWishTagSprite('#fda4af', 96),
        ice: createWishTagSprite('#7dd3fc', 96)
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

      // 镜头与 3D 旋转
      this.rotationY = 0;
      this.autoSpeed = 0.22;
      this.velocityY = 0;
      this.tiltX = 0.055;
      this.targetTiltX = 0.055;

      // 🌌 粒子聚散变形状态（0 = 合拢圣诞树，1 = 炸裂银河星云）
      this.nebulaMode = false;
      this.nebulaMix = 0;

      // 脉动与互动特效
      this.musicPulse = 0;
      this.waveProgress = -1;
      this.waveColor = 'silver';
      this.starFlare = 0;

      // 场景粒子容器
      this.bgStars = [];
      this.snowflakes = [];
      this.ambientDust = [];
      this.trailDust = [];
      this.treeParticles = [];
      this.ornaments = [];
      this.neonPoints = [];
      this.wishNodes = [];        // 树上 3D 拍立得祝福挂牌
      this.renderedWishHits = []; // 每帧记录挂牌屏幕坐标用于点击命中检测
      this.lakeRipples = [];
      this.burstParticles = [];
      this.wishComets = [];
      this.fireworkRockets = [];
      this.fireworkSparks = [];

      this.nextRippleIn = 0.2;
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
      this.initTreeData();
      this.bindEvents();
      this.start();
    }

    getTheme() {
      return SCENE_THEMES[this.themeKey] || SCENE_THEMES.aurora;
    }

    /** 切换主题（aurora / gold / rose） */
    setTheme(key) {
      if (!SCENE_THEMES[key]) return this.themeKey;
      this.themeKey = key;
      const palette = SCENE_THEMES[key].foliagePalette;
      for (let i = 0; i < this.treeParticles.length; i++) {
        const p = this.treeParticles[i];
        p.sprite = palette[p.paletteIdx % palette.length];
      }
      this.triggerTreeWave(SCENE_THEMES[key].starSprite);
      this.spawnLakeRipple(0.95);
      return this.themeKey;
    }

    /** 切换「合拢圣诞树 ⇄ 漫天银河星云」聚散形态 */
    toggleNebula(forceState) {
      // 如果还在开场生长中，直接推进到成型态再执行星云散开
      if (this.seqTime < 8.6) {
        this.seqTime = 9.1;
        this.ornaments.forEach((o) => { o.poppedSpark = true; });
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
      this.spawnLakeRipple(1.05);
      this.onNebulaChange(this.nebulaMode);
      return this.nebulaMode;
    }

    /** 同步好友祝福列表，在树枝上生成可点击的 3D 拍立得许愿挂牌 */
    setWishes(wishes) {
      if (!Array.isArray(wishes)) return;
      // 最多在树上同时挂 14 枚精选最新祝福挂牌，保持高级呼吸感不杂乱
      const visibleWishes = wishes.slice(-14);
      const count = visibleWishes.length;
      this.wishNodes = visibleWishes.map((wish, idx) => {
        const ratio = count <= 1 ? 0.45 : idx / (count - 1);
        const hNorm = 0.14 + ratio * 0.68;
        const tFromTop = 1 - hNorm;
        // 黄金角错开排布，并避开主彩球相位
        const angle = idx * 2.39996 + 1.45;
        const tierPhase = (tFromTop * 6.5) % 1;
        const tierFlare = 0.78 + 0.32 * Math.pow(tierPhase, 0.72);
        const radiusNorm = (0.04 + Math.pow(tFromTop, 0.89) * 0.97) * tierFlare * 1.11;

        // 星云散开时的专属漂浮坐标（分布更均匀便于点击查看拍立得！）
        const nebTheta = idx * 2.39996 + 0.5;
        const nebPhi = Math.acos(1 - 2 * ((idx + 0.5) / Math.max(count, 1)));
        const nebR = 165 + (idx % 3) * 48;

        return {
          wish,
          hNorm,
          tFromTop,
          angle,
          radiusNorm,
          appearAt: 7.1 + ratio * 1.35,
          phase: idx * 1.17,
          nebX: Math.sin(nebPhi) * Math.cos(nebTheta) * nebR,
          nebY: Math.cos(nebPhi) * nebR * 0.85,
          nebZ: Math.sin(nebPhi) * Math.sin(nebTheta) * nebR
        };
      });
    }

    /** 燃放一轮夜空多层粒子流光烟花 */
    launchFireworks(count = 3) {
      const theme = this.getTheme();
      const sprites = theme.fireworkSprites;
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

    /** 重播完整开场分镜动画 */
    replayOpening() {
      this.nebulaMode = false;
      this.nebulaMix = 0;
      this.onNebulaChange(false);

      this.seqTime = 0;
      this.rotationY = 0;
      this.velocityY = 0;
      this.targetTiltX = 0.055;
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
      this.ornaments.forEach((o) => {
        o.poppedSpark = false;
      });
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
      this.treeHeight = clamp(this.height * 0.51, 290, 520);
      this.treeRadius = clamp(stageWidth * 0.37, 112, 196);
      this.centerX = this.width * 0.5;
      this.centerY = this.height * 0.445;
      this.lakeY = this.centerY + this.treeHeight * 0.535;
      this.fov = Math.max(580, this.treeHeight * 1.55);

      this.starScreenPos = {
        x: this.centerX,
        y: this.centerY - this.treeHeight * 0.53
      };

      if (this.bgStars.length > 0) {
        this.initBackground();
      }
    }

    initBackground() {
      const starCount = this.width < 600 ? 110 : 160;
      this.bgStars = [];
      for (let i = 0; i < starCount; i++) {
        const cRoll = Math.random();
        let tint = '#ffffff';
        if (cRoll < 0.35) tint = '#dbeafe';
        else if (cRoll < 0.55) tint = '#fef3c7';
        this.bgStars.push({
          x: Math.random() * this.width,
          y: Math.random() * (this.lakeY - 10),
          r: 0.45 + Math.random() * 1.35,
          alpha: 0.16 + Math.random() * 0.62,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 2.2,
          tint
        });
      }

      this.ambientDust = [];
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 72;
        this.ambientDust.push({
          offsetX: Math.cos(angle) * dist,
          offsetY: Math.sin(angle) * dist * 0.55 - Math.random() * 24,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.2,
          driftY: 6 + Math.random() * 14,
          size: 3.5 + Math.random() * 4.5,
          alpha: 0.35 + Math.random() * 0.5
        });
      }

      const snowCount = this.width < 600 ? 82 : 118;
      this.snowflakes = [];
      for (let i = 0; i < snowCount; i++) {
        const depth = Math.random();
        this.snowflakes.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          depth,
          r: lerp(0.8, 3.0, depth * depth),
          speedY: lerp(14, 46, depth),
          driftAmp: lerp(10, 30, depth),
          driftFreq: lerp(0.35, 1.15, Math.random()),
          phase: Math.random() * Math.PI * 2,
          alpha: lerp(0.22, 0.85, depth),
          isCrystal: depth > 0.82
        });
      }
    }

    getSpiralPoint(u, radiusScale = 1.0) {
      const halfH = this.treeHeight * 0.5;
      const turns = 5.25;
      const coneProfile = Math.pow(1 - u, 0.86);
      const liftRadius = u < 0.08 ? lerp(0.18, 1.0, u / 0.08) : 1.0;
      const r = this.treeRadius * (0.04 + 0.96 * coneProfile) * liftRadius * radiusScale;
      const theta = u * Math.PI * 2 * turns;
      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r;
      const y = halfH - u * this.treeHeight;
      return { x, y, z, r, theta };
    }

    initTreeData() {
      this.treeParticles = [];
      this.ornaments = [];
      this.neonPoints = [];

      const isCompact = this.width < 520;
      const foliageCount = isCompact ? 820 : 1060;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const palette = this.getTheme().foliagePalette;

      // 1. 锥形圣诞树粒子（同时预计算星云球壳目标坐标 nebX/Y/Z）
      for (let i = 0; i < foliageCount; i++) {
        const u = i / foliageCount;
        const hNorm = Math.pow(u, 0.86);
        const tFromTop = 1 - hNorm;

        const angle = i * goldenAngle + (Math.random() - 0.5) * 0.35;
        const tierPhase = (tFromTop * 6.5) % 1;
        const tierFlare = 0.74 + 0.34 * Math.pow(tierPhase, 0.72);
        const branchTip = 1 + 0.075 * Math.sin(angle * 7 + tFromTop * 4.2);
        const radialShell = Math.random() < 0.78
          ? 0.82 + Math.random() * 0.20
          : 0.36 + Math.random() * 0.48;

        const radiusNorm = (0.03 + Math.pow(tFromTop, 0.89) * 0.97) * tierFlare * branchTip * radialShell;

        const paletteIdx = radialShell < 0.72 ? 3 : (i % palette.length);
        const sprite = palette[paletteIdx % palette.length];

        const scatterAngle = angle + (Math.random() - 0.5) * 1.4;
        const scatterDist = 26 + Math.random() * 68;

        // 银河星云螺旋臂分布（炸裂后呈壮丽旋转星系！）
        const nebArm = (i % 3) * ((Math.PI * 2) / 3);
        const nebDist = 65 + Math.pow(Math.random(), 0.65) * 265;
        const nebTheta = nebArm + nebDist * 0.015 + (Math.random() - 0.5) * 0.9;
        const nebY = (Math.random() - 0.5) * 260 * (1 - nebDist / 420) + (Math.random() - 0.5) * 90;

        this.treeParticles.push({
          hNorm,
          tFromTop,
          angle,
          radiusNorm,
          yJitter: (Math.random() - 0.5) * 0.016,
          scatterX: Math.cos(scatterAngle) * scatterDist,
          scatterY: (Math.random() - 0.3) * 34,
          scatterZ: Math.sin(scatterAngle) * scatterDist,
          nebX: Math.cos(nebTheta) * nebDist,
          nebY,
          nebZ: Math.sin(nebTheta) * nebDist,
          size: 2.0 + Math.random() * 3.5 + hNorm * 0.7,
          baseAlpha: 0.44 + Math.random() * 0.54,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 1.5 + Math.random() * 3.2,
          paletteIdx,
          sprite
        });
      }

      // 2. 白色霓虹螺旋灯带采样点
      const neonSteps = 220;
      for (let i = 0; i <= neonSteps; i++) {
        this.neonPoints.push({ u: i / neonSteps });
      }

      // 3. 精致挂饰：金色铃铛、红/绿/金圆球、六瓣雪花
      const ornamentTypes = [
        'ballRed', 'bell', 'ballGold', 'snowflake', 'ballGreen',
        'ballGold', 'ballRed', 'snowflake', 'bell', 'ballGreen'
      ];
      const ornamentTotal = isCompact ? 34 : 44;

      for (let i = 0; i < ornamentTotal; i++) {
        const ratio = i / (ornamentTotal - 1);
        const hNorm = 0.07 + ratio * 0.80;
        const tFromTop = 1 - hNorm;
        const angle = i * 2.39996 + 0.45;
        const tierPhase = (tFromTop * 6.5) % 1;
        const tierFlare = 0.78 + 0.32 * Math.pow(tierPhase, 0.72);
        const radiusNorm = (0.04 + Math.pow(tFromTop, 0.89) * 0.97) * tierFlare * 1.03;

        const kind = ornamentTypes[i % ornamentTypes.length];
        const baseScale = kind === 'bell' ? 28 : kind === 'snowflake' ? 26 : 24;

        // 挂饰在星云态的漫游球体坐标
        const nAng = angle * 1.3;
        const nR = 140 + Math.random() * 140;

        this.ornaments.push({
          kind,
          hNorm,
          tFromTop,
          angle,
          radiusNorm,
          nebX: Math.cos(nAng) * nR,
          nebY: (ratio - 0.5) * 320,
          nebZ: Math.sin(nAng) * nR,
          appearAt: 6.15 + ratio * 2.15 + (i % 3) * 0.07,
          size: baseScale + Math.random() * 5,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 1.8 + Math.random() * 2.1,
          poppedSpark: false
        });
      }
    }

    findHitWishCard(x, y) {
      // 从前景到背景遍历（列表已按 z 远->近排序，故倒序优先命中前面那张）
      for (let i = this.renderedWishHits.length - 1; i >= 0; i--) {
        const hit = this.renderedWishHits[i];
        const dist = Math.hypot(x - hit.x, y - hit.y);
        if (dist <= hit.hitRadius) {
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

        if (this.seqTime > 5.6) {
          this.rotationY += dx * 0.008;
          this.velocityY = clamp(dx * 0.042, -2.4, 2.4);
          this.targetTiltX = clamp(this.targetTiltX + dy * 0.0014, -0.16, 0.22);
        }
      };

      const onUp = (e) => {
        if (!this.pointer.active) return;
        this.pointer.active = false;
        if (this.pointer.moved < 10) {
          const x = e.clientX;
          const y = e.clientY;
          const now = performance.now();

          // 1. 优先检测是否轻点了树上的某枚 3D 拍立得祝福挂牌
          const hitWish = this.findHitWishCard(x, y);
          if (hitWish) {
            this.spawnTapSparkles(x, y, 22, 'gold');
            this.onWishCardClick(hitWish);
            return;
          }

          // 2. 检测双击画布：一键触发「合拢圣诞树 ⇄ 漫天银河星云」聚散变形！
          const isDoubleTap =
            now - this.pointer.lastTapTime < 340 &&
            Math.hypot(x - this.pointer.lastTapX, y - this.pointer.lastTapY) < 42;
          this.pointer.lastTapTime = now;
          this.pointer.lastTapX = x;
          this.pointer.lastTapY = y;

          if (isDoubleTap && this.seqTime > 5.6) {
            this.spawnTapSparkles(x, y, 28, this.getTheme().starSprite);
            this.toggleNebula();
            return;
          }

          // 3. 普通轻触：绽放星尘与水波
          this.spawnTapSparkles(x, y, 18, this.getTheme().starSprite);
          if (this.seqTime > 5.6) {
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

    triggerTreeWave(theme = 'silver') {
      this.waveProgress = 0.001;
      this.waveColor = SPRITE_THEMES[theme] ? theme : 'silver';
      this.starFlare = Math.max(this.starFlare, 0.85);
    }

    spawnLakeRipple(strength = 0.85) {
      this.lakeRipples.push({
        age: 0,
        maxAge: 3.4,
        strength
      });
    }

    spawnTapSparkles(x, y, count = 18, sprite = 'silver') {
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
          size: 4 + Math.random() * 6,
          sprite: Math.random() < 0.38 ? 'silver' : sprite
        });
      }
    }

    launchWishStar(theme = 'gold') {
      const spriteMap = {
        gold: 'gold',
        snow: 'silver',
        crimson: 'crimson',
        ice: 'ice'
      };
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

    project3D(x, y, z) {
      const cosY = Math.cos(this.rotationY);
      const sinY = Math.sin(this.rotationY);
      const rx = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;

      const cosX = Math.cos(this.tiltX);
      const sinX = Math.sin(this.tiltX);
      const ry = y * cosX - rz1 * sinX;
      const rz = y * sinX + rz1 * cosX;

      const cameraZ = this.fov;
      const depth = cameraZ + rz;
      if (depth <= 40) return null;

      const scale = cameraZ / depth;
      return {
        x: this.centerX + rx * scale,
        y: this.centerY + ry * scale,
        z: rz,
        scale
      };
    }

    drawSkyAndAurora() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const theme = this.getTheme();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, theme.sky[0]);
      skyGrad.addColorStop(0.32, theme.sky[1]);
      skyGrad.addColorStop(0.64, theme.sky[2]);
      skyGrad.addColorStop(0.75, theme.sky[3]);
      skyGrad.addColorStop(1, theme.sky[4]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 缓慢流动的多层极光幕布
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const configs = [
        { baseY: h * 0.19, bandH: h * 0.25, freq1: 0.0052, freq2: 0.011, speed1: 0.24, speed2: -0.17 },
        { baseY: h * 0.26, bandH: h * 0.22, freq1: 0.0068, freq2: 0.0092, speed1: -0.19, speed2: 0.28 },
        { baseY: h * 0.13, bandH: h * 0.19, freq1: 0.0044, freq2: 0.013, speed1: 0.16, speed2: 0.14 }
      ];

      const colStep = w < 600 ? 10 : 14;
      for (let cIdx = 0; cIdx < configs.length; cIdx++) {
        const cur = configs[cIdx];
        const pal = theme.aurora[cIdx];
        for (let x = 0; x <= w; x += colStep) {
          const wave =
            Math.sin(x * cur.freq1 + this.time * cur.speed1 + cIdx * 1.9) * 0.55 +
            Math.cos(x * cur.freq2 + this.time * cur.speed2 - cIdx) * 0.45;
          const fold = clamp(0.45 + 0.55 * Math.sin(x * cur.freq1 * 1.4 - this.time * 0.21 + cIdx), 0.12, 1);
          const yTop = cur.baseY + wave * 34 - cur.bandH * 0.45;
          const yBot = yTop + cur.bandH * (0.75 + 0.45 * fold);

          const colGrad = ctx.createLinearGradient(x, yTop, x, yBot);
          colGrad.addColorStop(0, pal[0]);
          colGrad.addColorStop(0.45, pal[1]);
          colGrad.addColorStop(0.78, pal[2]);
          colGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.globalAlpha = fold;
          ctx.fillStyle = colGrad;
          ctx.fillRect(x, yTop, colStep + 2, yBot - yTop);
        }
      }
      ctx.restore();

      const growthAlpha = clamp((this.seqTime - 2.0) / 3.8, 0, 1);
      if (growthAlpha > 0.01) {
        const glowBoost = growthAlpha * (0.14 + this.musicPulse * 0.06 + this.starFlare * 0.08 + this.nebulaMix * 0.06);
        const halo = ctx.createRadialGradient(
          this.centerX,
          this.centerY,
          12,
          this.centerX,
          this.centerY,
          this.treeHeight * (0.65 + this.nebulaMix * 0.25)
        );
        halo.addColorStop(0, `${theme.haloInner} ${(glowBoost * 0.78).toFixed(3)})`);
        halo.addColorStop(0.45, `${theme.haloOuter} ${(glowBoost * 0.48).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(2, 8, 22, 0)');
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

    /** 夜空多层粒子流光烟花 */
    drawFireworks(dt) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. 升空尾迹火箭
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
          // 空中盛大绽放双层球形流光烟花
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

      // 2. 绽放的烟花流光粒子（带微重力下落与尾末闪烁）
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

    drawLakeAndRipples(dt) {
      const ctx = this.ctx;
      const w = this.width;
      const theme = this.getTheme();
      const lakeTop = this.lakeY - 12;

      const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, this.height);
      lakeGrad.addColorStop(0, 'rgba(8, 20, 44, 0.34)');
      lakeGrad.addColorStop(0.35, 'rgba(4, 11, 26, 0.72)');
      lakeGrad.addColorStop(1, 'rgba(2, 6, 16, 0.95)');
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, lakeTop, w, this.height - lakeTop);

      const horizon = ctx.createRadialGradient(
        this.centerX,
        this.lakeY,
        4,
        this.centerX,
        this.lakeY,
        this.treeRadius * 2.1
      );
      const treeLit = clamp((this.seqTime - 2.2) / 4.0, 0.15, 1) * (1 - this.nebulaMix * 0.45);
      horizon.addColorStop(0, `${theme.haloInner} ${(0.22 * treeLit).toFixed(3)})`);
      horizon.addColorStop(0.45, `${theme.haloOuter} ${(0.09 * treeLit).toFixed(3)})`);
      horizon.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(this.centerX, this.lakeY);
      ctx.scale(1, 0.24);
      ctx.translate(-this.centerX, -this.lakeY);
      ctx.fillStyle = horizon;
      ctx.fillRect(this.centerX - this.treeRadius * 2.2, this.lakeY - this.treeRadius * 2.2, this.treeRadius * 4.4, this.treeRadius * 4.4);
      ctx.restore();

      if (this.seqTime > 3.2) {
        const reflAlpha = clamp((this.seqTime - 3.2) / 3.0, 0, 1) * (1 - this.nebulaMix * 0.6);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 14; i++) {
          const yOff = 6 + i * 7.5;
          const shimmerW = Math.max(12, this.treeRadius * (0.95 - i * 0.055) + Math.sin(this.time * 2.4 + i) * 10);
          const xShift = Math.sin(this.time * 1.8 + i * 0.9) * 5;
          const lineA = reflAlpha * (1 - i / 15) * 0.13;
          ctx.fillStyle = i % 3 === 0
            ? `${theme.haloOuter} ${lineA.toFixed(3)})`
            : `${theme.haloInner} ${lineA.toFixed(3)})`;
          ctx.fillRect(this.centerX - shimmerW * 0.5 + xShift, this.lakeY + yOff, shimmerW, 2.2);
        }
        ctx.restore();
      }

      if (this.seqTime >= 6.2) {
        this.nextRippleIn -= dt;
        if (this.nextRippleIn <= 0) {
          this.spawnLakeRipple(0.9);
          this.nextRippleIn = 1.65;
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
        const ry = rx * 0.24;
        const alpha = Math.sin(p * Math.PI) * 0.58 * rp.strength * (1 - p * 0.35);

        ctx.strokeStyle = `${theme.rippleOuter} ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 4.2 * (1 - p * 0.45);
        ctx.beginPath();
        ctx.ellipse(this.centerX, this.lakeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `${theme.rippleInner} ${(alpha * 0.92).toFixed(3)})`;
        ctx.lineWidth = 1.45 * (1 - p * 0.35);
        ctx.beginPath();
        ctx.ellipse(this.centerX, this.lakeY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawSixPointStar(x, y, radius, alpha = 1, rot = 0, glowBoost = 0) {
      const ctx = this.ctx;
      const starSpr = this.sprites[this.getTheme().starSprite] || this.sprites.silver;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const outerR = radius * (2.6 + glowBoost * 0.9);
      ctx.globalAlpha = clamp(alpha * (0.68 + glowBoost * 0.25), 0, 1);
      ctx.drawImage(starSpr, x - outerR, y - outerR, outerR * 2, outerR * 2);

      const coreR = radius * (1.15 + glowBoost * 0.35);
      ctx.globalAlpha = clamp(alpha * 0.96, 0, 1);
      ctx.drawImage(this.sprites.warmWhite, x - coreR, y - coreR, coreR * 2, coreR * 2);

      ctx.translate(x, y);
      ctx.rotate(rot);

      const drawBeam = (len, width, angle, a) => {
        ctx.save();
        ctx.rotate(angle);
        ctx.globalAlpha = clamp(alpha * a, 0, 1);
        const grad = ctx.createLinearGradient(-len, 0, len, 0);
        grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
        grad.addColorStop(0.35, 'rgba(235, 245, 255, 0.88)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.65, 'rgba(235, 245, 255, 0.88)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -width, len, 0);
        ctx.quadraticCurveTo(0, width, -len, 0);
        ctx.fill();
        ctx.restore();
      };

      const mainLen = radius * (1.42 + glowBoost * 0.35);
      const subLen = radius * (1.08 + glowBoost * 0.25);
      drawBeam(mainLen, radius * 0.125, Math.PI * 0.5, 1.0);
      drawBeam(subLen, radius * 0.11, Math.PI * 0.5 + Math.PI / 3, 0.92);
      drawBeam(subLen, radius * 0.11, Math.PI * 0.5 - Math.PI / 3, 0.92);

      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, radius * 0.14), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawOpeningStarAndRibbon(dt) {
      const ctx = this.ctx;
      const halfH = this.treeHeight * 0.5;
      const startY3D = halfH - 8;

      if (this.seqTime < 1.8) {
        const hoverY = startY3D + Math.sin(this.seqTime * 3.1) * 5;
        const proj = this.project3D(0, hoverY, 0);
        if (!proj) return;

        const breathe = 0.72 + 0.28 * Math.sin(this.seqTime * 4.4);
        const launchAnticipate = this.seqTime > 1.45 ? (this.seqTime - 1.45) / 0.35 : 0;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.ambientDust.length; i++) {
          const d = this.ambientDust[i];
          const px = proj.x + d.offsetX + Math.sin(this.time * d.speed + d.phase) * 7;
          const py = proj.y + d.offsetY - ((this.time * d.driftY + d.phase * 10) % 42);
          const a = d.alpha * (0.45 + 0.55 * Math.sin(this.time * 2.8 + d.phase));
          ctx.globalAlpha = a;
          const s = d.size * 2.2;
          ctx.drawImage(this.sprites.silver, px - s * 0.5, py - s * 0.5, s, s);
        }
        ctx.restore();

        this.drawSixPointStar(
          proj.x,
          proj.y,
          (20 + launchAnticipate * 6) * proj.scale,
          breathe + launchAnticipate * 0.28,
          Math.sin(this.seqTime * 0.9) * 0.08,
          launchAnticipate * 0.65
        );
        return;
      }

      const rawFly = clamp((this.seqTime - 1.8) / 3.5, 0, 1);
      const flyU = easeInOutCubic(rawFly);

      const ribbonFade = this.seqTime < 5.3 ? 1 : clamp(1 - (this.seqTime - 5.3) / 1.4, 0, 1);
      if (ribbonFade > 0.01) {
        const samples = Math.max(8, Math.floor(flyU * 190));
        const pts = [];
        for (let i = 0; i <= samples; i++) {
          const u = (i / samples) * flyU;
          const sp = this.getSpiralPoint(u, 1.03);
          const proj = this.project3D(sp.x, sp.y, sp.z);
          if (proj) pts.push({ x: proj.x, y: proj.y, scale: proj.scale, u });
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const progressAlongTrail = i / pts.length;
          const intensity = Math.pow(progressAlongTrail, 1.15) * (0.35 + 0.65 * flyU) * ribbonFade;
          const wOuter = (2.4 + progressAlongTrail * 7.8) * b.scale;
          const wCore = (0.9 + progressAlongTrail * 2.5) * b.scale;

          ctx.strokeStyle = `rgba(186, 230, 253, ${(intensity * 0.42).toFixed(3)})`;
          ctx.lineWidth = wOuter;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(intensity * 0.96).toFixed(3)})`;
          ctx.lineWidth = wCore;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (rawFly < 1) {
        const head3D = this.getSpiralPoint(flyU, 1.03);
        const headProj = this.project3D(head3D.x, head3D.y, head3D.z);
        if (headProj) {
          for (let k = 0; k < 3; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 12 + Math.random() * 44;
            this.trailDust.push({
              x: headProj.x + (Math.random() - 0.5) * 6,
              y: headProj.y + (Math.random() - 0.5) * 6,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd + 10,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.85,
              size: 3.5 + Math.random() * 5.5,
              sprite: Math.random() < 0.75 ? 'silver' : 'warmWhite'
            });
          }

          this.drawSixPointStar(
            headProj.x,
            headProj.y,
            (18 + flyU * 9) * headProj.scale,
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
          const s = p.size * (1.2 - ratio * 0.5) * 2.2;
          ctx.globalAlpha = clamp(alpha, 0, 1);
          ctx.drawImage(this.sprites[p.sprite], p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
        ctx.restore();
      }
    }

    drawNeonGarland(backPass) {
      // 炸裂成星云时霓虹灯带平滑隐去，聚拢回树时再次点亮
      const nebulaFade = clamp(1 - this.nebulaMix * 1.45, 0, 1);
      if (nebulaFade <= 0.01) return;

      const neonProgress = easeInOutCubic(clamp((this.seqTime - 4.55) / 1.85, 0, 1));
      if (neonProgress <= 0.005) return;

      const ctx = this.ctx;
      const theme = this.getTheme();
      const maxIndex = Math.floor(neonProgress * (this.neonPoints.length - 1));
      if (maxIndex < 2) return;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      for (let i = 1; i <= maxIndex; i++) {
        const u0 = this.neonPoints[i - 1].u;
        const u1 = this.neonPoints[i].u;
        const p0 = this.getSpiralPoint(u0, 1.045);
        const p1 = this.getSpiralPoint(u1, 1.045);
        const s0 = this.project3D(p0.x, p0.y, p0.z);
        const s1 = this.project3D(p1.x, p1.y, p1.z);
        if (!s0 || !s1) continue;

        const avgZ = (s0.z + s1.z) * 0.5;
        const isBack = avgZ > 0;
        if (isBack !== backPass) continue;

        const flow = 0.76 + 0.24 * Math.sin(u1 * 18 - this.time * 2.8) + this.musicPulse * 0.18;
        const depthAlpha = isBack ? 0.34 : 0.96;
        const headTipBoost = i > maxIndex - 8 && neonProgress < 0.99 ? 1.35 : 1;
        const alpha = clamp(flow * depthAlpha * headTipBoost * nebulaFade, 0.01, 1);

        ctx.strokeStyle = `${theme.neonOuter} ${(alpha * 0.28).toFixed(3)})`;
        ctx.lineWidth = (isBack ? 6.5 : 10.5) * s1.scale;
        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y);
        ctx.lineTo(s1.x, s1.y);
        ctx.stroke();

        ctx.strokeStyle = `${theme.neonMid} ${(alpha * 0.62).toFixed(3)})`;
        ctx.lineWidth = (isBack ? 3.2 : 4.8) * s1.scale;
        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y);
        ctx.lineTo(s1.x, s1.y);
        ctx.stroke();

        ctx.strokeStyle = `${theme.neonCore} ${(alpha * 0.98).toFixed(3)})`;
        ctx.lineWidth = (isBack ? 1.15 : 1.95) * s1.scale;
        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y);
        ctx.lineTo(s1.x, s1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawTreeAndOrnaments(dt) {
      const ctx = this.ctx;
      const halfH = this.treeHeight * 0.5;
      const R = this.treeRadius;
      const nebEased = easeInOutCubic(this.nebulaMix);
      const growU = easeInOutCubic(clamp((this.seqTime - 1.8) / 3.5, 0, 1));

      if (this.waveProgress > 0) {
        this.waveProgress += dt * 0.85;
        if (this.waveProgress > 1.35) this.waveProgress = -1;
      }

      this.drawNeonGarland(true);

      // 1. 树身粒子（无缝在锥形圣诞树 <-> 旋转银河星云之间插值变形！）
      const particleDrawList = [];
      if (growU > 0.005) {
        for (let i = 0; i < this.treeParticles.length; i++) {
          const p = this.treeParticles[i];
          const localAppear = clamp((growU - (p.hNorm - 0.06)) / 0.16, 0, 1);
          if (localAppear <= 0.005) continue;

          const settle = easeInOutCubic(localAppear);
          const targetY = -halfH + (p.tFromTop + p.yJitter) * this.treeHeight;
          const rad = p.radiusNorm * R;
          const treeX = Math.cos(p.angle) * rad + p.scatterX * (1 - settle);
          const treeY = targetY + p.scatterY * (1 - settle);
          const treeZ = Math.sin(p.angle) * rad + p.scatterZ * (1 - settle);

          const floatDrift = nebEased > 0.01 ? Math.sin(this.time * 1.1 + p.twinklePhase) * 10 * nebEased : 0;
          const px = lerp(treeX, p.nebX, nebEased);
          const py = lerp(treeY, p.nebY + floatDrift, nebEased);
          const pz = lerp(treeZ, p.nebZ, nebEased);

          const proj = this.project3D(px, py, pz);
          if (!proj) continue;

          const depthFade = clamp((proj.z + R * 1.65) / (R * 2.65), 0.28, 1.0);
          const twinkle = 0.52 + 0.48 * Math.sin(this.time * p.twinkleSpeed + p.twinklePhase);

          let boost = this.musicPulse * 0.25 + (1 - settle) * 0.65 + nebEased * 0.16;
          let sprite = p.sprite;
          if (this.waveProgress > 0) {
            const dist = Math.abs(p.tFromTop - this.waveProgress);
            if (dist < 0.16) {
              const waveI = 1 - dist / 0.16;
              boost += waveI * 0.9;
              if (waveI > 0.5) sprite = this.waveColor;
            }
          }

          particleDrawList.push({
            x: proj.x,
            y: proj.y,
            z: proj.z,
            size: p.size * proj.scale * (2.4 + boost * 1.05),
            alpha: clamp(p.baseAlpha * twinkle * depthFade * localAppear + boost * 0.36, 0.06, 1),
            sprite
          });
        }
      }

      particleDrawList.sort((a, b) => a.z - b.z);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < particleDrawList.length; i++) {
        const item = particleDrawList[i];
        const spr = this.sprites[item.sprite] || this.sprites.silver;
        ctx.globalAlpha = item.alpha;
        const half = item.size * 0.5;
        ctx.drawImage(spr, item.x - half, item.y - half, item.size, item.size);
      }
      ctx.restore();

      this.drawNeonGarland(false);

      // 2. 合并绘制：精致挂饰（铃铛/红绿金圆球/雪花）+ 好友 3D 拍立得许愿挂牌
      this.renderedWishHits = [];
      if (this.seqTime >= 6.0) {
        const combined = [];

        // 2a. 经典圣诞挂饰
        for (let i = 0; i < this.ornaments.length; i++) {
          const o = this.ornaments[i];
          const elapsed = this.seqTime - o.appearAt;
          if (elapsed <= 0) continue;

          const popT = clamp(elapsed / 0.48, 0, 1);
          const popScale = easeOutBack(popT);

          const treeY = -halfH + o.tFromTop * this.treeHeight;
          const rad = o.radiusNorm * R;
          const px = lerp(Math.cos(o.angle) * rad, o.nebX, nebEased);
          const py = lerp(treeY, o.nebY + Math.sin(this.time + o.twinklePhase) * 8, nebEased);
          const pz = lerp(Math.sin(o.angle) * rad, o.nebZ, nebEased);
          const proj = this.project3D(px, py, pz);
          if (!proj) continue;

          if (!o.poppedSpark && popT > 0.18) {
            o.poppedSpark = true;
            this.spawnTapSparkles(proj.x, proj.y, 5, o.kind === 'snowflake' ? 'ice' : 'gold');
          }

          const twinkle = 0.74 + 0.26 * Math.sin(this.time * o.twinkleSpeed + o.twinklePhase);
          const depthFade = clamp((proj.z + R * 1.55) / (R * 2.35), 0.42, 1.0);
          const flash = popT < 0.7 ? (1 - popT / 0.7) * 0.65 : 0;

          combined.push({
            isWishCard: false,
            x: proj.x,
            y: proj.y,
            z: proj.z,
            kind: o.kind,
            size: o.size * proj.scale * popScale * (1 + this.musicPulse * 0.08) * (1 - nebEased * 0.18),
            alpha: clamp(depthFade * twinkle * clamp(popT * 1.8, 0, 1), 0.15, 1),
            flash,
            rot: o.kind === 'snowflake' ? this.time * 0.35 + o.twinklePhase : Math.sin(this.time * 1.4 + o.twinklePhase) * 0.08
          });
        }

        // 2b. 树上 3D 拍立得祝福挂牌（星云态下略微放大，超方便点击探索！）
        for (let i = 0; i < this.wishNodes.length; i++) {
          const wn = this.wishNodes[i];
          const elapsed = this.seqTime - wn.appearAt;
          if (elapsed <= 0) continue;

          const popT = clamp(elapsed / 0.55, 0, 1);
          const popScale = easeOutBack(popT);

          const treeY = -halfH + wn.tFromTop * this.treeHeight;
          const rad = wn.radiusNorm * R;
          const px = lerp(Math.cos(wn.angle) * rad, wn.nebX, nebEased);
          const py = lerp(treeY, wn.nebY + Math.sin(this.time * 1.2 + wn.phase) * 9, nebEased);
          const pz = lerp(Math.sin(wn.angle) * rad, wn.nebZ, nebEased);
          const proj = this.project3D(px, py, pz);
          if (!proj) continue;

          const depthFade = clamp((proj.z + R * 1.55) / (R * 2.25), 0.38, 1.0);
          const size = (32 + nebEased * 14) * proj.scale * popScale;

          combined.push({
            isWishCard: true,
            wish: wn.wish,
            x: proj.x,
            y: proj.y,
            z: proj.z,
            size,
            alpha: clamp(depthFade * clamp(popT * 1.6, 0, 1), 0.25, 1),
            rot: Math.sin(this.time * 1.1 + wn.phase) * 0.12
          });
        }

        combined.sort((a, b) => a.z - b.z);

        for (let i = 0; i < combined.length; i++) {
          const item = combined[i];
          if (item.isWishCard) {
            const tagImg = this.wishTagSprites[item.wish.theme] || this.wishTagSprites.gold;
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.rot);
            ctx.globalAlpha = item.alpha;
            const half = item.size * 0.5;
            ctx.drawImage(tagImg, -half, -half, item.size, item.size);
            ctx.restore();

            // 仅将面向前侧或星云态的清晰挂牌加入点击命中区
            if (item.alpha > 0.52) {
              this.renderedWishHits.push({
                wish: item.wish,
                x: item.x,
                y: item.y,
                hitRadius: Math.max(18, item.size * 0.52)
              });
            }
          } else {
            const img = this.ornamentSprites[item.kind];
            if (!img) continue;
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.rot);
            ctx.globalAlpha = item.alpha;
            const half = item.size * 0.5;
            ctx.drawImage(img, -half, -half, item.size, item.size);

            if (item.flash > 0.05 || item.alpha > 0.9) {
              ctx.globalCompositeOperation = 'lighter';
              const glowA = Math.max(item.flash, (item.alpha - 0.88) * 3.5);
              const gSize = item.size * (1.25 + item.flash);
              ctx.globalAlpha = clamp(glowA, 0, 0.85);
              ctx.drawImage(
                item.kind === 'snowflake' ? this.sprites.silver : this.sprites.warmWhite,
                -gSize * 0.5,
                -gSize * 0.5,
                gSize,
                gSize
              );
            }
            ctx.restore();
          }
        }
      }

      // 3. 树顶银白六角星芒（星云态化作星系中心主星！）
      const starY3D = lerp(-halfH - 12, 0, nebEased);
      const topProj = this.project3D(0, starY3D, 0);
      if (topProj) {
        this.starScreenPos.x = topProj.x;
        this.starScreenPos.y = topProj.y;

        if (this.seqTime >= 5.22) {
          const igniteT = clamp((this.seqTime - 5.22) / 0.65, 0, 1);
          const breathe = 1 + 0.10 * Math.sin(this.time * 2.6) + this.musicPulse * 0.22 + this.starFlare * 0.42;
          const pop = easeOutBack(igniteT);

          if (!this.stageFlags.topLit) {
            this.stageFlags.topLit = true;
            this.starFlare = 1.25;
            this.spawnTapSparkles(topProj.x, topProj.y, 34, this.getTheme().starSprite);
            this.spawnLakeRipple(1.1);
            this.onSequenceStage('topLit');
          }

          this.drawSixPointStar(
            topProj.x,
            topProj.y,
            (29 + nebEased * 8) * topProj.scale * pop * breathe,
            1,
            Math.sin(this.time * 0.75) * 0.06 + nebEased * this.time * 0.25,
            0.35 + this.starFlare * 0.8 + this.musicPulse * 0.25
          );
        }
      }

      // 4. 交互火花与许愿流星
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
        const s = b.size * (1.2 - p * 0.5) * 2.2;
        ctx.globalAlpha = alpha;
        ctx.drawImage(this.sprites[b.sprite] || this.sprites.silver, b.x - s * 0.5, b.y - s * 0.5, s, s);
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
          this.launchFireworks(2); // 祝福抵达树顶时顺势绽放两朵优雅烟花！
          this.starFlare = 1.15;
          this.wishComets.splice(i, 1);
          continue;
        }

        const ease = 1 - Math.pow(1 - c.t, 3);
        const swirlRadius = Math.sin(c.t * Math.PI) * this.treeRadius * 0.7;
        const swirlAngle = c.t * Math.PI * 3.1 * c.swirlSign;
        const x = lerp(c.startX, this.starScreenPos.x, ease) + Math.cos(swirlAngle) * swirlRadius;
        const y = lerp(c.startY, this.starScreenPos.y, ease);

        c.trail.push({ x, y });
        if (c.trail.length > 26) c.trail.shift();

        const spr = this.sprites[c.sprite] || this.sprites.gold;
        for (let k = 0; k < c.trail.length; k++) {
          const pt = c.trail[k];
          const ratio = (k + 1) / c.trail.length;
          const size = 8 + ratio * 18;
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
          ctx.drawImage(this.ornamentSprites.snowflake, f.x - s * 0.5, f.y - s * 0.5, s, s);
        } else {
          ctx.fillStyle = '#eff6ff';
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

      if (!this.stageFlags.titleRevealed && this.seqTime >= 8.2) {
        this.stageFlags.titleRevealed = true;
        this.onSequenceStage('titleReveal');
      }
      if (!this.stageFlags.readyForDanmaku && this.seqTime >= 9.0) {
        this.stageFlags.readyForDanmaku = true;
        this.onSequenceStage('readyForDanmaku');
      }

      // 丝滑插值推进星云聚散系数
      const targetNebula = this.nebulaMode ? 1 : 0;
      const morphSpeed = this.nebulaMode ? 1.55 : 1.85;
      if (Math.abs(this.nebulaMix - targetNebula) > 0.001) {
        this.nebulaMix += (targetNebula - this.nebulaMix) * Math.min(1, dt * morphSpeed * 2.4);
      } else {
        this.nebulaMix = targetNebula;
      }

      if (this.seqTime > 5.8 && !this.pointer.active) {
        const spinRamp = clamp((this.seqTime - 5.8) / 2.2, 0, 1);
        const speedMul = this.nebulaMode ? 0.55 : 1.0;
        this.rotationY += (this.autoSpeed * speedMul * spinRamp + this.velocityY) * dt;
        this.velocityY *= Math.pow(0.08, dt);
        this.targetTiltX = lerp(this.targetTiltX, 0.055, dt * 1.4);
      }
      this.tiltX = lerp(this.tiltX, this.targetTiltX, Math.min(1, dt * 8));
      this.musicPulse = Math.max(0, this.musicPulse - dt * 2.4);
      this.starFlare = Math.max(0, this.starFlare - dt * 1.25);

      this.drawSkyAndAurora();
      this.drawBgStars();
      this.drawFireworks(dt);
      this.drawLakeAndRipples(dt);
      this.drawTreeAndOrnaments(dt);
      this.drawOpeningStarAndRibbon(dt);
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
