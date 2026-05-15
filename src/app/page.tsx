'use client'

import { useState } from 'react'
import { Repository } from '@/types'
import Navbar from '@/components/Navbar'
import Feed from '@/components/Feed'
import WatchlistPanel from '@/components/WatchlistPanel'
import QuickViewModal from '@/components/QuickViewModal'
import { getLocalWatchlist, removeFromLocalWatchlist } from '@/lib/watchlist'

export default function HomePage() {
  const [watchlist, setWatchlist] = useState<Repository[]>(() =>
    typeof window !== 'undefined' ? getLocalWatchlist() : []
  )
  const [watchlistOpen, setWatchlistOpen] = useState(false)
  const [selectedFromWatchlist, setSelectedFromWatchlist] = useState<Repository | null>(null)
  const [watchlistModalOpen, setWatchlistModalOpen] = useState(false)

  const handleWatchlistChange = (updated: Repository[]) => {
    setWatchlist(updated)
  }

  const handleRemoveFromWatchlist = (repoId: string) => {
    const updated = removeFromLocalWatchlist(repoId)
    setWatchlist(updated)
  }

  const handleWatchlistRepoClick = (repo: Repository) => {
    setSelectedFromWatchlist(repo)
    setWatchlistModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#0e0e0e] bg-grid">
      <Navbar
        watchlistCount={watchlist.length}
        onWatchlistOpen={() => setWatchlistOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 font-medium mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Live data from GitHub API
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            AI Agent & LLM<br />
            <span className="text-slate-400">Trend Monitor</span>
          </h1>
          <p className="text-slate-500 text-base max-w-xl leading-relaxed">
            Discover rising stars and established leaders in the AI ecosystem.
            Signal over noise — curated by momentum, summarized by AI.
          </p>
        </div>

        {/* Feed */}
        <Feed onWatchlistChange={handleWatchlistChange} />
      </main>

      {/* Watchlist sidebar */}
      <WatchlistPanel
        isOpen={watchlistOpen}
        onClose={() => setWatchlistOpen(false)}
        watchlist={watchlist}
        onRemove={handleRemoveFromWatchlist}
        onRepoClick={handleWatchlistRepoClick}
      />

      {/* Modal from watchlist */}
      <QuickViewModal
        repo={selectedFromWatchlist}
        isOpen={watchlistModalOpen}
        onClose={() => setWatchlistModalOpen(false)}
        isBookmarked={
          selectedFromWatchlist
            ? watchlist.some(r => r.id === selectedFromWatchlist.id)
            : false
        }
        onBookmark={repo => {
          handleRemoveFromWatchlist(repo.id)
          setWatchlist(getLocalWatchlist())
        }}
      />
    </div>
  )
}
