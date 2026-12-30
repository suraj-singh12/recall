#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
work=$(mktemp -d /private/tmp/recall-menu.XXXXXXXX)
trap 'rm -rf "$work"' EXIT
ulimit -c 0
swiftc -module-cache-path "$work/cache" menu.swift -o "$work/probe"
TMPDIR="$work/" "$work/probe"
