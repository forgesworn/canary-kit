import { canaryMark, firstSteps, homeLink, songbirdArt } from './canary.js'
import { wireThemeToggle } from './header.js'
import { escapeHtml } from '../utils/escape.js'

const icons = {
  key: '<path d="M14 14a6 6 0 1 0-4-4l-7 7v4h4v-3h3v-2z"/><circle cx="16" cy="8" r="1"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  recover: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2"/>',
  relay: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  code: '<path d="m7 8-5 4 5 4m10-8 5 4-5 4m-3-12-4 16"/>',
}

function icon(key: keyof typeof icons): string {
  return `<svg class="start-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`
}

export interface LoginInviteContext {
  label: string
  title: string
  hint: string
  signetButton: string
  quickStartHint: string
}

export function renderStart(app: HTMLElement, inviteContext: LoginInviteContext | null, relayRows: string): void {
  app.innerHTML = `
    <div class="lock-screen start">
      <header class="start-bar">
        <h1><a class="start-brand" ${homeLink}>${canaryMark}CANARY</a></h1>
        <nav aria-label="About Canary">
          <button id="start-help" type="button" aria-haspopup="dialog">How it works</button>
          <button id="theme-toggle" class="start-theme" type="button"></button>
        </nav>
      </header>

      <main class="start-main">
        <div class="start-intro">
          ${songbirdArt}
          <h2 class="lock-screen__hint">${inviteContext ? 'Secure group invitation' : 'Is it really <em>them?</em>'}</h2>
          <p>Set up a shared phrase with people you trust. It changes over time, so you can compare the current words on a call.</p>
        </div>

        <section class="login-panel" aria-labelledby="start-title">
          <h2 id="start-title">${inviteContext ? 'Join a group' : 'Get started'}</h2>
          ${inviteContext ? `
            <section class="login-invite">
              <p class="login-invite__label">${escapeHtml(inviteContext.label)}</p>
              <p class="login-invite__title">${escapeHtml(inviteContext.title)}</p>
              <p class="settings-hint">${escapeHtml(inviteContext.hint)}</p>
            </section>
          ` : ''}

          <p class="start-hint">${inviteContext ? 'Use Signet to keep your key in your signer while CANARY joins the group.' : 'Sync your groups across devices with Nostr.'}</p>
          <button class="btn btn--primary" id="login-signet" type="button">
            ${icon('key')}${escapeHtml(inviteContext?.signetButton ?? 'Sign in with Signet')}
          </button>

          <div class="start-divider">or start without an account</div>

          <form id="offline-form" autocomplete="off">
            <label for="offline-name">Display name</label>
            <div class="login-inline-form">
              ${icon('person')}
              <input class="input" type="text" id="offline-name" aria-describedby="name-note" placeholder="Name or nickname" required />
              <button class="btn" type="submit">Start ${icon('arrow')}</button>
            </div>
            <p id="name-note" class="start-hint">${inviteContext ? escapeHtml(inviteContext.quickStartHint) + ' ' : ''}Your display name may be public on Nostr.</p>
          </form>

          <details class="login-details">
            <summary class="login-details__summary">${icon('recover')}Recover account${icon('down')}</summary>
            <div class="login-details__body">
              <div class="login-tabs">
                <button id="tab-recovery-phrase" type="button" class="btn btn--ghost btn--sm login-tabs__btn login-tabs__btn--active">Recovery Phrase</button>
                <button id="tab-shamir-shares" type="button" class="btn btn--ghost btn--sm login-tabs__btn">Shamir Shares</button>
              </div>

              <div id="panel-recovery-phrase">
                <p class="settings-hint">Paste your 12-word recovery phrase to restore your account.</p>
                <form id="mnemonic-login-form" class="login-stack-form" autocomplete="off">
                  <textarea class="input login-secret-input" id="login-mnemonic" aria-label="Recovery phrase" spellcheck="false" placeholder="Enter your 12 recovery words..." rows="3"></textarea>
                  <button class="btn btn--primary" type="submit">Recover account</button>
                </form>
              </div>

              <div id="panel-shamir-shares" style="display: none;">
                <p class="settings-hint">Paste Shamir shares one at a time to reconstruct your recovery phrase.</p>
                <div class="login-stack-form">
                  <textarea class="input login-secret-input" id="shamir-share-input" aria-label="Shamir share" spellcheck="false" placeholder="Paste a Shamir share (word list)..." rows="3"></textarea>
                  <button class="btn btn--primary" id="shamir-add-share" type="button">Add share</button>
                  <p class="settings-hint login-status-text" id="shamir-status" role="status"></p>
                  <ul id="shamir-share-list" class="login-share-list"></ul>
                  <button class="btn btn--primary" id="shamir-recover" type="button" disabled>Recover</button>
                </div>
              </div>
            </div>
          </details>

          <details class="login-details">
            <summary class="login-details__summary">${icon('relay')}Relays${icon('down')}</summary>
            <div class="login-details__body">
              <p class="settings-hint login-relay-label">Choose which relays CANARY reads from and writes to.</p>
              <ul id="login-relay-list" class="login-relay-list">
                ${relayRows}
              </ul>
              <div class="login-relay-add">
                <input class="input login-relay-add__input" type="url" id="login-relay-input" aria-label="Relay address" spellcheck="false" placeholder="wss://relay.example.com" />
                <button class="btn btn--ghost btn--sm" id="login-relay-add" type="button">Add</button>
                <button class="btn btn--ghost btn--sm" id="login-relay-reset" type="button">Reset</button>
              </div>
              <p class="settings-hint login-status-text" id="login-relay-status" role="status"></p>
            </div>
          </details>
        </section>
      </main>

      <footer class="start-bar start-footer">
        ${homeLink ? `<a href="../spoken-token/index.html" target="_blank" rel="noopener noreferrer">Spoken Token ${icon('external')}</a>` : ''}
        <a href="https://github.com/forgesworn/canary-kit" target="_blank" rel="noopener noreferrer">${icon('code')} Source on GitHub</a>
      </footer>

      <dialog id="start-guide" aria-labelledby="guide-title">
        <form method="dialog">
          <h2 id="guide-title">How Canary works</h2>
          ${firstSteps}
          <button class="btn btn--primary">Got it</button>
        </form>
      </dialog>
    </div>
  `

  wireThemeToggle(app)
  const guide = app.querySelector<HTMLDialogElement>('#start-guide')!
  app.querySelector('#start-help')!.addEventListener('click', () => guide.showModal())
}
