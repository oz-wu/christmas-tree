/**
 * Vercel Serverless Function — /api/wishes
 * 零依赖，自动支持 Upstash Redis / Vercel KV（配置 KV_REST_API_URL & KV_REST_API_TOKEN 即可持久化）
 */

const REDIS_KEY = 'christmas_wishes_v1';
const MAX_WISHES = 300;
const MAX_TEXT_LENGTH = 60;
const MAX_AUTHOR_LENGTH = 16;
const ALLOWED_THEMES = new Set(['gold', 'snow', 'crimson', 'ice']);

const SEED_WISHES = [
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
  },
  {
    id: 'seed-6',
    text: '祝你被爱包围，眼中有光，心中有暖，圣诞节快乐！',
    author: '麋鹿快递',
    theme: 'snow',
    createdAt: 1766592300000
  }
];

let memoryFallback = [...SEED_WISHES];

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ''), token };
  }
  return null;
}

async function redisCommand(config, command) {
  const res = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(command)
  });
  if (!res.ok) {
    throw new Error(`Redis REST error: ${res.status}`);
  }
  return res.json();
}

async function loadWishes() {
  const cfg = getRedisConfig();
  if (!cfg) {
    return { wishes: memoryFallback, storage: 'memory-fallback' };
  }
  try {
    const data = await redisCommand(cfg, ['GET', REDIS_KEY]);
    if (data && data.result) {
      const parsed = JSON.parse(data.result);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { wishes: parsed, storage: 'upstash-kv' };
      }
    }
    await redisCommand(cfg, ['SET', REDIS_KEY, JSON.stringify(SEED_WISHES)]);
    return { wishes: [...SEED_WISHES], storage: 'upstash-kv' };
  } catch (err) {
    console.error('KV 读取失败，回退内存:', err.message);
    return { wishes: memoryFallback, storage: 'memory-fallback' };
  }
}

async function persistWishes(wishes) {
  const trimmed = wishes.slice(-MAX_WISHES);
  const cfg = getRedisConfig();
  if (!cfg) {
    memoryFallback = trimmed;
    return { wishes: trimmed, storage: 'memory-fallback' };
  }
  try {
    await redisCommand(cfg, ['SET', REDIS_KEY, JSON.stringify(trimmed)]);
    return { wishes: trimmed, storage: 'upstash-kv' };
  } catch (err) {
    console.error('KV 写入失败，回退内存:', err.message);
    memoryFallback = trimmed;
    return { wishes: trimmed, storage: 'memory-fallback' };
  }
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    const since = Number((req.query && req.query.since) || 0);
    const { wishes: allWishes, storage } = await loadWishes();
    const wishes = since > 0
      ? allWishes.filter((item) => Number(item.createdAt) > since)
      : allWishes;

    res.status(200).json({
      ok: true,
      storage,
      total: allWishes.length,
      wishes,
      serverTime: Date.now()
    });
    return;
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const text = cleanText(body.text, MAX_TEXT_LENGTH);
    if (!text) {
      res.status(400).json({ ok: false, error: '请先写下一句暖心的圣诞祝福吧' });
      return;
    }

    const author = cleanText(body.author, MAX_AUTHOR_LENGTH) || '一位好友';
    const theme = ALLOWED_THEMES.has(body.theme) ? body.theme : 'gold';

    const wish = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      author,
      theme,
      createdAt: Date.now()
    };

    const { wishes } = await loadWishes();
    wishes.push(wish);
    const saved = await persistWishes(wishes);

    res.status(201).json({
      ok: true,
      storage: saved.storage,
      wish,
      total: saved.wishes.length
    });
    return;
  }

  res.status(405).json({ ok: false, error: 'Method Not Allowed' });
};
