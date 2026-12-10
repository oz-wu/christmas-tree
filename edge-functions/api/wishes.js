/**
 * 腾讯云 EdgeOne Pages Edge Functions — /api/wishes
 * 存储优先级：
 * 1. 已绑定 EdgeOne KV (WISHES_KV) -> 直接读写 EdgeOne KV
 * 2. 未开通 EdgeOne KV 时 -> 透明桥接至已上线的 Cloudflare KV 永久后端，零等待审核实现全员实时互通
 * 3. 上游不可达时 -> 优雅降级至内存态保证页面永不报错
 */

const KV_KEY = 'christmas_wishes_v1';
const CLOUDFLARE_BACKEND = 'https://christmas-tree.1569685114.workers.dev';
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

function resolveKv(context) {
  if (context && context.env && context.env.WISHES_KV) {
    return context.env.WISHES_KV;
  }
  if (typeof globalThis !== 'undefined' && globalThis.WISHES_KV) {
    return globalThis.WISHES_KV;
  }
  return null;
}

function getUpstreamBase(context) {
  const custom = context && context.env && context.env.UPSTREAM_API_BASE;
  return (custom || CLOUDFLARE_BACKEND).replace(/\/$/, '');
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

async function proxyToCloudflare(context, method, queryStr, rawBody) {
  const upstreamUrl = `${getUpstreamBase(context)}/api/wishes${queryStr || ''}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(upstreamUrl, {
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
      body: method === 'POST' ? rawBody : undefined,
      signal: controller.signal
    });
    const text = await res.text();
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object') {
      parsed.storage = `edgeone-bridge->${parsed.storage || 'cloudflare-kv'}`;
    }
    return jsonResponse(parsed, res.status);
  } finally {
    clearTimeout(timer);
  }
}

async function loadFromEdgeKv(kv) {
  const raw = await kv.get(KV_KEY);
  if (raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // 解析异常时回退种子
    }
  }
  await kv.put(KV_KEY, JSON.stringify(SEED_WISHES));
  return [...SEED_WISHES];
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const since = Number(url.searchParams.get('since') || 0);
  const kv = resolveKv(context);

  if (kv) {
    const allWishes = await loadFromEdgeKv(kv);
    const wishes = since > 0
      ? allWishes.filter((item) => Number(item.createdAt) > since)
      : allWishes;
    return jsonResponse({
      ok: true,
      storage: 'edgeone-kv',
      total: allWishes.length,
      wishes,
      serverTime: Date.now()
    });
  }

  // 透明桥接至已开通的 Cloudflare KV 云数据库
  try {
    return await proxyToCloudflare(context, 'GET', url.search, null);
  } catch {
    const wishes = since > 0
      ? memoryFallback.filter((item) => Number(item.createdAt) > since)
      : memoryFallback;
    return jsonResponse({
      ok: true,
      storage: 'memory-fallback',
      total: memoryFallback.length,
      wishes,
      serverTime: Date.now()
    });
  }
}

export async function onRequestPost(context) {
  let rawText;
  let body;
  try {
    rawText = await context.request.text();
    body = JSON.parse(rawText || '{}');
  } catch {
    return jsonResponse({ ok: false, error: '请求格式不正确' }, 400);
  }

  const text = cleanText(body && body.text, MAX_TEXT_LENGTH);
  if (!text) {
    return jsonResponse({ ok: false, error: '请先写下一句暖心的圣诞祝福吧' }, 400);
  }

  const author = cleanText(body && body.author, MAX_AUTHOR_LENGTH) || '一位好友';
  const theme = ALLOWED_THEMES.has(body && body.theme) ? body.theme : 'gold';
  const kv = resolveKv(context);

  if (kv) {
    const wish = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      author,
      theme,
      createdAt: Date.now()
    };
    const current = await loadFromEdgeKv(kv);
    current.push(wish);
    const trimmed = current.slice(-MAX_WISHES);
    await kv.put(KV_KEY, JSON.stringify(trimmed));
    return jsonResponse(
      { ok: true, storage: 'edgeone-kv', wish, total: trimmed.length },
      201
    );
  }

  // 透明桥接写入 Cloudflare KV 云数据库
  try {
    return await proxyToCloudflare(
      context,
      'POST',
      '',
      JSON.stringify({ text, author, theme })
    );
  } catch {
    const wish = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      author,
      theme,
      createdAt: Date.now()
    };
    memoryFallback.push(wish);
    memoryFallback = memoryFallback.slice(-MAX_WISHES);
    return jsonResponse(
      { ok: true, storage: 'memory-fallback', wish, total: memoryFallback.length },
      201
    );
  }
}
