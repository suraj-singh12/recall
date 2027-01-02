# R01/R02 · Shared renderer capture provenance

Base 03bc1a6d651518127f4b36e1c69214db7c371e6a. Tested source 8ab47da3911bc4ebf0aec4ee6eced1b04ddb88f9. Node 24.22.3 and Chromium 156.

## Adapter handoff to #30

The trusted native entry may pass `nativeDropHash={(input, index) => dropped.get(input)?.get(index)}` to App alongside the existing authority. The index is zero-based in the current picker FileList. Return the lowercase SHA-256 hex of an explicitly claimed native file, or undefined. Keep existing one-shot intake and clear stale mappings on picker replacement. Remove the commit-time source rewrite when adopting the hook. Browser mode ignores it.

Capture copies the expected digest into the in-memory draft while the input exists. A matching capture hash gives source Drop. A missing or mismatched hash retains Upload. No new listener, schema, IPC call or storage. Injected renderer coverage includes identical filenames, stale hash, lock before save, lost receipt with partial, conflicting and missing events, and removal of already saved items. Native adapter adoption and installed builds remain with #30.

## Local checks

From app/

```sh
npm run build
export CHROME=/usr/bin/chromium
node --js-base-64 tests/browser-authority.cjs
node --js-base-64 tests/browser.cjs
RECORDER_ONLY=1 node --js-base-64 tests/browser.cjs
RECORDER_ONLY=1 RECORDER_TYPE=audio/mp4 node --js-base-64 tests/browser.cjs
sha256sum dist/index.html dist/sw.js dist/assets/*
```

All commands above passed. A synthetic audio stream through the real Chromium recorder produced WebM/Opus and MP4/Opus. A second tab invalidated the recorded draft. After unlock, explicit destination selection, save and reload, downloads matched the recorder bytes exactly with voice.webm and voice.m4a respectively. The extension describes the container. No transcoding. Unknown containers use .bin.

A separate forced AAC attempt did not start on this Chromium installation. WebKit is unavailable here. On a qualified Mac with Playwright WebKit installed, run `WEBKIT=1 RECORDER_ONLY=1 node --js-base-64 tests/browser.cjs` to exercise its default recorder with the MP4 expectation. No WebKit, native microphone, physical device or AAC pass claimed.

Frozen tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 unchanged. All 14 passed with `sha256sum -c prototype/SHA256SUMS` at repository root.

```
aff2ad08d34cc0bf93e9f2d9e4208dc1aadbdfe49e13dbcfbf31621af2b84fb6  dist/index.html
57745eb975c3f7c7fab29b188dfb1c2321d2aa08736342ea88beb52245b0df67  dist/sw.js
c2b36768f4990d0a10133e0bc6d4d42f2db3d3e20eb63eaf8c1a20666257193e  dist/assets/index-B4DMYxd8.css
790b65ee4027c3bce46b6e6090d01062b897517b9f2e1323bde5c189b9373eef  dist/assets/index-G2yrxr_m.js
```
