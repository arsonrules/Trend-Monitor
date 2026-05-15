export interface Repository {
  id: string
  name: string
  owner: string
  description: string | null
  star_count: number
  fork_count: number
  growth_rate: number
  growth_delta: number
  topics: string[]
  language: string | null
  ai_summary: string | null
  homepage: string | null
  last_updated: string
  github_url: string
  avatar_url: string | null
}

export interface StarHistory {
  id: string
  repo_id: string
  star_count: number
  recorded_at: string
}

export interface UserWatchlist {
  user_id: string
  repo_id: string
  created_at: string
  repository?: Repository
}

export type FeedFilter = 'all' | 'rising' | 'established'

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  owner: { login: string; avatar_url: string }
  description: string | null
  stargazers_count: number
  forks_count: number
  topics: string[]
  language: string | null
  homepage: string | null
  updated_at: string
  html_url: string
}

export interface GitHubSearchResult {
  total_count: number
  items: GitHubRepo[]
}
