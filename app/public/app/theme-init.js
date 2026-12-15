// Some static hosts return the root landing document for a directory URL.
// Its relative script loads here. Keep invitations in the URL fragment.
if (location.pathname.endsWith('/app/')) {
  location.replace('./index.html' + location.search + location.hash)
}
