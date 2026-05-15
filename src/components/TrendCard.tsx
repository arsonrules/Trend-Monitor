'use client'

import { motion } from 'framer-motion'
import { Star, GitFork, Bookmark, BookmarkCheck, ExternalLink } from 'lucide-react'
import { Repository } from '@/types'
import MomentumBadge from './MomentumBadge'

interface Props {
  repo: Repository
  onClick: (repo: Repository) => void
  isBookmarked: boolean
  onBookmark: (repo: Repository) => void
  index: number
}

const LANG_COLORS: Record<string, string> = {
  Python: '#3572A5',
  TypeScript: '#2b7489',
  JavaScript: '#f1e05a',
  Rust: '#dea584',
  Go: '#00ADD8',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
}

export default function TrendCard({ repo, onClick, isBookmarked, onBookmark, index }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="group relative bg-[#1a1a1a] border border-white/5 rounded-xl p-5 cursor-pointer hover:border-white/10 hover:bg-[#1f1f1f] transition-all duration-200"
      onClick={() => onClick(repo)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {repo.avatar_url && (
            <img
              src={repo.avatar_url}
              alt={repo.owner}
              className="w-7 h-7 rounded-full flex-shrink-0 opacity-80"
            />
          )}
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">{repo.owner}</p>
            <h3 className="text-sm font-semibold text-white truncate leading-tight">
              {repo.name}
            </h3>
          </div>
        </div>

        <button
          onClick={e => { e.stopPropagation(); onBookmark(repo) }}
          className="flex-shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
          aria-label={isBookmarked ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {isBookmarked
            ? <BookmarkCheck className="w-4 h-4 text-blue-400" />
            : <Bookmark className="w-4 h-4" />
          }
        </button>
      </div>

      {/* Summary */}
      <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-2">
        {repo.ai_summary ?? repo.description ?? 'No description available.'}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-3">
          {/* Stars */}
          <span className="flex items-center gap-1 font-mono text-xs text-slate-400">
            <Star className="w-3 h-3 text-amber-400" />
            {repo.star_count >= 1000
              ? `${(repo.star_count / 1000).toFixed(1)}k`
              : repo.star_count.toLocaleString()}
          </span>

          {/* Forks */}
          <span className="flex items-center gap-1 font-mono text-xs text-slate-500">
            <GitFork className="w-3 h-3" />
            {repo.fork_count >= 1000
              ? `${(repo.fork_count / 1000).toFixed(1)}k`
              : repo.fork_count.toLocaleString()}
          </span>

          {/* Language */}
          {repo.language && (
            <span className="flex items-center gap-1 font-mono text-xs text-slate-500">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: LANG_COLORS[repo.language] ?? '#888' }}
              />
              {repo.language}
            </span>
          )}
        </div>

        <MomentumBadge repo={repo} />
      </div>

      {/* Topics */}
      {repo.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 4).map(topic => (
            <span
              key={topic}
              className="px-2 py-0.5 rounded-md text-xs text-slate-500 bg-white/4 border border-white/5"
            >
              #{topic}
            </span>
          ))}
        </div>
      )}

      {/* Hover open-link indicator */}
      <div className="absolute top-4 right-12 opacity-0 group-hover:opacity-100 transition-opacity">
        <ExternalLink className="w-3 h-3 text-slate-600" />
      </div>
    </motion.div>
  )
}
