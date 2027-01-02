# R03 · Browser day navigation

Base f35e0422c2fb1de5a758a4d9ff22004cca85ebfc, tested source 66c63b72775660e9f8e6d4fe94bd985bb232d220. No changes to the storage or authority contract. Node 24.22.3 and Chromium 156 with synthetic local data.

From app/

```sh
npm run build
for suite in order glance midnight
do
  CHROME=/usr/bin/chromium node --js-base-64 "tests/browser-$suite.cjs"
done
sha256sum dist/index.html dist/sw.js dist/assets/*
```

Build and typecheck passed. All three suites passed. Order covers ascending Today, newest-first cross-day search without a rail, boundaries of the day, period jumps, scroll movement, device selection, detail return, encrypted restore and offline reopen. Glance covers grouped cards, previews, navigation and keyboard flow. Widths tested were 320, 375, 414 and 1200 CSS pixels. Midnight covers stale targets, retry across a day change and imported device labels. No physical device or native runtime claim.

Frozen tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 unchanged. All 14 passed with `sha256sum -c prototype/SHA256SUMS` from the repository root.

```
e1a55cc5f994f4f332e9edf47813374c32a6d4aa48f4403ba310c99c5aca8335  dist/index.html
1fb88144031c5901e63834a9a40869ace89423167c95bafcd954beb1aefcacbe  dist/sw.js
360c75fff437b228db6f5680f7577e6fecc75be8d11bb7867501d9b9a9e12c4a  dist/assets/index-CIWOcGXr.css
eef776764cd221bbd25659de648d2cb883eeb72a59a3f82f840cf380f49125a3  dist/assets/index-Cbj6VX-d.js
```
