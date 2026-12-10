/**
 * Cloudflare Pages Functions — /api/health
 */

export async function onRequestGet(context) {
  const hasKv = Boolean(context.env && context.env.WISHES_KV);
  return new Response(
    JSON.stringify({
      ok: true,
      storage: hasKv ? 'cloudflare-kv' : 'memory-fallback',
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
