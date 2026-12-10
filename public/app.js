/**
 * 应用主控：
 * - 电影级开场分镜衔接（银白六角星起飞 -> 树成点亮 -> 底部花体字浮现 -> 弹幕柔和接力）
 * - 5 大 GitHub 爆款交互升级：
 *   1. 粒子聚散变形（合拢圣诞树 ⇄ 银河星云）
 *   2. 枝头 3D 拍立得祝福挂牌（点击弹出金边拍立得并支持前后翻阅）
 *   3. 三套高级氛围主题切换（极光蓝银 / 香槟奢金 / 粉金梦境）
 *   4. 夜空多层流光烟花 + 顶部实时圣诞倒计时
 *   5. 一键合成 1080×1920 竖屏高清纪念海报（微信长按保存发朋友圈）
 */

(function () {
  'use strict';

  const CONFIG = Object.assign(
    {
      title: 'Merry Christmas',
      hostSignature: '',
      pollIntervalMs: 7000
    },
    window.TREE_CONFIG || {}
  );

  const LOCAL_STORAGE_KEY = 'christmas_starlight_wishes_v1';
  const AUTHOR_STORAGE_KEY = 'christmas_starlight_author_v1';

  const THEME_ORDER = [
    { key: 'rose', label: '粉雪', fullName: '粉雪梦境' },
    { key: 'aurora', label: '极光', fullName: '极光冰雪' },
    { key: 'gold', label: '奢金', fullName: '香槟奢金' }
  ];

  const FALLBACK_SEEDS = [
    {
      id: 'seed-1',
      text: '愿这个冬天的所有美好，都如约而至，圣诞快乐 ✨',
      author: '星夜邮差',
      theme: 'gold',
      createdAt: 1766592000000
    },
    {
      id: 'seed-2',
      text: '把漫天星光折进圣诞树里，祝你岁岁常欢愉，万事皆胜意',
      author: '平安夜来信',
      theme: 'snow',
      createdAt: 1766592060000
    },
    {
      id: 'seed-3',
      text: '愿新的一年平安喜乐、顺遂无忧，每天都有小确幸 ❄️',
      author: '冬日暖灯',
      theme: 'ice',
      createdAt: 1766592120000
    },
    {
      id: 'seed-4',
      text: 'Merry Christmas! 祝所有看到这棵树的朋友暴富、开心、好梦常在',
      author: '圣诞老人',
      theme: 'crimson',
      createdAt: 1766592180000
    },
    {
      id: 'seed-5',
      text: '初雪与热红酒，星光与好朋友，愿此刻温暖长存 🎄',
      author: '铃儿响叮当',
      theme: 'gold',
      createdAt: 1766592240000
    }
  ];

  // ==================== DOM 引用 ====================
  const stageEl = document.getElementById('stage');
  const treeCanvas = document.getElementById('treeCanvas');
  const danmakuLayer = document.getElementById('danmakuLayer');
  const heroCalligraphy = document.getElementById('heroCalligraphy');
  const mainTitleEl = document.getElementById('mainTitle');
  const hostSignatureEl = document.getElementById('hostSignature');
  const countdownText = document.getElementById('countdownText');

  const replayBtn = document.getElementById('replayBtn');
  const musicBtn = document.getElementById('musicBtn');
  const toggleDanmakuBtn = document.getElementById('toggleDanmakuBtn');
  const nebulaBtn = document.getElementById('nebulaBtn');
  const nebulaLabel = document.getElementById('nebulaLabel');
  const fireworkBtn = document.getElementById('fireworkBtn');
  const themeBtn = document.getElementById('themeBtn');
  const themeLabel = document.getElementById('themeLabel');
  const posterBtn = document.getElementById('posterBtn');

  const openBookBtn = document.getElementById('openBookBtn');
  const openComposerBtn = document.getElementById('openComposerBtn');
  const wishCountText = document.getElementById('wishCountText');
  const toastEl = document.getElementById('toast');

  const composerModal = document.getElementById('composerModal');
  const bookModal = document.getElementById('bookModal');
  const polaroidModal = document.getElementById('polaroidModal');
  const posterModal = document.getElementById('posterModal');

  const wishForm = document.getElementById('wishForm');
  const wishInput = document.getElementById('wishInput');
  const authorInput = document.getElementById('authorInput');
  const charCount = document.getElementById('charCount');
  const submitWishBtn = document.getElementById('submitWishBtn');
  const wishListEl = document.getElementById('wishList');
  const bookSyncHint = document.getElementById('bookSyncHint');
  const bookWriteBtn = document.getElementById('bookWriteBtn');

  // 拍立得弹窗 DOM
  const polaroidSky = document.getElementById('polaroidSky');
  const polaroidText = document.getElementById('polaroidText');
  const polaroidAuthor = document.getElementById('polaroidAuthor');
  const polaroidTime = document.getElementById('polaroidTime');
  const polaroidIndex = document.getElementById('polaroidIndex');
  const polaroidPrevBtn = document.getElementById('polaroidPrevBtn');
  const polaroidNextBtn = document.getElementById('polaroidNextBtn');

  // 海报弹窗 DOM
  const posterImg = document.getElementById('posterImg');
  const posterDownloadLink = document.getElementById('posterDownloadLink');

  mainTitleEl.textContent = CONFIG.title;
  if (CONFIG.hostSignature) {
    hostSignatureEl.textContent = CONFIG.hostSignature;
    hostSignatureEl.hidden = false;
  }

  // ==================== Toast 轻提示 ====================
  let toastTimer = null;
  function showToast(msg, duration = 2400) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, duration);
  }

  // ==================== 实时圣诞节倒计时 ====================
  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;
    if (isChristmasDay) {
      countdownText.textContent = '圣诞节快乐 · Merry Christmas';
      return;
    }

    let target = new Date(year, 11, 25, 0, 0, 0);
    if (now > target) {
      target = new Date(year + 1, 11, 25, 0, 0, 0);
    }

    const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    const pad = (n) => String(n).padStart(2, '0');

    if (days > 0) {
      countdownText.textContent = `距圣诞节 ${days}天 ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
    } else {
      countdownText.textContent = `距圣诞夜 ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==================== 智能防重叠祝福弹幕引擎 ====================
  class DanmakuEngine {
    constructor(container) {
      this.container = container;
      this.active = [];
      this.priorityQueue = [];
      this.pool = [];
      this.poolCursor = 0;
      this.hidden = false;
      this.autoFlowEnabled = false;
      this.lastFrame = 0;
      this.spawnCooldown = 0.6;
      this.lanes = [];

      this.recomputeLanes();
      window.addEventListener('resize', () => this.recomputeLanes());
      requestAnimationFrame((t) => this.tick(t));
    }

    recomputeLanes() {
      const h = window.innerHeight;
      const topSafe = Math.max(66, h * 0.09);
      const bottomSafe = h - Math.max(195, h * 0.26);
      const usable = Math.max(160, bottomSafe - topSafe);
      const count = h < 700 ? 5 : 6;
      const step = usable / count;

      this.lanes = [];
      for (let i = 0; i < count; i++) {
        this.lanes.push({
          y: Math.round(topSafe + step * i + step * 0.18),
          lastItem: null
        });
      }
    }

    setPool(wishes) {
      this.pool = Array.isArray(wishes) ? [...wishes] : [];
      if (this.poolCursor >= this.pool.length) {
        this.poolCursor = 0;
      }
    }

    setAutoFlow(enabled) {
      this.autoFlowEnabled = Boolean(enabled);
      if (enabled) {
        this.spawnCooldown = Math.min(this.spawnCooldown, 0.35);
      }
    }

    clearScreen() {
      this.active.forEach((item) => {
        item.alive = false;
        item.el.remove();
      });
      this.active = [];
      this.priorityQueue = [];
      this.lanes.forEach((lane) => {
        lane.lastItem = null;
      });
    }

    enqueuePriority(wish, isFresh = true) {
      this.priorityQueue.push({ wish, isFresh });
      this.spawnCooldown = Math.min(this.spawnCooldown, 0.15);
    }

    setHidden(hidden) {
      this.hidden = hidden;
      this.container.classList.toggle('is-hidden', hidden);
    }

    pickLane(preferCenter = false) {
      const vw = window.innerWidth;
      const minGap = vw < 500 ? 36 : 54;
      const freeLanes = [];

      for (let i = 0; i < this.lanes.length; i++) {
        const lane = this.lanes[i];
        const last = lane.lastItem;
        if (!last || !last.alive) {
          freeLanes.push(i);
          continue;
        }
        if (last.x + last.width < vw - minGap) {
          freeLanes.push(i);
        }
      }

      if (freeLanes.length === 0) return -1;
      if (preferCenter) {
        const mid = (this.lanes.length - 1) / 2;
        freeLanes.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
        return freeLanes[0];
      }
      return freeLanes[Math.floor(Math.random() * freeLanes.length)];
    }

    spawnOne(wish, isFresh = false) {
      const laneIdx = this.pickLane(isFresh);
      if (laneIdx === -1) return false;

      const lane = this.lanes[laneIdx];
      const vw = window.innerWidth;

      const el = document.createElement('div');
      const theme = ['gold', 'snow', 'crimson', 'ice'].includes(wish.theme) ? wish.theme : 'gold';
      el.className = `wish-pill theme-${theme}${isFresh ? ' is-fresh' : ''}`;

      const star = document.createElement('span');
      star.className = 'pill-star';
      star.textContent = isFresh ? '✦' : '✧';

      const textSpan = document.createElement('span');
      textSpan.className = 'pill-text';
      textSpan.textContent = wish.text;

      el.appendChild(star);
      el.appendChild(textSpan);

      if (wish.author) {
        const authorSpan = document.createElement('span');
        authorSpan.className = 'pill-author';
        authorSpan.textContent = wish.author;
        el.appendChild(authorSpan);
      }

      this.container.appendChild(el);
      const width = el.offsetWidth || 220;

      const baseSpeed = vw < 520 ? 50 : 66;
      const speed = baseSpeed + Math.random() * 18;
      const startX = vw + 18;
      const jitterY = Math.round((Math.random() - 0.5) * 10);

      el.style.transform = `translate3d(${startX}px, ${lane.y + jitterY}px, 0)`;

      const item = {
        el,
        x: startX,
        y: lane.y + jitterY,
        width,
        speed,
        alive: true
      };
      lane.lastItem = item;
      this.active.push(item);
      return true;
    }

    tick(now) {
      if (!this.lastFrame) this.lastFrame = now;
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;

      for (let i = this.active.length - 1; i >= 0; i--) {
        const item = this.active[i];
        item.x -= item.speed * dt;
        if (item.x + item.width < -30) {
          item.alive = false;
          item.el.remove();
          this.active.splice(i, 1);
          continue;
        }
        item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y}px, 0)`;
      }

      if (!this.hidden) {
        this.spawnCooldown -= dt;
        const maxOnScreen = window.innerWidth < 520 ? 6 : 9;

        if (this.priorityQueue.length > 0 && this.spawnCooldown <= 0) {
          const next = this.priorityQueue[0];
          if (this.spawnOne(next.wish, next.isFresh)) {
            this.priorityQueue.shift();
            this.spawnCooldown = 0.55;
          }
        } else if (
          this.autoFlowEnabled &&
          this.pool.length > 0 &&
          this.active.length < maxOnScreen &&
          this.spawnCooldown <= 0
        ) {
          const wish = this.pool[this.poolCursor % this.pool.length];
          this.poolCursor = (this.poolCursor + 1) % this.pool.length;
          if (this.spawnOne(wish, false)) {
            this.spawnCooldown = 1.25 + Math.random() * 1.15;
          } else {
            this.spawnCooldown = 0.45;
          }
        }
      }

      requestAnimationFrame((t) => this.tick(t));
    }
  }

  const danmaku = new DanmakuEngine(danmakuLayer);

  // ==================== 状态与核心引擎实例化 ====================
  let allWishes = [];
  let myLastSubmittedWish = null;
  let polaroidCurrentIdx = 0;
  let currentThemeIndex = 0;

  const treeScene = new window.StarlightTreeScene(treeCanvas, {
    initialTheme: 'rose',
    onSequenceStage: (stage) => {
      if (stage === 'reset') {
        heroCalligraphy.classList.remove('is-revealed');
        danmaku.setAutoFlow(false);
        danmaku.clearScreen();
      } else if (stage === 'topLit') {
        musicBox.playWishChime();
      } else if (stage === 'titleReveal') {
        heroCalligraphy.classList.add('is-revealed');
      } else if (stage === 'readyForDanmaku') {
        danmaku.setAutoFlow(true);
        const preview = [...allWishes].slice(-3).reverse();
        preview.forEach((w) => danmaku.enqueuePriority(w, false));
      }
    },
    onWishCardClick: (wish) => {
      openPolaroidForWish(wish);
    },
    onNebulaChange: (isNebula) => {
      nebulaBtn.classList.toggle('is-active', isNebula);
      nebulaLabel.textContent = isNebula ? '聚树' : '星云';
    }
  });

  const musicBox = new window.ChristmasMusicBox({
    onNote: (intensity) => treeScene.setMusicPulse(intensity),
    onStateChange: (state) => {
      musicBtn.classList.toggle('is-playing', state.isPlaying);
      musicBtn.setAttribute('aria-pressed', String(state.isPlaying));
    }
  });

  // ==================== 祝福数据与全员实时同步 ====================
  const knownIds = new Set();
  let latestCreatedAt = 0;
  let storageMode = 'online';

  function readLocalFallback() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // 忽略隐私模式限制
    }
    return [...FALLBACK_SEEDS];
  }

  function saveLocalFallback(wishes) {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(wishes.slice(-200)));
    } catch {
      // 忽略配额限制
    }
  }

  function updateCountUI() {
    wishCountText.textContent = `已点亮 ${allWishes.length} 份圣诞祝福`;
    if (storageMode === 'local-fallback') {
      bookSyncHint.textContent = '当前为本地演示模式，部署到云端后即可全员实时互通';
    } else {
      bookSyncHint.textContent = `已实时同步 ${allWishes.length} 份来自朋友们的圣诞祝福`;
    }
  }

  function formatWishTime(ts) {
    if (!ts) return '刚刚';
    const diff = Date.now() - ts;
    if (diff < 60 * 1000) return '刚刚';
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function renderWishBook() {
    wishListEl.innerHTML = '';
    const sorted = [...allWishes].reverse();
    const frag = document.createDocumentFragment();
    sorted.forEach((w) => {
      const li = document.createElement('li');
      li.className = 'wish-card';

      const textP = document.createElement('p');
      textP.className = 'wish-card-text';
      textP.textContent = w.text;

      const meta = document.createElement('div');
      meta.className = 'wish-card-meta';

      const authorSpan = document.createElement('span');
      authorSpan.className = 'wish-card-author';
      authorSpan.textContent = `✦ ${w.author || '一位好友'}`;

      const timeSpan = document.createElement('span');
      timeSpan.textContent = formatWishTime(w.createdAt);

      meta.appendChild(authorSpan);
      meta.appendChild(timeSpan);
      li.appendChild(textP);
      li.appendChild(meta);

      // 在祝福册点击任意一条也可以以金边拍立得放大欣赏！
      li.addEventListener('click', () => {
        closeModal(bookModal);
        openPolaroidForWish(w);
      });

      frag.appendChild(li);
    });
    wishListEl.appendChild(frag);
  }

  function mergeIncomingWishes(list, announceNew = false) {
    let addedCount = 0;
    list.forEach((w) => {
      if (!w || !w.id || knownIds.has(w.id)) return;
      knownIds.add(w.id);
      allWishes.push(w);
      latestCreatedAt = Math.max(latestCreatedAt, Number(w.createdAt) || 0);
      addedCount += 1;

      if (announceNew) {
        danmaku.enqueuePriority(w, true);
      }
    });

    if (addedCount > 0) {
      danmaku.setPool(allWishes);
      treeScene.setWishes(allWishes);
      updateCountUI();
      if (bookModal.classList.contains('is-open')) {
        renderWishBook();
      }
      if (announceNew) {
        treeScene.triggerTreeWave('silver');
        treeScene.spawnLakeRipple(0.8);
      }
    }
  }

  async function loadInitialWishes() {
    try {
      const res = await fetch('/api/wishes', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !Array.isArray(data.wishes)) throw new Error('Invalid response');

      storageMode = 'online';
      mergeIncomingWishes(data.wishes, false);
    } catch {
      storageMode = 'local-fallback';
      const localList = readLocalFallback();
      mergeIncomingWishes(localList, false);
    }
    updateCountUI();
  }

  async function pollNewWishes() {
    if (storageMode !== 'online' || document.hidden) return;
    try {
      const res = await fetch(`/api/wishes?since=${latestCreatedAt}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.wishes) && data.wishes.length > 0) {
        mergeIncomingWishes(data.wishes, true);
      }
    } catch {
      // 网络波动静默重试
    }
  }

  async function submitWish({ text, author, theme }) {
    if (storageMode === 'online') {
      const res = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, author, theme })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '发送失败，请稍后重试');
      }
      return data.wish;
    }

    const localWish = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      author: author || '一位好友',
      theme,
      createdAt: Date.now()
    };
    const next = [...allWishes, localWish];
    saveLocalFallback(next);
    return localWish;
  }

  // ==================== 金边拍立得祝福相册 ====================
  function renderPolaroidAt(index) {
    if (allWishes.length === 0) return;
    polaroidCurrentIdx = (index + allWishes.length) % allWishes.length;
    const w = allWishes[polaroidCurrentIdx];
    polaroidSky.dataset.theme = w.theme || 'gold';
    polaroidText.textContent = `“${w.text}”`;
    polaroidAuthor.textContent = `— ${w.author || '一位好友'}`;
    polaroidTime.textContent = formatWishTime(w.createdAt);
    polaroidIndex.textContent = `${polaroidCurrentIdx + 1} / ${allWishes.length}`;
  }

  function openPolaroidForWish(wish) {
    const idx = allWishes.findIndex((item) => item.id === wish.id);
    renderPolaroidAt(idx >= 0 ? idx : allWishes.length - 1);
    openModal(polaroidModal);
  }

  polaroidPrevBtn.addEventListener('click', () => renderPolaroidAt(polaroidCurrentIdx - 1));
  polaroidNextBtn.addEventListener('click', () => renderPolaroidAt(polaroidCurrentIdx + 1));

  // ==================== 1080×1920 高清 9:16 朋友圈纪念海报合成器 ====================
  function wrapPosterText(ctx, text, maxWidth) {
    const chars = Array.from(text);
    const lines = [];
    let current = '';
    for (let i = 0; i < chars.length; i++) {
      const test = current + chars[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = chars[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, 3);
  }

  function generatePosterDataUrl() {
    const W = 1080;
    const H = 1920;
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const ctx = off.getContext('2d');

    // 1. 居中裁切实时 3D 圣诞树画布铺满 9:16 海报底图
    const srcW = treeCanvas.width;
    const srcH = treeCanvas.height;
    const srcRatio = srcW / srcH;
    const dstRatio = W / H;

    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcRatio > dstRatio) {
      sw = srcH * dstRatio;
      sx = (srcW - sw) * 0.5;
    } else {
      sh = srcW / dstRatio;
      sy = (srcH - sh) * 0.5;
    }
    ctx.drawImage(treeCanvas, sx, sy, sw, sh, 0, 0, W, H);

    // 2. 底部柔暗渐层衬托文字清晰度
    const bottomFade = ctx.createLinearGradient(0, H * 0.62, 0, H);
    bottomFade.addColorStop(0, 'rgba(2, 7, 20, 0)');
    bottomFade.addColorStop(0.55, 'rgba(2, 7, 20, 0.58)');
    bottomFade.addColorStop(1, 'rgba(2, 7, 20, 0.94)');
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, H * 0.62, W, H * 0.38);

    // 3. 精致双层星光细边框
    ctx.strokeStyle = 'rgba(255, 232, 175, 0.36)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    // 4. 顶部小字与日期印记
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.font = '500 28px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('✦  2026 CHRISTMAS NIGHT  ✦', W * 0.5, 118);

    // 5. 花体主标题 "Merry Christmas"
    const titleGrad = ctx.createLinearGradient(W * 0.2, 1340, W * 0.8, 1420);
    titleGrad.addColorStop(0, '#e0f2fe');
    titleGrad.addColorStop(0.35, '#ffffff');
    titleGrad.addColorStop(0.7, '#ffd67a');
    titleGrad.addColorStop(1, '#fff8dc');

    ctx.save();
    ctx.font = 'italic 400 104px "Snell Roundhand", "Brush Script MT", "Segoe Script", Georgia, cursive';
    ctx.shadowColor = 'rgba(186, 230, 253, 0.55)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = titleGrad;
    ctx.fillText(CONFIG.title || 'Merry Christmas', W * 0.5, 1405);
    ctx.restore();

    if (CONFIG.hostSignature) {
      ctx.fillStyle = 'rgba(255, 232, 175, 0.84)';
      ctx.font = '400 30px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(CONFIG.hostSignature, W * 0.5, 1465);
    }

    // 6. 底部毛玻璃风格专属祝福卡片（优先展示自己刚发的，否则展示最新一条）
    const featured = myLastSubmittedWish || allWishes[allWishes.length - 1] || FALLBACK_SEEDS[0];
    const cardX = 96;
    const cardY = 1510;
    const cardW = W - 192;
    const cardH = 250;

    ctx.fillStyle = 'rgba(9, 22, 46, 0.68)';
    ctx.strokeStyle = 'rgba(255, 224, 155, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cardX, cardY, cardW, cardH, 28);
    else ctx.rect(cardX, cardY, cardW, cardH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fffdf8';
    ctx.font = '400 38px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const lines = wrapPosterText(ctx, `“${featured.text}”`, cardW - 96);
    const startY = cardY + (lines.length === 1 ? 112 : lines.length === 2 ? 94 : 78);
    lines.forEach((line, idx) => {
      ctx.fillText(line, W * 0.5, startY + idx * 54);
    });

    ctx.fillStyle = 'rgba(255, 224, 155, 0.88)';
    ctx.font = '400 28px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`— ${featured.author || '一位好友'} · 已点亮 ${allWishes.length} 份圣诞祝福`, W * 0.5, cardY + cardH - 36);

    // 7. 底部极轻页脚
    ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.font = '400 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('愿今夜星光与漫天飞雪，伴你岁岁平安喜乐 ✨', W * 0.5, 1832);

    return off.toDataURL('image/png');
  }

  // ==================== 交互与弹窗控制 ====================
  let selectedTheme = 'gold';

  function openModal(modal) {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  try {
    const savedAuthor = localStorage.getItem(AUTHOR_STORAGE_KEY);
    if (savedAuthor) authorInput.value = savedAuthor;
  } catch {
    // 忽略
  }

  // 右上角：重播开场
  replayBtn.addEventListener('click', () => {
    treeScene.replayOpening();
    showToast('✨ 正在重播星光生长开场动画', 2000);
  });

  // 右侧栏 1：合拢圣诞树 ⇄ 漫天银河星云
  nebulaBtn.addEventListener('click', () => {
    const isNebula = treeScene.toggleNebula();
    musicBox.playWishChime();
    showToast(isNebula ? '🌌 已散开成漫天银河星云，点挂牌可看祝福' : '🎄 万千星尘已聚拢回圣诞树', 2400);
  });

  // 右侧栏 2：夜空燃放流光烟花
  fireworkBtn.addEventListener('click', () => {
    treeScene.launchFireworks(3);
    treeScene.spawnLakeRipple(0.9);
    musicBox.playWishChime();
    showToast('🎆 圣诞夜空烟花已绽放', 1800);
  });

  // 右侧栏 3：三套高级氛围主题一键切换
  themeBtn.addEventListener('click', () => {
    currentThemeIndex = (currentThemeIndex + 1) % THEME_ORDER.length;
    const next = THEME_ORDER[currentThemeIndex];
    document.body.dataset.sceneTheme = next.key;
    themeLabel.textContent = next.label;
    treeScene.setTheme(next.key);
    showToast(`🎨 已切换「${next.fullName}」主题`, 1800);
  });

  // 右侧栏 4：一键生成 9:16 朋友圈纪念海报
  posterBtn.addEventListener('click', () => {
    try {
      const dataUrl = generatePosterDataUrl();
      posterImg.src = dataUrl;
      posterDownloadLink.href = dataUrl;
      openModal(posterModal);
    } catch {
      showToast('生成海报失败，请稍后重试');
    }
  });

  openComposerBtn.addEventListener('click', () => {
    openModal(composerModal);
    setTimeout(() => wishInput.focus(), 180);
  });

  openBookBtn.addEventListener('click', () => {
    renderWishBook();
    openModal(bookModal);
  });

  bookWriteBtn.addEventListener('click', () => {
    closeModal(bookModal);
    openModal(composerModal);
    setTimeout(() => wishInput.focus(), 180);
  });

  document.querySelectorAll('[data-close="composer"]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(composerModal));
  });
  document.querySelectorAll('[data-close="book"]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(bookModal));
  });
  document.querySelectorAll('[data-close="polaroid"]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(polaroidModal));
  });
  document.querySelectorAll('[data-close="poster"]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(posterModal));
  });

  [composerModal, bookModal, polaroidModal, posterModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(composerModal);
      closeModal(bookModal);
      closeModal(polaroidModal);
      closeModal(posterModal);
    }
  });

  wishInput.addEventListener('input', () => {
    charCount.textContent = `${wishInput.value.length} / 60`;
  });

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      wishInput.value = chip.dataset.text || '';
      charCount.textContent = `${wishInput.value.length} / 60`;
      wishInput.focus();
    });
  });

  document.querySelectorAll('.theme-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('.theme-dot').forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
      selectedTheme = dot.dataset.theme || 'gold';
    });
  });

  wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = wishInput.value.replace(/[\r\n]+/g, ' ').trim();
    const author = authorInput.value.trim();

    if (!text) {
      showToast('先写一句暖心的圣诞祝福吧 ✨');
      wishInput.focus();
      return;
    }

    submitWishBtn.disabled = true;
    try {
      const created = await submitWish({ text, author, theme: selectedTheme });
      myLastSubmittedWish = created;
      if (author) {
        try {
          localStorage.setItem(AUTHOR_STORAGE_KEY, author);
        } catch {
          // 忽略
        }
      }

      closeModal(composerModal);
      wishInput.value = '';
      charCount.textContent = '0 / 60';

      if (stageEl.classList.contains('is-pure-mode')) {
        setPureMode(false);
      }

      mergeIncomingWishes([created], false);
      treeScene.launchWishStar(created.theme);
      musicBox.playWishChime();

      setTimeout(() => {
        danmaku.enqueuePriority(created, true);
      }, 360);

      showToast('你的祝福已挂上枝头并飘上星空 ✨', 2800);
    } catch (err) {
      showToast(err.message || '发送失败，请稍后重试');
    } finally {
      submitWishBtn.disabled = false;
    }
  });

  // ==================== 音乐盒与纯净观树模式切换 ====================
  musicBtn.addEventListener('click', async () => {
    const playing = await musicBox.toggle();
    if (playing) {
      const { songName } = musicBox.getState();
      showToast(`🎵 八音盒已开启 · ${songName}`, 2400);
    } else {
      showToast('音乐已暂停', 1600);
    }
  });

  document.addEventListener(
    'WeixinJSBridgeReady',
    () => {
      musicBox.start().catch(() => {});
    },
    false
  );

  function setPureMode(pure) {
    stageEl.classList.toggle('is-pure-mode', pure);
    danmaku.setHidden(pure);
    const openIcon = toggleDanmakuBtn.querySelector('.icon-eye-open');
    const offIcon = toggleDanmakuBtn.querySelector('.icon-eye-off');
    if (openIcon) openIcon.hidden = pure;
    if (offIcon) offIcon.hidden = !pure;
  }

  toggleDanmakuBtn.addEventListener('click', () => {
    const nextPure = !stageEl.classList.contains('is-pure-mode');
    setPureMode(nextPure);
    showToast(nextPure ? '已切换纯净观树模式，适合直接截图 📸' : '已恢复全部互动与滚动祝福', 2000);
  });

  // ==================== 启动加载与增量轮询 ====================
  loadInitialWishes();
  setInterval(pollNewWishes, CONFIG.pollIntervalMs);
})();
