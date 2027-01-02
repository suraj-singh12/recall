#!/bin/sh
set -eu
umask 022
cd "$(dirname "$0")"
test "$(dpkg --print-architecture)" = amd64
if test -f ../app/authority.d.mts; then
    ../app/node_modules/.bin/tsc -p tsconfig.native.json
fi
node renderer.mjs
cargo build --locked --release
root=$(mktemp -d)
chmod 0755 "$root"
trap 'rm -rf "$root"' EXIT
install -Dm755 target/release/recall-linux "$root/usr/bin/recall-linux"
install -Dm644 icons/icon.png "$root/usr/share/icons/hicolor/32x32/apps/recall-linux.png"
mkdir -p "$root/DEBIAN" "$root/usr/share/applications"
cat > "$root/usr/share/applications/recall-linux.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=Recall
Exec=recall-linux
Icon=recall-linux
Terminal=false
Categories=Utility;
DESKTOP
cat > "$root/DEBIAN/control" <<'CONTROL'
Package: recall-linux
Version: 0.1.0~m1
Architecture: amd64
Maintainer: Recall contributors <noreply@users.noreply.github.com>
Depends: libc6 (>= 2.41), libgtk-3-0t64, libwebkit2gtk-4.1-0 (>= 2.52), libjavascriptcoregtk-4.1-0, libsoup-3.0-0, libglib2.0-0t64, libgcc-s1, libssl3t64, libdbus-1-3
Description: Recall local encrypted library (unsigned M1 test candidate)
CONTROL
SOURCE_DATE_EPOCH=$(git log -1 --format=%ct -- . ../app)
export SOURCE_DATE_EPOCH
dpkg-deb --root-owner-group --build "$root" target/recall-linux-amd64.deb
sha256sum target/recall-linux-amd64.deb
