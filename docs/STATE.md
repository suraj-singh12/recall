# Recall — live project tracker

**Updated:** 2026-12-30  
**Current milestone:** M0 — platform and architecture feasibility.  
**Design baseline:** v6.3, preserved in [prototype](../prototype/README.md).

## Status

| Area | State | Evidence / next action |
|---|---|---|
| Product & UI | Design baseline accepted for feasibility | v6.3 static responsive web prototype; minor refinements can be considered during real implementation |
| Portable local primitives | 8 synthetic checks PASS on Linux x86_64 | [Receipt](../feasibility/probe-results.txt), [probe](../feasibility/probe.py) |
| Native shells | NOT TESTED | Time-boxed Tauri macOS/Windows and Kotlin/JNI Android installation/share spikes |
| Browser-only / extension | NOT TESTED | Actual WebCrypto/IndexedDB, native messaging, account binding, fallback and restart cases |
| Sync & auth | Proposed only | No provider provisioned; zero-cost cap and tenant/key/recovery design gate |
| Local engines | Candidates only | Verify pack/licensing/CPU/RAM and offline accuracy on actual targets |
| Physical acceptance | NOT STARTED | No Mac, Windows or Android hardware result claimed |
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

Build the smallest independent platform proofs specified in [architecture section 8](ARCHITECTURE.md#8-execution-path). Measure the actual entry point and retain public-safe evidence. Use no paid service; do not start full feature development or deploy. Prioritize install/capture lifecycle, native bridge destination routing and storage/crypto compatibility; stop at explicit failed gates.

## Decisions and boundaries

- Design and product requirements are in [PRODUCT](PRODUCT.md). Architecture is proposed, not an implementation guarantee.
- ₹0 hard cap; no automatic billing route or public distribution fee.
- Web account and local app routing is intentional and account-bound, no fallback that exposes private data.
- Safari/iOS native distribution deferred; iPhone web route remains important.
- All evidence here must be synthetic and sanitized. Do not put real account information or private prototype deployment URLs into this repo.
