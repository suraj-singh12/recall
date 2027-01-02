#!/bin/sh
set -eu
umask 022
cd "$(dirname "$0")"
test "$(dpkg --print-architecture)" = amd64
../app/node_modules/.bin/tsc -p tsconfig.native.json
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
Actions=Capture;

[Desktop Action Capture]
Name=Capture
Exec=recall-linux --capture
DESKTOP
# Resolve the actual ABI dependencies on the build host (including t64 names).
# WebKit's JavaScript features also need a floor beyond the linked symbols.
mkdir "$root/debian"
touch "$root/debian/control"
deps=$(cd "$root" && dpkg-shlibdeps -O -xlibwebkit2gtk-4.1-0 usr/bin/recall-linux)
rm "$root/debian/control"
rmdir "$root/debian"
case "$deps" in
  shlibs:Depends=?*) deps=${deps#shlibs:Depends=} ;;
  *) exit 1 ;;
esac
webkit=$(pkg-config --modversion webkit2gtk-4.1)
dpkg --compare-versions "$webkit" ge 2.50.4
cat > "$root/DEBIAN/control" <<CONTROL
Package: recall-linux
Version: 0.1.0~m1
Architecture: amd64
Maintainer: Recall contributors <noreply@users.noreply.github.com>
Depends: $deps, libwebkit2gtk-4.1-0 (>= $webkit)
Description: Recall local encrypted library (unsigned M1 test candidate)
CONTROL
SOURCE_DATE_EPOCH=$(git log -1 --format=%ct -- . ../app)
export SOURCE_DATE_EPOCH
dpkg-deb --root-owner-group --build "$root" target/recall-linux-amd64.deb
sha256sum target/recall-linux-amd64.deb
