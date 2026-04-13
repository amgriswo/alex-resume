import type { PagesFunction } from '@cloudflare/workers-types'

interface Env {
  RATE_LIMIT: KVNamespace
  BOT_LOG: KVNamespace
}

// Known scrapers and headless browser signatures
const BOT_UA_PATTERNS = [
  /python-requests/i, /urllib/i, /scrapy/i, /curl\//i, /wget\//i,
  /go-http-client/i, /axios\//i, /node-fetch/i, /got\//i, /undici/i,
  /httpx/i, /aiohttp/i, /requests\//i, /mechanize/i, /httrack/i,
  /libwww/i, /lwp-/i, /okhttp/i, /java\//i,
  /headlesschrome/i, /phantomjs/i, /slimerjs/i,
  /selenium/i, /webdriver/i, /puppeteer/i, /playwright/i,
]

// Paths that should never be called by real browsers (beyond their purpose)
const HONEYPOT_PATHS = ['/api/honeypot']

// How many API requests per IP per minute before throttling
const RATE_LIMIT_RPM = 20

function isBot(ua: string): boolean {
  for (const pattern of BOT_UA_PATTERNS) {
    if (pattern.test(ua)) return true
  }
  // Empty user-agent is suspicious
  if (!ua || ua.length < 10) return true
  return false
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, next } = context
  const url = new URL(request.url)
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  const ua = request.headers.get('User-Agent') ?? ''
  const isApiRoute = url.pathname.startsWith('/api/')

  // === 1. Cloudflare Bot Score ===
  // CF-Bot-Management header is available on Pro+ plans
  const botScore = parseInt(request.headers.get('cf-bot-management-score') ?? '100')
  if (botScore < 30 && isApiRoute) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // === 2. User-Agent check (API routes only) ===
  if (isApiRoute && !HONEYPOT_PATHS.includes(url.pathname) && isBot(ua)) {
    // Log it
    try {
      const logKey = `botlog:ua:${Date.now()}:${ip.replace(/:/g, '-')}`
      await env.BOT_LOG.put(logKey, JSON.stringify({ ip, ua, path: url.pathname, ts: new Date().toISOString() }), {
        expirationTtl: 60 * 60 * 24 * 7, // 7 days
      })
    } catch { /* Non-fatal */ }

    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // === 3. Rate limiting (API routes only, excluding honeypot) ===
  if (isApiRoute && !HONEYPOT_PATHS.includes(url.pathname)) {
    const window = Math.floor(Date.now() / 60_000) // 1-minute window
    const key = `rl:${ip}:${window}`
    try {
      const raw = await env.RATE_LIMIT.get(key)
      const count = raw ? parseInt(raw) : 0
      if (count >= RATE_LIMIT_RPM) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Try again in a minute.' }), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '60',
            'X-RateLimit-Limit': String(RATE_LIMIT_RPM),
            'X-RateLimit-Remaining': '0',
          },
        })
      }
      await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 120 })
    } catch {
      // KV unavailable — allow through, log to console
      console.error('[middleware] KV unavailable for rate limiting')
    }
  }

  // === 4. Proceed ===
  const response = await next()

  // === 5. Strip server fingerprinting headers ===
  const cleaned = new Response(response.body, response)
  cleaned.headers.delete('Server')
  cleaned.headers.delete('X-Powered-By')
  cleaned.headers.delete('X-Amz-Cf-Id')
  cleaned.headers.set('X-Content-Type-Options', 'nosniff')
  cleaned.headers.set('X-Frame-Options', 'DENY')

  return cleaned
}
