'use client'

import { FeedFilter } from '@/types'

interface Props {
  active: FeedFilter
  onChange: (f: FeedFilter) => void
  counts?: { all: number; rising: number; established: number }
}

const FILTERS: { key: FeedFilter; label: string; desc: string }[] = [
  { key: 'all',         label: 'All',         desc: 'Everything' },
  { key: 'rising',      label: '↑ Rising',    desc: 'High momentum' },
  { key: 'established', label: '⭐ Established', desc: 'High stars' },
]

export default function FilterBar({ active, onChange, counts }: Props) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-white/4 border border-white/5 w-fit">
      {FILTERS.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
            active === key
              ? 'bg-white text-black shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {label}
          {counts && (
            <span className={`ml-1.5 font-mono text-xs ${active === key ? 'text-slate-500' : 'text-slate-600'}`}>
              {counts[key]}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
