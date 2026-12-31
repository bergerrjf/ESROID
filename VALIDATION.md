# Validation — v0.8.6-oss.1

All ten host test suites passed for the new source, including lap NP reset, valid-window behavior, lap average, editable and persistent Wechsel targets, Steps default, correction and display regression tests. Host preview generated; not a native device screenshot.

| Level | Edge 540 | Edge 1050 |
|---|---|---|
| Host tests / render | pass | pass |
| Garmin SDK compiler | not run | not run |
| Official Garmin simulator | not run | not run |
| Physical device | pending | pending |

No 0.8.6 public binaries are distributed yet. Before stable release, additionally verify Wechsel High/Low auto-save and LAP NP reset (blank until 30 consecutive valid samples), in Modern, and verify lap AVP in both displays. Apply the device gates below to the new exact binaries once compiled.

## Historical evidence — v0.8.4-oss.2

Built locally with Garmin Connect IQ SDK 9.3.1 and genuine local Edge 540 and Edge 1050 device packages. Both commands reported BUILD SUCCESSFUL, no warnings. The exact pre-release PRGs are distributed as beta release assets (not tracked in Git). Their checksums are recorded in the device documentation.

All ten host test suites passed, including Steps default, 31 values, final-step hold, reset and persisted selections; including 624 layout/font cases across documented field slots, both displays and themes, missing/zero power, extreme values and long time strings. These are JS adapters of original logic with mocked Garmin APIs and approximate native metrics. Font rendering is host generated, not actual screen capture.

| Level | Edge 540 | Edge 1050 |
|---|---|---|
| Compiler | pass | pass |
| Host tests / render | pass | pass |
| Official Garmin simulator | not run for OSS candidate | not run for OSS candidate |
| Physical device | pending for OSS candidate | pending for OSS candidate |

Earlier private Edge 540 version has device-use history; this does not establish that new app ID, regenerated font assets or candidate binaries work on real devices. A prior Linux simulator startup failure predated this candidate and cannot establish runtime compatibility.

## fēnix 3 compile probe

Direct single-product compile probe with the installed SDK returned exit 101: invalid device ID fenix3 (device package not installed). No PRG or simulator test. The watch supports API 1.4, while current ESROID requires API 3.2. See [legacy port notes](Garmin/Fenix3/README.md).

## Stable release gate — on each device
- [ ] Install exact candidate (check SHA-256) with no existing recording.
- [ ] Create/save full-screen field; restart device and confirm.
- [ ] Native settings accessible (buttons on 540; touch on 1050).
- [ ] Correction OFF and neutral defaults for first profile; create/switch to second profile and confirm OFF.
- [ ] Manual target edit/reopen persists; LAP retains target.
- [ ] Confirm fresh default Steps starts at 100 W; 30 LAP events reach 400 W, further LAPs hold 400 W; restart returns to 100 W. Verify saved Manual/other selection survives reopening. Program override resets on LAP, NEXT correct in Modern.
- [ ] Missing power shows center hollow frame and dashes; zero watt sample displays zero.
- [ ] Live sensor power, moving needle, AVP/NP, HR and lap time respond; compare native power with allowance for smoothing.
- [ ] Modern/Classic, light/dark, compact screen and long lap times legible.
- [ ] Removing candidate does not damage normal data screens or prior private builds. 
- [ ] Record model, firmware, build hash, test date, result. Do not upload personal ride files.

No tester has been contacted as part of this preparation.
