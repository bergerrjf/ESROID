# Change log

## v0.8.6-oss.1 — source beta, 2026-12-31
- Independently adjustable, auto-saved Wechsel High/Low targets, defaults 295/160 W.
- Modern now uses lap AVP/NP; Classic retains lap AVP. NP resets on LAP; 30 valid consecutive samples are required to form a window.
- Retain public Steps default, OSS app identity, neutral correction defaults and OFL font assets. Update display labels, documentation and citation metadata.
- All ten host suites pass. No new public PRGs: SDK compilation, official simulation and physical validation remain pending. Previous 0.8.4 binary beta remains available.

## v0.8.4-oss.2 — public beta, 2026-12-27
- Steps is the default for fresh installations: 100–400 W in 10 W increments (31 targets), one per LAP, holds at final target. Manual and other previously selected programs remain unchanged.
- Updated both device candidates, documentation and tests.
- Streamlined README with display previews, blackbody-inspired Steps chart, Ask your AI prompt, and the updated ESROID poster without fixed wattage.
- fēnix 3 direct compile probe blocked by missing local device package; no legacy binary. Edge PRGs unchanged by the documentation update. The two compiled binaries are available as experimental prerelease assets; physical and official simulator tests remain pending.

## v0.8.4-oss.1 — draft, 2026-12-27
- First proposed open-source distribution, derived from 0.8.4.
- Separate application ID and PRG filename to avoid replacing private ESROID builds.
- Neutral public calibration values and correction OFF by default per profile.
- Newly generated OFL bitmap glyphs in classic Courier-style display, preserving layout metrics.
- Shared code for Edge 540 and 1050; both compiled successfully.
- Human and AI-oriented installation and configuration instructions, device metadata and host-test automation.
- Physical-device and official-simulator validation for this candidate remain pending. No public release yet.

Earlier private development builds are not included or modified.
