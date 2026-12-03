// Adds a "Quick delete" button to Immich album pages that opens Skimmer on that album.
// Immich has no UI plugins, so the reverse proxy in front of Immich injects this file into
// Immich's HTML (see deploy/nginx.conf). It only adds one link; if Immich changes its pages,
// the worst case is that the button doesn't show.
(() => {
  // Only the album grid itself, not the photo viewer inside an album (/albums/<id>/photos/<asset>).
  const ALBUM = /^\/albums\/([0-9a-f-]{36})\/?$/i;
  const ICON = 'M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z'; // mdiDelete
  let link = null;
  // right: 72px keeps it clear of Immich's date scrubber along the right edge.

  function style() {
    const dark = document.documentElement.classList.contains('dark');
    Object.assign(link.style, {
      position: 'fixed', right: '72px', bottom: '24px', zIndex: 50, display: 'flex', alignItems: 'center', gap: '8px',
      padding: '10px 20px 10px 16px', borderRadius: '9999px', font: '600 14px/1 "Google Sans", Overpass, system-ui, sans-serif',
      textDecoration: 'none', boxShadow: '0 4px 14px rgb(0 0 0 / .25)',
      background: dark ? '#adcbfa' : '#4250af', color: dark ? '#000' : '#fff',
    });
  }

  function sync() {
    const m = location.pathname.match(ALBUM);
    if (!m) { link?.remove(); link = null; return; }
    if (!link) {
      link = document.createElement('a');
      link.id = 'skimmer-quick-delete';
      link.title = 'Swipe through this album: keep or delete';
      link.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${ICON}"/></svg>Quick delete`;
      document.body.append(link);
    }
    link.href = `/skimmer/?album=${m[1]}`;
    style(); // follows Immich's light/dark switch
  }

  // Immich is a single-page app that changes pages with history.pushState; polling is the
  // simplest hook that survives its updates.
  setInterval(sync, 400);
  sync();
})();
