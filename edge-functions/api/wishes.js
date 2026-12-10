/**
 * 腾讯云 EdgeOne Pages Edge Functions — /api/wishes
 * 同时兼容 context.env.WISHES_KV 与全局绑定 globalThis.WISHES_KV
 */

const KV_KEY = 'christmas_wishes_v1';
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

async function loadWishes(context) {
  const kv = resolveKv(context);
  if (kv) {
    const raw = await kv.get(KV_KEY);
    if (raw) {
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { wishes: parsed, storage: 'edgeone-kv' };
        }
      } catch {
        // 解析异常时回退种子
      }
    }
    await kv.put(KV_KEY, JSON.stringify(SEED_WISHES));
    return { wishes: [...SEED_WISHES], storage: 'edgeone-kv' };
  }
  return { wishes: memoryFallback, storage: 'memory-fallback' };
}

async function persistWishes(context, wishes) {
  const trimmed = wishes.slice(-MAX_WISHES);
  const kv = resolveKv(context);
  if (kv) {
    await kv.put(KV_KEY, JSON.stringify(trimmed));
    return { wishes: trimmed, storage: 'edgeone-kv' };
  }
  memoryFallback = trimmed;
  return { wishes: trimmed, storage: 'memory-fallback' };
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
  const { wishes: allWishes, storage } = await loadWishes(context);
  const wishes = since > 0
    ? allWishes.filter((item) => Number(item.createdAt) > since)
    : allWishes;

  return jsonResponse({
    ok: true,
    storage,
    total: allWishes.length,
    wishes,
    serverTime: Date.now()
  });
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: '请求格式不正确' }, 400);
  }

  const text = cleanText(body && body.text, MAX_TEXT_LENGTH);
  if (!text) {
    return jsonResponse({ ok: false, error: '请先写下一句暖心的圣诞祝福吧' }, 400);
  }

  const author = cleanText(body && body.author, MAX_AUTHOR_LENGTH) || '一位好友';
  const theme = ALLOWED_THEMES.has(body && body.theme) ? body.theme : 'gold';

  const wish = {
    id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text,
    author,
    theme,
    createdAt: Date.now()
  };

  const { wishes } = await loadWishes(context);
  wishes.push(wish);
  const saved = await persistWishes(context, wishes);

  return jsonResponse(
    {
      ok: true,
      storage: saved.storage,
      wish,
      total: saved.wishes.length
    },
    201
  );
}
