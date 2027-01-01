#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:?Pass an unused absolute directory for the local Mac build}"
[[ "$out" == /* ]] || exit 2
umask 077
mkdir "$out"
app="$out/Recall Mac Trial.app"
mkdir -p "$app/Contents/MacOS"
swiftc -O -module-cache-path "${RECALL_MODULE_CACHE:-$out/cache}" mac/Library.swift mac/Recall.swift mac/Feed.swift mac/Capture.swift mac/Detail.swift -o "$app/Contents/MacOS/Recall"
cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Recall</string>
<key>CFBundleIdentifier</key><string>local.recall.mac.trial</string>
<key>CFBundleName</key><string>Recall Mac Trial</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
plutil -lint "$app/Contents/Info.plist"
codesign --sign - "$app"
codesign --verify --strict "$app"
shasum -a 256 "$app/Contents/MacOS/Recall"
