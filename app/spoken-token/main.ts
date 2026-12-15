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

function quantity(value: number): string {
  const scale = [
    [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'],
  ] as const
  for (const [size, name] of scale) {
    if (value >= size) return (value / size).toLocaleString('en-GB', { maximumSignificantDigits: 3 }) + ' ' + name
  }
  return Math.round(value).toLocaleString('en-GB')
}

function chance(probability: number, comparison = false): string {
  if (probability < (comparison ? 0.0001 : 0.01)) return '1 in ' + quantity(1 / probability)
  if (probability > 0.9999) return 'Over 99.99%'
  return (probability * 100).toLocaleString('en-GB', { maximumFractionDigits: 2 }) + '%'
}

// Keep small probabilities accurate even for four-word phrases.
function atLeastOne(p: number, checks: number): number {
  return -Math.expm1(checks * Math.log1p(-p))
}

function update() {
  const mode = select('mode').value
  const roster = input('roster')
  const interval = input('interval')
  roster.disabled = mode === 'pair'
  el('group').hidden = mode === 'pair'
  const valid = interval.validity.valid && (roster.disabled || roster.validity.valid)
  el('help').classList.toggle('error', !valid)
  const meter = document.querySelector('meter')!
  meter.hidden = !valid
  if (!valid) {
    for (const id of ['settings', 'chance', 'limited', 'daily', 'volume', 'alternative', 'bits', 'candidates', 'window']) el(id).textContent = '—'
    return
  }
  const tolerance = Number(select('tolerance').value)
  const words = Number(select('words').value)
  const intervals = 2 * tolerance + 1
  const fallback = mode !== 'pair' && input('fallback').checked
  function estimate(count: number) {
    const options = {
      identities: mode === 'pair' ? 1 : roster.valueAsNumber,
      encoding: { format: 'words', count } as const,
      tolerance,
    }
    return mode === 'canary'
      ? estimateCanaryVerificationRisk({ ...options, includeGroupFallback: fallback })
      : estimateVerificationRisk({ ...options, identityMode: fallback ? 'with-group-fallback' : 'identity-only' })
  }
  const risk = estimate(words)
  const p = risk.singleAttemptSuccessProbability
  const pace = select('pace')
  const checks = 100_000 * Number(pace.value)
  const daily = atLeastOne(p, checks)
  const otherWords = words === 4 ? 3 : words + 1
  const otherDaily = atLeastOne(estimate(otherWords).singleAttemptSuccessProbability, checks)
  el('settings').textContent = (words === 1 ? '1 word' : words + ' words') + ' · ' +
    (intervals === 1 ? '1 accepted interval' : intervals + ' accepted intervals')
  el('chance').textContent = chance(p)
  el('limited').textContent = chance(atLeastOne(p, 3))
  el('daily').textContent = chance(daily, true)
  el('volume').textContent = pace.selectedOptions[0].text + ' per agent · ' + quantity(checks) + ' guesses checked'
  el('alternative').textContent = `With ${otherWords} words, the 24-hour chance is ${chance(otherDaily, true).toLowerCase()}.`
  meter.value = daily
  el('bits').textContent = risk.effectiveBits.toFixed(1)
  el('candidates').textContent = String(risk.candidates)
  const seconds = intervals * interval.valueAsNumber
  el('window').textContent = seconds.toLocaleString('en-GB') + (seconds === 1 ? ' second' : ' seconds')
}
// Only accept existing public settings in example links.
const example = new URLSearchParams(location.search)
for (const id of ['words', 'tolerance']) {
  const field = select(id)
  const value = example.get(id)
  if (value && Array.from(field.options).some(option => option.value === value)) field.value = value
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
