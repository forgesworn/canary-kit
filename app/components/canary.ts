// Shared artwork for the public start page and the first group.
import songbird from '../assets/songbird.webp'

// The portable build omits the manifest and has no adjacent site or calculator.
const hosted = typeof document !== 'undefined' && document.querySelector('link[rel="manifest"]')
const installed = globalThis.matchMedia?.('(display-mode: standalone)').matches ||
  (globalThis.navigator as Navigator & { standalone?: boolean })?.standalone
export const homeLink = hosted ? `href="${installed ? '../index.html' : '../'}" aria-label="Canary home"` : ''

export const canaryMark = `
  <svg class="canary-mark" viewBox="0 0 42 42" aria-hidden="true" fill="currentColor">
    <path d="M4 36l3-8C11 18 18 19 21 11a8 8 0 0 1 15 1l5 2-6 2c-1 10-9 16-21 14l-7 7 1-5z"/>
    <circle cx="30" cy="11" r="1.8" fill="var(--bg-deep)"/>
    <path d="M9 28q13-1 16-11M16 30l-1 5m6-5 1 5" fill="none" stroke="var(--bg-deep)" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`

export const songbirdArt = `
  <div class="songbird" aria-hidden="true">
    <svg viewBox="0 0 600 340" fill="none" class="songbird__sky">
      <g stroke="currentColor" stroke-width=".9">
        <circle cx="302" cy="173" r="151" opacity=".21"/>
        <circle cx="302" cy="173" r="169" stroke-dasharray="1 6" opacity=".4"/>
      </g>
      <g fill="currentColor">
        <path d="M150 60q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M454 232q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8M240 11q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6"/>
        <circle cx="188" cy="103" r="1.8"/><circle cx="103" cy="119" r="1.4"/><circle cx="418" cy="283" r="1.8"/>
      </g>
      <path d="M408 82q6 7 4 15m6-22q11 11 8 23m3-31q16 14 12 33" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/>
    </svg>
    <img src="${songbird}" alt="" width="1536" height="1024" fetchpriority="high">
  </div>`

export const firstSteps = `
  <ol class="first-steps">
    <li><strong>Start a group</strong>Invite people you know. Share the invitation privately.</li>
    <li><strong>Compare words on a call</strong>Ask the caller for the current phrase. Choose their name in Canary and check the words they say.</li>
    <li><strong>If in doubt, call back</strong>A match alone can’t prove who’s speaking. Call them on a number you already trust.</li>
  </ol>`
