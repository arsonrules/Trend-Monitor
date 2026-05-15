import { Repository } from '@/types'

export function generateObsidianMarkdown(repos: Repository[]): string {
  const date = new Date().toISOString().split('T')[0]

  const header = `# AI Agent / LLM Trend Report
**Generated**: ${date}
**Source**: AI Trend Monitor
**Count**: ${repos.length} repositories

---

`

  const body = repos
    .map(repo => {
      const growth =
        repo.growth_rate > 0
          ? `+${(repo.growth_rate * 100).toFixed(1)}% (7d)`
          : 'N/A'

      return [
        `## [${repo.owner}/${repo.name}](${repo.github_url})`,
        '',
        repo.ai_summary
          ? `> ${repo.ai_summary}`
          : repo.description
          ? `> ${repo.description}`
          : '',
        '',
        `| Field | Value |`,
        `|-------|-------|`,
        `| ⭐ Stars | \`${repo.star_count.toLocaleString()}\` |`,
        `| 📈 Growth (7d) | \`${growth}\` |`,
        `| 🔀 Forks | \`${repo.fork_count.toLocaleString()}\` |`,
        `| 💻 Language | \`${repo.language ?? 'N/A'}\` |`,
        repo.topics.length
          ? `| 🏷 Topics | ${repo.topics.map(t => `\`${t}\``).join(' ')} |`
          : '',
        repo.homepage ? `| 🔗 Homepage | ${repo.homepage} |` : '',
        '',
        `**Tags**: ${repo.topics.map(t => `#${t.replace(/-/g, '_')}`).join(' ')}`,
        '',
        '---',
        '',
      ]
        .filter(line => line !== null)
        .join('\n')
    })
    .join('\n')

  return header + body
}

export function downloadMarkdown(content: string, filename?: string): void {
  const date = new Date().toISOString().split('T')[0]
  const name = filename ?? `ai-trends-${date}.md`
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}
