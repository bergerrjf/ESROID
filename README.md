# ESROID

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25846037.svg)](https://doi.org/10.5281/zenodo.25846037)

**Open Source · MIT** | **Garmin Connect IQ** | **v0.8.6-oss.1 (source beta)**

**Open-source cycling power pacing for Garmin Connect IQ.**

A rainbow gauge turns the difference between current power and a freely chosen power target into a glanceable visual cue.

![ESROID Modern and Classic displays](preview/ESROID-Display-Preview.png)

*Host-rendered display previews using actual ESROID drawing geometry. Garmin native fonts are approximated.*

## Ask your AI

You do not need to be a developer to install ESROID. Let your preferred AI assistant walk you through installation and setup in your own language.

### Your personal installation assistant

Give your AI the link to this repository and copy the following prompt:

```text
Help me install and configure ESROID on my cycling computer.
Read README.md, AI-GUIDE.md, INSTALL.md, devices.json and the
matching device README first. Ask me for my exact device model,
my computer operating system and my preferred language.
Guide me one step at a time and help me set my own target watts.
Keep Correction OFF. Do not substitute binaries from other devices.
```

Compatible with AI assistants that can read repository documentation, or accept uploaded documentation files.

[AI instructions](AI-GUIDE.md) · [Device data (JSON)](devices.json) · [Installation (EN/DE)](INSTALL.md)

## Devices

**Latest source: 0.8.6 OSS1.** The new source passes all ten host test suites, but has not yet been compiled with the Garmin SDK or tested on either device. Build it locally using [CONTRIBUTING.md](CONTRIBUTING.md). The downloadable ZIPs below are the previous binary beta, not 0.8.6.

| Device | Previous beta download (v0.8.4-oss.2) |
|---|---|
| [Garmin Edge 540](Garmin/Edge540/README.md) | [Edge 540 ZIP](https://github.com/bergerrjf/ESROID/releases/download/v0.8.4-oss.2/ESROID-v0.8.4-oss.2-Edge540.zip) |
| [Garmin Edge 1050](Garmin/Edge1050/README.md) | [Edge 1050 ZIP](https://github.com/bergerrjf/ESROID/releases/download/v0.8.4-oss.2/ESROID-v0.8.4-oss.2-Edge1050.zip) |
| [Garmin fēnix 3](Garmin/Fenix3/README.md) | Planned — compile probe blocked |

**Previous experimental binary beta:** both binaries compiled successfully and all host tests passed; the exact public OSS.2 builds have not yet been tested on physical devices or in the official Garmin simulator. Keep a working Garmin screen as backup and test while stationary before riding. See [release notes](https://github.com/bergerrjf/ESROID/releases/tag/v0.8.4-oss.2) and [validation](VALIDATION.md).

## What it does

- Rainbow power gauge with a moving needle.
- Modern and Classic Courier-style displays.
- Freely adjustable target power from 50 to 1,000 W.
- Lap-controlled power programs.
- Next-target preview in Modern mode.
- Heart rate, lap average power and lap time; Modern also shows lap normalized power, which starts after 30 valid consecutive samples.
- Configurable, independently saved Wechsel High/Low power targets (defaults 295/160 W).
- Optional power-meter correction, disabled by default.
- No subscription, account or internet connection required.

## Default LAP program — Steps

**100–400 W · +10 W / LAP**

![Steps: 31 power targets from 100 W through 400 W, increasing by 10 W per lap, with a warm blackbody-inspired sequential color scale](preview/ESROID-Steps-Blackbody.svg)

31 targets. Advance by pressing LAP. The final target remains at 400 W.

Manual mode and additional programs are also available. The chart colors represent increasing target power, not deviation from the target; the rainbow gauge on the device is unchanged.

## Quick start

1. Download and unzip the previous binary beta ZIP for your exact Garmin model. Verify the SHA-256 checksum in the ZIP.
2. Copy the PRG file to GARMIN/APPS.
3. Restart your Garmin.
4. Add ESROID as a full-screen Connect IQ data field.
5. Select your preferred program or manual target. Leave Correction OFF.
6. Ride.

See the [installation guide](INSTALL.md) for model-specific steps.

## Build and contribute

ESROID is written in Monkey C. All Garmin variants share a common source codebase; the fēnix 3 legacy port is planned.

Contributions, new device ports and bug reports are welcome.

[Source code](source/) · [Build instructions](CONTRIBUTING.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Citation](CITATION.cff)

## Citation

Berger, R. J. F. (2026). *ESROID: Open-source cycling power pacing* (v0.8.6-oss.1). Zenodo. [doi:10.5281/zenodo.25846037](https://doi.org/10.5281/zenodo.25846037).

See [CITATION.cff](CITATION.cff) for machine-readable citation metadata. Cite the archived version used.

## License

[MIT License](LICENSE). Open-source bitmap fonts under the [SIL Open Font License](THIRD_PARTY_NOTICES.md).

**An AeroSpider project.**

<img src="preview/ESROID-Poster.png" alt="ESROID Bavarian Cruise Control — Alpine cycling poster by AeroSpider" width="520">

ESROID is an independent project, not affiliated with or endorsed by Garmin. Configure before riding.
