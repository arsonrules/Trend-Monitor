import { GitHubRepo, GitHubSearchResult, Repository } from '@/types'

const GITHUB_API = 'https://api.github.com'

// Separate queries work better than OR combinations in GitHub search
const TRENDING_QUERIES = [
  'topic:llm stars:>500',
  'topic:agent stars:>200',
  'topic:langchain stars:>200',
  'topic:autogen stars:>100',
  'topic:rag stars:>200',
  'topic:generative-ai stars:>300',
]

const RISING_QUERIES = [
  'topic:llm stars:50..2000',
  'topic:ai-agent stars:20..1000',
  'topic:multi-agent stars:10..500',
  'topic:llm-framework stars:20..500',
  'topic:prompt-engineering stars:50..1000',
]

const TOPIC_WEIGHTS: Record<string, number> = {
  agent: 1.0,
  'ai-agent': 1.0,
  'multi-agent': 1.0,
  llm: 0.9,
  'llm-framework': 0.9,
  langchain: 0.9,
  autogen: 0.9,
  rag: 0.8,
  'prompt-engineering': 0.8,
  'generative-ai': 0.8,
  'vector-database': 0.7,
  openai: 0.7,
  anthropic: 0.7,
}

function githubHeaders() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'ai-trend-monitor/1.0',
  }
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`
  }
  return headers
}

async function searchRepos(query: string, perPage = 15): Promise<GitHubRepo[]> {
  const url = `${GITHUB_API}/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`

  try {
    const res = await fetch(url, {
      headers: githubHeaders(),
      next: { revalidate: 3600 },
    })

    if (res.status === 403 || res.status === 429) {
      console.warn('[github] Rate limited for query:', query)
      return []
    }
    if (!res.ok) {
      console.warn('[github] API error', res.status, 'for query:', query)
      return []
    }

    const data: GitHubSearchResult = await res.json()
    return data.items ?? []
  } catch (err) {
    console.warn('[github] Fetch failed for query:', query, err)
    return []
  }
}

export async function fetchTrendingAIRepos(): Promise<GitHubRepo[]> {
  // Run top 3 queries in parallel to avoid hitting rate limits
  const results = await Promise.all(
    TRENDING_QUERIES.slice(0, 3).map(q => searchRepos(q, 15))
  )

  const seen = new Set<number>()
  const merged: GitHubRepo[] = []
  for (const batch of results) {
    for (const repo of batch) {
      if (!seen.has(repo.id)) {
        seen.add(repo.id)
        merged.push(repo)
      }
    }
  }
  // Sort by stars descending
  return merged.sort((a, b) => b.stargazers_count - a.stargazers_count)
}

export async function fetchRisingAIRepos(): Promise<GitHubRepo[]> {
  // Sort by recently updated to catch momentum
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  const results = await Promise.all(
    RISING_QUERIES.slice(0, 3).map(q =>
      searchRepos(`${q} pushed:>${sevenDaysAgo}`, 10)
    )
  )

  const seen = new Set<number>()
  const merged: GitHubRepo[] = []
  for (const batch of results) {
    for (const repo of batch) {
      if (!seen.has(repo.id)) {
        seen.add(repo.id)
        merged.push(repo)
      }
    }
  }
  return merged
}

export function computeTopicScore(topics: string[]): number {
  if (!topics.length) return 0
  const score = topics.reduce((sum, t) => sum + (TOPIC_WEIGHTS[t] ?? 0), 0)
  return Math.min(score / topics.length, 1.0)
}

export function mapGitHubRepoToRepository(
  repo: GitHubRepo,
  growthDelta = 0,
  growthRate = 0
): Repository {
  return {
    id: String(repo.id),
    name: repo.name,
    owner: repo.owner.login,
    description: repo.description,
    star_count: repo.stargazers_count,
    fork_count: repo.forks_count,
    growth_rate: growthRate,
    growth_delta: growthDelta,
    topics: repo.topics ?? [],
    language: repo.language,
    ai_summary: null,
    homepage: repo.homepage,
    last_updated: repo.updated_at,
    github_url: repo.html_url,
    avatar_url: repo.owner.avatar_url,
  }
}

export function isMomentumRepo(repo: Repository): boolean {
  return repo.growth_rate > 0.15 || (repo.growth_delta > 100 && repo.star_count < 5000)
}

export function isEstablishedRepo(repo: Repository): boolean {
  return repo.star_count >= 5000
}
