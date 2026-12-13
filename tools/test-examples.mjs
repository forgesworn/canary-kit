import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readdirSync } from 'node:fs'

const folder = fileURLToPath(new URL('../examples/', import.meta.url))
const examples = readdirSync(folder).filter(f => /^\d\d-.*\.ts$/.test(f)).sort()
assert.ok(examples.includes('06-one-use-handoff.ts'))
for (const file of examples) {
  const output = execFileSync(process.execPath, [file], { cwd: folder, encoding: 'utf8' })
  if (file.startsWith('01-')) assert.match(output, /Two-way call, mismatch and private signal passed/)
  if (file.startsWith('06-')) assert.match(output, /Duplicate refused after reopening/)
  console.log(file, 'passed')
}
