/**
 * 腾讯云 EdgeOne Pages Edge Functions — /api/health
 */

const CLOUDFLARE_BACKEND = 'https://christmas-tree.1569685114.workers.dev';

function resolveKv(context) {
  if (context && context.env && context.env.WISHES_KV) {
    return context.env.WISHES_KV;
  }
  if (typeof globalThis !== 'undefined' && globalThis.WISHES_KV) {
    return globalThis.WISHES_KV;
  }
  return null;
}

export async function onRequestGet(context) {
  if (resolveKv(context)) {
    return new Response(
      JSON.stringify({ ok: true, storage: 'edgeone-kv', serverTime: Date.now() }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      }
    );
  }

  const base = ((context && context.env && context.env.UPSTREAM_API_BASE) || CLOUDFLARE_BACKEND).replace(/\/$/, '');
  try {
    const res = await fetch(`${base}/api/health`);
    const data = await res.json();
    return new Response(
      JSON.stringify({
        ok: Boolean(data && data.ok),
        storage: `edgeone-bridge->${(data && data.storage) || 'cloudflare-kv'}`,
        serverTime: Date.now()
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: true, storage: 'memory-fallback', serverTime: Date.now() }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      }
    );
  }
}
