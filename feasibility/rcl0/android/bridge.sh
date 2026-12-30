#!/bin/sh
set -eu
host=$(rustc -vV | sed -n 's/^host: //p')
linker="$(rustc --print sysroot)/lib/rustlib/$host/bin/rust-lld"
build_bridge() {
    dir="build/bridge/$1"
    mkdir -p "$dir"
    rustc --target "$2" --crate-type lib --emit=obj -O -C panic=abort \
        src/androidTest/bridge.rs -o "$dir/bridge.o"
    "$linker" -flavor gnu -shared --no-undefined -z max-page-size=16384 \
        -soname libreceipt.so "$dir/bridge.o" -o "$dir/libreceipt.so"
}
build_bridge x86_64 x86_64-linux-android
build_bridge arm64-v8a aarch64-linux-android
