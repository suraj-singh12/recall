# R05 · Local keyword and metadata search

Base 1db48d28042afc6798fc4aa82d2f766e9f6c8c06. Source 533e6c7398a42a111ab03092b3610fb56cd26e19. Node 24.22.3 and Chromium 156 with synthetic local data.

From app/

```sh
npm run build
node --js-base-64 --test --test-isolation=none tests/*.test.mjs
for file in tests/browser-order.cjs tests/browser-glance.cjs tests/browser.cjs
do
  CHROME=/usr/bin/chromium node --js-base-64 "$file"
done
sha256sum dist/index.html dist/sw.js dist/assets/*
```

Build, typecheck, 11/11 Node tests and all three browser suites passed. Node coverage includes normalized Unicode and metadata. Browser checks cover mixed source/date/time/text, no cross-capture matches, device filtering, exact original selection, dated newest-first rows, keyboard, restore and offline restart. Node results reused after presentation edits with identical library and Node test files. No storage, schema or authority changes.

Compared local Search against the frozen design at 320, 375, 414 and 1200 CSS pixels. Replaced the Today grid in Search Glance with dated rows, time, preview and source. Source wraps at 320 without horizontal overflow. The local trial retains explicit device and view controls. Voice and photo buttons filter saved media. No typo correction, extraction, voice input, image matching, physical browser qualification or performance claim.

Frozen tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 unchanged. All 14 passed with `sha256sum -c prototype/SHA256SUMS` at repository root.

```
f5c9b1389bdba6386f8c278dd85ab9a31c076b27a1069e9dfa236498431547fc  dist/index.html
c5e4256ec0c6557b44a48f996db8db595749aa1e69c119567338545349d43d3d  dist/sw.js
c2b36768f4990d0a10133e0bc6d4d42f2db3d3e20eb63eaf8c1a20666257193e  dist/assets/index-B4DMYxd8.css
e317e45f8d9449a51d0eca28f7a0d29909caa851bf324ffb10405dd751f71427  dist/assets/index-C6Hxhn_J.js
```
