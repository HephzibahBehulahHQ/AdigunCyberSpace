# Retire the duplicate cached Technology Lab entry page

The former root `/sw.js` registered a cache-first worker using `hephzibah-engineering-systems-v50`. It could serve the old green Technology Lab page at the same address as the new CyberSpace design. This was an obsolete cached entry page, not a second product.

The public build now serves a retirement worker at the same URL. It deletes only caches whose names start with `hephzibah-engineering-systems-`, claims existing clients, unregisters itself and installs no fetch handler. The current entry module requests an update only for an existing same-origin root registration with script path `/sw.js`. It neither creates a new root offline worker nor unregisters the separate `/learning/` worker. It does not force an active tab to reload.

Source material, formula definitions, books, tool inventories, localStorage and account data are not removed. The old 1,088-entry catalogue remains source material pending per-entry review; its A/B fallback forms are not treated as completed native domain calculators. Useful functions must have actual variables, units, validation and independently checked equations before their migration is declared complete.

Validation: 54 Node tests pass in this batch. The browser test installs an actual stale root worker, demonstrates that the old cached page is served, applies the real retirement module, and verifies that the current design loads after navigation. The scoped learning worker, its separate cache and saved progress survive. This fixes entry-page caching only; the useful-content audit and hallo retirement remain open.

Legacy toolbench/toolbox/megaTools bookmarks now open native Tools; knowledgeLibrary opens Knowledge, and ebookVault/resourceMatrix open Library. They do not resurrect the old page wrapper.
