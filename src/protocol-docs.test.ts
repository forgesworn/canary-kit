import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { createSession } from './session.js'

const read = (path:string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const suite = JSON.parse(read('conformance/vectors.json'))

it('publishes the executable universal examples and real session outputs', () => {
  const spec = read('CANARY.md')
  for (const v of suite.universal.vectors.slice(0, 12)) {
    const line = spec.split('\n').find(row => row.startsWith('| ' + v.id + ' |'))
    expect(line).toContain(typeof v.expected === 'string' ? v.expected : JSON.stringify(v.expected))
  }
  for (const example of suite.sessions) {
    const {id, preset, namespace, roles, time, expected} = example
    const config = {secret:suite.universal.inputs.secret, preset, namespace, roles}
    for (const [i, role] of roles.entries()) {
      const peer = roles[1-i]
      const a = createSession({...config,myRole:role,myIdentity:role,theirIdentity:peer})
      const b = createSession({...config,myRole:peer,myIdentity:peer,theirIdentity:role})
      expect(a.myToken(time)).toBe(expected[role].normal)
      expect(a.myDuressToken(time)).toBe(expected[role].duress)
      expect(b.verify(a.myToken(time), time).status).toBe('valid')
      expect(b.verify(a.myDuressToken(time), time).status).toBe('duress')
      const row = spec.split('\n').find(line => line.startsWith('| ' + id + ' | ' + role + ' |'))
      expect(row).toContain(expected[role].normal)
      expect(row).toContain(expected[role].duress)
    }
  }
})
