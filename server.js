/**
 * 零依赖本地预览与独立部署服务端
 * - 静态托管 public/ 目录
 * - 提供 /api/wishes 全员共享祝福接口（持久化至 data/wishes.json）
 * - 自动输出本机与局域网访问地址，方便手机连同一 Wi-Fi 直接体验
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const WISHES_FILE = path.join(DATA_DIR, 'wishes.json');
const SEED_FILE = path.join(DATA_DIR, 'seed-wishes.json');

const MAX_WISHES = 300;
const MAX_TEXT_LENGTH = 60;
const MAX_AUTHOR_LENGTH = 16;
const ALLOWED_THEMES = new Set(['gold', 'snow', 'crimson', 'ice']);
const RATE_LIMIT_WINDOW_MS = 10 * 1000;
const RATE_LIMIT_MAX = 3;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

// 简易内存限流表（按客户端 IP）
const rateBuckets = new Map();

function ensureWishesFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WISHES_FILE)) {
    let seed = [];
    if (fs.existsSync(SEED_FILE)) {
      try {
        seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
      } catch (err) {
        console.warn('读取种子祝福失败，将使用空列表初始化:', err.message);
      }
    }
    fs.writeFileSync(WISHES_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

function readWishes() {
  ensureWishesFile();
  try {
    const raw = fs.readFileSync(WISHES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('读取 wishes.json 失败:', err.message);
    return [];
  }
}

function saveWishes(wishes) {
  ensureWishesFile();
  const trimmed = wishes.slice(-MAX_WISHES);
  const tmpFile = `${WISHES_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(trimmed, null, 2), 'utf8');
  fs.renameSync(tmpFile, WISHES_FILE);
  return trimmed;
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function checkRateLimit(ip) {
  const now = Date.now();
  const history = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (history.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, history);
    return false;
  }
  history.push(now);
  rateBuckets.set(ip, history);
  // 定期清理过期记录防止内存增长
  if (rateBuckets.size > 2000) {
    for (const [key, list] of rateBuckets.entries()) {
      const valid = list.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, valid);
    }
  }
  return true;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 16 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function serveStatic(req, res, urlPath) {
  let relativePath = decodeURIComponent(urlPath.split('?')[0]);
  if (relativePath === '/' || relativePath === '') {
    relativePath = '/index.html';
  }
  const normalized = path.normalize(relativePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, normalized);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      // 单页回退到 index.html（不含 /api）
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallback, (readErr, data) => {
        if (readErr) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not Found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
      });
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    };

    res.writeHead(200, headers);
    fs.createReadStream(fullPath).pipe(res);
  });
}

async function handleApi(req, res, parsedUrl) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (parsedUrl.pathname === '/api/health' && req.method === 'GET') {
    const wishes = readWishes();
    sendJson(res, 200, {
      ok: true,
      storage: 'local-json',
      total: wishes.length,
      serverTime: Date.now()
    });
    return;
  }

  if (parsedUrl.pathname === '/api/wishes' && req.method === 'GET') {
    const since = Number(parsedUrl.searchParams.get('since') || 0);
    const allWishes = readWishes();
    const wishes = since > 0
      ? allWishes.filter((item) => Number(item.createdAt) > since)
      : allWishes;

    sendJson(res, 200, {
      ok: true,
      storage: 'local-json',
      total: allWishes.length,
      wishes,
      serverTime: Date.now()
    });
    return;
  }

  if (parsedUrl.pathname === '/api/wishes' && req.method === 'POST') {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      sendJson(res, 429, {
        ok: false,
        error: '发祝福太快啦，请稍等几秒再试 ✨'
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const code = err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJson(res, code, { ok: false, error: '请求格式不正确' });
      return;
    }

    const text = cleanText(body.text, MAX_TEXT_LENGTH);
    if (!text) {
      sendJson(res, 400, { ok: false, error: '请先写下一句暖心的圣诞祝福吧' });
      return;
    }

    const author = cleanText(body.author, MAX_AUTHOR_LENGTH) || '一位好友';
    const theme = ALLOWED_THEMES.has(body.theme) ? body.theme : 'gold';

    const wish = {
      id: `w-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      text,
      author,
      theme,
      createdAt: Date.now()
    };

    const current = readWishes();
    current.push(wish);
    const saved = saveWishes(current);

    sendJson(res, 201, {
      ok: true,
      storage: 'local-json',
      wish,
      total: saved.length
    });
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Not Found' });
}

function getLanAddresses() {
  const results = [];
  const interfaces = os.networkInterfaces();
  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const item of list) {
      if (item.family === 'IPv4' && !item.internal) {
        results.push(item.address);
      }
    }
  }
  return results;
}

ensureWishesFile();

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (parsedUrl.pathname.startsWith('/api/')) {
      await handleApi(req, res, parsedUrl);
      return;
    }
    serveStatic(req, res, parsedUrl.pathname);
  } catch (err) {
    console.error('服务器处理异常:', err);
    sendJson(res, 500, { ok: false, error: '服务器开小差了，请稍后再试' });
  }
});

server.listen(PORT, HOST, () => {
  console.log('\n🎄 梦幻 3D 粒子流光圣诞树已启动！');
  console.log(`   本机预览: http://localhost:${PORT}`);
  const lanIps = getLanAddresses();
  if (lanIps.length > 0) {
    console.log(`   手机同 Wi-Fi 预览: http://${lanIps[0]}:${PORT}`);
  }
  console.log(`   祝福持久化文件: ${WISHES_FILE}\n`);
});
