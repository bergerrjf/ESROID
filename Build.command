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
    echo "Install the Connect IQ SDK and the desired Edge device from Garmin SDK Manager first."
    echo "https://developer.garmin.com/connect-iq/sdk/"
    exit 1
fi
java -version || { echo "Install a Java runtime supported by the SDK."; exit 1; }
umask 077
mkdir -p "$HOME/.esroid-oss" bin
key="$HOME/.esroid-oss/developer_key.der"
if [[ ! -s "$key" ]]; then
    temp="$(mktemp "$HOME/.esroid-oss/new.XXXXXX")"
    trap 'rm -f "$temp"' EXIT
    openssl genrsa 4096 | openssl pkcs8 -topk8 -nocrypt -outform DER -out "$temp"
    mv "$temp" "$key"
fi
device="${1:-edge540}"
case "$device" in edge540|edge1050) ;; *) echo "Use edge540 or edge1050"; exit 2 ;; esac
# Build each binary separately; a missing other device must not block this one.
# Temporary manifest is derived from the canonical two-product manifest.
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cp -R source resources resources-edge1050 manifest.xml "$tmp/"
case "$device" in
 edge540) printf 'project.manifest = manifest.xml\nbase.sourcePath = source\nbase.resourcePath = resources\n' > "$tmp/monkey.jungle"; sed 's@<iq:product id="edge1050"/>@@' manifest.xml > "$tmp/manifest.xml" ;;
 edge1050) printf 'project.manifest = manifest.xml\nbase.sourcePath = source\nbase.resourcePath = resources-edge1050\n' > "$tmp/monkey.jungle"; sed 's@<iq:product id="edge540"/>@@' manifest.xml > "$tmp/manifest.xml" ;;
esac
out="$PWD/bin/$device"
mkdir -p "$out"
# Use the public-edition Garmin filename on each target, but use separate folders to avoid mix-ups.
(cd "$tmp" && "$compiler" -f monkey.jungle -d "$device" -y "$key" -w -l 1 -r -o "$out/ESROIDOSS.prg")
echo "Ready to copy bin/$device/ESROIDOSS.prg to GARMIN/APPS on your $device."
