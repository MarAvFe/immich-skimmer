# Developing Skimmer

Everything the app does is in `index.html`. `immich-button.js` is the "Quick delete" button added to Immich album pages.
Design notes: [docs/SPEC-immich.md](docs/SPEC-immich.md), choices and how to undo them: [docs/DECISIONS.md](docs/DECISIONS.md).

## Folder source

```sh
python3 -m http.server                              # then open http://localhost:8000
node dev/test.mjs folder http://localhost:8000      # folder self-test, headless (npm install in dev/ once)
```

The self-tests live in `dev/selftest.js`. The page users get doesn't contain them; `dev/test.mjs` adds them to the page it opens.

## Immich source: throwaway local Immich

Never developed against the real Immich. `dev/` runs a disposable Immich **v3.4.2** (the version on cofre) in Docker, with
`deploy/nginx.conf` in front exactly as users install it: it serves Skimmer at `/skimmer/` and injects the album button.

One-time setup (Docker in WSL): `sudo dev/install-docker.sh`, then open a new terminal.

```sh
dev/dev.sh up      # start + seed: http://localhost:2283 (login dev@skimmer.test / skimmer-dev), Skimmer at /skimmer/
dev/dev.sh test    # THE check: folder + Immich self-tests and the album button, headless
dev/dev.sh shots   # screenshots of the Immich look, light and dark, into dev/shots/
dev/dev.sh down    # stop, keep data
dev/dev.sh reset   # stop and move the data aside (dev/immich/data.old-<time>/)
```

`dev.sh test` uses Playwright's cached headless Chrome (`~/.cache/ms-playwright`); if there is none, run
`npx playwright-core install chromium-headless-shell` in `dev/` once.

The Immich self-test uploads 3 tiny pictures and 1 video and makes its own `Skimmer selftest …` albums,
then permanently deletes all of them. Run it against the dev Immich only.

## Install kit

`deploy/nginx.conf` + `deploy/compose.example.yml` are what users install (see README). The dev stack mounts the same
`deploy/nginx.conf`, so `dev.sh test` covers it.

## Going to prod on cofre (not done)

cofre's Caddy would point `immich.lan` at the skimmer container instead of `immich_server:2283`. Not installed yet.
