# RCL1-DEVIN Linux qualification

```json
{
  "task": "RCL1-DEVIN",
  "attempt": 1,
  "revision": "6013692f03e3abf65f96224f5246714686a5d1e2",
  "scope_sha256": "b9de7abddf3faf1473360b081073438b5a134f386eb0f79ca70f4c1f06f36ef7",
  "sequence": 4,
  "github_login": "devin-ai-integration[bot]",
  "first_ack_utc": "2026-12-31T12:50:27Z",
  "utc": "2026-12-31T12:53:12Z",
  "state": "AWAITING_REVIEW",
  "detail": "10 PASS, 0 FAIL, 1 BLOCKED (Edge unavailable). Ready for owner review of this commit."
}
```

## Results

| Gate | Verdict | Observed |
|---|---|---|
| Prototype | PASS | Git tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386, 14/14 SHA-256 matches |
| Linux Microsoft Edge full suite | BLOCKED | No executable on PATH or in installed browser directories. Zero Edge runs. |
| Live service worker upgrade | PASS | Old client controlled, replacement waiting, new shell after closing all app clients |
| Encrypted original and cache retention | PASS | One Unicode original, identical encrypted vault and unrelated sentinel through upgrade and restart |
| Offline process restart | PASS | Server stopped, same profile unlocked with 1 memory and 1 capture on shell 02 |
| Quota denial | PASS | Active 1,024-byte origin quota, unchanged vault and zero captures after denial |
| Relief and retry | PASS | One retry, 1 memory and 1 capture both immediately and after browser relaunch |
| Linux clipboard | PASS | GTK X11 text pasted by Ctrl+V, saved once with matching UTF-8 digest |
| Keyboard and focus | PASS | Tab, Enter, Escape, modal autofocus, visible focus selectors and return to card |
| Accessible names | PASS | 28/28 sampled Chrome accessibility tree nodes named across four states |
| Narrow layout | PASS | 12/12 state-width pairs without document or dialog horizontal overflow or controls crossing viewport edges |

## Environment and reproduction

Ubuntu 22.04 x86_64, Chrome for Testing 156.0.8078.47 (Chromium), Node v24.22.3, GTK 3.24.33, Xvfb 21.1.4. Owner confirmed included capacity. ₹0 incremental external spend. No paid services or CI. Session billing balance unavailable to the worker.

Run `git rev-parse HEAD:prototype` and `sha256sum -c prototype/SHA256SUMS` at the revision. Manifest SHA-256 6a6a0b67b934ed2a5be98d15c33b77a09f640e32780df2c74df19a5868c0494a. Check `command -v microsoft-edge microsoft-edge-stable microsoft-edge-beta microsoft-edge-dev` and search installed browsers for msedge. Edge unavailable, so the Edge-only command `CHROME=microsoft-edge node app/tests/browser.cjs` was skipped.

Disposable Node CDP harness invocations below use synthetic data only. Reproduce with the steps below, one temporary profile per scenario, headed Chrome under isolated Xvfb, loopback HTTP server serving app files at root with JS module MIME and Cache-Control no-cache. Harness and profiles excluded from Git.

```sh
xvfb-run -a node run.mjs upgrade quota ui
xvfb-run -a node run.mjs quota ui
```

### Upgrade

1. Serve app from `git archive b404ffd0ea4aa81126eb462ce69a086b45571fcc app`. Wait for serviceWorker.ready and reload to obtain control. Create library and save “Original Ω”. Put body “intact” at /sentinel in cache other-app.
2. Switch document root to the pinned app at the same origin. Call registration.update() with the tab open. Observe installed waiting worker, both recall-shell-01 and scoped -02 caches, old module digest and absent Glance aria-pressed.
3. Close all app targets, retaining only about:blank. Reopen and unlock. Only scoped -02 and other-app remain. Glance aria-pressed is true. Close browser, stop HTTP listener, relaunch same profile and navigate to the original URL. Unlock again. Both new loads gave the target module digest, “intact” response, identical vault and original, and one capture.
4. Compare SHA-256 of fetched app.mjs against disk. Hash JSON.stringify of vault key 1 (version, salt, iv, cipher) and hash decoded event bytes after authenticated library open. Digests below are SHA-256.

```
old module   1773a53413b98757bdbed0e4e72f8f131e867210f73d44ee845bc0b1186e7fba
new module   2cbe1bf3ffa1fd461484a4dc2217d9212f04db2f42ef2eb37528456abfd83b1c
vault        aa06a6526dd4d2ccd2394e026eebf7891ceb472d24400fdf21d6fb50ffe1c478
original     c00f9c0ed92167d94c1ab36c80b9f80c7710ea57978fc974898e186ce9f11ff7
```

### Browser quota

First probe applied the 1 KiB override immediately after library creation in the same process. Chrome reported overrideActive but accepted the write and retained one capture. This probe did not demonstrate denial. No retry on that successful save.

For the qualifying run create an empty library, quit Chrome, relaunch the same profile and apply CDP Storage.overrideQuotaForOrigin with quotaSize 1024 before navigation. Unlock. Storage.getUsageAndQuota returned usage 113654, quota 1024, overrideActive true. Save a note of 262144 ASCII Q characters. Observe “Storage unavailable or full. Nothing saved.” and zero events. Clear override by omitting quotaSize and press Save once in the retained dialog. Quit and relaunch same profile. UI and decrypted events agree on exactly one capture before and after restart.

```
empty and denied vault  9744597c6363bdc7d1b12c0c35be3d4749c18f1fa41bc5cca09d6a24b96e816b
retry/restart vault     3c86d72bcc129fa9c0c2319d99a2d1ae30f0ee6cbd427867dc0ad8762c41a967
original                9bb3be7abacb882ea94196c0d15333c3d605fa4bb17be65d87c0f111a1e1c3ca
```

### Input and layout

GTK gtk_clipboard_set_text owned the X11 CLIPBOARD selection with “Linux Ω 東京 clipboard”. First harness probe sent rawKeyDown alone for Enter and failed to open Capture. Repeat with CDP Input.dispatchKeyEvent keyDown including carriage return for Enter and keyUp. From created library Tab 5 times to Capture, Enter focuses textarea, Ctrl+V produced exact text, Tab 4 times to Save, Enter, Tab 15 times to the populated card, Enter then Escape. Capture, Save and card matched :focus-visible. Escape restored card focus. Decrypted event SHA-256 25b2e04ad95a42e0c45fb0e9a07ee2ac7ffb65417db50ab13660c6141f64d93d.

Inspect Accessibility.getFullAXTree for nonignored buttons, textboxes, searchbox, Date, combobox, radio, dialog, disclosure and link roles. Gate 4, empty home 12 including browser picker, Capture 7, Memory 5. Examples include Pick date, Device, Thought or link, Add files or photos, Close and Download original. At each state set CSS widths 280, 360, 390 and height 640 via Emulation.setDeviceMetricsOverride. Compare document scrollWidth to innerWidth, dialog scrollWidth to clientWidth and visible control horizontal bounds to viewport. Capture dialog widths 244/324/354 and detail 229/309/339, scroll and client equal.

Scope limited to synthetic browser evidence, virtual X11 clipboard text, sampled accessible names and geometry. Physical devices, assistive technology, real disk pressure and full milestone acceptance remain unverified. Sanitized observations only. First and second harness stdout SHA-256 respectively

```
570e6f63d53561acd7c58686e35cba70b2756f854ce2246a181b29fedfd643f0
8b38ec1831644b555cca541d79d63278a7ce10b3204c171ec19d79df0f3f579b
```
