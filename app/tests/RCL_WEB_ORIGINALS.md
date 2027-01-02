# R04 · Open original captures

Base 57ad7464df744ae2224598fcf67c2b9506964899. Source ac81d9e539adea2e9590327b5cc90f6bfc8deea9. Node 24.22.3 and local Chromium 156. No changes to storage or native interfaces.

From app/

```sh
npm run build
for file in tests/browser-order.cjs tests/browser-glance.cjs tests/browser.cjs
do
  CHROME=/usr/bin/chromium node --js-base-64 "$file"
done
sha256sum dist/index.html dist/sw.js dist/assets/*
```

Typecheck, build and all three Chromium suites passed. Coverage includes image sizing, offline video metadata, byte-exact download from mobile Search, inert HTML fallback, malformed UTF-8, clipping inside a multibyte character, keyboard and responsive detail views. Preview support depends on browser codecs. Unsupported formats retain original download.

For review 26, the long-day fixture has 25 captures. Click the 23:30 entry, switch to its 23:45 addition, then use Back or Close. At 1200 and 375 CSS pixels the original entry regains focus and both page and timeline scroll positions match. With default mouse focus suppressed the old handler failed the focus assertion. Explicitly focusing the clicked row before opening detail resolved it.

WebKit executable unavailable. On a host with Playwright WebKit already present, run `WEBKIT=1 node --js-base-64 tests/browser-order.cjs` from app/. WebKit, Safari and physical touch remain unverified.

Frozen tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 unchanged. All 14 checks passed with `sha256sum -c prototype/SHA256SUMS` at repository root.

```
37a16043562f977eb1b31f6bce72e109f513ff1752158fcecf98daa9b284a814  dist/index.html
d14422d1e786caa8e0962a6274b759ebe248d12a0a9a35b0b55e06c1f1465272  dist/sw.js
4778b493f3d6aad427a201993ac63e8d2573f05e2eb783ad8d5348ce38e81e5f  dist/assets/index-BkhNBObF.css
f45b06213ddbb60e219e3b8046cbd2690a4a18212527eecf629e3de7fc8c645b  dist/assets/index-BmeMlSPb.js
```
