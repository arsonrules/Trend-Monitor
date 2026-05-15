'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Bookmark, Trash2, ExternalLink, Download } from 'lucide-react'
import { Repository } from '@/types'
import { generateObsidianMarkdown, downloadMarkdown } from '@/lib/obsidian'

interface Props {
  isOpen: boolean
  onClose: () => void
  watchlist: Repository[]
  onRemove: (repoId: string) => void
  onRepoClick: (repo: Repository) => void
}

export default function WatchlistPanel({ isOpen, onClose, watchlist, onRemove, onRepoClick }: Props) {
  const handleExportAll = () => {
    if (watchlist.length === 0) return
    const md = generateObsidianMarkdown(watchlist)
    downloadMarkdown(md, 'ai-trends-watchlist.md')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-sm bg-[#161616] border-l border-white/10 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-blue-400" />
                <h2 className="font-semibold text-white">Watchlist</h2>
                <span className="ml-1 px-1.5 py-0.5 text-xs rounded-md bg-white/5 text-slate-400 font-mono">
                  {watchlist.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {watchlist.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <Bookmark className="w-10 h-10 text-slate-700 mb-3" />
                  <p className="text-sm font-medium text-slate-500">Your watchlist is empty</p>
                  <p className="text-xs text-slate-600 mt-1">Save repos from the feed to revisit later.</p>
                </div>
              ) : (
                watchlist.map(repo => (
                  <motion.div
                    key={repo.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="group flex items-start gap-3 p-3 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 transition-colors cursor-pointer"
                    onClick={() => onRepoClick(repo)}
                  >
                    {repo.avatar_url && (
                      <img src={repo.avatar_url} alt={repo.owner} className="w-7 h-7 rounded-full flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-500 truncate">{repo.owner}</p>
                      <p className="text-sm font-medium text-white truncate">{repo.name}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {(repo.ai_summary ?? repo.description ?? '').slice(0, 60)}…
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <a
                        href={repo.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="p-1 rounded text-slate-600 hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        onClick={e => { e.stopPropagation(); onRemove(repo.id) }}
                        className="p-1 rounded text-slate-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {watchlist.length > 0 && (
              <div className="p-4 border-t border-white/5">
                <button
                  onClick={handleExportAll}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-white/10 text-slate-300 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export All to Obsidian
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
