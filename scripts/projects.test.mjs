import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('Projects shows the newest start dates first', () => {
  const html = readFileSync(new URL('../dist/projects/index.html', import.meta.url), 'utf8')
  const dates = Array.from(html.matchAll(/\b([A-Z][a-z]{2}) (\d{4})\s*→/g), ([, month, year]) =>
    Date.parse(`1 ${month} ${year} UTC`),
  )
  assert.ok(dates.length > 1, 'Expected project date ranges in the built page')
  assert.deepEqual(dates, [...dates].sort((a, b) => b - a))
})
