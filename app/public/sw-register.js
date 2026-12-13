// Scope the worker to the directory containing this script, even from /app/.
if ('serviceWorker' in navigator && document.currentScript?.src) {
  navigator.serviceWorker.register(new URL('sw.js', document.currentScript.src)).catch(() => {})
}
