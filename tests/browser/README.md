# Browser regression checks

These scripts require a local Playwright installation, Chromium at /usr/bin/chromium and a built site served on port 3001. Run node scripts/build-public.mjs and serve dist-public, then run the .cjs scripts. activity-navigation.cjs also accepts CYBERSPACE_TEST_URL.

The account response is stubbed so these navigation checks do not send registration emails or claim to verify a live owner login. The product account transport has separate source/contract tests.

Checks cover all 24 collection entries, cross-view exercise launches, every embedded lab checkpoint, path/game selection, old exercise links, missing IDs and reload/browser history. No production user data is read or changed.
