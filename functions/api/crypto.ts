import type { PagesFunction } from '@cloudflare/workers-types'

interface Env { RATE_LIMIT: KVNamespace }

const COINS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  XRP: 'ripple',
  DOGE: 'dogecoin',
}

export const onRequestGet: PagesFunction<Env> = async () => {
  try {
    const res = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD')
    if (!res.ok) throw new Error('Coinbase unavailable')

    const data = (await res.json() as any).data.rates

    const output: Record<string, { usd: number; usd_24h_change: number }> = {}
    for (const [symbol, id] of Object.entries(COINS)) {
      if (data[symbol]) {
        output[id] = {
          usd: parseFloat((1 / parseFloat(data[symbol])).toFixed(2)),
          usd_24h_change: 0,
        }
      }
    }

    return new Response(JSON.stringify(output), {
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
