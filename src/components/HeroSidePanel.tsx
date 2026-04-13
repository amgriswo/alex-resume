import { useState, useEffect, useCallback } from 'react'
import { TrendingUp, TrendingDown, Waves, Plane, Quote, X, Wind, Copy, Check } from 'lucide-react'

// ─── Quotes ───────────────────────────────────────────────────────────────────

const QUOTES = [
  {
    text: "I'm drawn to industries that don't wait for permission to exist. Bitcoin, cloud computing, generative AI. The pattern is always the same, build what shouldn't work yet, then watch the rules catch up.",
    attr: 'On disruptive industries',
  },
  {
    text: "Some of my best programs were shipped on a Friday and defended on a Monday. The outcomes speak for themselves. I'll always bet on moving with conviction over waiting for consensus.",
    attr: 'On forgiveness over permission',
  },
  {
    text: "The next decade belongs to whoever can operate at the intersection of AI governance, enterprise trust, and speed. I want to build the team that's already there before it becomes a job requirement.",
    attr: "On where I'm headed",
  },
  {
    text: "The most interesting problems live at the edge of what is possible and what the business needs to do. I've spent 15 years learning how to close that gap.",
    attr: 'On pushing boundaries',
  },
  {
    text: "The power to capability dynamic is completely disrupted. Code is a commodity and AI is democratizing the ability to build at 10x.",
    attr: 'On AI & building',
  },
]

function QuotesCard() {
  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(true)

  const goTo = useCallback((i: number) => {
    setVisible(false)
    setTimeout(() => { setIdx(i); setVisible(true) }, 350)
  }, [])

  useEffect(() => {
    const t = setInterval(() => goTo((idx + 1) % QUOTES.length), 7000)
    return () => clearInterval(t)
  }, [idx, goTo])

  const q = QUOTES[idx]
  return (
    <div className="card p-6 md:p-7 border-l-2 border-[var(--cyan)] flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Quote size={12} className="text-[var(--cyan)] shrink-0" />
        <span className="font-mono text-[10px] text-[var(--cyan)] tracking-widest uppercase">Philosophy</span>
      </div>
      <p className="text-[15px] text-slate-300 leading-relaxed italic transition-opacity duration-300 min-h-[80px]"
        style={{ opacity: visible ? 1 : 0 }}>
        "{q.text}"
      </p>
      <p className="font-mono text-[11px] text-[var(--text-muted)]">— Alex · {q.attr}</p>
      <div className="flex gap-2 mt-0.5">
        {QUOTES.map((_, i) => (
          <button key={i} onClick={() => goTo(i)}
            className="w-2 h-2 rounded-full transition-all duration-300"
            style={{ background: i === idx ? 'var(--cyan)' : 'var(--base-600)' }} />
        ))}
      </div>
    </div>
  )
}

// ─── Crypto types ─────────────────────────────────────────────────────────────

interface CoinData { usd: number; usd_24h_change: number; usd_market_cap?: number }
interface CryptoMap { [key: string]: CoinData }

const COINS = [
  { id: 'bitcoin',   symbol: 'BTC', label: 'Bitcoin',  icon: '₿', color: '#f7931a' },
  { id: 'ethereum',  symbol: 'ETH', label: 'Ethereum', icon: 'Ξ', color: '#627eea' },
  { id: 'solana',    symbol: 'SOL', label: 'Solana',   icon: '◎', color: '#9945ff' },
  { id: 'ripple',    symbol: 'XRP', label: 'XRP',      icon: '✕', color: '#00aae4' },
  { id: 'dogecoin',  symbol: 'DOGE', label: 'Dogecoin', icon: 'Ð', color: '#c2a633' },
]

// ⚡ Replace with Alex's real BTC address
const BTC_ADDRESS = 'bc1q0ehgkcen7sj8r9qkcfnc4zwqxyneprfsedpvld'

// ─── Crypto Modal ─────────────────────────────────────────────────────────────

function CryptoModal({ onClose }: { onClose: () => void }) {
  const [prices, setPrices] = useState<CryptoMap | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCoin, setActiveCoin] = useState('bitcoin')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/crypto')
      .then(r => r.json())
      .then((d: CryptoMap) => { setPrices(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const coin = COINS.find(c => c.id === activeCoin)!
  const data = prices?.[activeCoin]
  const up = data && data.usd_24h_change >= 0

  const copyAddress = () => {
    navigator.clipboard.writeText(BTC_ADDRESS)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 card w-full max-w-md p-6" style={{ background: 'var(--base-800)' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-bold text-white text-lg">Crypto Prices</h3>
            <p className="font-mono text-xs text-[var(--text-muted)]">Live · Updates every 30s</p>
          </div>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-white transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        {/* Coin tabs */}
        <div className="flex gap-2 flex-wrap mb-5">
          {COINS.map(c => (
            <button key={c.id} onClick={() => setActiveCoin(c.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition-all duration-200 border"
              style={activeCoin === c.id
                ? { background: `${c.color}20`, borderColor: c.color, color: c.color }
                : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
              <span>{c.icon}</span>
              {c.symbol}
            </button>
          ))}
        </div>

        {/* Price display */}
        <div className="card p-5 mb-4" style={{ borderColor: `${coin.color}30`, background: `${coin.color}08` }}>
          {loading ? (
            <div className="animate-pulse">
              <div className="h-8 bg-[var(--base-600)] rounded w-40 mb-2" />
              <div className="h-4 bg-[var(--base-600)] rounded w-24" />
            </div>
          ) : data ? (
            <div>
              <div className="flex items-end gap-3 mb-2">
                <span className="font-display font-extrabold text-3xl text-white">
                  ${data.usd.toLocaleString('en-US', { maximumFractionDigits: coin.id === 'dogecoin' ? 4 : 0 })}
                </span>
                <span className={`flex items-center gap-1 font-mono text-sm mb-1 ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {Math.abs(data.usd_24h_change).toFixed(2)}% 24h
                </span>
              </div>
              <div className="font-mono text-xs text-[var(--text-muted)]">
                {coin.label} · {coin.symbol}/USD
                {data.usd_market_cap && (
                  <span className="ml-3">Mkt Cap: ${(data.usd_market_cap / 1e9).toFixed(1)}B</span>
                )}
              </div>
            </div>
          ) : (
            <span className="font-mono text-sm text-[var(--text-muted)]">Price unavailable</span>
          )}
        </div>

        {/* Pay in Bitcoin */}
        {activeCoin === 'bitcoin' && (
          <div className="card p-4">
            <p className="font-mono text-[10px] text-[var(--cyan)] tracking-widest uppercase mb-3">
              ₿ Send Bitcoin to Alex
            </p>
            <div className="flex gap-4 items-start">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=bitcoin:${BTC_ADDRESS}&bgcolor=0c1220&color=22d3ee`}
                alt="BTC QR"
                className="rounded border border-[var(--border)] shrink-0"
                width={90} height={90}
              />
              <div className="flex flex-col gap-2 min-w-0">
                <p className="font-mono text-[10px] text-[var(--text-muted)] break-all leading-relaxed">
                  {BTC_ADDRESS}
                </p>
                <button onClick={copyAddress}
                  className="flex items-center gap-1.5 font-mono text-xs text-[var(--cyan)] hover:text-white transition-colors w-fit">
                  {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                  {copied ? 'Copied!' : 'Copy address'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Surf types + helpers ─────────────────────────────────────────────────────

interface SurfCurrent {
  waveHeight: number; swellPeriod: number
  windSpeed: number; windGusts: number; windDir: string; windDeg: number
}
interface ForecastSlot { label: string; waveHeight: number; swellPeriod: number; windSpeed: number; windDir: string }
interface SurfData { location: string; current: SurfCurrent; forecast: ForecastSlot[] }

interface SpotTab {
  name: string
  lat: number | null
  lon: number | null
  label: string
}

const HOME_BREAK: SpotTab = { name: "Oceanside Pier", lat: 33.1955, lon: -117.3796, label: "Alex's home break" }

function waveLabel(h: number, p: number): { label: string; color: string } {
  if (h < 0.5)              return { label: 'Flat',   color: '#64748b' }
  if (p >= 12 && h >= 4)   return { label: 'Epic',   color: '#10b981' }
  if (p >= 10 && h >= 2)   return { label: 'Good',   color: '#22d3ee' }
  if (h >= 1.5)             return { label: 'Fair',   color: '#818cf8' }
  return                           { label: 'Choppy', color: '#f59e0b' }
}

// ─── Surf Modal ───────────────────────────────────────────────────────────────

function SurfModal({ initialData, onClose }: { initialData: SurfData | null; onClose: () => void }) {
  const [activeSpot, setActiveSpot] = useState(0)
  const [data, setData] = useState<SurfData | null>(initialData)
  const [loading, setLoading] = useState(false)
  const [spots, setSpots] = useState<SpotTab[]>([
    { name: "Nearest Beach", lat: null, lon: null, label: 'Loading...' },
    HOME_BREAK,
  ])
  const [spotsLoaded, setSpotsLoaded] = useState(false)

  // Fetch dynamic spots based on user location
  useEffect(() => {
    if (spotsLoaded) return
    fetch('/api/surf-spots')
      .then(r => r.json())
      .then((json: any) => {
        if (json.error || !json.nearest) return
        const nearest = json.nearest
        const nearby = json.nearby || []

        const dynamicSpots: SpotTab[] = [
          {
            name: nearest.name,
            lat: nearest.lat,
            lon: nearest.lon,
            label: nearest.distance_km <= 50
              ? `Nearest beach · ${nearest.region}`
              : `${nearest.distance_km} km · ${nearest.region}`,
          },
          HOME_BREAK,
          ...nearby.map((s: any) => ({
            name: s.name,
            lat: s.lat,
            lon: s.lon,
            label: s.region,
          })),
        ]
        setSpots(dynamicSpots)
        setSpotsLoaded(true)

        // Load the nearest beach data
        loadSpotByCoords(nearest.lat, nearest.lon, nearest.name)
      })
      .catch(() => {
        // Fallback: keep home break + defaults
        setSpots([
          HOME_BREAK,
          { name: "Trestles", lat: 33.3878, lon: -117.5919, label: 'San Clemente, CA' },
          { name: "Swami's", lat: 33.0371, lon: -117.2920, label: 'Encinitas, CA' },
        ])
        setSpotsLoaded(true)
      })
  }, [spotsLoaded])

  const loadSpotByCoords = useCallback(async (lat: number, lon: number, name: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/surf?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`)
      const json = await res.json()
      if (!json.error) setData(json)
    } catch { /* keep previous */ }
    setLoading(false)
  }, [])

  const loadSpot = useCallback(async (idx: number) => {
    setActiveSpot(idx)
    const spot = spots[idx]
    if (!spot.lat || !spot.lon) {
      // Fallback — fetch with auto-detect
      setLoading(true)
      try {
        const res = await fetch('/api/surf')
        const json = await res.json()
        if (!json.error) setData(json)
      } catch { /* keep previous */ }
      setLoading(false)
      return
    }
    loadSpotByCoords(spot.lat, spot.lon, spot.name)
  }, [spots, loadSpotByCoords])

  const c = data?.current
  const quality = c ? waveLabel(c.waveHeight, c.swellPeriod) : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 card w-full max-w-lg p-6 overflow-y-auto max-h-[90vh]"
        style={{ background: 'var(--base-800)' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-bold text-white text-lg flex items-center gap-2">
              <Waves size={16} className="text-[var(--cyan)]" /> Surf Report
            </h3>
            <p className="font-mono text-xs text-[var(--text-muted)]">{data?.location ?? '…'}</p>
          </div>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-white transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        {/* Spot selector */}
        <div className="flex flex-wrap gap-2 mb-5">
          {spots.map((s, i) => (
            <button key={s.name} onClick={() => loadSpot(i)}
              className="text-left px-3 py-2 rounded-lg border transition-all duration-200"
              style={activeSpot === i
                ? { borderColor: 'var(--cyan)', background: 'rgba(34,211,238,0.1)', color: 'var(--cyan)' }
                : { borderColor: 'var(--border)', background: 'transparent', color: 'var(--text-muted)' }}>
              <div className="font-mono text-xs font-semibold">{s.name}</div>
              <div className="font-mono text-[10px] opacity-60">{s.label}</div>
            </button>
          ))}
        </div>

        {loading && (
          <div className="animate-pulse space-y-3 mb-4">
            <div className="h-20 bg-[var(--base-600)] rounded" />
            <div className="h-32 bg-[var(--base-600)] rounded" />
          </div>
        )}

        {!loading && c && (
          <>
            {/* Current conditions */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="card p-4">
                <p className="font-mono text-[10px] text-[var(--text-muted)] mb-1">Wave Height</p>
                <p className="font-display font-bold text-2xl text-white">{c.waveHeight} ft</p>
                <p className="font-mono text-xs" style={{ color: quality?.color }}>{quality?.label}</p>
              </div>
              <div className="card p-4">
                <p className="font-mono text-[10px] text-[var(--text-muted)] mb-1">Swell Period</p>
                <p className="font-display font-bold text-2xl text-white">{c.swellPeriod}s</p>
                <p className="font-mono text-xs text-slate-400">
                  {c.swellPeriod >= 12 ? 'Long period swell' : c.swellPeriod >= 9 ? 'Medium swell' : 'Short period'}
                </p>
              </div>
              <div className="card p-4 col-span-2">
                <p className="font-mono text-[10px] text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                  <Wind size={10} /> Wind Conditions
                </p>
                <div className="flex items-center gap-4">
                  <div>
                    <span className="font-display font-bold text-xl text-white">{c.windSpeed} mph</span>
                    <span className="font-mono text-xs text-slate-400 ml-2">{c.windDir}</span>
                  </div>
                  <div className="font-mono text-xs text-[var(--text-muted)]">
                    Gusts: {c.windGusts} mph
                  </div>
                  {/* Wind direction arrow */}
                  <div className="ml-auto w-8 h-8 rounded-full border border-[var(--border)] flex items-center justify-center"
                    style={{ transform: `rotate(${c.windDeg}deg)` }}>
                    <span className="text-[var(--cyan)] text-lg leading-none" style={{ transform: 'rotate(0deg)' }}>↑</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 48h Forecast */}
            <div>
              <p className="font-mono text-[10px] text-[var(--cyan)] tracking-widest uppercase mb-3">
                48-Hour Forecast
              </p>
              <div className="grid grid-cols-3 gap-2">
                {data!.forecast.map((f) => {
                  const q = waveLabel(f.waveHeight, f.swellPeriod)
                  return (
                    <div key={f.label} className="card p-3 text-center">
                      <p className="font-mono text-[10px] text-[var(--text-muted)] mb-1.5">{f.label}</p>
                      <p className="font-display font-bold text-white text-base">{f.waveHeight}ft</p>
                      <p className="font-mono text-[10px] mb-1" style={{ color: q.color }}>{q.label}</p>
                      <p className="font-mono text-[10px] text-slate-500">{f.swellPeriod}s · {f.windSpeed}mph {f.windDir}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {!loading && !c && (
          <p className="font-mono text-sm text-[var(--text-muted)] text-center py-8">
            No marine data available for this location.
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Bitcoin Mini Widget ──────────────────────────────────────────────────────

function BitcoinWidget({ onClick }: { onClick: () => void }) {
  const [data, setData] = useState<{ price: number; change24h: number } | null>(null)
  const [loading, setLoading] = useState(true)

  const loadPrice = useCallback(async () => {
    try {
      const res = await fetch('/api/bitcoin')
      const json = await res.json()
      setData({ price: json.bitcoin.usd, change24h: json.bitcoin.usd_24h_change })
    } catch { /* fail silently */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadPrice(); const t = setInterval(loadPrice, 30_000); return () => clearInterval(t) }, [loadPrice])

  const up = data && data.change24h >= 0

  return (
    <button onClick={onClick} className="w-full text-left hover:opacity-80 transition-opacity">
      <div className="flex items-center justify-between">
        {loading ? (
          <span className="font-mono text-xs text-slate-500 animate-pulse">fetching…</span>
        ) : data ? (
          <>
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-white text-lg">
                ${data.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}
              </span>
              <span className={`flex items-center gap-0.5 font-mono text-xs ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {Math.abs(data.change24h).toFixed(2)}%
              </span>
            </div>
            <span className="font-mono text-[10px] text-[var(--cyan)]">tap for more →</span>
          </>
        ) : (
          <span className="font-mono text-xs text-[var(--text-muted)]">Unavailable</span>
        )}
      </div>
    </button>
  )
}

// ─── Surf Mini Widget ─────────────────────────────────────────────────────────

function SurfWidget({ data, loading, onClick }: { data: SurfData | null; loading: boolean; onClick: () => void }) {
  if (loading) return <span className="font-mono text-xs text-slate-500 animate-pulse">checking conditions…</span>
  if (!data?.current) return <span className="font-mono text-xs text-[var(--text-muted)]">Conditions unavailable</span>

  const c = data.current
  const { label, color } = waveLabel(c.waveHeight, c.swellPeriod)

  return (
    <button onClick={onClick} className="w-full text-left hover:opacity-80 transition-opacity">
      <div className="flex flex-col gap-1">
        <div className="flex items-center">
          <span className="font-mono text-xs text-[var(--text-muted)] truncate">{data.location}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-white">{c.waveHeight} ft</span>
          <span className="font-mono text-xs text-slate-400">{c.swellPeriod}s · {c.windSpeed}mph {c.windDir}</span>
          <span className="font-mono text-[10px] text-[var(--cyan)] ml-auto">tap for more →</span>
        </div>
      </div>
    </button>
  )
}

// ─── Travel ───────────────────────────────────────────────────────────────────

const PLACES = [
  { city: 'Oceanside, CA',       tz: 'America/Los_Angeles', label: 'Home Base' },
  { city: 'San Francisco, CA',   tz: 'America/Los_Angeles', label: 'EY → Salesforce · 13 yrs' },
  { city: 'Sydney, Australia',   tz: 'Australia/Sydney',    label: 'Atlassian HQ' },
  { city: 'Prague, Czech Rep.',  tz: 'Europe/Prague',       label: 'Study Abroad · 2007' },
  { city: 'San Luis Obispo, CA', tz: 'America/Los_Angeles', label: 'Cal Poly · 2005–09' },
]

function TravelWidget() {
  const [placeIdx, setPlaceIdx] = useState(0)
  const [time, setTime] = useState('')
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const tick = () => {
      const p = PLACES[placeIdx]
      setTime(new Intl.DateTimeFormat('en-US', {
        timeZone: p.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
      }).format(new Date()))
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [placeIdx])

  useEffect(() => {
    const t = setInterval(() => {
      setFade(false)
      setTimeout(() => { setPlaceIdx(i => (i + 1) % PLACES.length); setFade(true) }, 400)
    }, 5000)
    return () => clearInterval(t)
  }, [])

  const p = PLACES[placeIdx]
  return (
    <div className="transition-opacity duration-400" style={{ opacity: fade ? 1 : 0 }}>
      <div className="flex items-center justify-between">
        <div>
          <span className="font-display font-bold text-white text-base">{time}</span>
          <span className="font-mono text-[10px] text-[var(--cyan)] ml-2">{p.city}</span>
        </div>
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-pulse" />
      </div>
      <p className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">{p.label}</p>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function HeroSidePanel() {
  const [modal, setModal] = useState<'crypto' | 'surf' | null>(null)
  const [surfData, setSurfData] = useState<SurfData | null>(null)
  const [surfLoading, setSurfLoading] = useState(true)

  // Lock body scroll when a modal is open
  useEffect(() => {
    if (modal) {
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = '' }
    }
  }, [modal])

  useEffect(() => {
    // First find the nearest beach, then fetch surf data for it
    fetch('/api/surf-spots')
      .then(r => r.json())
      .then((json: any) => {
        if (json.nearest) {
          const { lat, lon, name } = json.nearest
          return fetch(`/api/surf?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`)
        }
        // Fallback to auto-detected location
        return fetch('/api/surf')
      })
      .then(r => r.json())
      .then((json: any) => { if (!json.error) setSurfData(json) })
      .catch(() => { /* fail silently */ })
      .finally(() => setSurfLoading(false))
  }, [])

  return (
    <>
      <div className="flex flex-col gap-5 lg:justify-center">
        {/* Row 1 — Quotes */}
        <QuotesCard />

        {/* Row 2 — Interests */}
        <div className="card p-6 md:p-7">
          <p className="font-mono text-[10px] text-[var(--cyan)] tracking-widest uppercase mb-5">Interests</p>
          <div className="flex flex-col gap-5">

            {/* Bitcoin */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-display text-sm font-semibold text-white">₿ Bitcoin</span>
                <span className="tag tag-cyan" style={{ fontSize: '0.6rem' }}>Live</span>
              </div>
              <BitcoinWidget onClick={() => setModal('crypto')} />
            </div>

            <div className="h-px bg-[var(--border)]" />

            {/* Surf */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Waves size={13} className="text-[var(--cyan)]" />
                <span className="font-display text-sm font-semibold text-white">Surfing</span>
                <span className="tag tag-cyan" style={{ fontSize: '0.6rem' }}>Local</span>
                {surfData?.current && (() => {
                  const { label, color } = waveLabel(surfData.current.waveHeight, surfData.current.swellPeriod)
                  return <span className="font-mono text-xs font-bold" style={{ color }}>· {label}</span>
                })()}
              </div>
              <SurfWidget data={surfData} loading={surfLoading} onClick={() => setModal('surf')} />
            </div>

            <div className="h-px bg-[var(--border)]" />

            {/* Travel */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Plane size={13} className="text-[var(--cyan)]" />
                <span className="font-display text-sm font-semibold text-white">Travel</span>
                <span className="tag tag-cyan" style={{ fontSize: '0.6rem' }}>Places</span>
              </div>
              <TravelWidget />
            </div>

          </div>
        </div>
      </div>

      {/* Modals */}
      {modal === 'crypto' && <CryptoModal onClose={() => setModal(null)} />}
      {modal === 'surf'   && <SurfModal initialData={surfData} onClose={() => setModal(null)} />}
    </>
  )
}
