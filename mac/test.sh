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
swiftc -D PREVIEW -module-cache-path "$cache" mac/Library.swift mac/Recall.swift mac/Preview.swift -o "$d/preview"
"$d/preview" "$d/preview-data"
