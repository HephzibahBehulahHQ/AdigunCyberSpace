# One subject, all its sources

The knowledge viewer groups 624 retained source records into 416 visible subjects. For example, Nmap previously appeared five times across concept notes, command profiles, documentation and tool references. It now appears once in the directory. Its additional notes are expandable in the same reader, and its JSON export contains all five original source records and identities.

Category filters match any category represented by a subject; search checks every retained title, summary and detail. Grouping uses Unicode-normalized case-insensitive titles, retaining punctuation. Numbered steps such as `01` retain their category so an OSINT step and a learning-path step remain separate. This organises reading material; it does not assert that different source claims or operational contexts are identical. The original knowledge JSON is unchanged, and existing model calculators are unaffected.

The reader also offers up to eight related subjects without repeating the selected subject or another source variant. These deterministic keyword suggestions implement useful behavior from hallo's `knowledge-graph-engine.js`. They do not establish a verified relationship, execute commands or query external services. Labels and controls support English, German, Yoruba and Nigerian Pidgin; source material retains its original language.

The Studio keeps its fixed outer frame. Long notes and related reading scroll inside the existing reader. Native tool references remain documentation, not installed executables. There are still 22 analysis modes, with no additional tool directory or duplicate navigation.

The manifest accounts for each repeated subject group's source identities. This release does not retire the original graph engine: its legacy global-array dependencies and planned ingestion sources require their own verified dispositions. No files are fetched from hallo at runtime.

Validation covers lossless grouping, contextual numbered steps, bounded deterministic suggestions, search/category behavior, actual exports, keyboard navigation, four locales, theme changes and fixed desktop/mobile layout. Account responses are stubbed in UI tests; those tests do not claim registration or account verification.
