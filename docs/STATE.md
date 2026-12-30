# Recall — live project tracker

**Updated:** 2026-12-30  
**Current milestone:** M0 — platform and architecture feasibility.  
**Design baseline:** v6.3, preserved in [prototype](../prototype/README.md).  
**Original source baseline:** [24ba2e3](https://github.com/suraj-singh12/recall/commit/24ba2e394a9c51df227c13cb529b7d73848c25a9), preserved prototype identical to accepted source.  
**Current assignment:** Windows RCL0 qualification in draft. See the [proof](../feasibility/rcl0-windows/README.md) and [receipt](https://github.com/suraj-singh12/recall/blob/recall/RCL0-WINDOWS/result/results/RCL0-WINDOWS.md). Reconcile parallel platform evidence before integration.

## Status

| Area | State | Evidence / next action |
|---|---|---|
| Product & UI | Design baseline accepted for feasibility | v6.3 static responsive web prototype; entire v6.3 tree frozen under PR 2 |
| Portable local primitives | 8 synthetic checks PASS on Linux x86_64 | [Receipt](../feasibility/probe-results.txt), [probe](../feasibility/probe.py) |
| Native shells | Windows partial PASS | Time-boxed Tauri macOS/Windows and Kotlin/JNI Android installation/share spikes |
| Browser-only / extension | Edge partial PASS | Actual WebCrypto/IndexedDB, native messaging, account binding, fallback and restart cases |
| Sync & auth | Proposed only | No provider provisioned; zero-cost cap and tenant/key/recovery design gate |
| Local engines | Candidates only | Verify pack/licensing/CPU/RAM and offline accuracy on actual targets |
| Physical acceptance | OPEN | Windows installed synthetic checks only on this branch |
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

Review the Windows tray, package identity, memory and experience gaps below before accepting Windows. Follow the bounded [M0 validation plan](M0_VALIDATION.md), reconciled with [handoff](HANDOFF.md), [decision register](DECISIONS.md), [requirements matrix](REQUIREMENTS.md) and [architecture](ARCHITECTURE.md). Build the smallest independent platform proofs. Measure the actual entry point and retain public-safe evidence. Use no paid service; do not start full feature development or deploy. Prioritize install/capture lifecycle, native bridge destination routing and storage/crypto compatibility; stop at explicit failed gates.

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

2026-12-30 · Windows RCL0 source [c679af1](https://github.com/suraj-singh12/recall/commit/c679af1db61d183c284863ec83a73bbe5f27cc67), portable release build on Windows x64. Closed-window shortcut, three-file OLE drop, Edge lost-ACK retry and forced restart passed with synthetic fixtures. Tray click and Share Target blocked. Idle summed working set exceeded target. Verify tray activation interactively, profile WebView2 memory and qualify package identity separately before product acceptance. No promotion or RCL1. See the receipt above for exact boundaries.
