// Run before first paint. The public page never reads account or app state.
if (document.currentScript.hasAttribute('data-landing')) {
  function openLinkedApp() {
    const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone
    const invite = /^#(?:(?:inv|j|ack|remote)\/|call$)/.test(location.hash)
    // The previous manifest launched at the bare root. Installed users can
    // still request the public page explicitly through the brand link.
    const oldLaunch = installed && location.pathname.endsWith('/') && !location.hash
    if (invite || oldLaunch || location.pathname.endsWith('/app')) {
      location.replace('./app/index.html' + location.search + location.hash)
    }
  }
  openLinkedApp()
  addEventListener('hashchange', openLinkedApp)
} else {
  try {
    const settings = localStorage.getItem('canary:settings')
    if (settings && JSON.parse(settings).theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light')
    }
  } catch { /* Default to dark when storage is unavailable. */ }
}
