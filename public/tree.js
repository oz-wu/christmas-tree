/**
 * 原生 WebGL GPU 52,000+ 粒子电影级霜雪松树引擎（零外部依赖，微信手机端 60fps 流畅运行）
 *
 * 双通道立体粒子渲染架构（彻底告别 2D 雾团与鳞片贴图）：
 * - Pass 1（16,000 颗内层松枝暗影粒子，Normal Alpha + Depth Write）：
 *   构建真实树芯实体与松枝层间暗影，精准遮挡树背面穿帮粒子。
 * - Pass 2（26,000 颗外层霜雪松针 + 1,600 颗枝梢碎钻闪点 + 9,000 颗星海地板 + 1,800 颗 3D 粒子礼物盒 + 2,200 颗深空飘雪，
 *   Depth Test + Additive Bloom）：
 *   呈现毛茸茸、层层垂坠、边缘挂满霜雪与碎钻的真实立体粉雪圣诞树！
 * - 顶部透明 2D 叠加层仅负责：可点击的树上 3D 拍立得祝福挂牌、夜空流光烟花与发祝福流星特效。
 */

(function (global) {
  'use strict';

  const SCENE_THEMES = {
    rose: {
      name: '粉雪梦境',
      bgTop: [0.008, 0.004, 0.016],
      bgBot: [0.020, 0.010, 0.030],
      // 梦幻明亮的樱粉霜雪阶梯：柔梅粉芯 -> 丝缎浅粉 -> 珍珠粉白 -> 枝梢纯白积雪
      cDark: [0.44, 0.24, 0.35],
      cMid: [0.94, 0.68, 0.81],
      cLight: [1.0, 0.87, 0.94],
      cTip: [1.0, 0.99, 1.0],
      cGround: [0.92, 0.72, 0.84],
      cGiftRibbon: [1.0, 0.62, 0.78],
      fireworkColors: ['#f9a8d4', '#fff5fa', '#fde68a', '#e0f2fe']
    },
    aurora: {
      name: '极光冰雪',
      bgTop: [0.006, 0.014, 0.034],
      bgBot: [0.014, 0.030, 0.064],
      cDark: [0.14, 0.32, 0.46],
      cMid: [0.42, 0.78, 0.94],
      cLight: [0.84, 0.96, 1.0],
      cTip: [1.0, 1.0, 1.0],
      cGround: [0.68, 0.90, 1.0],
      cGiftRibbon: [0.55, 0.88, 1.0],
      fireworkColors: ['#7dd3fc', '#ffffff', '#6ee7b7', '#fde68a']
    },
    gold: {
      name: '香槟奢金',
      bgTop: [0.010, 0.008, 0.014],
      bgBot: [0.024, 0.018, 0.022],
      cDark: [0.42, 0.26, 0.10],
      cMid: [0.94, 0.68, 0.34],
      cLight: [1.0, 0.91, 0.68],
      cTip: [1.0, 0.99, 0.95],
      cGround: [0.96, 0.80, 0.54],
      cGiftRibbon: [1.0, 0.48, 0.58],
      fireworkColors: ['#fde68a', '#fffbeb', '#fda4af', '#f59e0b']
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

  // ==================== WebGL GLSL 着色器 ====================

  const VERTEX_SHADER_SRC = `
    precision highp float;

    attribute vec3 aTreePos;    // 成型后圣诞树 / 礼物盒 / 星海 3D 坐标
    attribute vec3 aNebulaPos;  // 银河星云散开态 3D 坐标
    attribute vec4 aMeta;       // x: size, y: hNorm(0底->1顶, <0为常驻背景/地板), z: twinklePhase, w: shade(0暗->1纯白高光)
    attribute float aKind;      // 0:内层树芯 1:外层霜雪松针 2:高频碎钻闪点 3:星海地板 4:礼物盒 5:礼物丝带 6:飘雪星空

    uniform float uTime;
    uniform float uGrow;        // 开场聚拢进度 0..1
    uniform float uNebula;      // 星云变形进度 0..1
    uniform float uRotY;
    uniform float uTiltX;
    uniform float uFov;
    uniform float uAspect;
    uniform float uDpr;
    uniform float uWaveY;       // 交互脉冲波高度 (-1 关闭)
    uniform float uMusic;
    uniform float uScaleY;      // 树体在屏幕中的垂直缩放

    uniform vec3 uColorDark;
    uniform vec3 uColorMid;
    uniform vec3 uColorLight;
    uniform vec3 uColorTip;
    uniform vec3 uColorGround;
    uniform vec3 uColorRibbon;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSharpness;

    void main() {
      float kind = aKind;
      float size = aMeta.x;
      float hNorm = aMeta.y;
      float phase = aMeta.z;
      float shade = aMeta.w;

      // 1. 计算开场逐层聚拢生长因子
      float appear = 1.0;
      vec3 pos = aTreePos;

      if (kind < 2.5) {
        // 树体粒子：自下而上沿螺旋聚拢成型
        appear = clamp((uGrow - (hNorm - 0.08)) / 0.18, 0.0, 1.0);
        float settle = appear * appear * (3.0 - 2.0 * appear);
        float swirl = (1.0 - settle) * 3.8;
        float cs = cos(swirl);
        float ss = sin(swirl);
        vec3 swirled = vec3(
          pos.x * cs - pos.z * ss,
          pos.y - (1.0 - settle) * 0.22,
          pos.x * ss + pos.z * cs
        ) * (1.0 + (1.0 - settle) * 0.45);
        pos = mix(swirled, pos, settle);

        // 星云散开插值
        if (uNebula > 0.001) {
          vec3 neb = aNebulaPos;
          neb.y += sin(uTime * 1.0 + phase) * 0.045;
          pos = mix(pos, neb, uNebula);
        }
      } else if (kind < 3.5) {
        // 树底星海地板：缓慢公转
        float rotG = uTime * 0.06;
        float cg = cos(rotG);
        float sg = sin(rotG);
        pos = vec3(pos.x * cg - pos.z * sg, pos.y, pos.x * sg + pos.z * cg);
        appear = clamp(uGrow * 2.2 + 0.22, 0.0, 1.0) * (1.0 - uNebula * 0.55);
      } else if (kind < 5.5) {
        // 树底发光 3D 粒子礼物盒
        appear = 1.0 - uNebula * 0.92;
      } else {
        // 远景星空与缓落细雪（不随树快速旋转，缓慢下落飘荡）
        float fallSpeed = 0.045 + fract(phase * 1.73) * 0.065;
        float yWrap = mod(pos.y - uTime * fallSpeed + 1.5, 3.0) - 1.5;
        float sway = sin(uTime * 0.65 + phase) * 0.045;
        pos = vec3(pos.x + sway, yWrap, pos.z);
        appear = 1.0;
      }

      if (appear <= 0.005) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        vAlpha = 0.0;
        return;
      }

      // 2. 相机旋转与透视投影
      float rotAngle = (kind > 5.5) ? (uRotY * 0.14) : uRotY;
      float cy = cos(rotAngle);
      float sy = sin(rotAngle);
      vec3 r1 = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

      float cx = cos(uTiltX);
      float sx = sin(uTiltX);
      vec3 r2 = vec3(r1.x, r1.y * cx - r1.z * sx, r1.y * sx + r1.z * cx);

      // 稍微上移让树处于手机竖屏黄金视觉中心（底部留给花体字与祝福输入栏）
      r2.y += 0.105;

      float camDist = 2.65;
      float zCam = camDist + r2.z;
      if (zCam < 0.35) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        vAlpha = 0.0;
        return;
      }

      float projScale = uFov / zCam;
      float ndcX = (r2.x * projScale * uScaleY) / uAspect;
      float ndcY = r2.y * projScale * uScaleY;
      // 归一化深度到 [-1, 1] 供深度测试使用（越靠近相机值越小）
      float ndcZ = clamp((zCam - 0.5) / 5.0 * 2.0 - 1.0, -0.99, 0.99);

      gl_Position = vec4(ndcX, ndcY, ndcZ, 1.0);

      // 3. 颜色、受光立体明暗与闪烁计算
      float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + fract(phase) * 3.2) + phase * 6.283);
      float depthShade = clamp((1.05 - r2.z) * 0.55, 0.30, 1.15);
      vec3 col = uColorLight;
      float alpha = appear;
      vSharpness = 1.0;

      if (kind < 0.5) {
        // Pass 1：内层松枝丝缎芯（柔梅粉 -> 浅雾粉，构建饱满而不发黑的立体体积）
        col = mix(uColorDark, uColorMid, shade * 0.92) * (0.78 + 0.34 * depthShade);
        alpha = appear * (0.74 + 0.22 * shade) * (1.0 - uNebula * 0.55);
        vSharpness = 0.62;
      } else if (kind < 1.5) {
        // Pass 2：外层霜雪松针微粒（雾粉 -> 珍珠粉白 -> 纯白积雪高光，梦幻柔亮！）
        vec3 c1 = mix(uColorMid, uColorLight, clamp(shade * 1.45, 0.0, 1.0));
        col = mix(c1, uColorTip, smoothstep(0.50, 0.92, shade));
        // 树底靠近发光礼物盒区域额外暖粉白提亮（还原参考图灵魂打光！）
        float giftLift = exp(-length(aTreePos - vec3(0.0, -0.56, 0.0)) * 3.1) * 0.65;
        col += uColorTip * giftLift;
        alpha = appear * (0.46 + 0.54 * shade) * (0.74 + 0.26 * twinkle) * depthShade;
        size *= 1.15;
        vSharpness = 1.05;
      } else if (kind < 2.5) {
        // Pass 2：枝梢高频碎钻星闪
        float glint = pow(0.5 + 0.5 * sin(uTime * (2.6 + fract(phase) * 3.4) + phase * 9.0), 2.6);
        col = mix(uColorLight, uColorTip, 0.78 + 0.22 * glint);
        alpha = appear * (0.38 + 0.62 * glint) * depthShade;
        size *= (0.95 + 0.95 * glint + uMusic * 0.35);
        vSharpness = 1.65;
      } else if (kind < 3.5) {
        // 树底星尘银河雪海
        col = mix(uColorGround, uColorTip, shade * 0.82);
        alpha = appear * (0.24 + 0.66 * shade) * (0.62 + 0.38 * twinkle);
        vSharpness = 1.05;
      } else if (kind < 4.5) {
        // 发光礼物盒盒身（纯白高亮）
        col = vec3(1.0, 0.98, 1.0);
        alpha = appear * (0.82 + 0.18 * twinkle);
        size *= 1.25;
        vSharpness = 1.15;
      } else if (kind < 5.5) {
        // 发光礼物盒丝带与蝴蝶结
        col = mix(uColorRibbon, vec3(1.0, 0.95, 0.98), 0.35);
        alpha = appear * 0.98;
        size *= 1.2;
        vSharpness = 1.15;
      } else {
        // 深空繁星与细雪
        col = mix(uColorLight, vec3(1.0), 0.78);
        alpha = (0.16 + 0.55 * shade) * (0.5 + 0.5 * twinkle);
        vSharpness = 1.2;
      }

      // 交互能量波扫过整棵树
      if (uWaveY >= 0.0 && kind < 2.5) {
        float distW = abs((1.0 - hNorm) - uWaveY);
        if (distW < 0.12) {
          float boost = 1.0 - distW / 0.12;
          col = mix(col, vec3(1.0, 0.98, 1.0), boost * 0.85);
          alpha = min(1.0, alpha + boost * 0.55);
          size *= (1.0 + boost * 0.45);
        }
      }

      // 音乐轻柔呼吸
      if (kind < 2.5) {
        size *= (1.0 + uMusic * 0.14);
      }

      gl_PointSize = clamp(size * projScale * uDpr * uScaleY, 1.0, 26.0);
      vColor = col;
      vAlpha = clamp(alpha, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER_SRC = `
    precision mediump float;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vSharpness;

    uniform float uOpaquePass; // 1.0 = Pass1 树芯暗影粒子, 0.0 = Pass2 辉光雪霜微粒

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float d2 = dot(uv, uv);
      if (d2 > 0.25) discard;

      if (uOpaquePass > 0.5) {
        // 实心柔边微粒，写入深度遮挡背面杂乱穿帮
        float edge = smoothstep(0.25, 0.04, d2);
        gl_FragColor = vec4(vColor, vAlpha * edge);
      } else {
        // 电影级高亮星核 + 柔和指数辉光边缘
        float core = exp(-d2 * (14.0 * vSharpness));
        float halo = exp(-d2 * 5.2) * 0.42;
        float glow = clamp(core + halo, 0.0, 1.0);
        gl_FragColor = vec4(vColor * (0.85 + 0.55 * core), vAlpha * glow);
      }
    }
  `;

  /** 离屏 2D：迷你金边拍立得祝福挂牌 */
  function createWishTagSprite(accentColor = '#ffd479', size = 72) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2 + 2;

    const halo = c.createRadialGradient(cx, cy, 3, cx, cy, size * 0.42);
    halo.addColorStop(0, 'rgba(255, 244, 236, 0.45)');
    halo.addColorStop(0.55, 'rgba(249, 178, 214, 0.14)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, size, size);

    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(0, -11);
    c.stroke();

    const w = 19;
    const h = 24;
    const x = -w / 2;
    const y = -h / 2 + 1;
    c.fillStyle = 'rgba(255, 252, 248, 0.94)';
    c.strokeStyle = accentColor;
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, 2.8) : c.rect(x, y, w, h);
    c.fill();
    c.stroke();

    c.fillStyle = '#241033';
    c.fillRect(x + 2.5, y + 2.5, w - 5, 13);
    c.fillStyle = accentColor;
    c.beginPath();
    c.arc(0, y + 9, 2.0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    return off;
  }

  function createSparkleSprite(hex, size = 48) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    const mid = size / 2;
    const g = c.createRadialGradient(mid, mid, 0, mid, mid, mid);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, hex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    return off;
  }

  class StarlightTreeScene {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.onSequenceStage = typeof options.onSequenceStage === 'function' ? options.onSequenceStage : () => {};
      this.onWishCardClick = typeof options.onWishCardClick === 'function' ? options.onWishCardClick : () => {};
      this.onNebulaChange = typeof options.onNebulaChange === 'function' ? options.onNebulaChange : () => {};

      this.themeKey = options.initialTheme && SCENE_THEMES[options.initialTheme] ? options.initialTheme : 'rose';
      this.width = 0;
      this.height = 0;
      this.dpr = 1;

      // 创建透明 2D 叠加画布（承载交互拍立得挂牌、开场星光拖尾、夜空烟花与发祝福流星）
      this.overlayCanvas = document.createElement('canvas');
      this.overlayCanvas.className = 'tree-overlay-canvas';
      this.overlayCanvas.style.position = 'absolute';
      this.overlayCanvas.style.inset = '0';
      this.overlayCanvas.style.width = '100%';
      this.overlayCanvas.style.height = '100%';
      this.overlayCanvas.style.pointerEvents = 'none';
      this.overlayCanvas.style.zIndex = '4';
      if (this.canvas.parentNode) {
        this.canvas.parentNode.insertBefore(this.overlayCanvas, this.canvas.nextSibling);
      }
      this.ctx2d = this.overlayCanvas.getContext('2d');

      // 初始化原生 WebGL（preserveDrawingBuffer: true 保障高清海报一键导出！）
      this.gl = this.canvas.getContext('webgl', {
        alpha: false,
        antialias: true,
        depth: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      }) || this.canvas.getContext('experimental-webgl', {
        alpha: false,
        antialias: true,
        depth: true,
        preserveDrawingBuffer: true
      });

      this.wishTagSprites = {
        gold: createWishTagSprite('#ffd479', 72),
        snow: createWishTagSprite('#f8fafc', 72),
        crimson: createWishTagSprite('#fda4af', 72),
        ice: createWishTagSprite('#7dd3fc', 72)
      };

      this.sparkSprites = {
        white: createSparkleSprite('rgba(255, 245, 250, 0.85)'),
        rose: createSparkleSprite('rgba(249, 168, 212, 0.85)'),
        gold: createSparkleSprite('rgba(253, 224, 130, 0.85)'),
        ice: createSparkleSprite('rgba(125, 211, 252, 0.85)'),
        crimson: createSparkleSprite('rgba(251, 113, 133, 0.85)')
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
      this.autoSpeed = 0.22;
      this.velocityY = 0;
      this.tiltX = 0.08;
      this.targetTiltX = 0.08;

      this.nebulaMode = false;
      this.nebulaMix = 0;
      this.musicPulse = 0;
      this.waveProgress = -1;
      this.starFlare = 0;

      // 2D 叠加层互动粒子
      this.wishNodes = [];
      this.renderedWishHits = [];
      this.trailDust = [];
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
      if (this.gl) {
        this.initWebGL();
        this.buildParticleBuffers();
      }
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
      return this.themeKey;
    }

    /** 供海报生成器同时合并 WebGL 圣诞树主画布 + 2D 叠加层 */
    drawCompositeTo(targetCtx, dstW, dstH) {
      const srcW = this.canvas.width;
      const srcH = this.canvas.height;
      const srcRatio = srcW / srcH;
      const dstRatio = dstW / dstH;

      let sx = 0, sy = 0, sw = srcW, sh = srcH;
      if (srcRatio > dstRatio) {
        sw = srcH * dstRatio;
        sx = (srcW - sw) * 0.5;
      } else {
        sh = srcW / dstRatio;
        sy = (srcH - sh) * 0.5;
      }
      targetCtx.drawImage(this.canvas, sx, sy, sw, sh, 0, 0, dstW, dstH);
      targetCtx.drawImage(this.overlayCanvas, sx, sy, sw, sh, 0, 0, dstW, dstH);
    }

    toggleNebula(forceState) {
      if (this.seqTime < 6.5) {
        this.seqTime = 7.2;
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
      this.onNebulaChange(this.nebulaMode);
      return this.nebulaMode;
    }

    setWishes(wishes) {
      if (!Array.isArray(wishes)) return;
      const visible = wishes.slice(-12);
      const count = visible.length;
      this.wishNodes = visible.map((wish, idx) => {
        const ratio = count <= 1 ? 0.45 : idx / (count - 1);
        const hNorm = 0.14 + ratio * 0.68; // 0 底 -> 1 顶
        const tFromTop = 1 - hNorm;
        const angle = idx * 2.39996 + 1.15;
        const r = (0.06 + Math.pow(tFromTop, 0.86) * 0.56) * 1.07;

        const nebTheta = idx * 2.39996 + 0.5;
        const nebPhi = Math.acos(1 - 2 * ((idx + 0.5) / Math.max(count, 1)));
        const nebR = 0.65 + (idx % 3) * 0.22;

        return {
          wish,
          x: Math.cos(angle) * r,
          y: -0.58 + hNorm * 1.16,
          z: Math.sin(angle) * r,
          appearAt: 5.3 + ratio * 1.2,
          phase: idx * 1.17,
          nebX: Math.sin(nebPhi) * Math.cos(nebTheta) * nebR,
          nebY: Math.cos(nebPhi) * nebR * 0.78,
          nebZ: Math.sin(nebPhi) * Math.sin(nebTheta) * nebR
        };
      });
    }

    launchFireworks(count = 3) {
      const colors = this.getTheme().fireworkColors;
      for (let i = 0; i < count; i++) {
        const spread = count === 1
          ? (Math.random() < 0.5 ? 0.26 : 0.74)
          : lerp(0.18, 0.82, i / Math.max(count - 1, 1)) + (Math.random() - 0.5) * 0.08;
        const startX = clamp(spread, 0.14, 0.86) * this.width;
        const targetY = this.height * (0.12 + Math.random() * 0.22);
        this.fireworkRockets.push({
          delay: i * 0.24,
          x: startX + (Math.random() - 0.5) * 28,
          y: this.height * 0.72,
          targetX: startX,
          targetY,
          progress: 0,
          duration: 0.6 + Math.random() * 0.2,
          color: colors[i % colors.length],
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
      this.targetTiltX = 0.08;
      this.trailDust = [];
      this.burstParticles = [];
      this.starFlare = 0;
      this.waveProgress = -1;
      this.stageFlags = { topLit: false, titleRevealed: false, readyForDanmaku: false };
      this.onSequenceStage('reset');
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(rect.width || window.innerWidth, 320);
      this.height = Math.max(rect.height || window.innerHeight, 480);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      const pw = Math.floor(this.width * this.dpr);
      const ph = Math.floor(this.height * this.dpr);

      this.canvas.width = pw;
      this.canvas.height = ph;
      this.overlayCanvas.width = pw;
      this.overlayCanvas.height = ph;
      this.ctx2d.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      if (this.gl) {
        this.gl.viewport(0, 0, pw, ph);
      }

      this.aspect = this.width / this.height;
      this.fov = 2.08;
      // 竖屏与横屏自适应缩放，确保整棵树饱满挺拔居中
      this.scaleY = this.aspect < 0.72 ? clamp(this.aspect * 1.66, 0.86, 1.12) : 1.08;
    }

    compileShader(type, source) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    initWebGL() {
      const gl = this.gl;
      const vs = this.compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = this.compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(prog));
        return;
      }
      this.program = prog;
      gl.useProgram(prog);

      this.attribs = {
        treePos: gl.getAttribLocation(prog, 'aTreePos'),
        nebulaPos: gl.getAttribLocation(prog, 'aNebulaPos'),
        meta: gl.getAttribLocation(prog, 'aMeta'),
        kind: gl.getAttribLocation(prog, 'aKind')
      };

      this.uniforms = {
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uGrow: gl.getUniformLocation(prog, 'uGrow'),
        uNebula: gl.getUniformLocation(prog, 'uNebula'),
        uRotY: gl.getUniformLocation(prog, 'uRotY'),
        uTiltX: gl.getUniformLocation(prog, 'uTiltX'),
        uFov: gl.getUniformLocation(prog, 'uFov'),
        uAspect: gl.getUniformLocation(prog, 'uAspect'),
        uDpr: gl.getUniformLocation(prog, 'uDpr'),
        uWaveY: gl.getUniformLocation(prog, 'uWaveY'),
        uMusic: gl.getUniformLocation(prog, 'uMusic'),
        uScaleY: gl.getUniformLocation(prog, 'uScaleY'),
        uOpaquePass: gl.getUniformLocation(prog, 'uOpaquePass'),
        uColorDark: gl.getUniformLocation(prog, 'uColorDark'),
        uColorMid: gl.getUniformLocation(prog, 'uColorMid'),
        uColorLight: gl.getUniformLocation(prog, 'uColorLight'),
        uColorTip: gl.getUniformLocation(prog, 'uColorTip'),
        uColorGround: gl.getUniformLocation(prog, 'uColorGround'),
        uColorRibbon: gl.getUniformLocation(prog, 'uColorRibbon')
      };
    }

    /**
     * 生成 52,000+ 颗真实 3D 霜雪松树粒子数据（完全按真实冷杉枝桠数学结构分布！）
     * 归一化 3D 空间：树底 y = -0.58，树顶 y = +0.58（总高 1.16），最大底半径 R = 0.56
     */
    buildParticleBuffers() {
      const gl = this.gl;
      const isCompact = this.width < 520;
      const density = isCompact ? 0.82 : 1.0;

      // 拆成两个缓冲区：Pass 1（内层暗影树芯）与 Pass 2（外层霜雪松针 + 碎钻 + 礼物盒 + 星海 + 飘雪）
      const pass1Data = []; // 每粒子 11 float: treeXYZ(3), nebXYZ(3), meta(4), kind(1)
      const pass2Data = [];

      let globalIdx = 0;
      const makeNebula = () => {
        const idx = globalIdx++;
        const arm = (idx % 3) * ((Math.PI * 2) / 3);
        const dist = 0.18 + Math.pow(Math.random(), 0.62) * 1.18;
        const th = arm + dist * 4.2 + (Math.random() - 0.5) * 0.95;
        const ny = (Math.random() - 0.5) * 0.95 * (1 - dist * 0.42) + (Math.random() - 0.5) * 0.25;
        return [Math.cos(th) * dist, ny, Math.sin(th) * dist];
      };

      const pushParticle = (target, tx, ty, tz, size, hNorm, shade, kind, nebOverride) => {
        const neb = nebOverride || makeNebula();
        target.push(
          tx, ty, tz,
          neb[0], neb[1], neb[2],
          size, hNorm, Math.random(), shade,
          kind
        );
      };

      // ================================================================
      // 1. 15 层自然下垂的真实云杉枝桠（每层主枝 + 对称次级小枝 + 密集针簇）
      // ================================================================
      const treeH = 1.16;
      const baseY = -0.58;
      const maxR = 0.56;
      const numWhorls = 15;

      for (let w = 0; w < numWhorls; w++) {
        const tFromTop = 0.02 + (w / (numWhorls - 1)) * 0.95; // 0.02 树尖 -> 0.97 树底
        const hNorm = 1 - tFromTop;
        const whorlY = baseY + hNorm * treeH;

        // 真实云杉外廓曲线：上部修长尖锐、中下部自然蓬松舒展
        const whorlR = 0.03 + Math.pow(tFromTop, 0.86) * maxR;
        const numBranches = Math.round(6 + tFromTop * 11); // 顶层 6 根 -> 底层 17 根主枝
        const whorlAngleOffset = w * 1.18;

        for (let b = 0; b < numBranches; b++) {
          // 枝条自然长度微差（营造参考图参差不齐、自然蓬松的边缘剪影！）
          const branchAngle = whorlAngleOffset + (Math.PI * 2 * b) / numBranches + (Math.random() - 0.5) * 0.24;
          const branchLen = whorlR * (0.82 + Math.random() * 0.30);
          // 枝条自然下垂弧度：中下层压雪微微垂落，最底层微翘丰满
          const droop = (0.032 + tFromTop * 0.115) * (0.85 + Math.random() * 0.3);
          const dirX = Math.cos(branchAngle);
          const dirZ = Math.sin(branchAngle);
          const perpX = -dirZ;
          const perpZ = dirX;

          // 每根主枝上的总粒子数（顶层少、底层密，累计 ~42,000 颗！）
          const branchParticles = Math.round((85 + tFromTop * 255) * density);

          for (let i = 0; i < branchParticles; i++) {
            // u: 沿主枝从树干(0)到枝梢(1)
            const u = Math.pow(Math.random(), 0.66);
            const distAlong = branchLen * u;

            // 次级小枝分叉（V 型羽状松枝结构，形成一簇簇蓬松枝叶而非光滑直线！）
            const subBranchSide = Math.random() < 0.5 ? 1 : -1;
            const subSpread = (0.018 + (1 - Math.abs(u - 0.55)) * 0.082) * (0.35 + tFromTop * 0.78);
            const lateral = subBranchSide * Math.pow(Math.random(), 0.78) * subSpread;
            const subForward = Math.abs(lateral) * 0.55; // 小枝斜向前外伸展

            // 枝条厚度与抛物线下垂
            const droopY = -droop * u * u;
            const thicknessY = (Math.random() - 0.45) * (0.022 + (1 - u * 0.4) * 0.044) * (0.5 + tFromTop * 0.65);

            const px = dirX * (distAlong + subForward) + perpX * lateral;
            const pz = dirZ * (distAlong + subForward) + perpZ * lateral;
            const py = whorlY + droopY + thicknessY;

            // 受光与积雪程度：上表面(thicknessY > 0) + 枝梢(u 靠近 1) 积满璀璨纯白雪霜！
            const topLight = clamp(thicknessY * 14 + 0.5, 0, 1);
            const outerScore = u * 0.68 + topLight * 0.24 + Math.random() * 0.18;

            // 内层/枝下侧 -> 放入 Pass 1 暗影树芯（提供极强立体层次与背面遮挡！）
            if (u < 0.58 && thicknessY < 0.008 && Math.random() < 0.62) {
              pushParticle(
                pass1Data,
                px, py, pz,
                2.8 + Math.random() * 2.8,
                hNorm,
                clamp(u * 0.85, 0.05, 0.85),
                0
              );
            } else {
              // 外层霜雪松针微粒 -> 放入 Pass 2 辉光叠加层
              const pSize = outerScore > 0.88
                ? (1.8 + Math.random() * 2.4)
                : (1.4 + Math.random() * 2.1);
              pushParticle(
                pass2Data,
                px, py, pz,
                pSize,
                hNorm,
                clamp(outerScore, 0.08, 1.0),
                1
              );
            }
          }

          // 每根主枝枝梢点缀 6~10 颗高频璀璨碎钻星闪粒子
          const glintCount = Math.round((4 + tFromTop * 6) * density);
          for (let g = 0; g < glintCount; g++) {
            const u = 0.68 + Math.random() * 0.34;
            const lat = (Math.random() - 0.5) * 0.075 * (0.4 + tFromTop * 0.7);
            const px = dirX * (branchLen * u) + perpX * lat;
            const pz = dirZ * (branchLen * u) + perpZ * lat;
            const py = whorlY - droop * u * u + (Math.random() - 0.25) * 0.028;
            pushParticle(
              pass2Data,
              px, py, pz,
              3.4 + Math.random() * 3.8,
              hNorm,
              0.95,
              2
            );
          }
        }
      }

      // 树顶尖梢精细粒子束（让树顶自然收尖，像真云杉树梢一样挺拔）
      const apexCount = Math.round(900 * density);
      for (let i = 0; i < apexCount; i++) {
        const u = Math.random();
        const tTop = u * 0.11;
        const r = (0.004 + Math.pow(u, 0.9) * 0.068) * Math.sqrt(Math.random());
        const ang = Math.random() * Math.PI * 2;
        const px = Math.cos(ang) * r;
        const pz = Math.sin(ang) * r;
        const py = baseY + (1 - tTop) * treeH;
        const isDark = r < 0.03 && Math.random() < 0.35;
        pushParticle(
          isDark ? pass1Data : pass2Data,
          px, py, pz,
          1.6 + Math.random() * 2.2,
          1 - tTop,
          0.65 + Math.random() * 0.35,
          isDark ? 0 : 1
        );
      }

      // ================================================================
      // 2. 树底中央 1,800 颗 3D 发光小圣诞礼物盒（纯粒子雕琢，带丝带蝴蝶结！）
      // ================================================================
      const boxW = 0.088;
      const boxH = 0.072;
      const boxYCenter = baseY - 0.025;
      const boxCount = Math.round(1450 * density);

      for (let i = 0; i < boxCount; i++) {
        // 均匀分布在立方体 5 个可见面（前/后/左/右/顶）
        const face = i % 5;
        let x, y, z;
        const u = (Math.random() - 0.5) * 2;
        const v = (Math.random() - 0.5) * 2;
        if (face === 0) { x = u * boxW * 0.5; y = v * boxH * 0.5; z = boxW * 0.5; }
        else if (face === 1) { x = u * boxW * 0.5; y = v * boxH * 0.5; z = -boxW * 0.5; }
        else if (face === 2) { x = boxW * 0.5; y = v * boxH * 0.5; z = u * boxW * 0.5; }
        else if (face === 3) { x = -boxW * 0.5; y = v * boxH * 0.5; z = u * boxW * 0.5; }
        else { x = u * boxW * 0.5; y = boxH * 0.5; z = v * boxW * 0.5; }

        const isRibbon = Math.abs(x) < 0.009 || Math.abs(z) < 0.009 || (face < 4 && Math.abs(y) < 0.008);
        pushParticle(
          pass2Data,
          x, boxYCenter + y, z,
          isRibbon ? 2.4 : 1.9,
          0.0,
          isRibbon ? 1.0 : 0.85,
          isRibbon ? 5 : 4
        );
      }
      // 礼物盒顶部微光蝴蝶结（~220 颗粒子）
      const bowCount = Math.round(220 * density);
      for (let i = 0; i < bowCount; i++) {
        const t = (i / bowCount) * Math.PI * 2;
        const loopX = Math.sin(t) * 0.036;
        const loopY = Math.abs(Math.sin(t * 2)) * 0.022;
        const loopZ = Math.cos(t * 2) * 0.012 + (Math.random() - 0.5) * 0.008;
        pushParticle(
          pass2Data,
          loopX, boxYCenter + boxH * 0.5 + 0.006 + loopY, loopZ,
          2.2,
          0.0,
          1.0,
          5
        );
      }

      // ================================================================
      // 3. 树底 9,000 颗绵密旋转星尘银河雪海（参考图同款细腻粉银雪地星盘！）
      // ================================================================
      const groundCount = Math.round(9000 * density);
      const groundY = baseY - 0.055;
      for (let i = 0; i < groundCount; i++) {
        const arm = (i % 5) * ((Math.PI * 2) / 5);
        // 树脚下方极密极亮，向外平滑渐稀融入纯黑夜空
        const rNorm = Math.pow(Math.random(), 0.72);
        const rad = 0.06 + rNorm * 1.48;
        const ang = arm + rad * 2.8 + (Math.random() - 0.5) * (1.2 + rNorm * 1.6);
        const gx = Math.cos(ang) * rad;
        const gz = Math.sin(ang) * rad;
        const gy = groundY + (Math.random() - 0.5) * 0.018 * (1 - rNorm * 0.5);
        const shade = clamp((1.05 - rNorm * 0.82) * (0.35 + Math.random() * 0.65), 0.05, 1.0);
        pushParticle(
          pass2Data,
          gx, gy, gz,
          1.1 + Math.random() * 1.9,
          -1.0,
          shade,
          3,
          [gx, gy, gz]
        );
      }

      // ================================================================
      // 4. 2,200 颗深邃夜空微尘星辰与缓落细雪
      // ================================================================
      const snowCount = Math.round(2200 * density);
      for (let i = 0; i < snowCount; i++) {
        const sx = (Math.random() - 0.5) * 3.4;
        const sy = (Math.random() - 0.5) * 3.0;
        const sz = (Math.random() - 0.5) * 2.4;
        pushParticle(
          pass2Data,
          sx, sy, sz,
          1.1 + Math.random() * 2.1,
          -1.0,
          0.25 + Math.random() * 0.75,
          6,
          [sx, sy, sz]
        );
      }

      const createVbo = (arr) => {
        const f32 = new Float32Array(arr);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, f32, gl.STATIC_DRAW);
        return { buffer: buf, count: f32.length / 11 };
      };

      this.vboPass1 = createVbo(pass1Data);
      this.vboPass2 = createVbo(pass2Data);
    }

    bindVboAttributes(vbo) {
      const gl = this.gl;
      const stride = 11 * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo.buffer);

      gl.enableVertexAttribArray(this.attribs.treePos);
      gl.vertexAttribPointer(this.attribs.treePos, 3, gl.FLOAT, false, stride, 0);

      gl.enableVertexAttribArray(this.attribs.nebulaPos);
      gl.vertexAttribPointer(this.attribs.nebulaPos, 3, gl.FLOAT, false, stride, 3 * 4);

      gl.enableVertexAttribArray(this.attribs.meta);
      gl.vertexAttribPointer(this.attribs.meta, 4, gl.FLOAT, false, stride, 6 * 4);

      gl.enableVertexAttribArray(this.attribs.kind);
      gl.vertexAttribPointer(this.attribs.kind, 1, gl.FLOAT, false, stride, 10 * 4);
    }

    /** 与 WebGL Vertex Shader 100% 一致的 3D -> 屏幕像素投影（用于 2D 拍立得挂牌和树顶星对齐） */
    projectToScreen(x, y, z) {
      const cy = Math.cos(this.rotationY);
      const sy = Math.sin(this.rotationY);
      const rx = x * cy - z * sy;
      const rz1 = x * sy + z * cy;

      const cx = Math.cos(this.tiltX);
      const sx = Math.sin(this.tiltX);
      const ry = y * cx - rz1 * sx + 0.105;
      const rz = y * sx + rz1 * cx;

      const zCam = 2.65 + rz;
      if (zCam < 0.35) return null;

      const projScale = this.fov / zCam;
      const ndcX = (rx * projScale * this.scaleY) / this.aspect;
      const ndcY = ry * projScale * this.scaleY;

      return {
        x: (ndcX * 0.5 + 0.5) * this.width,
        y: (0.5 - ndcY * 0.5) * this.height,
        z: rz,
        scale: projScale * this.scaleY
      };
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

        if (this.seqTime > 4.2) {
          this.rotationY += dx * 0.008;
          this.velocityY = clamp(dx * 0.042, -2.4, 2.4);
          this.targetTiltX = clamp(this.targetTiltX + dy * 0.0014, -0.14, 0.24);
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
            this.spawnTapSparkles(x, y, 20, 'gold');
            this.onWishCardClick(hitWish);
            return;
          }

          const isDoubleTap =
            now - this.pointer.lastTapTime < 340 &&
            Math.hypot(x - this.pointer.lastTapX, y - this.pointer.lastTapY) < 42;
          this.pointer.lastTapTime = now;
          this.pointer.lastTapX = x;
          this.pointer.lastTapY = y;

          if (isDoubleTap && this.seqTime > 4.2) {
            this.spawnTapSparkles(x, y, 26, 'white');
            this.toggleNebula();
            return;
          }

          this.spawnTapSparkles(x, y, 14, 'white');
          if (this.seqTime > 4.2) {
            const dx = Math.abs(x - this.width * 0.5);
            const dy = Math.abs(y - this.height * 0.46);
            if (dx < this.width * 0.34 && dy < this.height * 0.34) {
              this.triggerTreeWave();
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

    spawnLakeRipple() {
      // WebGL 版本地面已是绵密星海，保持无生硬线条
    }

    spawnTapSparkles(x, y, count = 16, key = 'white') {
      const spr = this.sparkSprites[key] || this.sparkSprites.white;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 26 + Math.random() * 88;
        this.burstParticles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 16,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.5,
          size: 3.5 + Math.random() * 5.0,
          spr
        });
      }
    }

    launchWishStar(theme = 'gold') {
      const keyMap = { gold: 'gold', snow: 'white', crimson: 'crimson', ice: 'ice' };
      this.wishComets.push({
        t: 0,
        duration: 1.2,
        startX: this.width * 0.5 + (Math.random() - 0.5) * 70,
        startY: this.height - 84,
        swirlSign: Math.random() < 0.5 ? 1 : -1,
        spr: this.sparkSprites[keyMap[theme] || 'gold'],
        trail: []
      });
    }

    renderWebGL(growU, nebEased) {
      const gl = this.gl;
      if (!gl || !this.program) return;

      const theme = this.getTheme();
      gl.clearColor(theme.bgTop[0], theme.bgTop[1], theme.bgTop[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(this.program);
      const u = this.uniforms;
      gl.uniform1f(u.uTime, this.time);
      gl.uniform1f(u.uGrow, growU);
      gl.uniform1f(u.uNebula, nebEased);
      gl.uniform1f(u.uRotY, this.rotationY);
      gl.uniform1f(u.uTiltX, this.tiltX);
      gl.uniform1f(u.uFov, this.fov);
      gl.uniform1f(u.uAspect, this.aspect);
      gl.uniform1f(u.uDpr, this.dpr);
      gl.uniform1f(u.uWaveY, this.waveProgress);
      gl.uniform1f(u.uMusic, this.musicPulse);
      gl.uniform1f(u.uScaleY, this.scaleY);

      gl.uniform3fv(u.uColorDark, theme.cDark);
      gl.uniform3fv(u.uColorMid, theme.cMid);
      gl.uniform3fv(u.uColorLight, theme.cLight);
      gl.uniform3fv(u.uColorTip, theme.cTip);
      gl.uniform3fv(u.uColorGround, theme.cGround);
      gl.uniform3fv(u.uColorRibbon, theme.cGiftRibbon);

      gl.enable(gl.BLEND);

      // === Pass 1：16,000 颗内层松枝暗影芯（正常混合 + 写深度，构建真实厚重松树体积并自然遮挡背面） ===
      if (nebEased < 0.15) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
      } else {
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
      }
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.uOpaquePass, 1.0);
      this.bindVboAttributes(this.vboPass1);
      gl.drawArrays(gl.POINTS, 0, this.vboPass1.count);

      // === Pass 2：36,000+ 颗外层霜雪松针、枝梢碎钻、星海地板、3D 粒子礼物盒与细雪（深度测试 + 辉光叠加！） ===
      if (nebEased < 0.15) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(false);
      } else {
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
      }
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform1f(u.uOpaquePass, 0.0);
      this.bindVboAttributes(this.vboPass2);
      gl.drawArrays(gl.POINTS, 0, this.vboPass2.count);

      gl.depthMask(true);
    }

    /** 2D 叠加层：开场螺旋引航星光、树顶细腻星芒、拍立得祝福挂牌与夜空流光烟花 */
    renderOverlay2D(dt, growU, nebEased) {
      const ctx = this.ctx2d;
      ctx.clearRect(0, 0, this.width, this.height);

      // 1. 开场引航螺旋银白星光（1.0s ~ 4.4s 螺旋上升拉出整棵树）
      if (this.seqTime < 4.8) {
        const rawFly = clamp((this.seqTime - 1.0) / 3.4, 0, 1);
        const flyU = easeInOutCubic(rawFly);
        if (rawFly > 0 && rawFly < 1) {
          const turns = 4.6;
          const r = 0.04 + Math.pow(1 - flyU, 0.85) * 0.56;
          const th = flyU * Math.PI * 2 * turns;
          const hx = Math.sin(th) * r;
          const hz = Math.cos(th) * r;
          const hy = -0.58 + flyU * 1.16;
          const head = this.projectToScreen(hx, hy, hz);
          if (head) {
            for (let k = 0; k < 3; k++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 12 + Math.random() * 38;
              this.trailDust.push({
                x: head.x, y: head.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd + 10,
                life: 0, maxLife: 0.7 + Math.random() * 0.6,
                size: 4 + Math.random() * 5,
                spr: this.sparkSprites.white
              });
            }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const hs = 34 * head.scale;
            ctx.drawImage(this.sparkSprites.white, head.x - hs * 0.5, head.y - hs * 0.5, hs, hs);
            ctx.restore();
          }
        }
      }

      if (this.trailDust.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = this.trailDust.length - 1; i >= 0; i--) {
          const p = this.trailDust[i];
          p.life += dt;
          if (p.life >= p.maxLife) { this.trailDust.splice(i, 1); continue; }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const ratio = p.life / p.maxLife;
          ctx.globalAlpha = (1 - ratio) * 0.85;
          const s = p.size * (1.2 - ratio * 0.5) * 2.0;
          ctx.drawImage(p.spr, p.x - s * 0.5, p.y - s * 0.5, s, s);
        }
        ctx.restore();
      }

      // 2. 更新树顶星位置 + 克制柔美的星尖辉光（参考图树顶自然柔和，不做夸张大白球）
      const topPos = this.projectToScreen(0, lerp(0.59, 0.0, nebEased), 0);
      if (topPos) {
        this.starScreenPos.x = topPos.x;
        this.starScreenPos.y = topPos.y;

        if (this.seqTime >= 4.25) {
          if (!this.stageFlags.topLit) {
            this.stageFlags.topLit = true;
            this.starFlare = 0.9;
            this.spawnTapSparkles(topPos.x, topPos.y, 26, 'white');
            this.onSequenceStage('topLit');
          }
          const glow = 1 + 0.12 * Math.sin(this.time * 2.6) + this.musicPulse * 0.2 + this.starFlare * 0.35;
          const s = (26 + nebEased * 14) * topPos.scale * glow;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.82;
          ctx.drawImage(this.sparkSprites.white, topPos.x - s * 0.5, topPos.y - s * 0.5, s, s);
          ctx.restore();
        }
      }

      // 2b. 树底小礼物盒溢出暖粉白底光（映亮最底层松枝，还原参考图氛围！）
      if (nebEased < 0.6) {
        const giftPos = this.projectToScreen(0, -0.60, 0);
        if (giftPos) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = clamp((1 - nebEased * 1.6) * 0.72, 0, 1);
          const gs = 96 * giftPos.scale;
          ctx.drawImage(this.sparkSprites.rose, giftPos.x - gs * 0.5, giftPos.y - gs * 0.5, gs, gs);
          const gsCore = 44 * giftPos.scale;
          ctx.drawImage(this.sparkSprites.white, giftPos.x - gsCore * 0.5, giftPos.y - gsCore * 0.5, gsCore, gsCore);
          ctx.restore();
        }
      }

      // 3. 树上可点击的 3D 拍立得祝福挂牌
      this.renderedWishHits = [];
      if (this.seqTime >= 5.2 && this.wishNodes.length > 0) {
        const cards = [];
        for (let i = 0; i < this.wishNodes.length; i++) {
          const wn = this.wishNodes[i];
          const elapsed = this.seqTime - wn.appearAt;
          if (elapsed <= 0) continue;
          const popT = clamp(elapsed / 0.55, 0, 1);
          const popScale = easeOutBack(popT);

          const px = lerp(wn.x, wn.nebX, nebEased);
          const py = lerp(wn.y, wn.nebY + Math.sin(this.time * 1.2 + wn.phase) * 0.04, nebEased);
          const pz = lerp(wn.z, wn.nebZ, nebEased);
          const proj = this.projectToScreen(px, py, pz);
          if (!proj) continue;
          if (nebEased < 0.35 && proj.z > 0.14) continue;

          const size = (20 + nebEased * 14) * proj.scale * popScale;
          cards.push({
            wish: wn.wish,
            x: proj.x, y: proj.y, z: proj.z,
            size,
            alpha: clamp(popT * 1.4, 0.25, 0.92),
            rot: Math.sin(this.time * 1.1 + wn.phase) * 0.10
          });
        }
        cards.sort((a, b) => b.z - a.z);
        for (let i = 0; i < cards.length; i++) {
          const c = cards[i];
          const tagImg = this.wishTagSprites[c.wish.theme] || this.wishTagSprites.gold;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = c.alpha;
          ctx.drawImage(tagImg, -c.size * 0.5, -c.size * 0.5, c.size, c.size);
          ctx.restore();

          this.renderedWishHits.push({
            wish: c.wish, x: c.x, y: c.y, hitRadius: Math.max(18, c.size * 0.6)
          });
        }
      }

      // 4. 夜空多层流光烟花、点击星尘与许愿流星
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
        const rk = this.fireworkRockets[i];
        if (rk.delay > 0) { rk.delay -= dt; continue; }
        rk.progress += dt / rk.duration;
        const p = clamp(rk.progress, 0, 1);
        const ease = 1 - Math.pow(1 - p, 2.1);
        const cx = lerp(rk.x, rk.targetX, ease);
        const cy = lerp(rk.y, rk.targetY, ease);
        rk.trail.push({ x: cx, y: cy });
        if (rk.trail.length > 10) rk.trail.shift();

        for (let k = 0; k < rk.trail.length; k++) {
          const pt = rk.trail[k];
          const r = (k + 1) / rk.trail.length;
          ctx.globalAlpha = r * 0.8;
          ctx.fillStyle = rk.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.2 + r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (rk.progress >= 1) {
          for (let j = 0; j < 46; j++) {
            const ang = (Math.PI * 2 * j) / 46 + (Math.random() - 0.5) * 0.14;
            const ring = j % 3 === 0 ? 0.58 : 1.0;
            const spd = (55 + Math.random() * 88) * ring;
            this.fireworkSparks.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0, maxLife: 1.05 + Math.random() * 0.6,
              color: ring < 0.7 ? '#ffffff' : rk.color,
              size: ring < 0.7 ? 1.8 : 2.6,
              twinkle: Math.random() * Math.PI * 2
            });
          }
          this.fireworkRockets.splice(i, 1);
        }
      }

      for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
        const sp = this.fireworkSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) { this.fireworkSparks.splice(i, 1); continue; }
        sp.vx *= Math.pow(0.28, dt);
        sp.vy = sp.vy * Math.pow(0.32, dt) + 52 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const ratio = sp.life / sp.maxLife;
        const fade = Math.pow(1 - ratio, 1.5);
        const shimmer = ratio > 0.45 ? (0.45 + 0.55 * Math.sin(this.time * 24 + sp.twinkle)) : 1;
        ctx.globalAlpha = clamp(fade * shimmer, 0, 1);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1.2 - ratio * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const b = this.burstParticles[i];
        b.life += dt;
        if (b.life >= b.maxLife) { this.burstParticles.splice(i, 1); continue; }
        b.vx *= Math.pow(0.24, dt);
        b.vy = b.vy * Math.pow(0.28, dt) + 26 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const p = b.life / b.maxLife;
        ctx.globalAlpha = (1 - p) * (1 - p);
        const s = b.size * (1.2 - p * 0.5) * 2.0;
        ctx.drawImage(b.spr, b.x - s * 0.5, b.y - s * 0.5, s, s);
      }

      for (let i = this.wishComets.length - 1; i >= 0; i--) {
        const c = this.wishComets[i];
        c.t += dt / c.duration;
        if (c.t >= 1) {
          this.spawnTapSparkles(this.starScreenPos.x, this.starScreenPos.y, 28, 'white');
          this.triggerTreeWave();
          this.launchFireworks(2);
          this.starFlare = 1.1;
          this.wishComets.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - c.t, 3);
        const swirlR = Math.sin(c.t * Math.PI) * Math.min(this.width, this.height) * 0.24;
        const swirlA = c.t * Math.PI * 3.1 * c.swirlSign;
        const x = lerp(c.startX, this.starScreenPos.x, ease) + Math.cos(swirlA) * swirlR;
        const y = lerp(c.startY, this.starScreenPos.y, ease);
        c.trail.push({ x, y });
        if (c.trail.length > 22) c.trail.shift();
        for (let k = 0; k < c.trail.length; k++) {
          const pt = c.trail[k];
          const r = (k + 1) / c.trail.length;
          const s = 7 + r * 14;
          ctx.globalAlpha = r * 0.85;
          ctx.drawImage(c.spr, pt.x - s * 0.5, pt.y - s * 0.5, s, s);
        }
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    frame(now) {
      if (!this.lastFrame) this.lastFrame = now;
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      this.time += dt;
      this.seqTime += dt;

      if (!this.stageFlags.titleRevealed && this.seqTime >= 5.2) {
        this.stageFlags.titleRevealed = true;
        this.onSequenceStage('titleReveal');
      }
      if (!this.stageFlags.readyForDanmaku && this.seqTime >= 6.0) {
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

      if (this.seqTime > 4.4 && !this.pointer.active) {
        const spinRamp = clamp((this.seqTime - 4.4) / 1.8, 0, 1);
        const speedMul = this.nebulaMode ? 0.55 : 1.0;
        this.rotationY += (this.autoSpeed * speedMul * spinRamp + this.velocityY) * dt;
        this.velocityY *= Math.pow(0.08, dt);
        this.targetTiltX = lerp(this.targetTiltX, 0.08, dt * 1.4);
      }
      this.tiltX = lerp(this.tiltX, this.targetTiltX, Math.min(1, dt * 8));
      this.musicPulse = Math.max(0, this.musicPulse - dt * 2.4);
      this.starFlare = Math.max(0, this.starFlare - dt * 1.25);

      if (this.waveProgress > 0) {
        this.waveProgress += dt * 0.85;
        if (this.waveProgress > 1.35) this.waveProgress = -1;
      }

      const growU = easeInOutCubic(clamp((this.seqTime - 1.0) / 3.4, 0, 1));
      const nebEased = easeInOutCubic(this.nebulaMix);

      this.renderWebGL(growU, nebEased);
      this.renderOverlay2D(dt, growU, nebEased);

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
