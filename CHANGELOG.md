# Changelog

## [Unreleased]

### Changed
- Renamed QUIT to Skimmer, including the hosted page (now /tools/skimmer/; the old address redirects) and saved keys (kept). MIT licence added.

### Added
- Immich source: sort the photos and videos of an Immich album (or all of them) with the same swipes. Keep/delete go to the albums
  "Skimmer keep" / "Skimmer delete"; finishing moves this session's deletes to the Immich trash. Styled like Immich, light and dark.
- "Quick delete" button on Immich album pages that opens Skimmer on that album.
- Install kit for Immich (`deploy/`): an nginx container in front of Immich that serves Skimmer and adds the button.
- Throwaway local Immich for development (`dev/dev.sh`), with a headless self-test of the folder and Immich sources.
