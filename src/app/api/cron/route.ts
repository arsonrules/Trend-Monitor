import { NextRequest, NextResponse } from 'next/server'
import { fetchTrendingAIRepos, fetchRisingAIRepos, mapGitHubRepoToRepository } from '@/lib/github'
import { generateRepoSummary } from '@/lib/openai'
import { createClient } from '@supabase/supabase-js'

// Called by Vercel Cron or GitHub Actions — not public
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 })
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  try {
    const [trending, rising] = await Promise.all([
      fetchTrendingAIRepos(),
      fetchRisingAIRepos(),
    ])

    const seen = new Set<string>()
    const allRaw = [...rising, ...trending].filter(r => {
      if (seen.has(String(r.id))) return false
      seen.add(String(r.id))
      return true
    })

    let upserted = 0

    for (const raw of allRaw.slice(0, 50)) {
      const repo = mapGitHubRepoToRepository(raw)

      // Fetch previous star count for delta
      const { data: prev } = await supabase
        .from('star_history')
        .select('star_count')
        .eq('repo_id', repo.id)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      const sevenDayPrev = prev?.star_count ?? repo.star_count
      const delta = repo.star_count - sevenDayPrev
      const rate = sevenDayPrev > 0 ? delta / sevenDayPrev : 0

      // Generate AI summary if missing
      let ai_summary: string | null = null
      const { data: existing } = await supabase
        .from('repositories')
        .select('ai_summary')
        .eq('id', repo.id)
        .maybeSingle()

      if (existing?.ai_summary) {
        ai_summary = existing.ai_summary
      } else if (process.env.OPENAI_API_KEY) {
        ai_summary = await generateRepoSummary(
          repo.name,
          repo.description,
          repo.topics,
          repo.language
        )
      }

      await supabase.from('repositories').upsert({
        ...repo,
        growth_delta: delta,
        growth_rate: rate,
        ai_summary,
        last_updated: new Date().toISOString(),
      })

      await supabase.from('star_history').insert({
        repo_id: repo.id,
        star_count: repo.star_count,
      })

      upserted++
    }

    return NextResponse.json({ ok: true, upserted })
  } catch (err) {
    console.error('[cron] error:', err)
    return NextResponse.json({ error: 'Cron failed' }, { status: 500 })
  }
}
