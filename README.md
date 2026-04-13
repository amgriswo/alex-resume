# Alex Griswold — Interactive Resume Site

A production-grade personal resume web app built on **React + Vite**, deployed to **Cloudflare Pages + Workers**, with a full anti-scraping stack and a Claude-powered chatbot.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS (custom design tokens) |
| Hosting | Cloudflare Pages |
| API / Functions | Cloudflare Pages Functions (= Workers) |
| Rate Limiting | Cloudflare KV |
| Bot Logging | Cloudflare KV |
| AI Chatbot | Anthropic Claude API (claude-sonnet-4-6) |
| GitHub Feed | GitHub REST API (proxied through Worker) |

---

## Features

- **Interactive Career Timeline** — styled as a security audit log
- **Live GitHub Feed** — proxied through a Worker (token never hits client), edge-cached for 5 min
- **Claude-Powered Chatbot** — "Ask Alex" interface with a rich system prompt describing your background
- **Obfuscated Contact Info** — email assembled in JS, never in raw HTML
- **Full Anti-Scraping Stack**:
  - Cloudflare Bot Management score gating (Pro plan)
  - User-Agent blocklist (curl, scrapy, python-requests, headless browsers, etc.)
  - Per-IP rate limiting via KV (20 req/min on API routes)
  - Multi-layer honeypots (hidden HTML, hidden form fields, JS DOM comment)
  - `robots.txt` blocks all bots except Googlebot/Bingbot on root only
  - No PII in static HTML — everything rendered by JS
  - Security headers via `_headers` (CSP, HSTS, X-Frame-Options, etc.)

---

## Prerequisites

- Node.js 18+
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) — `npm install -g wrangler`
- Cloudflare account (free tier works; Bot Management requires Pro)
- Anthropic API key
- GitHub Personal Access Token (fine-grained, read-only public repos)

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd alex-resume
npm install
```

### 2. Authenticate Wrangler

```bash
wrangler login
```

### 3. Create KV namespaces

```bash
wrangler kv:namespace create RATE_LIMIT
wrangler kv:namespace create BOT_LOG
```

Copy the `id` values printed and paste them into `wrangler.toml`:

```toml
[[kv_namespaces]]
binding = "RATE_LIMIT"
id = "paste-id-here"

[[kv_namespaces]]
binding = "BOT_LOG"
id = "paste-id-here"
```

### 4. Set secrets

```bash
wrangler secret put ANTHROPIC_API_KEY
# paste your Anthropic key when prompted

wrangler secret put GITHUB_TOKEN
# paste a GitHub fine-grained PAT (public repo read access only)
```

### 5. Customize content

**Required changes before deploy:**

| File | What to change |
|---|---|
| `src/components/Timeline.tsx` | Update your Atlassian role details — replace the placeholder company names and descriptions |
| `src/components/Contact.tsx` | Replace `REPLACE_WITH_YOUR_HANDLE` in the LinkedIn and GitHub URLs |
| `functions/api/github.ts` | Replace `REPLACE_WITH_YOUR_GITHUB_USERNAME` |
| `functions/api/chat.ts` | Review the `SYSTEM_PROMPT` — update current role/company details |
| `public/robots.txt` | Replace `YOUR_DOMAIN` with your actual domain |

**Optional:**
- `src/components/Timeline.tsx` — pin specific GitHub repos in `PINNED` array
- `src/components/Hero.tsx` — tweak stats, bio copy
- `src/index.css` — adjust color tokens in `:root`

### 6. Local development

```bash
npm run dev
```

For local Pages Functions (Worker APIs):

```bash
npm run preview
# Starts wrangler pages dev — runs Functions locally
```

Note: KV won't work in local dev without preview mode. Set dummy env vars in a `.dev.vars` file:

```
ANTHROPIC_API_KEY=sk-ant-your-key
GITHUB_TOKEN=ghp_your-token
```

### 7. Deploy

```bash
npm run deploy
```

This builds and deploys to Cloudflare Pages. On first deploy, Cloudflare will give you a `*.pages.dev` subdomain. You can add a custom domain in the Cloudflare dashboard.

---

## Cloudflare Dashboard Settings

After deploying, configure these in the Cloudflare dashboard:

### Bot Management (Pro plan)
Go to **Security → Bots** and enable:
- Bot Fight Mode (free) or Super Bot Fight Mode (Pro)
- Set "Definitely Automated" traffic to **Block**

### Firewall Rules
Create a rule to block requests where `cf.bot_management.score < 30` on `/api/*` paths.

### Analytics
KV bot logs are queryable — you can build a simple admin page to read `BOT_LOG` KV and see who's been hitting your honeypots.

---

## Updating the Chatbot System Prompt

Edit `functions/api/chat.ts` — the `SYSTEM_PROMPT` constant. Redeploy with `npm run deploy`.

Keep the prompt accurate — this will be used by people evaluating you for roles.

---

## Adding Projects to the GitHub Feed

The feed automatically pulls your public repos sorted by stars then recency, filtered to non-forks with descriptions. To pin specific repos to the top, add them to the `PINNED` array in `functions/api/github.ts`:

```typescript
const PINNED: string[] = [
  'rovo-compliance-agent',
  'your-other-key-project',
]
```

---

## Security Architecture Summary

```
Browser
  │
  ├─ Static HTML (no PII, honeypot DOM elements)
  ├─ React (JS-rendered content, email assembled in memory)
  │
  └─► Cloudflare Edge
        ├─ Bot Score check (CF-Bot-Management)
        ├─ _middleware.ts (UA check, rate limit via KV)
        │
        ├─► /api/github → GitHub API (token server-side only)
        ├─► /api/chat   → Anthropic API (key server-side only)
        └─► /api/honeypot → BOT_LOG KV (silent, always 200)
```

---

## Project Structure

```
alex-resume/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── components/
│       ├── Nav.tsx          # Fixed glass navbar
│       ├── Hero.tsx         # Typewriter hero, stats
│       ├── Timeline.tsx     # Career audit log
│       ├── GitHubFeed.tsx   # Live repo grid
│       ├── ChatBot.tsx      # Claude chat UI
│       ├── Contact.tsx      # Obfuscated email, links
│       └── Honeypot.tsx     # Invisible bot traps
├── functions/
│   ├── _middleware.ts       # Bot detection + rate limiting
│   └── api/
│       ├── chat.ts          # Anthropic proxy
│       ├── github.ts        # GitHub proxy + edge cache
│       └── honeypot.ts      # Bot logger
├── public/
│   ├── _headers             # Security headers
│   ├── robots.txt           # Disallow all except Googlebot/Bingbot
│   └── favicon.svg
├── wrangler.toml
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```
