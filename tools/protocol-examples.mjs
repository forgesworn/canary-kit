// Render only frozen cases. A change to library behaviour must never silently
// rewrite the normative outputs. src/protocol-docs.test.ts exercises the sessions.
import { readFileSync, writeFileSync } from 'node:fs'
const spec = new URL('../CANARY.md', import.meta.url)
const data = JSON.parse(readFileSync(new URL('../conformance/vectors.json', import.meta.url)))
const text = readFileSync(spec, 'utf8')
const begin = '<!-- vector-table -->'
const end = '<!-- /vector-table -->'
if (!text.includes(begin) || !text.includes(end)) throw new Error('Missing vector markers')
const rows = data.universal.vectors.slice(0, 12).map(v => {
  const enc = v.encoding
  const format = enc?.format === 'pin' ? enc.digits + '-digit PIN'
    : enc?.format === 'words' ? enc.count + (enc.count === 1 ? ' word' : ' words')
    : v.input ? 'input ' + v.input : 'raw hex'
  const expected = typeof v.expected === 'string' ? v.expected : JSON.stringify(v.expected)
  return '| ' + [v.id, v.function, v.context, v.identity ?? v.identities?.join(', ') ?? '—',
    v.counter, format, '`' + expected + '`'].join(' | ') + ' |'
})
const sessions = data.sessions.flatMap(v => v.roles.map(role => {
  const { normal, duress } = v.expected[role]
  return '| ' + [v.id, role, v.preset, v.namespace, v.time, normal, duress].join(' | ') + ' |'
}))
const block = [
  begin, '', '| ID | Function | Context | Identity | Counter | Encoding | Expected |',
  '|---|---|---|---|---|---|---|', ...rows, '',
  'U-11 and U-12 are plain context strings. The directional sessions below use',
  'the same secret and each role name as its own identity. Both peers use the same preset.', '',
  '| ID | Role | Preset | Namespace | Unix seconds | Normal | Duress |',
  '|---|---|---|---|---|---|---|', ...sessions, '', end,
].join('\n')
const updated = text.slice(0, text.indexOf(begin)) + block + text.slice(text.indexOf(end) + end.length)
if (process.argv.includes('--write')) writeFileSync(spec, updated)
else if (text !== updated) throw new Error('Run node tools/protocol-examples.mjs --write')
