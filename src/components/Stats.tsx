import { useEffect, useRef, useState } from 'react'

interface Stat {
  prefix?: string
  value: number
  suffix: string
  label: string
  sublabel: string
  decimals?: number
}

const STATS: Stat[] = [
  { prefix: '$', value: 280,  suffix: 'M+',  label: 'TCV Supported',          sublabel: 'across strategic deals in FY25' },
  { prefix: '$', value: 1,    suffix: 'B+',   label: 'ARR Protected',           sublabel: 'in Atlassian account revenue' },
  { prefix: '~',value: 300,  suffix: 'K',    label: 'AI MAU Retained',         sublabel: 'Rovo users through trust intervention' },
  {              value: 1600, suffix: '+',    label: 'Hours Saved / Year',      sublabel: 'via portal & AI automation' },
  {              value: 400,  suffix: '%+',   label: 'Portal Usage Growth',     sublabel: '434 → 2,262 users in one month' },
  { prefix: '$', value: 1.6,  suffix: 'B',    label: 'Account Value Touched',   sublabel: 'via Trust Portal in H1 FY26', decimals: 1 },
]

function useCountUp(target: number, decimals = 0, duration = 1600, active: boolean) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) return
    let start: number | null = null
    const step = (ts: number) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(parseFloat((eased * target).toFixed(decimals)))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [active, target, decimals, duration])

  return count
}

function StatCard({ stat, active }: { stat: Stat; active: boolean }) {
  const count = useCountUp(stat.value, stat.decimals ?? 0, 1600, active)
  const display = `${stat.prefix ?? ''}${count.toLocaleString()}${stat.suffix}`

  return (
    <div className="reveal card card-glow p-6 flex flex-col gap-2 group">
      <div
        className="font-display font-extrabold text-4xl md:text-5xl leading-none tracking-tight text-transparent bg-clip-text"
        style={{ backgroundImage: 'linear-gradient(135deg, #22d3ee 0%, #818cf8 100%)' }}
      >
        {active ? display : `${stat.prefix ?? ''}0${stat.suffix}`}
      </div>
      <div className="font-display font-semibold text-white text-sm">{stat.label}</div>
      <div className="font-mono text-xs text-[var(--text-muted)] leading-relaxed">{stat.sublabel}</div>
    </div>
  )
}

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); observer.disconnect() } },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className="max-w-6xl mx-auto px-6 py-16">
      {/* Section header */}
      <div className="reveal mb-10">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-[var(--cyan)] tracking-widest uppercase">// impact</span>
          <div className="h-px flex-1 bg-gradient-to-r from-[var(--cyan)] to-transparent opacity-30" />
        </div>
        <h2 className="font-display font-bold text-3xl md:text-4xl text-white">By the Numbers</h2>
        <p className="text-[var(--text-muted)] mt-2 text-sm font-mono">
          FY25 / FY26 · Atlassian · Trust as a revenue engine
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {STATS.map((s) => (
          <StatCard key={s.label} stat={s} active={active} />
        ))}
      </div>

      {/* Exec quote */}
      <div className="reveal mt-8 card p-6 border-l-2 border-[var(--cyan)]">
        <p className="text-slate-300 text-sm md:text-base leading-relaxed italic">
          "Trust isn't a cost center — it's a revenue engine. My team's interventions directly protect
          and accelerate over $1B in ARR and are the critical path for closing the largest enterprise
          deals at Atlassian."
        </p>
      </div>
    </section>
  )
}
