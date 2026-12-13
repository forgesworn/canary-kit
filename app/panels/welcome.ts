// app/panels/welcome.ts — Full-screen welcome for first-time users.
// Hides itself once at least one group exists.

import { firstSteps, songbirdArt } from '../components/canary.js'
import { getState } from '../state.js'

export function renderWelcome(container: HTMLElement): void {
  const { groups } = getState()
  if (Object.keys(groups).length > 0) {
    container.hidden = true
    return
  }

  container.hidden = false
  container.innerHTML = `
    <section class="welcome">
      <div class="welcome__intro">
        ${songbirdArt}
        <h1 class="welcome__title">Your first group</h1>
      </div>
      <div class="welcome__actions">
        <button class="btn btn--primary btn--lg" id="welcome-create">Create Group</button>
        <button class="btn btn--ghost btn--lg" id="welcome-join">Join with Invite</button>
      </div>
      ${firstSteps}
    </section>
  `

  document.getElementById('welcome-create')!.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('canary:create-group'))
  })

  document.getElementById('welcome-join')!.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('canary:join-group'))
  })
}
