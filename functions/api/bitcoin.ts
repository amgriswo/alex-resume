import type { PagesFunction } from '@cloudflare/workers-types'

interface Env {
  RATE_LIMIT: KVNamespace
}

export const onRequestGet: PagesFunction<Env> = async () => {
  try {
    const res = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD')
    if (!res.ok) throw new Error('Coinbase unavailable')

    const rates = (await res.json() as any).data.rates
    const price = parseFloat((1 / parseFloat(rates.BTC)).toFixed(2))

    return new Response(JSON.stringify({
      bitcoin: {
        usd: price,
        usd_24h_change: 0,
      }
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=30',
      },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Unavailable' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
