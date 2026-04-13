import { useState, useEffect } from 'react'
import { ArrowDown, Lock, Cpu, Users, TrendingUp, Globe, FileText, Shield } from 'lucide-react'
import HeroSidePanel from './HeroSidePanel'

const TYPING_STRINGS = [
  'Security GRC & Customer Trust',
  'AI-Native Compliance Automation',
  'Cross-Functional Risk Leadership',
  'CISSP | 15+ Years in the Field',
]

const STATS = [
  { icon: <Users size={14} />, value: '13', label: 'Team Members' },
  { icon: <Lock size={14} />, value: '$1B+', label: 'Revenue Protected' },
  { icon: <TrendingUp size={14} />, value: '$400M+', label: 'TCV Supported' },
  { icon: <Globe size={14} />, value: 'Global', label: 'AMER · EMEA · APAC' },
  { icon: <Cpu size={14} />, value: 'AI-First', label: 'Tooling Philosophy' },
  { icon: <Shield size={14} />, value: 'CISSP', label: 'Certified' },
]

function useTypewriter(strings: string[], speed = 60, pause = 1800) {
  const [display, setDisplay] = useState('')
  const [stringIdx, setStringIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = strings[stringIdx]
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1))
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), pause)
        } else {
          setCharIdx((c) => c + 1)
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1))
        if (charIdx - 1 === 0) {
          setDeleting(false)
          setStringIdx((i) => (i + 1) % strings.length)
          setCharIdx(0)
        } else {
          setCharIdx((c) => c - 1)
        }
      }
    }, deleting ? speed / 2 : speed)
    return () => clearTimeout(timeout)
  }, [charIdx, deleting, stringIdx, strings, speed, pause])

  return display
}

export default function Hero() {
  const typed = useTypewriter(TYPING_STRINGS)
  const [booted, setBooted] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setBooted(true), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col justify-center scanline overflow-hidden pt-16">
      {/* Aurora blobs */}
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="aurora-blob-1" />
        <div className="aurora-blob-2" />
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 70% 50% at 50% 40%, rgba(34,211,238,0.05) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Corner decorations */}
      <div aria-hidden className="absolute top-24 left-6 w-12 h-12 border-l-2 border-t-2 border-[var(--cyan)] opacity-30" />
      <div aria-hidden className="absolute top-24 right-6 w-12 h-12 border-r-2 border-t-2 border-[var(--cyan)] opacity-30" />
      <div aria-hidden className="absolute bottom-12 left-6 w-12 h-12 border-l-2 border-b-2 border-[var(--cyan)] opacity-30" />
      <div aria-hidden className="absolute bottom-12 right-6 w-12 h-12 border-r-2 border-b-2 border-[var(--cyan)] opacity-30" />

      <div
        className={`relative z-10 max-w-7xl mx-auto px-6 w-full transition-all duration-700 ${
          booted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* ── Left column: existing hero ── */}
          <div>
            {/* Clearance badge */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="tag tag-cyan">
                <Lock size={9} />
                CISSP · #451392
              </div>
              <div className="tag tag-indigo">Active Clearance</div>
              <div className="tag tag-green">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1" />
                Open to Opportunities
              </div>
            </div>

            {/* Name */}
            <h1 className="font-display font-extrabold text-5xl md:text-7xl text-white leading-none tracking-tight mb-6">
              Alex{' '}
              <span
                className="text-transparent bg-clip-text animated-name-gradient"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #22d3ee 0%, #818cf8 50%, #22d3ee 100%)',
                  backgroundSize: '200% auto',
                }}
              >
                Griswold
              </span>
            </h1>

            {/* Typewriter */}
            <div className="font-mono text-lg md:text-xl text-[var(--text-muted)] mb-8 h-9 flex items-center">
              <span className="text-[var(--cyan)] mr-2">›</span>
              <span className="typewriter-text">{typed}</span>
              <span className="w-[2px] h-6 bg-[var(--cyan)] ml-1 animate-pulse" />
            </div>

            {/* Bio */}
            <p className="text-base text-slate-400 leading-relaxed mb-10">
              Security and compliance leader with a 360° view across internal audit, pre-sales
              advisory, and post-sales customer trust — now building AI-native tooling to
              automate the work that used to take teams of humans. CISSP-certified with deep
              roots in SOC 2, ISO 27001, IRAP, FedRAMP, and AI governance frameworks.
            </p>

            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {STATS.map(({ icon, value, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 bg-[var(--base-800)] border border-[var(--border)] rounded-lg px-3 py-2.5"
                >
                  <span className="text-[var(--cyan)] shrink-0">{icon}</span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-white text-sm leading-none">{value}</div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5 truncate">{label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <a
                href="#timeline"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-display font-semibold text-sm text-black transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                style={{ background: 'linear-gradient(135deg, #22d3ee, #818cf8)' }}
              >
                View Career
              </a>
              <a
                href="#chat"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-display font-semibold text-sm text-[var(--cyan)] border border-[var(--cyan)] hover:bg-[var(--cyan-dim)] transition-all duration-200"
              >
                <Cpu size={14} />
                Ask Alex
              </a>
              <a
                href="/Alex_Griswold_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-display font-semibold text-sm text-[var(--cyan)] border border-[var(--cyan)] hover:bg-[var(--cyan-dim)] transition-all duration-200"
              >
                <FileText size={14} />
                Resume
              </a>
            </div>
          </div>

          {/* ── Right column: quotes + interests ── */}
          <HeroSidePanel />

        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="font-mono text-xs text-[var(--text-muted)]">scroll</span>
        <ArrowDown size={14} className="text-[var(--text-muted)]" />
      </div>
    </section>
  )
}
