# Publication and release checklist

ESROID v0.8.6-oss.1 is a source beta under the MIT license; v0.8.4-oss.2 remains the previous experimental binary beta. Stable binary distribution requires further validation.

1. Keep the public-build signing key securely local. Before distributing binaries, verify a maintainable signing plan; never upload the key or SDK. If rebuilding with a different key, redo checksums and runtime validation. Do not assume in-place updates preserve settings.
2. Only track source, documentation, tests, licensed resources and host-rendered previews. Keep private candidate binaries, keys, SDK/device packages, personal calibration coefficients and ride data out of Git.
3. Complete the physical device release gates in VALIDATION.md before marking a build stable. Compile and verify each device separately.
4. Create a version tag and matching GitHub release when the owner approves the exact source snapshot. Source-only prereleases must be explicitly labelled; attach binaries only once compiled and approved. Archive an approved release via the enabled Zenodo integration and add a verified DOI to CITATION.cff when available. Intended separate ZIP per device contains its own PRG, SHA-256 file, device README, INSTALL.md, LICENSE and third-party notices/license file; not SDK, keys or other models. Update actual release asset URLs in devices.json; no fake links.
5. Check on a clean computer that README renders, links work, Ask your AI uses actual public docs, and device downloads match checksums. Maintain truthful support statuses. CI checks host logic only; no Garmin SDK included.
