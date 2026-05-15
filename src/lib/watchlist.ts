import { Repository } from '@/types'

const STORAGE_KEY = 'ai_trend_watchlist'

export function getLocalWatchlist(): Repository[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addToLocalWatchlist(repo: Repository): Repository[] {
  const list = getLocalWatchlist()
  if (list.find(r => r.id === repo.id)) return list
  const updated = [repo, ...list]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

export function removeFromLocalWatchlist(repoId: string): Repository[] {
  const list = getLocalWatchlist().filter(r => r.id !== repoId)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  return list
}

export function isInWatchlist(repoId: string): boolean {
  return getLocalWatchlist().some(r => r.id === repoId)
}
