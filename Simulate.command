#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
base="$HOME/Library/Application Support/Garmin/ConnectIQ"
if [[ "$(uname)" != Darwin ]]; then base="$HOME/.Garmin/ConnectIQ"; fi
compiler="$(command -v monkeyc || true)"
if [[ -f "$base/current-sdk.cfg" ]]; then
    sdk="$(tr -d '\r\n' < "$base/current-sdk.cfg")"
    if [[ -x "$sdk/bin/monkeyc" ]]; then compiler="$sdk/bin/monkeyc"; fi
fi
if [[ -z "$compiler" ]]; then
    for tool in "$base"/Sdks/*/bin/monkeyc "$base"/SDKs/*/bin/monkeyc; do
        if [[ -x "$tool" ]]; then compiler="$tool"; fi
    done
fi
if [[ -z "$compiler" ]]; then
    echo "Install the Garmin Connect IQ SDK and Edge 540 device/fonts first."; exit 1
fi
sdkbin="$(cd "$(dirname "$compiler")" && pwd)"
export PATH="$sdkbin:$PATH"
device="${1:-edge540}"
case "$device" in edge540|edge1050) ;; *) echo "Use edge540 or edge1050"; exit 2;; esac
if [[ "${2:-}" == "--build" ]]; then
    bash Build.command "$device"
elif [[ ! -s bin/$device/ESROIDOSS.prg ]]; then
    echo "Missing supplied bin/$device/ESROIDOSS.prg; run with --build to compile."
    exit 1
fi
echo "Testing the supplied PRG (no rebuild unless --build was requested)."
"$sdkbin/connectiq" >/tmp/esroid-oss-simulator.log 2>&1 &
echo 'Wait for the Garmin simulator window to open, then press Enter.'
read -r _
"$sdkbin/monkeydo" "$PWD/bin/$device/ESROIDOSS.prg" "$device"
