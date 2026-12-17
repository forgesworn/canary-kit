// Scope the worker to the directory containing this script, even from /app/.
if ('serviceWorker' in navigator && document.currentScript?.src) {
  const registration = new URL(document.currentScript.src)
  const worker = new URL('sw.js', registration)
  worker.search = registration.search
  navigator.serviceWorker.register(worker).catch(() => {})
}
