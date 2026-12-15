# Activity navigation audit

The collection appeared on Quiz/Tools/Library and native workbench views, but its click handler only updated selected. The active view stayed unchanged, so the destination did not render. Each collection item now carries its actual destination view, and activity URLs include the selected ID.

The audit also corrected unreachable follow-up questions in multi-question labs, legacy exercise hashes that lost their requested ID, stale content for missing lab IDs, incomplete search coverage for the six Studios, and popovers that remained open over the canvas. Numbered investigation URLs and stored answer drafts preserve the selected case through reload and interface-language changes. Home-lab receipt/answer drafts are retained locally.

Validation: Node route/parser tests, all 24 collection entries, seven cross-view origins, all 27 embedded lab checkpoints, path/game links, old links, reload/back, search and missing-activity feedback were checked. Browser checks use a stubbed account state, not a live owner sign-in. Existing account and Docker integration tests remain unchanged.
