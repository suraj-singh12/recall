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

## Open gates

Review this browser increment only. No full M1 acceptance. Verify real microphone permissions, clipboard and file variants, device/date navigation, accessibility with assistive technology, storage pressure, cache updates, and performance on ordinary hardware. Verify Edge and Brave separately. Native Windows, Mac, Android and extension entry points remain open. Android hardware and Windows Share registration retain their previous deferrals. Search covers literal substrings and available metadata. Extraction, fuzzy search and voice or image queries belong to M3. No account service, synchronization, hosting or release.
