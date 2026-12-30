# RCL0-01 · partial feasibility receipt

**Read the [Mac follow-up](mac/README.md) first.** It updates A, B, E, F, G and I below. The initial findings remain here for reproducibility.

30 December 2026, approximately 14:32–14:41 UTC. Tested [source c8e3c2a](https://github.com/suraj-singh12/recall/commit/c8e3c2a82ddcdc9b3e5c3d412327de9123c42406) on macOS 27.3 arm64 M3. Reused the [eight Linux synthetic checks](../probe-results.txt). All new inputs synthetic. ₹0. No production service, install, signed distribution or product acceptance. Preserve v6.3 tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386. Candidates remain provisional.

## Reproduction with existing tools

From desktop/ with Rust 1.100.0, Tauri 2.13.1, cached locked crates and an isolated absolute CARGO_TARGET_DIR, run `cargo build --offline --locked -j 2` then `python3 check.py "$CARGO_TARGET_DIR/debug/recall-probe"`. The harness kills each child after its receipt. Use only disposable folders. The marker is plaintext. Debug binary SHA-256 was da762bfae572dddcabd7cd4c42c63c1ac2aef9572b751d945aecf353804fdc14.

From repository root with Node 26.12.1 and Playwright 1.66.0 resolvable via NODE_PATH, run these separately. Supply absolute browser executable paths. Use isolated test profiles only.

```sh
node feasibility/rcl0/routes.cjs
node feasibility/rcl0/browser.cjs chromium "$CHROME"
node feasibility/rcl0/browser.cjs chromium "$BRAVE"
node feasibility/rcl0/browser.cjs firefox
node feasibility/rcl0/extension.cjs
```

## [M0 gates](../../docs/M0_VALIDATION.md)

| Gate | Expected and observed | Outstanding |
|---|---|---|
| A | PASS Mac debug shell saved one fixed-01 with synthetic-01 and reopened it unchanged after forced process exit. | Installed offline launch and Windows x64 NOT TESTED. |
| B | PASS automated webview button with hidden window. | True closed-window Finder, Photos, browser, shortcut, tray, drop and fidelity NOT TESTED. |
| C / D | Windows and Android NOT TESTED. | Separate Windows x64 run and Android build plus physical device share tests required. |
| E | PASS Chrome 159.0.8154.113 and Brave 158.0.8127.92. Same-page secure context, AES-GCM round trip, wrong metadata rejection and one IndexedDB ID after two puts and reopen. Separate full browser relaunch recovered one record, nonextractable key and identical event/account/destination. Decryption succeeded and tamper and wrong AAD failed as expected. | OPFS API present, persisted false. Eviction and denial NOT TESTED. Firefox 162.0 build 1586 BLOCKED at profile startup on three isolated attempts. Edge NOT TESTED. Safari optional. |
| F | Chromium native messaging and synthetic routing results below. | Production registration, other browsers and packaged clients NOT TESTED. |
| G | PASS SQLite crash rollback, retry identity, authenticated Node/WebCrypto media round trip and rejection of wrong account or altered bytes. 23 bytes became 51 sealed bytes. Main DB 12,288 bytes. One FTS5 query returned 100 matches from 10,000 in 0.2345 ms. | SQLCipher BLOCKED, no cipher_version. Routing metadata plaintext, test key in memory. Vault, key recovery, release performance and encrypted DB NOT TESTED. |
| H | PASS simulated full quota refused new work and retained pending item. | Actual free headroom UNKNOWN. See worksheet. |
| I | PASS v6.3 narrow 375 and wide 1440 previews at height 900. Today rail, grouped cards, search, narrow + and desktop sidebar/Capture visible. Zero horizontal overflow, 28 controls, Tab reached selector. | Mobile preview only. Shell uses Today and green New memory instead of Capture. Full keyboard, assistive technology, responsive native UI and workflow inspection pending. |

Mac hidden run ready/elapsed 1290/1961 ms, parent RSS 95152 KiB. Reopen 305/416 ms, 96288 KiB. Includes startup, excludes child RSS. No percentile or idle claim.

## F · routing receipts

1. PASS Chromium headless on Mac with real temporary native host and exact runtime origin, one marker. Paired installed app with closed window NOT TESTED. Chromium version unrecorded.
2. PASS missing host refused without web fallback.
3. PASS host exited after writing before reply. Full browser restart retried identical ID, account and destination and received committed with one record.
4. PASS local queue and mock receiver retry. Encrypted browser worker lifecycle and deletion after acknowledgement NOT TESTED together.
5. PASS synthetic account switch, logout and destination mismatch refused.
6. PASS synthetic bounded framing (4-byte prefix, 65536-byte ceiling). Interrupted live attachment recovery NOT TESTED.
7. PASS synthetic replay checks. Host restricts origin and exact event. Real unauthorized senders and malicious pages NOT TESTED.
8. PASS missing registration refusal in fixture. User-facing unsupported states and cross-browser behavior NOT TESTED.

## H · finite capacity worksheet

[Workers Free](https://developers.cloudflare.com/workers/platform/limits/) lists 100,000 requests/day and 10 ms CPU per invocation. [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) lists 5 million rows read/day, 100,000 written/day, 5 GB total and no D1 egress charge. [Single database limit](https://developers.cloudflare.com/d1/platform/limits/) is 500 MB free. These are planning ceilings shared with other usage.

Illustrative project cap 100 MB including 20 MB reserved for overhead. At 65,536 bytes each, 1,220 retained records consume 79,953,920 bytes. At 1,000 events/day assume 2,000 requests, 20,000 rows read, 4,000 written and 65,536,000 response bytes/day. Storage would fill on day two without reclamation. No live workload or billing measurement. Before any sync, verify aggregate usage, indexes, CPU, actual transfer and free-only enforcement. Refuse visibly before limits, retain pending originals, never reroute or silently discard. No services provisioned. Any future approved hosting stays on workers.dev.

Keep M0 open. Reuse passed evidence and close only the outstanding tests. No M1 or release.
