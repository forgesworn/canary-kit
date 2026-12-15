/** Local demonstration with disposable credentials. Never log real phrases. */
import assert from 'node:assert/strict'
import { createSession, generateSeed } from 'canary-kit/session'

const roles: [string, string] = ['caller', 'agent']
const shared = { secret: generateSeed(), namespace: 'support/example', roles, preset: 'call-v2' as const }
const caller = createSession({
  ...shared, myRole: 'caller', myIdentity: 'person-A', theirIdentity: 'person-B',
})
const agent = createSession({
  ...shared, myRole: 'agent', myIdentity: 'person-B', theirIdentity: 'person-A',
})

// Agree the labels and a private response plan before the call. Each person
// reads only their own two words. Each listener checks the complete phrase.
const now = Math.floor(Date.now() / 1000)
const a = caller.myToken(now)
const b = agent.myToken(now)
assert.equal(a.split(' ').length, 2)
assert.equal(b.split(' ').length, 2)
assert.equal(agent.verify(a, now).status, 'valid')
assert.equal(caller.verify(b, now).status, 'valid')
assert.equal(agent.verify(b, now).status, 'invalid')
assert.equal(caller.verify('unrecognised', now).status, 'invalid')
assert.equal(agent.verify(caller.myDuressToken(now), now).status, 'duress')
assert.equal(caller.verify(agent.myDuressToken(now), now).status, 'duress')

// A match can be relayed and can be replayed for up to three 30-second
// intervals. Keep any response to duress private. No alert is sent here.
assert.equal(agent.verify(a, now + 30).status, 'valid')
console.log('Two-way call, mismatch and private signal passed')
