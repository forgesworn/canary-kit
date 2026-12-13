// A static host may return Canary's root HTML for /spoken-token/. Its
// first relative script then lands here. Recover the explicit document
// before the app starts. Never redirect the document itself when offline.
if (location.pathname.endsWith('/spoken-token/')) {
  location.replace('./index.html' + location.search + location.hash)
}
