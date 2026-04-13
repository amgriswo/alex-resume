import type { PagesFunction } from '@cloudflare/workers-types'

interface Env {
  GITHUB_TOKEN: string
  RATE_LIMIT: KVNamespace
}

const GITHUB_USERNAME = 'amgriswo'

const PINNED: string[] = []

// Fallback data when GitHub API is rate-limited (common from Cloudflare edge IPs)
const FALLBACK_REPOS = [
  {
    id: 1177063055,
    name: 'morning-meeting-texter',
    full_name: 'amgriswo/morning-meeting-texter',
    description: null,
    html_url: 'https://github.com/amgriswo/morning-meeting-texter',
    stargazers_count: 1,
    forks_count: 0,
    language: 'Python',
    topics: [],
    updated_at: '2026-03-31T00:30:09Z',
    pushed_at: '2026-03-10T03:38:35Z',
  },
]

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const ghHeaders: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'alex-resume-site/1.0',
  }
  if (env.GITHUB_TOKEN) ghHeaders['Authorization'] = `Bearer ${env.GITHUB_TOKEN}`

  try {
    const ghRes = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=30&type=owner`,
      { headers: ghHeaders }
    )

    if (!ghRes.ok) {
      // Return fallback on rate limit or other errors
      return new Response(JSON.stringify(FALLBACK_REPOS), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300',
          'X-Source': 'fallback',
        },
      })
    }

    const allRepos: Record<string, unknown>[] = await ghRes.json()

    const filtered = allRepos
      .filter((r) => !r.fork && !r.archived && !r.private)
      .sort((a, b) => {
        const aPin = PINNED.includes(a.name as string) ? 1 : 0
        const bPin = PINNED.includes(b.name as string) ? 1 : 0
        if (bPin !== aPin) return bPin - aPin
        return (b.stargazers_count as number) - (a.stargazers_count as number)
      })
      .slice(0, 9)
      .map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        language: r.language,
        topics: r.topics,
        updated_at: r.updated_at,
        pushed_at: r.pushed_at,
      }))

    // If API returned empty but we have fallback, use fallback
    if (filtered.length === 0 && FALLBACK_REPOS.length > 0) {
      return new Response(JSON.stringify(FALLBACK_REPOS), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300',
          'X-Source': 'fallback',
        },
      })
    }

    return new Response(JSON.stringify(filtered), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300',
      },
    })
  } catch {
    return new Response(JSON.stringify(FALLBACK_REPOS), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300',
        'X-Source': 'fallback',
      },
    })
  }
}
