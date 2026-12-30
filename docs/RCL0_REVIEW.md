# Recall M0 feasibility review

**Recommendation · proceed to local memory planning under the recorded limits.** The desktop and emulator experiments establish viable capture paths. They do not qualify a shipping application. Physical Android acceptance remains deferred by the owner. RCL1 requires a separate decision.

## Evidence and decisions

| Gate | Result and consequence |
|---|---|
| A · Desktop foundation | [Mac](../feasibility/rcl0/mac/README.md) installed a debug bundle and reopened an offline save after forced exit. [Windows](../feasibility/rcl0-windows/README.md) verified portable user-space capture and restart. No installer distribution claim. |
| B · Mac capture | Launch Services delivered a browser-generated Unicode file with the main window closed. AppKit status-menu dispatch and local Command-K passed separately using synthetic events. Preserve document open. Global shortcut, physical menu input and signed Finder/Photos Share remain unverified. |
| C · Windows capture | **Owner prefers a windowless resident and on-demand native quick capture.** Native visible, closed and reopened medians were 78.59, 27.36 and 76.51 MiB. The default WebView failed at 358.41 MiB against 200,000,000 bytes. Do not extrapolate the native result to the full workspace. Keep one writer and v6.3 behavior. |
| D · Android | [API 34 emulator](../feasibility/rcl0/android/README.md) passed 3 JVM and 8 connected tests plus lifecycle checks. Four encrypted captures survived process death and reboot. Search and reconnect retry passed. Retain physical chooser, hardware key behavior, denial and background policy tests for an approved phone. |
| E · Web | [Chrome and Brave probes](../feasibility/rcl0/README.md) cover WebCrypto, tamper rejection and IndexedDB. Distinguish same-page operations from full browser restart. Edge worker evidence is separate. No promise of eviction immunity. Chrome, Brave and Edge only. |
| F · Routing | Native and web-only fixture routes exercised lost acknowledgement, restart, logout, account and destination mismatch, missing host and quota refusal. Keep the same event ID, account and destination until durable acknowledgement. Never silently send failed native captures to the web. Live interrupted attachment transfer, installed pairing across all browsers and production adversarial testing remain open. |
| G · Storage | [Eight synthetic checks](../feasibility/probe-results.txt), Mac SQLCipher and FTS5, isolated Keychain recovery, Windows isolated storage experiments and Android encrypted snapshot recovery support continued work. No integrated cross-device or production recovery claim. Windows app integration of SQLCipher still needs proof. |
| H · Cost | ₹0 incremental spend reported. [Finite capacity model](../feasibility/rcl0/README.md#h--finite-capacity-worksheet) and mock quota refusal support local-first operation. The example allocation fills on day two at the modeled rate. Before sync verify actual aggregate headroom and enforce explicit refusal with pending data intact. No services provisioned. |
| I · Experience | Scoped keyboard, layout, scaling, Unicode and fixture fidelity checks passed on desktop. Preserve the entire frozen prototype. Require real mobile and desktop design comparison for product acceptance. |

## Windows follow-up

The [Windows receipt](https://github.com/suraj-singh12/recall/blob/964329d57faf22338d939a8b7acb84afa3bb9666/results/RCL0-WINDOWS.md) predates the attended run. Subsequent operator output matched the retained control executable and installer hashes. The helper verified zero rows after the dismissal prompt and one authenticated tray row after restart. Actual gestures rely on the operator. This result applies to the retained kit only. Shortcut and drop remain fallback routes. Unsigned package validation passed. Owner deferred Windows Share registration. Keep receiving and completing real Share operations in scope once identity and registration are available.

## Reproduction and integration

Review [rules #2](https://github.com/suraj-singh12/recall/pull/2) at 3153891, [Mac and browser #3](https://github.com/suraj-singh12/recall/pull/3) at 93089ef, [Android #4](https://github.com/suraj-singh12/recall/pull/4) at e1ea4ba with [receipt](https://github.com/suraj-singh12/recall/blob/82b24abdef9b08479a3d5d11edda1e4fb75481e3/results/RCL0-ANDROID.md), and [Windows #5](https://github.com/suraj-singh12/recall/pull/5) at 342b321. Their histories are combined on #3 for a single review against dev 1b19f89. The earlier per-branch receipts describe their own checkpoints. Do not merge those changes twice.

Run the [prototype gate](SOP.md#6-pr-acceptance-gates), node feasibility/rcl0/routes.cjs, and the platform checks linked above when affected. No active service or schema migration. Before integration rollback consists of leaving dev unchanged. After integration use a reviewed revert of the combined change. No release, registration or deployment is included.
