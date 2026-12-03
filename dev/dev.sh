#!/usr/bin/env bash
# Throwaway local Immich for developing Skimmer's Immich side. Never touches cofre.
#   ./dev.sh up      start Immich (v3.4.2, like cofre) + proxy on http://localhost:2283, seed sample data
#   ./dev.sh test    run all self-tests (folder + Immich + album button) in a headless browser
#   ./dev.sh shots   screenshots of the Immich look into dev/shots/
#   ./dev.sh status  containers and the last 60 lines of the Immich server log
#   ./dev.sh down    stop it (data kept)
#   ./dev.sh reset   stop it and move its data aside to data.old-<time>/ (delete that by hand when sure)
set -euo pipefail
cd "$(dirname "$0")"
BASE=http://localhost:2283
compose() { docker compose -f immich/compose.yml --env-file immich/immich.env "$@"; }
need_node() { [ -d node_modules ] || npm install --no-fund --no-audit; }

wait_up() {
  printf 'Waiting for Immich'
  for _ in $(seq 120); do
    curl -sf "$BASE/api/server/ping" >/dev/null && { echo ' up.'; return; }
    printf .; sleep 2
  done
  echo; echo 'Immich did not come up; see: docker compose -f immich/compose.yml logs immich-server'; exit 1
}

case "${1:-}" in
  up)    mkdir -p immich/data; compose up -d; wait_up; need_node
         # A sample screen recording (4 s), made with the ffmpeg that ships inside Immich.
         [ -s immich/data/sample.mp4 ] || compose exec -T immich-server ffmpeg -loglevel error -f lavfi \
           -i testsrc2=size=720x1280:rate=30:duration=4 -c:v libx264 -pix_fmt yuv420p \
           -movflags frag_keyframe+empty_moov -f mp4 pipe:1 > immich/data/sample.mp4
         node seed.mjs "$BASE" immich/data/sample.mp4
         echo "Immich: $BASE   Skimmer: $BASE/skimmer/" ;;
  test)  need_node; node test.mjs immich "$BASE" ;;
  shots) need_node; node test.mjs shots "$BASE" ;;
  status) compose ps -a; compose logs --tail 60 immich-server ;;
  down)  compose down ;;
  reset) compose down; [ -d immich/data ] && mv immich/data "immich/data.old-$(date +%Y%m%d-%H%M%S)"; echo 'Data moved aside.' ;;
  *)     sed -n '2,8p' "$0"; exit 1 ;;
esac
