# Changelog

## [Unreleased]

### Added
- Immich Skimmer: sort the photos and videos of an Immich album (or all of them) with swipes. Keep/delete go to the albums
  "Skimmer keep" / "Skimmer delete"; finishing moves this session's deletes to the Immich trash. Styled like Immich, light and dark.
- "Quick delete" button on Immich album pages that opens Skimmer on that album.
- Install kit (`deploy/`): an nginx container in front of Immich that serves Skimmer and adds the button.
- Throwaway local Immich for development (`dev/dev.sh`), with a headless self-test of the Immich and folder sides.
- Split from [Skimmer](https://github.com/MarAvFe/skimmer) (the web folder tool, formerly QUIT), keeping its history.

### Changed
- The self-tests are no longer in the page users get: they moved to `dev/selftest.js` and only `dev/test.mjs` runs them.
  Opening `#selftest` or `#selftest-immich` does nothing now.
