'use client'

import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Star, GitFork, ExternalLink, Bookmark, BookmarkCheck,
  Download, Globe, Calendar, TrendingUp,
} from 'lucide-react'
import { Repository } from '@/types'
import MomentumBadge from './MomentumBadge'
import { generateObsidianMarkdown, downloadMarkdown } from '@/lib/obsidian'

interface Props {
  repo: Repository | null
  isOpen: boolean
  onClose: () => void
  isBookmarked: boolean
  onBookmark: (repo: Repository) => void
}

export default function QuickViewModal({ repo, isOpen, onClose, isBookmarked, onBookmark }: Props) {
  if (!repo) return null

  const handleExport = () => {
    const md = generateObsidianMarkdown([repo])
    downloadMarkdown(md, `${repo.owner}-${repo.name}.md`)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[640px] bg-[#161616] border border-white/10 rounded-2xl z-50 flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 border-b border-white/5">
              <div className="flex items-center gap-3 min-w-0">
                {repo.avatar_url && (
                  <img src={repo.avatar_url} alt={repo.owner} className="w-10 h-10 rounded-full" />
                )}
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{repo.owner}</p>
                  <h2 className="text-lg font-bold text-white truncate">{repo.name}</h2>
                </div>
                <MomentumBadge repo={repo} />
              </div>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* AI Summary */}
              {repo.ai_summary && (
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                  <p className="text-xs font-medium text-blue-400 mb-2 uppercase tracking-wider">AI TL;DR</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{repo.ai_summary}</p>
                </div>
              )}

              {/* Description */}
              {repo.description && repo.description !== repo.ai_summary && (
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Description</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{repo.description}</p>
                </div>
              )}

              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Stars', value: repo.star_count.toLocaleString(), icon: Star, color: 'text-amber-400' },
                  { label: 'Forks', value: repo.fork_count.toLocaleString(), icon: GitFork, color: 'text-slate-400' },
                  { label: '7d Growth', value: repo.growth_delta > 0 ? `+${repo.growth_delta.toLocaleString()}` : '—', icon: TrendingUp, color: 'text-emerald-400' },
                  { label: 'Growth %', value: repo.growth_rate > 0 ? `${(repo.growth_rate * 100).toFixed(1)}%` : '—', icon: TrendingUp, color: 'text-emerald-400' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-white/3 rounded-xl p-3 border border-white/5">
                    <Icon className={`w-4 h-4 mb-1.5 ${color}`} />
                    <p className="font-mono text-sm font-semibold text-white">{value}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Topics */}
              {repo.topics.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">Topics</p>
                  <div className="flex flex-wrap gap-2">
                    {repo.topics.map(t => (
                      <span key={t} className="px-2.5 py-1 text-xs rounded-lg bg-white/4 border border-white/5 text-slate-400">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta */}
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                {repo.language && (
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-400" />
                    {repo.language}
                  </span>
                )}
                {repo.homepage && (
                  <a href={repo.homepage} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                    onClick={e => e.stopPropagation()}>
                    <Globe className="w-3 h-3" /> Homepage
                  </a>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" />
                  Updated {new Date(repo.last_updated).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Footer actions */}
            <div className="p-4 border-t border-white/5 flex flex-col sm:flex-row gap-2">
              <a
                href={repo.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white text-black rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors"
                onClick={e => e.stopPropagation()}
              >
                <ExternalLink className="w-4 h-4" />
                Open on GitHub
              </a>

              <button
                onClick={e => { e.stopPropagation(); onBookmark(repo) }}
                className="flex items-center justify-center gap-2 py-2.5 px-4 border border-white/10 text-white rounded-lg text-sm font-medium hover:bg-white/5 transition-colors"
              >
                {isBookmarked
                  ? <><BookmarkCheck className="w-4 h-4 text-blue-400" /> Saved</>
                  : <><Bookmark className="w-4 h-4" /> Watchlist</>
                }
              </button>

              <button
                onClick={e => { e.stopPropagation(); handleExport() }}
                className="flex items-center justify-center gap-2 py-2.5 px-4 border border-white/10 text-slate-400 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                Obsidian
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
