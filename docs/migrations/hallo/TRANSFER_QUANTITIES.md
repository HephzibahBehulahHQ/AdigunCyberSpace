# Explicit data-transfer quantities

The existing `rate` and `transfer` analysis modes retain their identities and their local calculation functions. The Studio now presents actual named quantities instead of requiring a space-separated list.

- Measured average rate: transferred data volume and elapsed seconds; bit/s = 8 × bytes / seconds. No efficiency factor is applied. These are supplied observations, not live host/network measurements.
- Duration forecast: data volume, link capacity in bit/s and efficiency in percent; seconds = 8 × bytes / (capacity × efficiency / 100). Efficiency must be greater than zero and at most 100. This assumes constant effective throughput.
- Input units: B, bit, kB, MB and MiB. Decimal MB is 1,000,000 bytes; binary MiB is 1,048,576 bytes. Eight bits make one byte.

Separate drafts stay only in the current tab's module memory. Switching tools or interface language does not reinterpret or erase the other draft. Reset restores the selected tool's labelled example. Editing clears the previous result and disables export; invalid calculations cannot export a stale result. JSON includes supplied quantities and the local execution scope.

The controls and explanatory copy are available in English, German, Yoruba and Nigerian Pidgin. Long content scrolls inside the existing Studio panels. On narrow 320px screens the header uses two rows within its existing height, preserving all five brand icons and account/theme/language controls.

Verification: model tests use independently calculated decimal/binary and forecast cases, reject invalid quantities and preserve zero-volume observations. Browser tests exercise four locales, themes, three viewport widths, Enter-to-run, isolated drafts, reset, invalid/stale clearing and downloaded JSON. Browser account responses are mocked for UI checks only; these tests do not prove a real sign-in flow.

This change does not add another tool, run network traffic, transfer data to a server, change authentication, or introduce a dependency on the Global website.
