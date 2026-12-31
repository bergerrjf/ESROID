# Development

Common source/ contains the power engine, display, settings and programs.
- resources/: Edge 540 atlas / icon.
- resources-edge1050/: larger Edge 1050 atlas / icon.
- Garmin/: model information and validation, not separate forks.
- manifest.xml and monkey.jungle: two supported targets with their resource paths.

## Build locally
Install the official [Connect IQ SDK Manager](https://developer.garmin.com/connect-iq/sdk/), a supported Java runtime and device packages. The preceding v0.8.4-oss.2 builds were verified with SDK 9.3.1. The current v0.8.6-oss.1 source has passed host tests but has not yet been compiled with the SDK. SDK files and packages are local dependencies and not distributed.

### Windows, macOS, Linux with VS Code
1. Install Visual Studio Code and Garmin's Monkey C extension; open repository folder. Install SDK and matching device through SDK Manager.
2. Configure or generate a Connect IQ developer key using the extension; keep outside repo and never share it.
3. Command palette (Ctrl+Shift+P / Cmd+Shift+P) → Monkey C: Build for Device → exact device → separate output directory per model. The project is named ESROID 0.8.6 OSS1. If wizard uses different filename, rename its PRG to ESROIDOSS.prg. If missing another device package, install both declared Edge packages or use shell script with a single target on Unix.
4. Use resulting PRG with INSTALL.md. Signing with a different key is not a guaranteed in-place update.

### macOS/Linux shell
From repo root:

    bash Build.command edge540
    bash Build.command edge1050

The script discovers installed compiler through PATH or Garmin's SDK configuration, and generates a local key at ~/.esroid-oss/developer_key.der if missing. It creates a temporary single-product manifest to allow each target to compile independently. Result: bin/<device>/ESROIDOSS.prg. Keep key securely backed up before distribution; builds signed by another key may need reinstallation. No key or Garmin SDK assets go into Git.

### Tests and previews

    for t in tests/*.cjs; do node "$t"; done
    node tools/render-preview.cjs

Node.js 22+; image preview additionally requires ImageMagick 7 and Inkscape. Regenerate open bitmap fonts with Python/Pillow and locally installed OFL Liberation Mono Bold TTF:

    python tools/make-fonts.py /path/to/LiberationMono-Bold.ttf

Font metrics and glyph images are included; not source TTF. Host adapters run relevant Monkey C logic adapted into JS, not Garmin runtime. Native font metrics are approximate.
Official simulator (when SDK UI works):

    bash Simulate.command edge540 --build
    bash Simulate.command edge1050 --build

Or use VS Code Run Without Debugging and select device. Actual Garmin test still matters.

## Contribute
Use a topic branch and pull request; describe change, model, evidence level and limitations. Add/adjust tests. Do not regress Manual/LAP logic, AVP/NP semantics, original Classic geometry, missing-data behavior, rainbow color scale or profile isolation. For a new device, add a model README, truthful device metadata and dedicated resources if needed; explicitly separate mockup, compile, simulator and physical statuses. Do not include vendor SDK assets, keys, private calibration, personal ride files, tester names or private hardware configurations. Use synthetic data for tests.
