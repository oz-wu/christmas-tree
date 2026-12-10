/**
 * Cloudflare Workers 统一入口：
 * - 托管 public/ 静态资源（极光 3D 粒子圣诞树）
 * - 提供 /api/wishes 与 /api/health 接口，直连 Cloudflare KV (WISHES_KV) 实现全员实时祝福持久化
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

async function loadWishes(env) {
  if (env && env.WISHES_KV) {
    const raw = await env.WISHES_KV.get(KV_KEY, 'json');
    if (Array.isArray(raw) && raw.length > 0) {
      return { wishes: raw, storage: 'cloudflare-kv' };
    }
    await env.WISHES_KV.put(KV_KEY, JSON.stringify(SEED_WISHES));
    return { wishes: [...SEED_WISHES], storage: 'cloudflare-kv' };
  }
  return { wishes: memoryFallback, storage: 'memory-fallback' };
}

async function persistWishes(env, wishes) {
  const trimmed = wishes.slice(-MAX_WISHES);
  if (env && env.WISHES_KV) {
    await env.WISHES_KV.put(KV_KEY, JSON.stringify(trimmed));
    return { wishes: trimmed, storage: 'cloudflare-kv' };
  }
  memoryFallback = trimmed;
  return { wishes: trimmed, storage: 'memory-fallback' };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          }
        });
      }

      if (url.pathname === '/api/health' && request.method === 'GET') {
        const hasKv = Boolean(env && env.WISHES_KV);
        return jsonResponse({
          ok: true,
          storage: hasKv ? 'cloudflare-kv' : 'memory-fallback',
          serverTime: Date.now()
        });
      }

      if (url.pathname === '/api/wishes' && request.method === 'GET') {
        const since = Number(url.searchParams.get('since') || 0);
        const { wishes: allWishes, storage } = await loadWishes(env);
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

      if (url.pathname === '/api/wishes' && request.method === 'POST') {
        let body;
        try {
          body = await request.json();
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

        const { wishes } = await loadWishes(env);
        wishes.push(wish);
        const saved = await persistWishes(env, wishes);

        console.log(JSON.stringify({ event: 'wish_created', id: wish.id, total: saved.wishes.length, storage: saved.storage }));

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

      return jsonResponse({ ok: false, error: 'Not Found' }, 404);
    }

    // 静态资源交由 Cloudflare Workers Static Assets 托管
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Assets binding not configured', { status: 500 });
  }
};
