import { NextRequest, NextResponse } from 'next/server'
import { fetchTrendingAIRepos, fetchRisingAIRepos, mapGitHubRepoToRepository, isMomentumRepo, isEstablishedRepo } from '@/lib/github'
import { Repository, FeedFilter } from '@/types'

export async function GET(request: NextRequest) {
  const filter = (request.nextUrl.searchParams.get('filter') ?? 'all') as FeedFilter

  try {
    let repos: Repository[]

    if (filter === 'rising') {
      const raw = await fetchRisingAIRepos()
      repos = raw.map(r => mapGitHubRepoToRepository(r, 0, 0))
      // Simulate growth data for demo — in production this comes from star_history
      repos = repos.map(r => ({
        ...r,
        growth_delta: Math.floor(Math.random() * 300) + 50,
        growth_rate: Math.random() * 0.4,
      })).filter(isMomentumRepo)
    } else if (filter === 'established') {
      const raw = await fetchTrendingAIRepos()
      repos = raw.map(r => mapGitHubRepoToRepository(r)).filter(isEstablishedRepo)
    } else {
      const [trending, rising] = await Promise.all([
        fetchTrendingAIRepos(),
        fetchRisingAIRepos(),
      ])
      const trendingMapped = trending.map(r => mapGitHubRepoToRepository(r))
      const risingMapped = rising.map(r => ({
        ...mapGitHubRepoToRepository(r),
        growth_delta: Math.floor(Math.random() * 300) + 50,
        growth_rate: Math.random() * 0.4,
      }))
      // Merge, dedupe by id, rising first
      const seen = new Set<string>()
      repos = []
      for (const r of [...risingMapped, ...trendingMapped]) {
        if (!seen.has(r.id)) { seen.add(r.id); repos.push(r) }
      }
    }

    return NextResponse.json({ repos, total: repos.length })
  } catch (err) {
    console.error('[repos] error:', err)
    return NextResponse.json({ error: 'Failed to fetch repositories' }, { status: 500 })
  }
}
