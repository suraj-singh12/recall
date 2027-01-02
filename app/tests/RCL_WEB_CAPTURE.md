# M1 web capture · #29

Base 01aa9597d1e2a0b619a1f6d1292d19b33d76efa2 including #37. Tested source 4a210823c98862818cb843d40d286172fa2225ef. R01, R02, R20 and R21 in the existing renderer. Authority interface and storage format unchanged.

Dropping a file, selection or link into the unlocked workspace opens a draft. The user must save it. Today detail can preselect its root directly. Capture defaults to New memory. Like the v6.3 busy-day sheet, more than eight existing destinations enable search and a bounded list. Editing the filter clears an existing target, never silently selecting a different one. The web form keeps typing, attachments, voice and Save together. Checked the frozen busy-day view and actual synthetic web form. At 320 × 700 the initial result list leaves Save visible. Responsive Glance, capture and keyboard checks cover 320/375/414/1200. No OS share registration or physical hardware claim.

On focus or notification during a write, defer the read check until the receipt or failure and verify the resulting revision. On stale/conflict, lock and compare pending IDs and original hashes after same-account unlock. An entirely matched batch is already saved. Partial or mismatched receipts require manual review and explicit destination selection. No automatic replay or persistent plaintext drafts. No change to first-run gate semantics.

## Evidence

Linux, Chromium 156.0.8078.79, Node 24.22.3, existing Playwright, from app/

```sh
npm run build
export CHROME=/usr/bin/chromium
for name in browser browser-authority browser-midnight browser-glance browser-first-run; do
  SHOTS=/tmp/webcapture node --js-base-64 tests/$name.cjs || exit 1
done
sha256sum dist/index.html dist/sw.js dist/assets/*
```

All passed. Production browser cases include offline file drop and byte-exact download, URI draft cancel, removal, direct append, nine destinations with no-match recovery, failed write and retry, restart, authenticated restore, stale reader/export, midnight and first-run races. The injection harness simulates focus and signal before receipt, lost stale/conflict receipts, cancellation, failed lock and sanitized errors. No native runtime claim. Unchanged authority/Node proof from #37 applies. Prototype tree unchanged and all 14 checks passed.

```
eaf8ecd07e86db1341c9598bdc4af14644d79f426cae70ca9c2ec08cc1ce12a7  dist/index.html
54f955b3f50a791a8024ae837e4e11dc6557fe39b46ed7106d928f6b15d20faf  dist/sw.js
65489644378f20a20a75235a8db8c39513164d44d70cc5f17b0635da6814adc1  dist/assets/index-C2SPYUGh.css
c6a1ab0ae28b75943130cddaba55e19113690352d38d8846739beb0e62d7d262  dist/assets/index-DbiXRWRq.js
```

## Review 20

Tested source 3246b5deb2b7edd0728e0c2da439a6d39c96ff90 supersedes the initial build above. On same-library unlock, matching IDs and hashes are excluded from retry. The form lists matches and ID conflicts and requires acknowledgement of that list plus an explicit destination. Missing items remain editable. No automatic replay.

Production build and typecheck passed. Chromium 156 passed browser-authority.cjs (injected complete, partial, conflicting and absent receipts, browser drops ignored by the injected renderer) and browser.cjs (including offline drops, direct append, retry and restore). Native one-shot intake remains with #35 and was not exercised here. All 14 frozen hashes passed.

```
2a91a6b9956a38581435a4e6fc9b67d330eadb44f4849606ab724c713239e842  dist/index.html
9513269d869c9fa4fc002a46accb5ad7dc0c4b9ed35003b68849279cc3c2ad8e  dist/sw.js
d0d7852065cbe210260604d99f82a3c16e6d4b5fa580a5ff07220ab3bd17e7b9  dist/assets/index-BXq1JIGT.css
bc6a3d1e6ec212bb1fc5285f9ea5606276c99e679071633d583b04bc243d74e2  dist/assets/index-CbcgysNe.js
```
