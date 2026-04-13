import { useState } from 'react'
import { Linkedin, Github, Shield, Copy, Check, Mail } from 'lucide-react'

// Email split across JS variables — never appears as plain text in DOM
const E_USER = 'alexgriswold'
const E_DOM  = 'gmail'
const E_TLD  = 'com'
const getEmail = () => `${E_USER}@${E_DOM}.${E_TLD}`

const LINKS = [
  {
    icon: <Linkedin size={16} />,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/amgriswold/',
    tag: 'Professional',
  },
  {
    icon: <Github size={16} />,
    label: 'GitHub',
    href: 'https://github.com/amgriswo',
    tag: 'Code',
  },
  {
    icon: <Shield size={16} />,
    label: 'CISSP #451392',
    href: 'https://www.isc2.org/MemberVerification',
    tag: 'Verified',
  },
]

const AVAILABILITY = [
  { label: 'Full-time roles', status: 'open' },
  { label: 'Advisory / fractional', status: 'open' },
  { label: 'Speaking & panels', status: 'open' },
  { label: 'Consulting projects', status: 'selective' },
]

const statusStyle = (s: string) =>
  s === 'open'
    ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10'
    : 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10'

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    navigator.clipboard.writeText(getEmail())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section id="contact" className="max-w-4xl mx-auto px-6 py-24">
      {/* Section header */}
      <div className="reveal mb-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-mono text-xs text-[var(--cyan)] tracking-widest uppercase">// 04</span>
          <div className="h-px flex-1 bg-gradient-to-r from-[var(--cyan)] to-transparent opacity-30" />
        </div>
        <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Get in Touch</h2>
        <p className="text-[var(--text-muted)] mt-2 text-sm font-mono">
          San Diego (Oceanside), CA · Open to remote and hybrid
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 reveal">
        {/* Availability panel */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-white mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Availability
          </h3>
          <ul className="flex flex-col gap-3">
            {AVAILABILITY.map(({ label, status }) => (
              <li key={label} className="flex items-center justify-between">
                <span className="font-mono text-sm text-slate-400">{label}</span>
                <span
                  className={`tag border font-mono text-[10px] ${statusStyle(status)}`}
                >
                  {status}
                </span>
              </li>
            ))}
          </ul>

          {/* Email */}
          <div className="mt-6 pt-5 border-t border-[var(--border)]">
            <p className="font-mono text-xs text-[var(--text-muted)] mb-2">Direct email</p>
            <div className="flex items-center justify-between bg-[var(--base-900)] rounded-lg px-4 py-3">
              {/* Rendered via JS — never in raw HTML */}
              <span className="font-mono text-sm text-[var(--cyan)]" aria-label="Email address">
                <Mail size={12} className="inline mr-2 opacity-60" />
                {E_USER}
                <span className="opacity-40">@</span>
                {E_DOM}.{E_TLD}
              </span>
              <button
                onClick={copyEmail}
                className="text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors ml-3"
                aria-label="Copy email"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>

        {/* Links panel */}
        <div className="flex flex-col gap-4">
          {LINKS.map(({ icon, label, href, tag }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="card card-glow flex items-center gap-4 px-5 py-4 group transition-all duration-300"
            >
              <div className="w-9 h-9 rounded-lg bg-[var(--cyan-dim)] text-[var(--cyan)] flex items-center justify-center group-hover:scale-110 transition-transform">
                {icon}
              </div>
              <div className="flex-1">
                <div className="font-display font-semibold text-white text-sm group-hover:text-[var(--cyan)] transition-colors">
                  {label}
                </div>
              </div>
              <span className="tag tag-cyan">{tag}</span>
            </a>
          ))}

          {/* Location blurb */}
          <div className="card p-5 mt-2">
            <p className="font-mono text-xs text-[var(--text-muted)] leading-relaxed">
              Based in{' '}
              <span className="text-[var(--cyan)]">Oceanside, CA</span> (San Diego metro) ·
              15+ years in customer trust, security and compliance ·
              Looking to build the next generation of AI native tooling for teams and customers
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
