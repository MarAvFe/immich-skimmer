# Decisions

Format: reading taken — reason — how to change.

## Immich source (2026-12-02)

- **Companion page, not an Immich plugin** — Immich v3.4.2 plugins are server-side workflow steps with no UI; owner chose this option. — If Immich adds UI plugins, revisit `docs/SPEC-immich.md`.
- **Served from Immich's own origin (`/skimmer/`) and using the Immich login cookie, no API key** — Immich has no CORS and cofre is plain HTTP; an API key in browser storage would be one more secret to leak. — To support another origin you'd need HTTPS + CORS on Immich and an `x-api-key` header in `api()` in `index.html`.
- **Keep/delete = albums "Skimmer keep" / "Skimmer delete"** — visible and reviewable in the normal Immich UI, undo is just "remove from album", no new concepts. — Album names are `IMMICH_ALBUMS` in `index.html`; tags would be the alternative.
- **Finish moves deletes to Immich trash, never `force`** — two safety layers (confirm dialog, then 30-day trash) instead of the folder version's one. — `force: false` in `immichSource.finish`.
- **Kept photos stay in "Skimmer keep" and are skipped next time** — without that memory, "All my photos" would show every kept photo again on each run. — Delete the album in Immich to start over; or drop the exclusion in `immichSource.list`.
- **Only my own photos and videos, not trashed, newest first** — trashing someone else's photo fails anyway. Videos were skipped at first; owner asked for them on 2026-12-02. A video plays muted and looped in the card, over its preview still. — The search body and `video` in `immichSource`.
- **"Full size" opens Immich's own viewer (`/photos/<id>`)** — zoom, metadata and people come free. — `immichSource.view`.
- **Dev Immich pinned to v3.4.2, the version on cofre, ML off** — test against what prod runs; ML is slow and unneeded. — `IMMICH_VERSION` in `dev/immich/immich.env`.
- **Docker from Ubuntu's packages (`docker.io`), not Docker's repo** — Docker's apt repo may lag Ubuntu 26.04. — `dev/install-docker.sh`.
- **"Quick delete" button injected into Immich's pages by the reverse proxy** — owner wants the entry point on the album; Immich v3.4.2 has no UI plugins, so injection is the only way to put it there. It is one fixed-position link that only appears on `/albums/<id>`; if Immich changes, the worst case is no button. — Drop the `sub_filter` lines in `dev/immich/nginx.conf` (and the prod equivalent); QUIT still works at `/skimmer/` and `/skimmer/?album=<id>`.
- **Immich look in Immich mode, neo-brutalism kept for folders** — owner asked for Immich design principles inside Immich; the hosted folder tool keeps its own identity. — The `html.immich` CSS block in `index.html`.
- **Light/dark follows Immich's `immich-ui-theme` localStorage key ("light"/"dark"/"system", read from the v3.4.2 web bundle), else the system setting** — same origin, so Skimmer can read Immich's own choice. If a future Immich renames the key, Skimmer falls back to the system setting. — `applyTheme()` in `index.html`.


## Skimmer (2026-12-02)

- **Renamed QUIT → Skimmer everywhere** (owner: "rename as skimmer everywhere"): the Immich albums, the path `/skimmer/`, the GitHub repo, the hosted page (blog `/tools/skimmer/`, with a permanent redirect from `/tools/quit/` in the blog's `vercel.json`) and the dev stack (old dev data moved to `dev/immich/data.old-*`). Saved keys move from `quit.keys` to `skimmer.keys`; the old key is still read. — Undo per piece: the blog redirect, `KEYS_STORE` in `index.html`.
- **Install = an nginx container in front of Immich (`deploy/`), not instructions per proxy** — one tested path that works behind any HTTPS proxy, and it also solves the button on cofre (stock Caddy can't rewrite pages). The dev stack mounts the same `deploy/nginx.conf`, so the tests cover what users install. — Users who want no button remove the 2 marked lines in `deploy/nginx.conf`.
- **List on awesome.immich.app (Immich's own list), not tlwhittaker/awesome-immich** — the latter had no merges since 2026-01-09 and 19 open PRs. Tagged `Vibe-Coded`, as their reviewers require. — Entry text lives in `docs/my-voice.md` (not committed).
- **MIT licence, copyright "Marcello Avila"** — owner's default licence. — `LICENSE`.
- **Immich side in its own repo, `immich-skimmer`, split from `skimmer` (the web folder tool)** — owner: the web README was perfect and the Immich material made it worse; they are different audiences. The page here keeps the folder code too (one file, same swipes), but its README is Immich-only. — The web repo is MarAvFe/skimmer; the blog hosts the web version.
- **Self-tests kept out of the shipped page, not switched off by a dev flag (2026-12-16)** — an Immich maintainer asked for dev-only on PR 1044; a `localhost` check would still let them run on a real Immich opened at localhost. — To run them from the address bar again, move `dev/selftest.js` back into `index.html` and check `location.hash` at the end.
- **README screenshots use CC0 photos from Wikimedia Commons (2026-12-16)** — owner wanted landscapes and city scenes instead of striped samples; the images are public, so no personal photos. — Upload other photos to an album in the dev Immich and retake `docs/screenshot-immich-*.png` at 1280×800.

## Open

- **Install on cofre**: point cofre's Caddy `immich.lan` at a skimmer container instead of `immich_server:2283`. Not done.
