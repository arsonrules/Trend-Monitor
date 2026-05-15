import { NextRequest, NextResponse } from 'next/server'
import { generateRepoSummary } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const { name, description, topics, language } = await request.json()

    if (!name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 })
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { summary: description ?? 'AI summaries require an OpenAI API key.' },
        { status: 200 }
      )
    }

    const summary = await generateRepoSummary(name, description, topics ?? [], language)
    return NextResponse.json({ summary })
  } catch (err) {
    console.error('[summary] error:', err)
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
  }
}
