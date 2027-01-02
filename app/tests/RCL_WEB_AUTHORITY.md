# M1 · shared renderer and browser authority

For #29 and #30 under #28 checkpoint 8289348864 and contract clarifications 8289294751 and 8289404974. R01/R02 capture, R04 original, R20 feedback, R21 durability and recovery. No new permissions, network service, store, dependency or envelope version.

Use the [canonical type](../authority.d.mts) from a trusted platform entrypoint. Browser main constructs browserAuthority, registers the offline shell and renders App with browser and authority props. Desktop imports App and style.css directly and passes its own authority. The default device label is This device. Never load browser main on desktop. No runtime detection or fallback. Session keys stay in the authority. React holds the decrypted snapshot only while unlocked. The native service must validate batch, revision and backup independently.

Operations return a new snapshot only after durable mutation. A stale revision requires reload. Exact retry against current revision is a no-op, changed payload with same ID conflicts. Keep the batch after an uncertain write. Only a known capacity or input refusal allows new IDs after editing. Lock clears the view even on failure. Export must check the revision before disclosing bytes. Native pickers return saved after write or cancelled. Browser anchor returns started and cannot attest to a saved file. Invalidation is a hint. Check current on focus, visibility, pageshow and before export. Renderer maps codes to fixed messages.

## Local evidence

Linux, Node 24.22.3 and Chromium 156. Run in app with existing Playwright.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node --js-base-64 --test --test-isolation=none tests/*.test.mjs
export CHROME=/usr/bin/chromium
for name in browser browser-authority browser-midnight browser-glance; do
  node --js-base-64 tests/$name.cjs || exit 1
done
CAP_ONLY=1 node --js-base-64 tests/browser-midnight.cjs
# Earlier web shell built from 9edaaf6 (identical app on 9fddbb0)
BASELINE_APP=/tmp/webbase/app/dist BASELINE_SHELL_VERSION=08-8c1d5ff6f585 node --js-base-64 tests/browser-upgrade.cjs
```

Node 8/8 including injected notification failure after durable write. Chromium runs preceded the final best-effort notification guard. Synthetic fixture copied byte-for-byte from linux/fixtures.mjs at 7fa7d04dc3c0cdad02a586ac9663a51aff6a1cc4. The Node authority test injects a transactional test double. Chromium production browser tests use actual IndexedDB including abort, retry, stale tab, cap, midnight, wrong password, offline reopen and shell upgrade. Separate renderer fixture uses Vite with a simulated desktop authority for cancelled picker, sanitized busy error, failed lock and no browser storage or SW registration. Glance widths 320/375/414/1200 checked before final error-copy changes. Physical tests and native IPC remain separate. Revert this increment to restore direct browser wiring without migrating data.

SHA-256

```
c675e1eb851b5e025d5d7e1c399b25436e24464fa5efee19ab391296d469b950  authority.d.mts
581a021b049743becb8468d916d3203321515073b8a97c48f8eba6a60e390879  tests/authority-fixtures.mjs
076c27b1773cedb6ee7338e11f3a9f5689a5fdc23572ee9c80b893cbfd6bc967  dist/index.html
433a7a5322ec1659e57191b651026432f48c5c5f1cc3249852cdd6a573ff94ef  dist/sw.js
3acf91847fa372a72f4ad6a32669e09649fbbdc604cb8ce4f5b8d2febff8f9fd  dist/assets/index-B8MKqKwZ.css
1e28d1ea0e33cd53f90c3e3319335e42525e9c429bd3d8eca9eaf9848016d39f  dist/assets/index-DuliM7nC.js
```

## Draft recovery · source 087ae3181fcd2c0d94ae39132b3381ebe941a306

Supersedes the build hashes above. Production build and browser.cjs passed with the final stale-commit guard. The earlier Node, boundary, capacity and upgrade results describe the authority checks above. Browser tests simulate another tab changing the vault while a draft targets an existing memory. Stale UI disappears. Wrong passphrase does not expose the draft. Correct same-account unlock recovers text and file selection without selecting a destination. Save refuses until the user chooses again. No disk draft or automatic retry across invalidation. Only completed recordings can be retained. Reload, closing the tab and account replacement discard unsaved input.

```
b43eed990752798597637f52d2c8efaf6b0958f78526b4fef794def3d2477a15  dist/index.html
0b314f4aa5559c9731a3745ae62eb115c4361a8f8b0012408db99705de013076  dist/sw.js
85e32ef6ef9fb2f2ef8cb5b39ecfe713f2152bcf9d110b1ba7f7aebb8ebb5da7  dist/assets/index-DdIE-HTa.css
cc5c85614b8c7d397c55809e2205ce53c3d425ea7177166a5e7adaa11b0245f9  dist/assets/index-IWO7ERku.js
```
