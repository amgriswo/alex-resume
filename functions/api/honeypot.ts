import type { PagesFunction } from '@cloudflare/workers-types'

interface Env {
  BOT_LOG: KVNamespace
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  const ua = request.headers.get('User-Agent') ?? ''
  const ref = url.searchParams.get('ref') ?? 'unknown'
  const country = request.headers.get('CF-IPCountry') ?? 'unknown'

  const entry = {
    ts: new Date().toISOString(),
    ip,
    ua,
    ref,
    country,
    path: url.pathname,
    method: request.method,
    headers: {
      accept: request.headers.get('Accept'),
      'accept-language': request.headers.get('Accept-Language'),
      referer: request.headers.get('Referer'),
    },
  }

  // Log to KV — key includes timestamp for easy chronological listing
  try {
    const logKey = `honeypot:${Date.now()}:${ip.replace(/[:/]/g, '-')}`
    await env.BOT_LOG.put(logKey, JSON.stringify(entry), {
      expirationTtl: 60 * 60 * 24 * 30, // 30-day retention
    })
  } catch (e) {
    console.error('[honeypot] KV write failed:', e)
  }

  // Always return 200 with a plausible-looking response
  // (returning 404 or 403 tells the bot it was detected)
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  })
}
