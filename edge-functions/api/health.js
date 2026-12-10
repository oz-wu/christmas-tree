/**
 * 腾讯云 EdgeOne Pages Edge Functions — /api/health
 */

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
  const hasKv = Boolean(resolveKv(context));
  return new Response(
    JSON.stringify({
      ok: true,
      storage: hasKv ? 'edgeone-kv' : 'memory-fallback',
      serverTime: Date.now()
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
}
