/**
 * Vercel Serverless Function — /api/health
 */

module.exports = async (req, res) => {
  const hasKv = Boolean(
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
  );
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    storage: hasKv ? 'upstash-kv' : 'memory-fallback',
    serverTime: Date.now()
  });
};
