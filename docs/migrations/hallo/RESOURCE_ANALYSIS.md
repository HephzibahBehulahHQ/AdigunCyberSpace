# Consolidated resource analysis

Three local modes join the existing CyberSpace analysis selector, bringing it from 14 to 17 working modes. No extra navigation, dashboard or duplicate tool card is introduced.

- Resource usage: supplied used/total values produce remaining capacity and utilisation percentage. This covers the common relationship behind hallo's Disk Space, Inode Usage, CPU Utilization, Memory Utilization, Swap Usage, Open File Count and File Descriptor Limit entries. Inputs must use the same units; used cannot exceed total. CPU inputs mean aggregate busy/total CPU time, not busy time divided by an unrelated wall-clock interval.
- Load per core: supplied load average divided by a positive integer logical CPU count. Load is not CPU-utilisation percentage; runnable and uninterruptible tasks can contribute.
- Port range: validates integer TCP/UDP ports 0–65535 and identifies IANA system/user/dynamic ranges, explicitly noting reserved port 0. A range is not evidence that a service is running.

All modes state that no live host measurement or network connection occurs. Calculations use supplied measurements, run locally and export through the existing analysis controls. Invalid inputs clear prior output and disable export.

Validation: 50 Node tests pass (no skips), including boundaries and invalid inputs. A built-site browser test passes all three modes, four interface languages, themes, mobile/desktop fixed outer layout, and invalid-result clearing. Account service mocked for UI testing only. Existing learning source, account gate, reading catalogue and native activities are unchanged.

Source: hallo bfad3633b8f2ffcbe14935f3d0f03343a086e9bf, cross-domain/legacy-source/mega-tools.js. This completes these mathematical relationships only; it is not evidence that every MegaTools entry is migrated. Do not delete hallo before the remaining ledger and releases are verified.
