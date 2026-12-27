# Garmin fēnix 3 — proposed legacy port

**Status: planned only. No PRG.**

The fēnix 3 has a round 218 × 218 display, 16 colors and a maximum Connect IQ API level of **1.4**. See [Garmin compatible devices](https://developer.garmin.com/connect-iq/compatible-devices/).

## Local compile probe — 2026-12-27

A temporary copy of the current ESROID 0.8.4-oss.2 source and resources was provided with a single-product manifest for fenix3, keeping the modern app's minimum API level 3.2. The installed Connect IQ SDK 9.3.1 compiler was called with the target fenix3. It stopped before source compilation:

    ERROR: Invalid device id specified: 'fenix3'.
    Exit code: 101

Only Edge 540 and Edge 1050 device packages are installed locally. The SDK's documentation contains a fēnix 3 device reference, but not a usable installed target package. No PRG was created and neither the canonical Edge manifest nor the Edge binaries was changed.

## What must change before a real build

- Install the official fēnix 3 device package locally through Garmin's SDK Manager (or a suitable official legacy SDK/toolchain if required). Retain SDK/device files and signing key outside Git and the preparation ZIP.
- Use a separate legacy target with a minimum API compatible with 1.4 and a reduced round-screen layout, available fonts, 16-color palette and constrained memory.
- Replace modern Application.Storage (API 2.4+) and Activity.getProfileInfo (API 3.2+) with legacy-safe handling. Audit settings and timer callbacks, which must not assume modern APIs. Use safe correction-OFF behavior if profile isolation cannot be guaranteed.
- Compile and validate independently on an actual fēnix 3. Do not install an Edge PRG on this watch.

Official API references: [Application.Storage](https://developer.garmin.com/connect-iq/api-docs/Toybox/Application/Storage.html), [Activity.ProfileInfo](https://developer.garmin.com/connect-iq/api-docs/Toybox/Activity/ProfileInfo.html).
