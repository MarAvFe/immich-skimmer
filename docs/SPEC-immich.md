# Skimmer on Immich — spec

## Problem

Skimmer (formerly QUIT) sorts a local folder with swipes. My photos live in Immich (cofre), where culling hundreds of
screenshots one by one in the Immich UI is slow. I want the same swipe flow over an Immich library.

## Shape

A second *source* in the same `index.html`: Immich, next to the local folder. Not an Immich plugin:
Immich v3.4.2 plugins are server-side WASM workflow steps (triggers `AssetCreate`,
`AssetMetadataExtraction`, `AssetOcrExtraction`, `AssetTagged`) with no UI extension point (checked
in the v3.4.2 OpenAPI spec). The owner chose the companion page on 2026-12-02.

The page is served **from Immich's own address** (`<immich>/skimmer/`, by the reverse proxy in front
of Immich). Same origin means:

- no CORS (Immich sends no CORS headers; checked against cofre),
- no mixed content (cofre's Immich is plain HTTP; the hosted HTTPS page can't call it),
- no API key: the browser's Immich login cookie is sent automatically.

When `/api/server/ping` answers on the page's own origin, the Immich source is offered; otherwise the
page behaves exactly as before.

## Behaviour

| Folder | Immich |
|---|---|
| pick a folder | pick "All my photos" or one of my albums |
| images in the folder | my own photos and videos (not trashed, not other people's); videos play muted in the card |
| move into `keep/` | add to album **Skimmer keep** |
| move into `delete/` | add to album **Skimmer delete** |
| undo | remove from that album |
| finish → permanently delete this session's deletes | finish → move this session's deletes to Immich **trash** (restorable ~30 days) |
| finish → kept go back, folders removed | kept stay in **Skimmer keep**; that album is the "already sorted" memory |
| | photos already in Skimmer keep / Skimmer delete are not shown again |

Order: newest first (Immich's own default). Full size (`V`) opens the photo in Immich's viewer.

## Opinionated calls

See `docs/DECISIONS.md`.

## Out of scope (this round)

- Installing on prod Immich (cofre). Development runs against a throwaway local Immich only.
- Archived/locked photos, partner/shared photos.
- Any server-side plugin or workflow.
- The hosted page talking to Immich (would need HTTPS + CORS on Immich).

## Assumptions and their tests

| Assumption | Cheapest test | Status |
|---|---|---|
| Immich has no CORS and is plain HTTP on cofre | `curl -X OPTIONS` with an `Origin` | confirmed 2026-12-02 (404, no ACAO) |
| Login cookie authorizes same-origin `fetch` and `<img>` | run the self-test logged in by cookie only, no API key | dev Immich |
| Deprecated `search/metadata` fields (`albumIds`, `type`, `page`) still work in v3.4.2 | self-test | dev Immich |
| `DELETE /api/assets {force:false}` trashes, not deletes | self-test checks `isTrashed` and restores | dev Immich |
| Adding an asset already in an album reports `duplicate`, not a failure | self-test | dev Immich |
