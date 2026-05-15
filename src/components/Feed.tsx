'use client'

import { useState, useEffect, useCallback } from 'react'
import { Repository, FeedFilter } from '@/types'
import TrendCard from './TrendCard'
import SkeletonCard from './SkeletonCard'
import QuickViewModal from './QuickViewModal'
import FilterBar from './FilterBar'
import { isInWatchlist, addToLocalWatchlist, removeFromLocalWatchlist, getLocalWatchlist } from '@/lib/watchlist'
import { RefreshCw, Frown } from 'lucide-react'

interface Props {
  onWatchlistChange: (list: Repository[]) => void
}

export default function Feed({ onWatchlistChange }: Props) {
  const [repos, setRepos] = useState<Repository[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<FeedFilter>('all')
  const [selected, setSelected] = useState<Repository | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [watchlist, setWatchlist] = useState<Repository[]>([])

  useEffect(() => {
    setWatchlist(getLocalWatchlist())
  }, [])

  const fetchRepos = useCallback(async (f: FeedFilter) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/repos?filter=${f}`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setRepos(data.repos ?? [])
    } catch (e) {
      setError('Could not load repositories. Check your API keys or network.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRepos(filter)
  }, [filter, fetchRepos])

  const handleFilterChange = (f: FeedFilter) => {
    setFilter(f)
  }

  const openModal = (repo: Repository) => {
    setSelected(repo)
    setModalOpen(true)
  }

  const toggleBookmark = (repo: Repository) => {
    let updated: Repository[]
    if (isInWatchlist(repo.id)) {
      updated = removeFromLocalWatchlist(repo.id)
    } else {
      updated = addToLocalWatchlist(repo)
    }
    setWatchlist(updated)
    onWatchlistChange(updated)
  }

  const risingCount = repos.filter(r => r.growth_rate > 0.15 || (r.growth_delta > 100 && r.star_count < 5000)).length
  const estCount = repos.filter(r => r.star_count >= 5000).length

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <FilterBar
          active={filter}
          onChange={handleFilterChange}
          counts={{ all: repos.length, rising: risingCount, established: estCount }}
        />
        <button
          onClick={() => fetchRepos(filter)}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-white transition-colors disabled:opacity-40"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-sm text-red-400">
          <Frown className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)
          : repos.map((repo, i) => (
            <TrendCard
              key={repo.id}
              repo={repo}
              index={i}
              onClick={openModal}
              isBookmarked={watchlist.some(r => r.id === repo.id)}
              onBookmark={toggleBookmark}
            />
          ))
        }
      </div>

      {/* Empty state */}
      {!loading && !error && repos.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-4xl mb-4">🤖</div>
          <p className="text-slate-400 font-medium">No repositories found</p>
          <p className="text-slate-600 text-sm mt-1">Try a different filter or refresh.</p>
        </div>
      )}

      {/* Modal */}
      <QuickViewModal
        repo={selected}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        isBookmarked={selected ? watchlist.some(r => r.id === selected.id) : false}
        onBookmark={toggleBookmark}
      />
    </div>
  )
}
