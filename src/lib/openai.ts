import OpenAI from 'openai'

const SYSTEM_PROMPT = `You are a senior software engineer writing ultra-concise repository summaries for a developer audience.
Given a GitHub repository name, description, and topics, produce exactly 2 sentences:
1. What it is / what problem it solves (technical, specific).
2. Why developers should care right now (use case or differentiation).
Be direct. No fluff. No "This repository...". Max 60 words total.`

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

export async function generateRepoSummary(
  name: string,
  description: string | null,
  topics: string[],
  language: string | null
): Promise<string> {
  const userContent = [
    `Repo: ${name}`,
    description ? `Description: ${description}` : '',
    topics.length ? `Topics: ${topics.join(', ')}` : '',
    language ? `Language: ${language}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const response = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userContent },
    ],
    max_tokens: 120,
    temperature: 0.3,
  })

  return response.choices[0]?.message?.content?.trim() ?? description ?? 'No summary available.'
}
