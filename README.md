# AI Agent & LLM Trend Monitor

> **Signal over noise.** A high-performance discovery dashboard that surfaces the most important GitHub repositories in the AI Agent and LLM ecosystem — ranked by momentum, summarized by AI.

---

## What Is This?

The AI world moves fast. Hundreds of new repositories appear every week tagged with words like `llm`, `agent`, `rag`, or `langchain`. Most are noise. A few are signals.

**AI Trend Monitor** is a developer tool that cuts through the noise by doing three things no generic GitHub trending page does:

1. **Tracks momentum, not just star counts** — a repo with 800 stars that gained 300 in 7 days is more interesting than one with 50,000 stars that hasn't moved.
2. **Generates AI-powered TL;DRs** — every card shows a 2-sentence technical summary so you can evaluate a repo in seconds, not minutes.
3. **Fits your workflow** — save repos to a personal Watchlist and export your discoveries as a formatted Markdown file ready to paste into Obsidian.

---

## Who Is It For?

**The Evolving Developer** — someone who needs to stay current with LLM frameworks and agentic tools without spending hours scrolling GitHub, newsletters, and Twitter.

| Pain point | How this app solves it |
|---|---|
| GitHub Trending is too noisy | Hard-filtered to AI/LLM topics only |
| "High stars" ≠ "worth watching now" | Rising Stars filter shows high-growth, lower-star repos |
| Reading READMEs takes too long | GPT-4o-mini summary on every card |
| Discoveries disappear in browser tabs | One-click Watchlist + Obsidian export |

---

## Core Features

### Feed Filters
- **All** — merged view of trending and rising repos, deduplicated
- **↑ Rising Stars** — repos with >15% star growth in 7 days, or >100 new stars on a smaller base (the "coming stars")
- **⭐ Established** — repos with 5,000+ total stars (the proven tools)

### Trend Cards
Each card shows at a glance:
- Repository name & owner avatar
- AI-generated 2-sentence technical summary
- Star count, fork count, primary language
- 7-day growth delta and a color-coded momentum badge
- Topic tags (e.g. `#agent`, `#llm-framework`)

### Quick View Modal
Click any card to open a detail panel with:
- Full AI TL;DR and description
- Stat grid: stars, forks, 7-day growth count, growth %
- All topic tags and last-updated date
- Three action buttons: **Open on GitHub**, **Save to Watchlist**, **Export to Obsidian**

### Watchlist
- Saved locally in `localStorage` — no login required
- Slide-out panel accessible from the top navbar
- Click any saved repo to re-open its detail modal
- **Export all** to a single Obsidian-ready `.md` file with one click

### Obsidian Export
Single repos or entire watchlists export as clean Markdown:
```markdown
## [owner/repo](https://github.com/owner/repo)

> AI-generated summary goes here.

| Field  | Value    |
|--------|----------|
| ⭐ Stars | 4,200   |
| 📈 Growth (7d) | +312 |
| 💻 Language | Python |

**Tags**: #llm #agent #rag
```

---

## How the Momentum Algorithm Works

The "Rising Stars" signal is calculated as:

```
growth_rate  = (stars_now - stars_7_days_ago) / stars_7_days_ago
growth_delta = stars_now - stars_7_days_ago

isMomentumRepo = growth_rate > 0.15
              OR (growth_delta > 100 AND star_count < 5,000)
```

In production, `stars_7_days_ago` comes from the `star_history` table, which the `/api/cron` endpoint populates every 6 hours via a Vercel Cron Job. Without a database, growth data is estimated from the GitHub API `pushed` date and relative star ranges.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| Data source | GitHub REST API |
| AI summaries | OpenAI GPT-4o-mini |
| Database | Supabase (PostgreSQL) |
| Auth (optional) | Supabase Auth — GitHub OAuth |
| Deployment | Vercel (with Cron Jobs) |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Main dashboard (client)
│   ├── layout.tsx                # Root layout + metadata
│   ├── globals.css               # Dark theme + Tailwind base
│   └── api/
│       ├── repos/route.ts        # GET /api/repos?filter=all|rising|established
│       ├── summary/route.ts      # POST /api/summary — GPT-4o-mini TL;DR
│       └── cron/route.ts         # GET /api/cron — star history sync job
├── components/
│   ├── Feed.tsx                  # Main feed with filter state
│   ├── TrendCard.tsx             # Individual repo card
│   ├── QuickViewModal.tsx        # Detail overlay (Framer Motion)
│   ├── WatchlistPanel.tsx        # Slide-out watchlist sidebar
│   ├── FilterBar.tsx             # All / Rising / Established toggle
│   ├── MomentumBadge.tsx         # Rising / Established pill badge
│   ├── SkeletonCard.tsx          # Loading placeholder
│   └── Navbar.tsx                # Top bar with watchlist button
├── lib/
│   ├── github.ts                 # GitHub API queries + momentum logic
│   ├── openai.ts                 # GPT-4o-mini summary generation
│   ├── obsidian.ts               # Markdown export + file download
│   ├── watchlist.ts              # localStorage watchlist helpers
│   └── supabase/
│       ├── client.ts             # Browser Supabase client
│       └── server.ts             # Server Supabase client (SSR)
├── types/
│   └── index.ts                  # Repository, FeedFilter, GitHubRepo types
supabase/
└── schema.sql                    # PostgreSQL schema + RLS policies
vercel.json                       # Cron schedule (every 6 hours)
.env.local.example                # Required environment variables
```

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd trend-monitor
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in:

| Variable | Where to get it | Required? |
|---|---|---|
| `GITHUB_TOKEN` | [github.com/settings/tokens](https://github.com/settings/tokens) — no scopes needed | Recommended (avoids rate limits) |
| `OPENAI_API_KEY` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) | Optional (enables AI summaries) |
| `NEXT_PUBLIC_SUPABASE_URL` | [app.supabase.com](https://app.supabase.com) → Settings → API | Optional (enables persistent data) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same as above | Optional |
| `SUPABASE_SERVICE_ROLE_KEY` | Same as above | Optional (for cron sync) |
| `CRON_SECRET` | Any random string | Optional (protects `/api/cron`) |

> The app works without any API keys, but GitHub rate limits unauthenticated requests to 60/hour. Adding a `GITHUB_TOKEN` raises this to 5,000/hour.

### 3. Set up the database (optional)

If you want persistent watchlists and star history, create a Supabase project and run:

```sql
-- In the Supabase SQL editor, paste the contents of:
supabase/schema.sql
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Set the same environment variables in your Vercel project dashboard. The `vercel.json` cron job will automatically call `/api/cron` every 6 hours to refresh star history and AI summaries.

### Enable GitHub OAuth (Watchlist sync)

1. In Supabase → Authentication → Providers, enable **GitHub**.
2. Create a GitHub OAuth App at [github.com/settings/developers](https://github.com/settings/developers).
3. Set the callback URL to `https://your-project.supabase.co/auth/v1/callback`.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and keys to Vercel env vars.

---

## API Reference

### `GET /api/repos`

Returns a list of AI/LLM repositories from GitHub.

| Query param | Values | Default |
|---|---|---|
| `filter` | `all` \| `rising` \| `established` | `all` |

**Response:**
```json
{
  "repos": [
    {
      "id": "614765452",
      "name": "AutoGPT",
      "owner": "Significant-Gravitas",
      "star_count": 184000,
      "growth_rate": 0.03,
      "growth_delta": 210,
      "topics": ["agent", "llm", "python"],
      "language": "Python",
      "ai_summary": null,
      "github_url": "https://github.com/Significant-Gravitas/AutoGPT"
    }
  ],
  "total": 41
}
```

### `POST /api/summary`

Generates a 2-sentence AI summary for a repository.

**Body:**
```json
{
  "name": "AutoGPT",
  "description": "AutoGPT is an open-source AI agent...",
  "topics": ["agent", "llm"],
  "language": "Python"
}
```

**Response:**
```json
{ "summary": "AutoGPT is an open-source framework for building autonomous AI agents that chain LLM calls to complete multi-step tasks. It's the reference implementation for agentic loops and is widely used as a starting point for building custom AI agents." }
```

### `GET /api/cron`

Syncs GitHub star counts to the `star_history` table and generates AI summaries for new repos. Protected by `Authorization: Bearer <CRON_SECRET>`.

---

## Design Philosophy

The UI follows a **Modern Minimalist** direction:

- **Dark-first** — deep charcoal backgrounds (`#0e0e0e`, `#1a1a1a`) with white text hierarchy
- **Subtle depth** — faint borders (`border-white/5`) and hover states (`bg-white/5`) instead of hard shadows
- **Breathing room** — generous padding and whitespace so dense data never feels cluttered
- **Monospace metadata** — star counts, growth percentages, and language names use a monospace font to feel technical and precise
- **Framer Motion** — cards animate in staggered (`delay: index * 40ms`), modals scale and fade, the watchlist slides in from the right

---

## Roadmap

- [ ] GitHub OAuth login for cross-device watchlist sync
- [ ] Topic filter chips (`#agents`, `#rag`, `#fine-tuning`)
- [ ] Real 7-day delta from Supabase `star_history` table
- [ ] Weekly digest email via Resend
- [ ] Search bar with instant filtering
- [ ] "New this week" highlight badge

---

## License

MIT
