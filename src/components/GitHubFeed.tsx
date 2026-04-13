import { useState, useEffect } from 'react'
import { Star, GitFork, ExternalLink, AlertCircle, RefreshCw, Github, Clock, Zap, Lock, MessageSquare } from 'lucide-react'

interface Repo {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  forks_count: number
  language: string | null
  topics: string[]
  updated_at: string
  pushed_at: string
}

// Curated descriptions for known repos (GitHub API may not have descriptions)
const REPO_META: Record<string, { description: string; highlights: string[]; tags: string[] }> = {
  'morning-meeting-texter': {
    description:
      'AI-powered automation that fetches calendar events and sends formatted SMS briefings each morning. Runs on Google Cloud Run with GitHub Actions CI/CD.',
    highlights: [
      'Automated daily meeting briefs via SMS',
      'Google Calendar API integration',
      '54 end-to-end tests with CI pipeline',
      'Cloud Run + cron scheduling',
    ],
    tags: ['python', 'automation', 'cloud-run', 'ci/cd', 'sms'],
  },
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  Python: '#3776ab',
  Go: '#00add8',
  Rust: '#ce422b',
  'Jupyter Notebook': '#f37626',
  Shell: '#89e051',
  HTML: '#e34c26',
}

function timeAgo(iso: string) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  const days = Math.floor(seconds / 86400)
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}

function KnowledgeCard({ repo }: { repo: Repo }) {
  const meta = REPO_META[repo.name]
  const description = meta?.description || repo.description || 'Personal project'

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="card card-glow block p-6 md:p-8 transition-all duration-300 group"
    >
      {/* Header row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--cyan-dim)] text-[var(--cyan)] flex items-center justify-center group-hover:scale-110 transition-transform">
            <Github size={20} />
          </div>
          <div>
            <h3 className="font-mono text-base font-semibold text-white group-hover:text-[var(--cyan)] transition-colors">
              {repo.name}
            </h3>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              {repo.full_name}
            </span>
          </div>
        </div>
        <ExternalLink
          size={14}
          className="text-[var(--text-muted)] group-hover:text-[var(--cyan)] shrink-0 mt-1 transition-colors"
        />
      </div>

      {/* Description */}
      <p className="text-sm text-slate-400 leading-relaxed mb-5">
        {description}
      </p>

      {/* Highlights */}
      {meta?.highlights && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
          {meta.highlights.map((h) => (
            <div key={h} className="flex items-start gap-2">
              <Zap size={10} className="text-[var(--cyan)] shrink-0 mt-1" />
              <span className="font-mono text-[11px] text-slate-400">{h}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tags */}
      {meta?.tags && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {meta.tags.map((t) => (
            <span key={t} className="tag tag-indigo text-[0.6rem]">{t}</span>
          ))}
        </div>
      )}

      {/* Stats row */}
      <div className="flex items-center gap-5 pt-4 border-t border-[var(--border)]">
        {repo.language && (
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: LANG_COLORS[repo.language] || '#888' }}
            />
            <span className="font-mono text-xs text-[var(--text-muted)]">{repo.language}</span>
          </div>
        )}
        <div className="flex items-center gap-1 text-[var(--text-muted)]">
          <Star size={12} />
          <span className="font-mono text-xs">{repo.stargazers_count}</span>
        </div>
        <div className="flex items-center gap-1 text-[var(--text-muted)]">
          <GitFork size={12} />
          <span className="font-mono text-xs">{repo.forks_count}</span>
        </div>
        <div className="flex items-center gap-1 text-[var(--text-muted)] ml-auto">
          <Clock size={11} />
          <span className="font-mono text-[10px]">pushed {timeAgo(repo.pushed_at)}</span>
        </div>
      </div>
    </a>
  )
}

function RepoCard({ repo }: { repo: Repo }) {
  // Use knowledge card style for repos with curated meta, or when few repos
  if (REPO_META[repo.name]) return <KnowledgeCard repo={repo} />

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="card card-glow flex flex-col p-5 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-mono text-sm font-semibold text-white group-hover:text-[var(--cyan)] transition-colors truncate pr-2">
          {repo.name}
        </h3>
        <ExternalLink
          size={12}
          className="text-[var(--text-muted)] group-hover:text-[var(--cyan)] shrink-0 mt-0.5 transition-colors"
        />
      </div>
      <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-1 line-clamp-2">
        {repo.description || 'Personal project'}
      </p>
      {repo.topics.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {repo.topics.slice(0, 4).map((t) => (
            <span key={t} className="tag tag-indigo text-[0.6rem]">{t}</span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-4 mt-auto">
        {repo.language && (
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: LANG_COLORS[repo.language] || '#888' }}
            />
            <span className="font-mono text-[10px] text-[var(--text-muted)]">{repo.language}</span>
          </div>
        )}
        <div className="flex items-center gap-1 text-[var(--text-muted)]">
          <Star size={11} />
          <span className="font-mono text-[10px]">{repo.stargazers_count}</span>
        </div>
        <div className="flex items-center gap-1 text-[var(--text-muted)]">
          <GitFork size={11} />
          <span className="font-mono text-[10px]">{repo.forks_count}</span>
        </div>
        <span className="ml-auto font-mono text-[10px] text-[var(--text-muted)]">
          {timeAgo(repo.pushed_at)}
        </span>
      </div>
    </a>
  )
}

export default function GitHubFeed() {
  const [repos, setRepos] = useState<Repo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRepos = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/github')
      if (!res.ok) throw new Error(`Status ${res.status}`)
      const data: Repo[] = await res.json()
      setRepos(data)
    } catch (e) {
      setError('Unable to load repositories. Check back soon.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRepos()
  }, [])

  // Check if we should use featured layout (few repos with knowledge cards)
  const hasKnowledgeCards = repos.some((r) => REPO_META[r.name])
  const featuredRepos = repos.filter((r) => REPO_META[r.name])
  const otherRepos = repos.filter((r) => !REPO_META[r.name])

  return (
    <section id="projects" className="max-w-6xl mx-auto px-6 py-24">
      {/* Section header */}
      <div className="reveal mb-12 flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-xs text-[var(--cyan)] tracking-widest uppercase">// 03</span>
            <div className="h-px flex-1 bg-gradient-to-r from-[var(--cyan)] to-transparent opacity-30" />
          </div>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Active Projects</h2>
          <p className="text-[var(--text-muted)] mt-2 text-sm font-mono">Live from GitHub</p>
        </div>
        <button
          onClick={fetchRepos}
          disabled={loading}
          className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-5 h-44 animate-pulse">
              <div className="h-3 bg-[var(--base-600)] rounded w-3/4 mb-3" />
              <div className="h-2 bg-[var(--base-600)] rounded w-full mb-2" />
              <div className="h-2 bg-[var(--base-600)] rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="card flex items-center gap-3 p-5 border-rose-500/20 text-rose-400">
          <AlertCircle size={16} />
          <span className="font-mono text-sm">{error}</span>
        </div>
      )}

      {/* Featured knowledge cards + CTA placeholder */}
      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {featuredRepos.map((repo) => (
            <KnowledgeCard key={repo.id} repo={repo} />
          ))}

          {/* Placeholder CTA card */}
          <a
            href="#contact"
            className="card card-glow block p-6 md:p-8 transition-all duration-300 group border-dashed border-[var(--border)]"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-800 text-slate-500 flex items-center justify-center group-hover:bg-[var(--cyan-dim)] group-hover:text-[var(--cyan)] transition-colors">
                  <Lock size={20} />
                </div>
                <div>
                  <h3 className="font-mono text-base font-semibold text-slate-500 group-hover:text-[var(--cyan)] transition-colors">
                    More projects under NDA
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    private repositories
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-500 leading-relaxed mb-5">
              Most of my work lives in private repos — AI agents, automation workflows, and enterprise tools that I've built along the way. Not everything ships publicly, but I'm happy to walk through the architecture and outcomes.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
              <div className="flex items-start gap-2">
                <Zap size={10} className="text-slate-600 shrink-0 mt-1" />
                <span className="font-mono text-[11px] text-slate-500">AI Compliance Agents</span>
              </div>
              <div className="flex items-start gap-2">
                <Zap size={10} className="text-slate-600 shrink-0 mt-1" />
                <span className="font-mono text-[11px] text-slate-500">Trust Portal</span>
              </div>
              <div className="flex items-start gap-2">
                <Zap size={10} className="text-slate-600 shrink-0 mt-1" />
                <span className="font-mono text-[11px] text-slate-500">Automation</span>
              </div>
              <div className="flex items-start gap-2">
                <Zap size={10} className="text-slate-600 shrink-0 mt-1" />
                <span className="font-mono text-[11px] text-slate-500">Personal Tooling</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-[var(--border)]">
              <MessageSquare size={14} className="text-slate-600 group-hover:text-[var(--cyan)] transition-colors" />
              <span className="font-mono text-xs text-slate-500 group-hover:text-[var(--cyan)] transition-colors">
                Let's connect — I'd love to walk you through it
              </span>
            </div>
          </a>
        </div>
      )}

      {/* Other repos grid */}
      {!loading && !error && otherRepos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {otherRepos.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && repos.length === 0 && (
        <div className="card p-8 text-center">
          <div className="font-mono text-sm text-[var(--text-muted)] mb-4">
            No public repositories found. Check out my profile for more.
          </div>
          <a
            href="https://github.com/amgriswo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs text-[var(--cyan)] hover:text-white transition-colors border border-[var(--cyan)]/30 rounded-lg px-4 py-2"
          >
            <Github size={14} />
            View GitHub Profile
            <ExternalLink size={10} />
          </a>
        </div>
      )}

      {/* GitHub profile link */}
      {!loading && !error && repos.length > 0 && (
        <div className="mt-8 text-center">
          <a
            href="https://github.com/amgriswo"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors inline-flex items-center gap-2"
          >
            View full GitHub profile
            <ExternalLink size={10} />
          </a>
        </div>
      )}
    </section>
  )
}
