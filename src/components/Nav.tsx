import { useState, useEffect } from 'react'
import { Shield, Menu, X } from 'lucide-react'

const links = [
  { href: '#timeline', label: 'Career' },
  { href: '#chat', label: 'Ask Alex' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[rgba(6,8,15,0.92)] backdrop-blur-md border-b border-[var(--border)]'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <Shield
            size={18}
            className="text-[var(--cyan)] group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all duration-300"
          />
          <span className="font-display font-bold text-sm tracking-widest uppercase text-white">
            Alex Griswold
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="font-mono text-xs text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors duration-200 tracking-wider uppercase animated-underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Status badge */}
        <div className="hidden md:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-xs text-[var(--text-muted)]">Open to opportunities</span>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden text-[var(--text-muted)] hover:text-white"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[var(--base-800)] border-b border-[var(--border)] px-6 py-4">
          <ul className="flex flex-col gap-4">
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="font-mono text-sm text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
