// Refreshes src/data/open-source.json from GitHub: `bun scripts/refresh-open-source.ts`.
// The file is only rewritten when the PR list changes, so star counts moving
// alone do not cause a commit and a redeploy. The site fetches stars live.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  fetchContributions,
  mergedCount,
  snapshotRepos,
  type OpenSourceRepo,
} from '../src/lib/open-source'

const file = fileURLToPath(
  new URL('../src/data/open-source.json', import.meta.url),
)

const prList = (repos: OpenSourceRepo[]) =>
  JSON.stringify(repos.map((r) => [r.name, r.prs]))

const repos = await fetchContributions(process.env.GITHUB_TOKEN)
if (mergedCount(repos) === 0 && mergedCount(snapshotRepos) > 0) {
  throw new Error('GitHub returned no merged PRs; keeping the snapshot')
}

if (prList(repos) === prList(snapshotRepos)) {
  console.log(`unchanged: ${mergedCount(repos)} merged PRs`)
} else {
  writeFileSync(file, JSON.stringify(repos, null, 2) + '\n')
  console.log(
    `updated: ${mergedCount(repos)} merged PRs in ${repos.length} repos`,
  )
}
