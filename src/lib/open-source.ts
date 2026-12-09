// Open source contributions: pull requests seraph27 authored in public repos
// someone else owns. Fetched from GitHub at build time; the committed snapshot
// covers rate-limited or offline builds, and a daily workflow
// (.github/workflows/refresh-open-source.yml) keeps it current.
// No Astro imports here, so `bun scripts/refresh-open-source.ts` can reuse it.
import snapshot from '@/data/open-source.json'

const AUTHOR = 'seraph27'
// Own accounts and work (LunaBill) are not open source contributions
const SCOPE = `author:${AUTHOR} -user:seraph27 -user:rexchao67 -org:LunaBill is:public`
const QUERIES = {
  merged: `is:pr is:merged ${SCOPE}`,
  open: `is:pr is:open ${SCOPE}`,
} as const

export interface OpenSourcePR {
  number: number
  title: string
  url: string
  state: 'merged' | 'open'
  /** merge date for merged PRs, opening date for open ones */
  date: string
}

export interface OpenSourceRepo {
  name: string
  url: string
  description: string | null
  stars: number
  avatar: string
  prs: OpenSourcePR[]
}

interface SearchItem {
  number: number
  title: string
  html_url: string
  created_at: string
  repository_url: string
  pull_request?: { merged_at: string | null }
}

interface SearchPage {
  total_count: number
  incomplete_results: boolean
  items: SearchItem[]
}

async function gh<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'seraph.tw-build',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`)
  return res.json() as Promise<T>
}

async function search(q: string, token?: string) {
  const items: SearchItem[] = []
  for (let page = 1; page <= 10; page++) {
    const res = await gh<SearchPage>(
      `/search/issues?q=${encodeURIComponent(q)}&per_page=100&page=${page}`,
      token,
    )
    // A partial result would quietly drop PRs; let the caller fall back
    if (res.incomplete_results) throw new Error('GitHub search was incomplete')
    items.push(...res.items)
    if (items.length >= res.total_count || res.items.length < 100) break
  }
  return items
}

const newestFirst = (a: { date: string }, b: { date: string }) =>
  b.date.localeCompare(a.date)

export async function fetchContributions(
  token?: string,
): Promise<OpenSourceRepo[]> {
  const [merged, open] = await Promise.all([
    search(QUERIES.merged, token),
    search(QUERIES.open, token),
  ])

  const byRepo = new Map<string, OpenSourcePR[]>()
  const add = (item: SearchItem, state: OpenSourcePR['state']) => {
    const name = item.repository_url.replace(
      'https://api.github.com/repos/',
      '',
    )
    const date =
      state === 'merged' ? item.pull_request?.merged_at : item.created_at
    if (!date) return
    const prs = byRepo.get(name) ?? []
    prs.push({
      number: item.number,
      title: item.title.trim(),
      url: item.html_url,
      state,
      date,
    })
    byRepo.set(name, prs)
  }
  merged.forEach((item) => add(item, 'merged'))
  open.forEach((item) => add(item, 'open'))

  const repos = await Promise.all(
    [...byRepo].map(async ([name, prs]) => {
      const repo = await gh<{
        html_url: string
        description: string | null
        stargazers_count: number
        owner: { avatar_url: string }
      }>(`/repos/${name}`, token)
      return {
        name,
        url: repo.html_url,
        description: repo.description,
        stars: repo.stargazers_count,
        avatar: repo.owner.avatar_url,
        // One timeline, newest first; open PRs sit at their opening date
        prs: prs.sort(newestFirst),
      }
    }),
  )
  // The repo with the latest merged PR leads
  const latest = (r: OpenSourceRepo) =>
    r.prs.find((p) => p.state === 'merged')?.date ?? ''
  return repos.sort((a, b) => latest(b).localeCompare(latest(a)))
}

export const snapshotRepos = snapshot as OpenSourceRepo[]

export const mergedCount = (repos: OpenSourceRepo[]) =>
  repos.reduce(
    (n, r) => n + r.prs.filter((p) => p.state === 'merged').length,
    0,
  )

let cached: Promise<OpenSourceRepo[]> | undefined

/** Live list when GitHub answers, otherwise the committed snapshot */
export function getContributions() {
  cached ??= fetchContributions(process.env.GITHUB_TOKEN)
    .then((repos) => {
      // Zero merged PRs is a GitHub hiccup, not a real answer
      if (mergedCount(repos) === 0 && mergedCount(snapshotRepos) > 0) {
        throw new Error('GitHub returned no merged PRs')
      }
      return repos
    })
    .catch((err: unknown) => {
      console.warn(
        `[open-source] using the committed snapshot: ${err instanceof Error ? err.message : err}`,
      )
      return snapshotRepos
    })
  return cached
}

/** A repo's merged PRs on GitHub, optionally only those merged in a range */
export function mergedPRsUrl(repo: string, merged?: string) {
  const q = `is:pr is:merged author:${AUTHOR}${merged ? ` merged:${merged}` : ''}`
  return `https://github.com/${repo}/pulls?q=${encodeURIComponent(q)}`
}

/** "fix(desktop): show a thing" -> "show a thing" */
export const prSummary = (title: string) =>
  title.replace(/^\w+(\([^)]*\))?!?:\s*/, '')

// PRs named first in a month's news line; otherwise the newest feats lead
const HIGHLIGHTS = new Set(['nuphos/nuphos#377', 'nuphos/nuphos#664'])

export interface MonthOfPRs {
  /** YYYY-MM, the month the PRs were merged (UTC) */
  month: string
  /** The month's newest merge, which orders repos within a month */
  date: string
  repo: string
  count: number
  /** Every PR merged into this repo that month */
  url: string
  headlines: OpenSourcePR[]
}

/** One news entry per repo and month: merged PRs only, newest month first */
export function monthsOfPRs(repos: OpenSourceRepo[], headlines = 2) {
  const months: MonthOfPRs[] = []
  for (const repo of repos) {
    const byMonth = new Map<string, OpenSourcePR[]>()
    for (const pr of repo.prs) {
      if (pr.state !== 'merged') continue
      const month = pr.date.slice(0, 7)
      byMonth.set(month, [...(byMonth.get(month) ?? []), pr])
    }
    for (const [month, prs] of byMonth) {
      const [y, m] = month.split('-').map(Number)
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
      const rank = (p: OpenSourcePR) =>
        HIGHLIGHTS.has(`${repo.name}#${p.number}`)
          ? 0
          : p.title.startsWith('feat')
            ? 1
            : 2
      months.push({
        month,
        date: prs.reduce((d, p) => (p.date > d ? p.date : d), ''),
        repo: repo.name,
        count: prs.length,
        url: mergedPRsUrl(repo.name, `${month}-01..${month}-${last}`),
        headlines: prs
          .sort((a, b) => rank(a) - rank(b) || newestFirst(a, b))
          .slice(0, headlines),
      })
    }
  }
  return months.sort(newestFirst)
}
