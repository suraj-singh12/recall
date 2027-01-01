#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
d=$(mktemp -d "${TMPDIR:-/tmp}/recall-mac-test.XXXXXXXX")
echo "Synthetic evidence: $d"
cache="${RECALL_MODULE_CACHE:-$d/cache}"
swiftc -module-cache-path "$cache" mac/Library.swift mac/Tests.swift -o "$d/tests"
"$d/tests" "$d" write
"$d/tests" "$d" read
if [[ -n "${1:-}" ]]; then
  node mac/exchange.mjs "$1" "$d"
  "$d/tests" "$d" browser
else
  echo "Browser exchange not run. Provide path to app/library.mjs from PR 7."
fi
swiftc -D PREVIEW -module-cache-path "$cache" mac/Library.swift mac/Recall.swift mac/Feed.swift mac/Capture.swift mac/Detail.swift mac/Preview.swift -o "$d/preview"
"$d/preview" "$d/preview-data"
swiftc -D PREVIEW -module-cache-path "$cache" mac/Library.swift mac/Recall.swift mac/Feed.swift mac/Capture.swift mac/Detail.swift mac/Interaction.swift -o "$d/interaction"
mkdir "$d/qa"
"$d/interaction" "$d/qa"
swiftc -O -module-cache-path "$cache" mac/Library.swift mac/Capacity.swift -o "$d/capacity"
"$d/capacity" "$d"
