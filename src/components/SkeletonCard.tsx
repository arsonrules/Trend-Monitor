export default function SkeletonCard() {
  return (
    <div className="bg-[#1a1a1a] border border-white/5 rounded-xl p-5 animate-pulse">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-7 h-7 rounded-full bg-white/5" />
        <div className="space-y-1.5">
          <div className="h-2.5 w-20 rounded bg-white/5" />
          <div className="h-3.5 w-36 rounded bg-white/5" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 rounded bg-white/5 w-full" />
        <div className="h-3 rounded bg-white/5 w-4/5" />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-3 w-12 rounded bg-white/5" />
        <div className="h-3 w-10 rounded bg-white/5" />
        <div className="h-3 w-14 rounded bg-white/5" />
      </div>
    </div>
  )
}
