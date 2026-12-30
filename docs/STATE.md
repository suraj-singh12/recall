# Recall — live project tracker

**RCL0 · Feasibility review ready.** [Decision and evidence matrix](RCL0_REVIEW.md) reconciles the four drafts. No released app. RCL1 awaits a separate assignment. The [frozen v6.3 prototype](../prototype/README.md) remains authoritative.

## Status

| Area | State | Evidence / next action |
|---|---|---|
| Product & UI | Design baseline accepted for feasibility | v6.3 static responsive web prototype; frozen in full under D24–D29. Only the owner may approve a successor |
| Portable local primitives | 8 synthetic checks PASS on Linux x86_64 | [Receipt](../feasibility/probe-results.txt), [probe](../feasibility/probe.py) |
| Native shells | Conditional feasibility | Mac document-open and menu fixtures, Windows native quick capture and Android emulator proofs. See the review matrix. |
| Browser-only / extension | Fixture scope | Chrome, Brave and Edge. Keep native and web-only retries separate. |
| Sync & auth | Proposed only | No provider provisioned; zero-cost cap and tenant/key/recovery design gate |
| Local engines | Candidates only | Verify pack/licensing/CPU/RAM and offline accuracy on actual targets |
| Physical acceptance | Bounded | Mac and Windows synthetic tests. Android device deferred. No production acceptance. |
| Product & UI | Design baseline accepted for feasibility | v6.3 static responsive web prototype; entire v6.3 tree frozen under PR 2 |
| Portable local primitives | 8 synthetic checks PASS on Linux x86_64 | [Receipt](../feasibility/probe-results.txt), [probe](../feasibility/probe.py) |
| Native shells | Conditional feasibility | Mac document-open and menu fixtures, Windows native quick capture and Android emulator proofs. See the review matrix. |
| Browser-only / extension | Fixture scope | Chrome, Brave and Edge. Keep native and web-only retries separate. |
| Sync & auth | Proposed only | No provider provisioned; zero-cost cap and tenant/key/recovery design gate |
| Local engines | Candidates only | Verify pack/licensing/CPU/RAM and offline accuracy on actual targets |
| Physical acceptance | Bounded | Mac and Windows synthetic tests. Android device deferred. No production acceptance. |
| Production deployment | NOT STARTED | No deployment/release authorization or paid account |
| License | No decision | Public repository does not imply license |

## Roadmap

- [ ] M0 — prove install/capture, portability, browser contracts and ₹0 constraints; synthetic and physical results separate.
- [ ] M1 — reliable local memory, attachments, search, export/restore.
- [ ] M2 — encrypted account/device sync, browser-only and native extension routing.
- [ ] M3 — local extraction, fuzzy/voice/image search, reminders, packs, progress.
- [ ] M4 — evidence-backed Insights/Patterns, working-session continuation, decision chains.
- [ ] M5 — release qualification, signed/private distribution feasibility, parity and recovery.

## Next bounded action

Review the [RCL0 findings](RCL0_REVIEW.md). Preserve the native Windows decision, deferred phone and Share gates, and failed WebView measurement. Integrate the combined review once, without replaying constituent drafts. Owner approval is required before main promotion or starting RCL1.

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
