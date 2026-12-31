> **WEB-02 dependent branch:** build the React/TypeScript/Vite app before running the browser tests below. See [WEB-02 receipt and commands](RCL1_WEB02.md). Historical RCL1-01 evidence below remains unchanged.

# RCL1-01 · Reliable local memory

Baseline dev 2ac55ae. Owner selected A. Start with the local browser library and responsive capture and review. Native adapters must use the same event contract and must never mirror a native library into browser storage. No server account, background collection, cloud AI or deployment.

## Risks before implementation

A success receipt needs a completed local transaction. A retry must preserve ID, account, destination and original bytes. Browser storage can be evicted and attachment writes can exhaust quota. Reject mismatched retries and oversized input, authenticate the whole archive before an atomic restore and keep existing data intact on failure. A lost passphrase cannot be reset by a server. Test synthetic data on a persistent browser profile, including offline restart. Check the v6.3 design at desktop and narrow widths. Defer hardware-specific claims until actual native testing.

## Review evidence · 31 December 2026

Code and tests at 484c05356882b97efac59caf541cb4c43a68a09c. Browser-only trial, synthetic inputs, ₹0 incremental spend. See [instructions](../user-docs/README.md).

Run from the repository root with Node 26.12.1, existing Playwright on the Node module path and CHROME set to the Chrome executable.

```sh
node --test app/tests/library.test.mjs
node app/tests/browser.cjs
```

| Expected | Observed on Mac |
|---|---|
| Distinct saves, identical retry deduplication, no changed account, day or destination | Passed. Three Node tests also cover nonce rotation, hash mismatch, normalized search and size limits. |
| Save a Unicode note and PNG, append a URL, record synthetic audio separately | Chrome 159.0.8154.113 headless passed. Two memories and four captures. Original PNG download byte-identical. Stale second tab refused. |
| Find the note and inspect captures in both layouts | Keyword matched one capture. Reviewed 1200×800 and 320×700 against v6.3. Fixed repeated brand and count wording. Narrow detail uses previous, next and back. |
| Stop server, close browser, launch same profile offline and unlock | All four captures visible. |
| Refuse wrong passphrase and corrupted ciphertext, restore correct backup into fresh profile | Both refusals passed. Four captures after restore and reload. |
| Preserve approved prototype | Original Git tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 and 14 checksums match. |

## Mac follow-up on [e209413](https://github.com/suraj-singh12/recall/commit/e209413fae82be342e2b1c65b9903e5de28e97bd)

Four Node tests passed. Initial parallel browser runs timed out on restart and recording. After adjusting focus and timeouts, separate headless Chrome 159.0.8154.113 and Brave 158.0.8127.92 runs passed the full suite with temporary profiles. Both reopened offline with four captures and finished with eight captures in four memories after restore, append, paste, binary import and a failed write followed by one retry. Wrong password and damaged backup were refused. Device-filtered detail, leap day, future navigation boundary, keyboard focus return, 320/375/414/1200 px overflow checks, simulated microphone denial and legacy cache cleanup with unrelated cache retention passed. Aborted writes simulate failure without exhausting the disk. No full design or hardware acceptance.

## Appearance and offline upgrade · b1d0c52977073191625a458f98684785ff3a5a74

The Mac follow-up adds the prototype’s Light, Dark and System choices. Only the appearance preference is stored outside the encrypted library. A fresh profile follows the system. Headless Chrome 159 and Brave 158 passed the expanded suite, including changing system appearance, keyboard selection, a 320 px settings dialog and an offline relaunch with a saved override. Inspected narrow settings and desktop Today. Brave also covered the final placeholder contrast adjustment.

Separate Chrome upgrade check on loopback with a disposable profile. Serve app/ from 6013692, create an encrypted note, reload under the existing service worker, then serve b1d0c52 on the same origin and call registration.update(). Confirmed the replacement waited with the old client open. Closed that client, verified shell 02 retired, disabled the network, reopened and unlocked the preserved note with shell 03 and System dark. Independent Linux evidence for 6013692 cannot qualify these later appearance changes.

## Open gates

Review this browser increment only. No full M1 acceptance. Verify real microphone permissions, OS clipboard and file variants, accessibility with assistive technology, real storage pressure and performance on ordinary hardware. Verify Edge separately. Native Windows, Mac, Android and extension entry points remain open. Android hardware and Windows Share registration retain their previous deferrals. Search covers literal substrings and available metadata. Extraction, fuzzy search and voice or image queries belong to M3. No account service, synchronization, hosting or release.

## Independent Linux evidence

[Report](https://github.com/suraj-singh12/recall/blob/5ba0af5ddf6a2723a944e879d3a0b2fc3390fabc/results/RCL1-DEVIN.md) on 6013692. Verified result writer, allowed files, pin, sequence, scope and report digest. Ten reported passes include an offline upgrade, quota rejection with a single retry after relief, X11 clipboard, keyboard, sampled accessibility names and narrow layouts. The first live quota override did not take effect. The qualifying run applied it before navigation. Edge was unavailable. No Linux claim for later theme changes or physical devices.
