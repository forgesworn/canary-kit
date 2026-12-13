import { deriveDirectionalPair, estimateVerificationRisk } from 'spoken-token'
import { estimateCanaryVerificationRisk } from '../../src/token.js'

const el = (id: string) => document.getElementById(id)!
const input = (id: string) => el(id) as HTMLInputElement
const select = (id: string) => el(id) as HTMLSelectElement
let counter = 0
function sample() {
  const pair = deriveDirectionalPair('00'.repeat(31) + '01', 'aviva', ['caller', 'agent'],
    counter, { format: 'words', count: 2 })
  el('sample-a').textContent = pair.caller
  el('sample-b').textContent = pair.agent
  el('step').textContent = 'Interval ' + counter
}
el('next').onclick = () => { counter = (counter + 1) >>> 0; sample() }
el('reset').onclick = () => { counter = 0; sample() }
sample()

function update() {
  const mode = select('mode').value
  const roster = input('roster')
  const interval = input('interval')
  roster.disabled = mode === 'pair'
  el('group').hidden = mode === 'pair'
  const valid = interval.validity.valid && (roster.disabled || roster.validity.valid)
  el('help').classList.toggle('error', !valid)
  if (!valid) {
    for (const id of ['chance', 'bits', 'candidates', 'window']) el(id).textContent = '—'
    return
  }
  const tolerance = Number(select('tolerance').value)
  const options = {
    identities: mode === 'pair' ? 1 : roster.valueAsNumber,
    encoding: { format: 'words', count: Number(select('words').value) } as const,
    tolerance,
  }
  const fallback = mode !== 'pair' && input('fallback').checked
  const risk = mode === 'canary'
    ? estimateCanaryVerificationRisk({ ...options, includeGroupFallback: fallback })
    : estimateVerificationRisk({ ...options, identityMode: fallback ? 'with-group-fallback' : 'identity-only' })
  const percent = 100 * risk.singleAttemptSuccessProbability
  el('chance').textContent = percent.toPrecision(3) + '%'
  el('bits').textContent = risk.effectiveBits.toFixed(1)
  el('candidates').textContent = String(risk.candidates)
  const seconds = (2 * tolerance + 1) * interval.valueAsNumber
  el('window').textContent = seconds.toLocaleString('en-GB') + (seconds === 1 ? ' second' : ' seconds')
}
el('calculator').addEventListener('input', update)
update()
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText('npm install spoken-token')
    el('copy').textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(document.querySelector('.code code')!)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    el('copy').textContent = 'Selected'
  }
}
