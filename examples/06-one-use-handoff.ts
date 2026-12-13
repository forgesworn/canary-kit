/** Two-way collection example for a new integration. No network or real task data. */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createSession, generateSeed } from 'canary-kit/session'

// Provision an independent secret per task. Both sides must agree the stage
// counter. Never reassign it for that task. Keep separate tasks isolated.
const task = generateSeed()
const roles: [string, string] = ['collector', 'courier']
const common = {
  secret: task, namespace: 'collection/v1', roles, preset: 'handoff' as const,
  counter: 1, encoding: { format: 'words' as const, count: 2 },
}
const collector = createSession({ ...common, myRole: 'collector', myIdentity: 'person-A' })
const courier = createSession({ ...common, myRole: 'courier', theirIdentity: 'person-A' })
const directory = mkdtempSync(join(tmpdir(), 'canary-example-'))

// All verifiers must write to the same durable store. One statement wins.
// Surface storage errors to the caller and stop. A failed write is never a pass.
function consume(key: string): boolean {
  const db = new DatabaseSync(join(directory, 'used.sqlite'))
  try {
    db.exec('CREATE TABLE IF NOT EXISTS used (id TEXT PRIMARY KEY NOT NULL)')
    return db.prepare('INSERT INTO used VALUES (?) ON CONFLICT(id) DO NOTHING').run(key).changes === 1
  } finally {
    db.close()
  }
}

try {
  assert.equal((await courier.verifyOnce('wrong', consume)).status, 'invalid')
  const heard = collector.myToken()
  assert.equal((await courier.verifyOnce(heard, consume)).status, 'valid')
  const reopened = createSession({ ...common, myRole: 'courier', theirIdentity: 'person-A' })
  assert.equal((await reopened.verifyOnce(heard, consume)).status, 'invalid')
  assert.equal((await reopened.verifyOnce(collector.myDuressToken(), consume)).status, 'invalid')
  assert.equal((await collector.verifyOnce(courier.myToken(), consume)).status, 'valid')
  console.log('Duplicate refused after reopening. Reverse direction passed.')
} finally {
  task.fill(0)
  // This disposable demonstration ends here. A deployed verifier retains its
  // database for as long as any matching task could ever be accepted again.
  rmSync(directory, { recursive: true, force: true })
}
