# Local evidence terminal migration

The existing fixture-terminal activity now uses a bounded virtual filesystem. It replaces the old three-condition demonstration in the native fixed Studio; no additional navigation item or overlapping toolbar is added.

Working commands: help, pwd, ls, cd, cat, write, append, mkdir, touch, cp, literal grep, wc, echo, history and clear. Quotes group file names and text. Arrow keys recall history. Users can reset the workspace with confirmation or export its files as JSON. Text is rendered with textContent, never executable HTML. Names, file contents and history remain in memory; no host files, network scans or operating-system shell are accessed.

This adapts useful browser-local navigation/history from hallo's terminal source and expands evidence editing. It does not claim that hallo's explanatory Nmap/ping commands executed actual tools. The fictional DNS and access-log fixtures are labelled. Native analysis and reference catalogues remain separate existing activities.

Resource limits: 100 files, 100 directories, 64 KiB per file, 8 KiB UTF-8 per command, 200 history entries, 100,000 displayed transcript characters. Failed writes preserve existing content. Data survives in-product activity/language changes while the page remains open, but not a reload. Reset discards it only after confirmation.

Validation: 52 Node tests pass, including navigation/path normalization, quoted Unicode file editing, copy/search/counting, invalid commands, limits, export and reset. Browser acceptance against the public build passes EN/DE/YO/PCM, both themes, desktop/mobile fixed layout, editing, search, history, JSON download and reset. The account endpoint was mocked only for UI testing; no new real signup verification is claimed. The public builder explicitly permits and content-addresses the new module. No dependency or service is added.

Source provenance is hallo commit bfad3633b8f2ffcbe14935f3d0f03343a086e9bf. Original source rights notes are retained alongside this document. This is one completed migration capability; the remaining per-feature audit is still open. Do not delete hallo yet.
