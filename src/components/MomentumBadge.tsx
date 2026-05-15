'use client'

import { TrendingUp, Star } from 'lucide-react'
import { Repository } from '@/types'

interface Props {
  repo: Repository
}

export default function MomentumBadge({ repo }: Props) {
  const isRising = repo.growth_rate > 0.15 || (repo.growth_delta > 100 && repo.star_count < 5000)
  const isEstablished = repo.star_count >= 5000

  if (isRising) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <TrendingUp className="w-3 h-3" />
        Rising {repo.growth_delta > 0 ? `+${repo.growth_delta.toLocaleString()}` : ''}
      </span>
    )
  }

  if (isEstablished) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
        <Star className="w-3 h-3" />
        Established
      </span>
    )
  }

  return null
}
