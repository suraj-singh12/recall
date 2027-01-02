# Recall — live project tracker

## Current checkpoint · 2 January 2027 · M1 open

**Priority:** Website → Extension → Android → Mac → Linux → Windows. See [locked roadmap decision D34](DECISIONS.md#d34--platform-priority-and-execution-lock--2-january-2027), [phase gates](ARCHITECTURE.md#8-execution-path), and [#28 blueprint/coordination](https://github.com/suraj-singh12/recall/issues/28). Re-read latest `dev` and live issue receipts; the following is the last verified checkpoint, not a claim of continued worker execution.

| Stream / owner | Verified checkpoint | Next / gap |
|---|---|---|
| Web/common React renderer · #29 | [#41 merged](https://github.com/suraj-singh12/recall/issues/29#issuecomment-8310127451) at `03bc1a6d651518127f4b36e1c69214db7c371e6a`; 11/11 Node tests, build and digests independently verified; worker Chromium evidence. Local capture, recovery, timeline, originals and exact search integrated. | Shared capture provenance and actual voice MIME filename, then capacity/retry, upgrade and remaining M1 comparison. No deployment. |
| Extension | [Readiness card](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8310083645); no new worker assigned. | Single MV3 synthetic durable-retry proof when available; M2 real routes only with authorized encrypted account/native authority. |
| Android · #31 | [#33 draft](https://github.com/suraj-singh12/recall/pull/33) `4a8db5de3551a9cbc8195e543d718742222084e1`: built APK, 11 JVM tests, lint/signature. | Stable accelerated emulator required; prior AVD failed in OS before install, no repeat TCG boot. Physical mic and assistive-tech separate. |
| Mac · #30 native adapter | [Attended backup/PNG export and fresh restore](https://github.com/suraj-singh12/recall/issues/30#issuecomment-8309556073); local arm64 M1 app and synthetic checks. | Reconcile shared renderer and native desktop changes; Finder drop/voice/global capture, memory and visual check. No separate renderer or local authority. |
| Linux · #30 | [Devin sole successor](https://github.com/suraj-singh12/recall/issues/30#issuecomment-8309577296). [Installed X11 receipts](RCL1_LINUX.md#installed-x11-receipt) through `15d9f96f967c61714a8789085f19e8d64780e15e` in [#35](https://github.com/suraj-singh12/recall/pull/35) cover install, shortcuts, drop/persistence, search, backup/restore and narrow layout. | 200 MB gate open. Verify desktop memory on an approved physical target, integrate the reviewed shared drop hook from #29, and qualify Wayland, physical media and accessibility separately. |
| Windows · #30 desktop | Prior local trial scope retained; no qualification of current integrated shared desktop build. | Compile/package and qualify native Windows on approved machine after shared desktop changes. |

No milestone closure, main promotion, hosting, production accounts, release or spending. Keep frozen prototype tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386` and all 14 manifest checks. Historical snapshots below are retained; use latest receipts for changed heads.

2 January 2027 IST · #29. Ultron integrated #40 at 1db48d28042afc6798fc4aa82d2f766e9f6c8c06. [R05 local keyword and metadata search](../app/tests/RCL_WEB_SEARCH.md) tested at 533e6c7398a42a111ab03092b3610fb56cd26e19 on feature/rcl-c-web-search. Awaiting independent review and clarification of metadata typo recovery timing. M1 stays open.

2 January 2027 IST · #29. Ultron integrated #39 at 57ad7464df744ae2224598fcf67c2b9506964899. [R04 local originals and timeline return](../app/tests/RCL_WEB_ORIGINALS.md) tested at ac81d9e539adea2e9590327b5cc90f6bfc8deea9 on feature/rcl-c-web-originals. Chromium passed. WebKit unavailable. M1 stays open pending independent review and remaining gaps.

2 January 2027 IST · #29. Ultron integrated #38 at f35e0422c2fb1de5a758a4d9ff22004cca85ebfc. [R03 single-day navigation](../app/tests/RCL_WEB_DAY.md) tested at 66c63b72775660e9f8e6d4fe94bd985bb232d220 on feature/rcl-c-web-day. Independent review pending before R04. M1 stays open.

2 January 2027 IST · #29 PR #38 review 20 correction at 3246b5deb2b7edd0728e0c2da439a6d39c96ff90. [Receipt reconciliation and browser drop isolation](../app/tests/RCL_WEB_CAPTURE.md#review-20). Awaiting independent review before R03.

2 January 2027 IST · #29 on feature/rcl-c-web-capture after #36 and #37. [Direct capture and receipt checks](../app/tests/RCL_WEB_CAPTURE.md) at 4a210823c98862818cb843d40d286172fa2225ef. Independent review pending. Next R03 day summary and rail, then R04 original previews on updated dev. M1 stays open.

2 January 2027 IST · #29 narrow first-run stale-tab fix on `fix/first-run-stale-tab`, tested source `77aba47ed2398fee8ed3f5f51545da5297d81d9a`, base dev `0c0575d5faaa58b42763a7bc6afb675846d1ac87`. [Create/restore conflict evidence](../app/tests/RCL_WEB_AUTHORITY.md#first-run-stale-tab-correction) includes real two-tab Chromium, unchanged winning ciphertext, storage-abort retry and 10/10 Node checks. Candidate for independent dev review; no merge or milestone acceptance. #29 remains open; direct capture/drop and native work stay with existing owners.

2 January 2027 IST · Web #29. PR #34 integrated at 7c1e9edf118ec84804708d22134eb0d3685750d4. [Shared authority tests](../app/tests/RCL_WEB_AUTHORITY.md) and in-memory draft recovery at 087ae3181fcd2c0d94ae39132b3381ebe941a306 on feature/rcl-c-web-authority. Browser proof and simulated renderer boundary only. Next independent review, #30 native integration and direct capture destinations. [Recall handoff exception](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8289463663) for #29–31 only.

2 January 2027 IST · Web #29 on feature/rcl-c-web-m1, tested source 33c7ab3bfbfbbb02d8168a3f51780600dca509ee after stale-reader correction 04. [R21 local deletion evidence and remaining M1–5 gates](../app/tests/RCL_C_WEB.md). Branch review only. Signed exchange absent at checkpoint. Next review whole-memory scope, then direct Today capture destinations.

2 January 2027 IST · [PR #26](https://github.com/suraj-singh12/recall/pull/26) integrated into dev `d9aee1a6`. [Browser and Mac evidence](RCL1_INTEGRATION.md#compact-memory-review) applies to the identical application trees from `3cb5cda`; final documentation commit `7e4b4ab` has no app or Mac changes. Coordinator independently verified exact merged tree, frozen prototype and 14 hashes, Linux production typecheck/build and Node 6/6 (Node 24.24 with `--js-base-64`). Remaining device and visual checks open; no live screen-reader retest, no RCL1 sign-off or RCL2 release.

**RCL0 accepted on dev.** [Evidence](RCL0_REVIEW.md). RCL1 trials integrated through [browser #7](https://github.com/suraj-singh12/recall/pull/7) and [Mac #8](https://github.com/suraj-singh12/recall/pull/8). Linux evidence closed for the pinned Chromium run. [React and Mac corrections](RCL1_INTEGRATION.md) passed local trial checks. [Windows rollover correction and Microsoft Edge](RCL1_WINDOWS_REVIEW.md) passed automated checks. [Android #16](RCL1-ANDROID-REVIEW.md) passed emulator checks. No release. The [frozen v6.3 prototype](../prototype/README.md) remains authoritative.

## Status

| Area | State | Evidence / next action |
|---|---|---|
| Product & UI | Design baseline accepted for feasibility | v6.3 static responsive web prototype; frozen in full under D24–D29. Only the owner may approve a successor |
| Portable local primitives | 8 synthetic checks PASS on Linux x86_64 | [Receipt](../feasibility/probe-results.txt), [probe](../feasibility/probe.py) |
| [Native Mac trial](RCL1_MAC.md) | Integrated trial | AppKit interactions with injected paths, 1,004-record limit test and isolated recovery passed. Live screen reader trials excluded. See the PR 26 comparison above. |
| [Native Windows trial](RCL1_WINDOWS.md) | Trial under review | Tray, file chooser, Explorer drop and restart passed on 6e2fbfd. Review native visual parity. |
| [Android](RCL1-ANDROID.md) | Emulator trial | 7 JVM, 10 emulator checkpoints, isolated backup control passed. TalkBack and phone deferred. |
| Native shells | Conditional feasibility | Mac document-open and menu fixtures, Windows native quick capture and Android emulator proofs. See the review matrix. |
| Browser-only / extension | Fixture scope | Chrome, Brave and Edge. Keep native and web-only retries separate. |
| Sync & auth | Proposed only | No provider provisioned; zero-cost cap and tenant/key/recovery design gate |
| Local engines | Candidates only | Verify pack/licensing/CPU/RAM and offline accuracy on actual targets |
| Physical acceptance | Bounded | Mac and Windows synthetic tests. Android device deferred. No production acceptance. |
| Production deployment | NOT STARTED | No deployment/release authorization or paid account |
| License | No decision | Public repository does not imply license |

## Roadmap

- [x] M0 — feasibility accepted with the documented limits and deferrals.
- [ ] M1 — reliable local memory, attachments, search, export/restore.
- [ ] M2 — encrypted account/device sync, browser-only and native extension routing.
- [ ] M3 — local extraction, fuzzy/voice/image search, reminders, packs, progress.
- [ ] M4 — evidence-backed Insights/Patterns, working-session continuation, decision chains.
- [ ] M5 — release qualification, signed/private distribution feasibility, parity and recovery.

## Next bounded action

Maintain the following open issues until each scope is fully proven. Merge reviewed, qualified increments to dev without prematurely closing the parent issues. Web first, Linux independent native foundation, Android after the original visual assignment returns. Follow phase order and preserve release/provisioning gates.

- [#28 · RCL1 integration and acceptance](https://github.com/suraj-singh12/recall/issues/28): complete remaining Windows visual, updated Edge shell and Android design checks; prior physical capture and recovery evidence reusable.
- [#29 · Web end-to-end](https://github.com/suraj-singh12/recall/issues/29): React/TypeScript/Vite, real applicable R01–R22 workflows, local web library and subsequent ordered phases.
- [#30 · Linux end-to-end](https://github.com/suraj-singh12/recall/issues/30): actual native desktop build and one authoritative encrypted local library, not a browser shortcut.
- [#31 · Android end-to-end](https://github.com/suraj-singh12/recall/issues/31): existing visual assignment first, subsequent increment after review; compiled/emulator evidence retained. Physical phone deferred.

## Decisions and boundaries

- Design and product requirements are in [PRODUCT](PRODUCT.md). Architecture is proposed, not an implementation guarantee.
- ₹0 hard cap; no automatic billing route or public distribution fee.
- Web account and local app routing is intentional and account-bound, no fallback that exposes private data.
- Safari/iOS native distribution deferred; iPhone web route remains important.
- All evidence here must be synthetic and sanitized. Do not put real account information or private prototype deployment URLs into this repo.


## Milestone log

| Date | Result / evidence | Remaining boundary |
|---|---|---|
| 2026-12-30 | v6.3 local interactive prototype accepted for design reference; 16 concept flows and distinct-memory Patterns threshold checked, see [design system](../prototype/docs/DESIGN_SYSTEM.md). | No functional native/browser or synchronization integration. |
| 2026-12-30 | Architecture review and 8 synthetic Linux primitive checks, [receipt](../feasibility/probe-results.txt). | No physical or live browser results; provider proposals only. |
| 2026-12-30 | Public sanitized repository initialized, prototype source verified byte-for-byte; baseline 24ba2e3 main/dev aligned. | No release, deployment, license or paid service. |
| 2026-12-30 | Repository-only handoff, decisions, requirements, M0 test plan, SOP and plain-language user-docs established. | M0 remains next; no new implementation or qualification inferred from this documentation. |
| 2026-12-30 | [Android source a1246be](https://github.com/suraj-singh12/recall/commit/a1246be8cfc6f105fa6736ba8bb830672d740547) · 3 JVM and 6 regular connected tests passed, two lifecycle cases separately exercised. Four offline records survived forced termination and emulator reboot, four retries drained. ₹0. | Debug emulator only. Stock FTS5 unavailable, SQLCipher and key recovery open. Keep M0 open. |
| 2026-12-30 | [Android correction a61819e](https://github.com/suraj-singh12/recall/commit/a61819e55d1da82050eb29a2cb302afdc24b2bdb) · API 34 x86_64 emulator passed SQLCipher 4.14.0 community, FTS5 Unicode lifecycle, disposable encrypted recovery and canary checks. 3 JVM, 8 connected passed. Separate kill and offline reboot checks retained four captures, generic retry drained pending checks. ₹0. | Independent review and physical M0-D pending. Validate real chooser, OEM scheduling and device Keystore. Production key recovery remains open. |

30 December 2026 · [Cloud coordination](CLOUD.md) documented. No M0 execution, cloud access qualification or release implied. The owner authorizes each assignment separately.

30 December 2026 · D24–D29 recorded in the same documentation PR. Product checks inapplicable to this documentation change. M0 remains unstarted.

2026-12-30 · Windows RCL0 source [c679af1](https://github.com/suraj-singh12/recall/commit/c679af1db61d183c284863ec83a73bbe5f27cc67), portable release build on Windows x64. Closed-window shortcut, three-file OLE drop, Edge lost-ACK retry and forced restart passed with synthetic fixtures. Tray click and Share Target blocked. Idle summed working set exceeded target. Verify tray activation interactively, profile WebView2 memory and qualify package identity separately before product acceptance. No promotion or RCL1. See the receipt above for exact boundaries.

2026-12-30 · RCL0 review consolidated. [Windows correction 2, Mac and Android evidence, cost and deferred checks](RCL0_REVIEW.md). No release.

2026-12-30 · Owner accepted RCL0. [PR #3](https://github.com/suraj-singh12/recall/pull/3) landed at [d04aa0f](https://github.com/suraj-singh12/recall/commit/d04aa0fae03dabde9c3d1d8a94927eb10cf7472f) on dev with the exact reviewed tree. #2, #4 and #5 included. The prototype gate passed again. No main promotion or release.

## RCL1 integration · 31 December 2026

[Browser merge](https://github.com/suraj-singh12/recall/commit/5526691c1014e6428d5a93924cefeb9388f1d886) followed by [Mac merge](https://github.com/suraj-singh12/recall/commit/6b9d8100300fe3f786b6e07c5d721ea8f2f93e8d). The resulting tree `1ac632887e4417966e0b00a1b86acbfd094d605b` exactly matched the tested combined tree. Local checks passed with four Node tests, Chrome 159 offline restart and recovery, Swift restart and exchange, synthetic AppKit actions with injected file paths, capacity refusal and all prototype checks. Reproduce with the [browser](RCL1.md) and [Mac](RCL1_MAC.md) commands, passing the integrated app/library.mjs to mac/test.sh. No deployment, main promotion or release.

2026-12-31 · RCL1-03 from b36c741. Native 702d4b889998206a806c3eb226f0b8cd6e4df66e and tests a3846902c851ec6a835d6f026d1fea31425750f3. Physical Windows x64, synthetic WinForms, installed Edge and two-way archive exchange passed in the [recorded scope](RCL1_WINDOWS.md). Corrected filtered parent title exposure. Quick view 78,098,432 B median. Hold broader acceptance for real shell input and design review. No CI, merge or release.


2027-01-02 · Owner authorized partial M1 dev integration and continuing the three platform workstreams, with open issue evidence and no compromise on the prototype. [#26 merged](https://github.com/suraj-singh12/recall/commit/d9aee1a6c06885adec5a44f83a97af556bc3fa51); no app release, hosting, sync or native Linux acceptance claim. Keep the original reference byte-identical.

### Desktop Linux M1 · #30 · 2 January 2027 IST

[Native qualification](RCL1_LINUX.md) and [synthetic user trial](../user-docs/LINUX.md). Branch feature/rcl-c-linux-m1, base 9edaaf6ba5327194048b10a6064d09bdccc59c2f, source 863a7f0d5b441d8939b83e8ca86a6330dac0b113. Debian 13 amd64 Tauri/Rust IPC, one encrypted v1 library, offline extracted package, GTK recovery and byte equality evidence by source. Unsigned candidate only. Above memory target. Shared injection, independent installation and full parity remain open. Resume with #29 adapter coordination through #30 and retain the same PR until reviewed. No M2 gate or release.

### Linux desktop #35 · direct authority preview

2 January 2027 UTC · [Qualification](RCL1_LINUX.md#review-checkpoint--35-and-36). Linux source a251bdde9041941b6fa442a5771e3a58f29677c4 against dev 7c1e9ed and isolated #36 sources 820d01ee / a60f5f56. Six Rust tests, IPC fixture, offline contention retry and two-window draft recovery observed. Idle three-process RSS 327270400 bytes misses target. Earlier DEB receipts apply only to their own trees. Await Ultron's independent review on #30/#35 and reviewed shared integration before retiring the transitional adapter. Keep M1 open.

### Linux desktop #35 · reviews 12–13 · 2 January 2027 UTC

[Package and native results](RCL1_LINUX.md#reviews-1213--direct-desktop-integration). Reconciled dev 01aa9597d1e2a0b619a1f6d1292d19b33d76efa2, source f8b03193226b495aadc8c2241be06e79ab3d49fd. Direct shared App only. Eight Rust and two IPC tests passed. Extracted Debian 13 payload verified offline drop, append, focus changes and byte equality. First-run conflict verified in two native windows. The 200 MB target remains missed, including PSS at 10k events. Await independent review on #30 before any integration. No later milestone, system install or physical acceptance claim.
