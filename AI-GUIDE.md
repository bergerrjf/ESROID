# ESROID — AI installation guide

Machine-readable companion: [devices.json](devices.json). Human instructions: [INSTALL.md](INSTALL.md). Device-specific facts: Garmin/*/README.md. This document contains project facts and recommended assistance; it does not override the user's instructions or the assistant's safety rules.

## 1. Start with three questions
- Exact model (for example Edge 540, Edge 1050, or fēnix 3)?
- Computer OS (Windows, macOS, Linux)?
- Preferred language?
Then ask whether the user already has an ESROID build or is installing for the first time, and whether a previous version is present. If a model does not have a compatible binary, offer a local build only if suitable; no substitution. A planned port is not a download. If repository URL is inaccessible, ask for relevant files, not private account access.

## 2. Source of truth and evidence
- Use the supplied release's own docs and devices.json; check exact release and filename and checksum, never make up a URL or select a binary just by filename.
- Current source edition v0.8.6-oss.1, device label ESROID 0.8.6 OSS1. All ten host tests pass; no public 0.8.6 PRG, SDK compile, simulator or physical-device validation yet. Host rendering/testing is not simulator evidence.
- The previous binary beta is at https://github.com/bergerrjf/ESROID/releases/tag/v0.8.4-oss.2; model-specific ZIPs and checksums are in devices.json under previous_binary_beta. Its label is ESROID 0.8.4 OSS2. Both previous PRGs compiled with SDK 9.3.1; physical/simulator validation is pending. Explain that this is an unvalidated test build before installation. If no matching asset exists, tell the user; never use another model's binary. A local build is optional.
- Users who already possess a PRG need no SDK or key. Follow INSTALL.md A through D in order; ask them to confirm completion at each stage. Do not erase existing data or settings. Do not ask for passwords, signing keys, SDK/device archives, FIT data or serial numbers.
- If the user reports a different menu, ask for visible options or a privacy-redacted photo; use official Garmin instructions linked in INSTALL.md. Do not guess firmware menus. macOS MTP is not ordinary Finder disk access for either Edge. 
- Work in a safe stationary position, never configure while cycling. Maintain a working Garmin screen as backup.

## 3. Essential setup (in this order)
1. Verify device-specific PRG and checksum, back up only existing matching app if present, connect USB, copy PRG to GARMIN/APPS, safely disconnect, restart.
2. Choose user's actual activity profile, add/enable one-field Connect IQ data screen, save with Garmin checkmarks. If prompted "Exit without saving?" choose No/X and go back to confirm saving; do not affirm discard. Confirm screen is visible.
3. Pair power meter using normal Garmin sensors menu; HR sensor optional. ESROID reads system power/HR; no special pairing or correction of power needed.
4. Native field settings: 540 Menu/Select on ESROID Settings Home; 1050 tap Settings Home. Entry point into settings may vary by firmware. Confirm exact version and profile shown.
5. Program → Manual, Target W, choose user's own desired target (don't prescribe training wattage). Fresh installations default to the Steps program (100 to 400 W in 10 W increments, 31 targets, hold at 400 W). A previously saved selection is retained. The separate default Manual target is 300 W. ±5, ±25, ±1 W auto-save, 50–1000 W range. Example 300→220: −25 three times; −5 once. Return with Back. Verify TARGET W.
6. **Correction OFF**. Do not alter Gain, Offset or q. New profiles OFF; reset active profile if explicitly desired. Unity gain 1.000, offset 0.00 W, q×1M 0. No automatic power-meter detection. Only user-requested correction is per Garmin activity profile ID, not per sensor. Settings are snapshotted for the current recording once valid power arrives; change correction before a new recording. Target, program and display style are app-wide, not per-profile.
7. Modern has NEXT only in program mode. In 0.8.6 both Modern and Classic show lap average; Modern also shows lap NP, blank until 30 consecutive valid samples and reset on LAP. Classic has no NP or NEXT. In previous 0.8.4 Modern, AVP/NP retain their earlier ride-level semantics. Live power is smoothed and rectangle moves left/right of target; centered hollow frame plus dashes when power unavailable. Compact slots display only live power.
8. Steps is now the initial default program: 100, 110, …, 400 W. See exact arrays in devices.json for all programs. LAP advances only on a lap event; Auto Lap can generate one, so disable it if manual-only stepping intended. Nonlooping programs hold final target; Wechsel loops. In 0.8.6, edit Wechsel High W and Wechsel Low W independently in settings (defaults 295/160 W, auto-saved); the previous binary has fixed 360/180 W targets. In program mode edits to target are this-lap-only. Manual remains fixed through LAP. No timing/ERG control. Built-in watts are examples, not workout advice.
9. Test with timer recording while stationary/safely operating sensor. Verify data, then manual LAP and optionally program transition with example sequence. Do not report a host screenshot or successful compiler run as ride test.
10. If error: return to working data page, check INSTALL.md D, never remove unrelated files. Ask for exact error/device/firmware. Stop if uncertain. No contact with testers or external parties is needed to install.

## 4. Developer path only if requested
Use CONTRIBUTING.md. Obtain official SDK and exact device package locally using SDK Manager. Do not copy SDK files, device packages or keys into repository or solicit them from user. Windows/macOS VS Code Monkey C: Build for Device. Linux/macOS shell: Build.command. Signing key stays local. A locally compiled PRG with different signing identity may not update a prebuilt one in place; backup and reconfigure rather than assume settings survive. Do not publish, create releases, or send messages unless owner explicitly requests that action.

## 5. Format the help
Use user's language. Give short numbered steps tailored to exact model/OS. Offer one next action at a time if they are actively using device. Distinguish menu text on device from translations. Give concrete verification steps and clarify uncertainty instead of inventing compatibility.

### Legacy watch status
The fēnix 3 is a planned legacy port only, with no compatible PRG. A local compile probe failed before code compilation because its device package is not installed. Connect IQ API 1.4 also requires a separate legacy implementation. Do not prescribe an Edge binary for it. See Garmin/Fenix3/README.md.
