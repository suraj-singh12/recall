# Recall — repository handoff

## Current entry point · 2 January 2027

Start with [STATE](STATE.md), the [locked decision and priority order](DECISIONS.md#d34--platform-priority-and-execution-lock--2-january-2027), [architecture/phase plan](ARCHITECTURE.md#8-execution-path) and [R01–R22](REQUIREMENTS.md). Then check the latest [integration issue #28](https://github.com/suraj-singh12/recall/issues/28) and assigned issues [#29 shared renderer/web](https://github.com/suraj-singh12/recall/issues/29), [#30 desktop](https://github.com/suraj-singh12/recall/issues/30), [#31 Android](https://github.com/suraj-singh12/recall/issues/31). These contain exact branch/PR heads, worker ACKs, corrections, review results and remaining acceptance. New coordinator must re-read live refs before taking ownership; do not replay historical assignments or create competing implementations. D34 is locked; M1 remains open. The dated entries below are historical, not active work requests.

2 January 2027 · [Integrated browser checkpoint after #43](../app/tests/RCL_WEB_M1.md) includes exact app and build hashes, upgrade, serialized capacity, browser quota and post-save renderer termination. See the [native adapter handoff](../app/tests/RCL_WEB_PROVENANCE.md#adapter-handoff-to-30) before adopting the shared input hook. Keep M1 open.

2 January 2027 · [First-run create/restore conflict correction](../app/tests/RCL_WEB_AUTHORITY.md#first-run-stale-tab-correction) was independently reviewed and [merged as #37](https://github.com/suraj-singh12/recall/pull/37). It offers Unlock after another tab wins initialization, without replacing that library. Existing platform assignments and release gates are unchanged.

1 January 2027 · [Draft PR 26](https://github.com/suraj-singh12/recall/pull/26) on dev base 6e2fbfd. [Browser review](RCL1_INTEGRATION.md#compact-memory-review) and [Mac review](RCL1_MAC.md#pr-26-local-comparison) passed the documented local checks on 3cb5cda. Review the candidate independently, check the revised browser shell in Edge and finish the [native platform comparisons](RCL1_MAC.md#platform-review-plan). Reuse earlier picker, Windows tray and Explorer evidence within its tested scope. Live screen reader trials excluded. RCL1 remains open and RCL2 closed.

[Current browser and Mac qualification](RCL1_INTEGRATION.md) includes the React upgrade and native midnight test. Earlier evidence below applies to its original revision.

[RCL1-01 · Local browser trial](RCL1.md) and [RCL1-02 · Mac trial](RCL1_MAC.md) are integrated on `dev`. Full milestone acceptance remains open.

[Accepted RCL0 findings on dev](RCL0_REVIEW.md) · Windows quick capture favors a native window. Share registration and Android phone tests remain deferred. No product release.

**Audience:** any developer or coding agent starting without prior conversation.  
**Prepared:** 2026-12-30. This is a maintained entry point, not a replacement for the live tracker.

[Native integration results](RCL1_INTEGRATION.md#native-integration-review) include the corrected Windows executable and production Edge check.

[Android qualification](RCL1-ANDROID-REVIEW.md) covers emulator and isolated backup tests. See the [Android guide](../user-docs/ANDROID.md). Preserve the desktop backup if Android rejects an unsupported original.

## Start here

1. Read [AGENTS.md](../AGENTS.md), then this handoff and [STATE.md](STATE.md).
2. Read [PRODUCT.md](PRODUCT.md), [REQUIREMENTS.md](REQUIREMENTS.md) and [DECISIONS.md](DECISIONS.md). These are the authoritative product intent, acceptance matrix and recorded choices.
3. Open [architecture](ARCHITECTURE.md), [M0 qualification plan](M0_VALIDATION.md), [SOP](SOP.md) and the [owner guides](../user-docs/README.md).
4. Run the [prototype locally](../prototype/README.md). Read [design rules](../prototype/docs/DESIGN_SYSTEM.md) before changing any screen.
5. Reconcile with actual remote main/dev, open PRs/issues, active tasks and existing evidence. Do not assume the original baseline is still HEAD.

## What are we building?

Recall is a single-user personal memory system that can later serve multiple independent accounts. The owner wants to save any useful piece of information with minimum effort from the place they encounter it, then rapidly navigate a day or search all memories irrespective of device. The application organizes automatically and makes the original context available. It is not a journaling form, collaboration platform, autonomous assistant or continuous life recorder.

The UX is the clarity of a premium native product: capture immediately, glance at today's moments, scrub a time rail, search directly, inspect the original, and notice recurring saved themes when enough evidence exists. Do not force tags, categories or a second step before choosing an existing memory. Preserve the approved reference instead of improvising a different design system. The same action has the same label across interfaces.

## Status at original baseline

- First root commit with complete sanitized prototype and architecture: [24ba2e3](https://github.com/suraj-singh12/recall/commit/24ba2e394a9c51df227c13cb529b7d73848c25a9). Main and dev were identical after initialization.
- v6.3 is the accepted **design reference**, not a product release. All static files in prototype/dist are preserved as a self-contained demo; [SHA-256 inventory](../prototype/SHA256SUMS) is checked from repository root. Demo CSS/JavaScript and synthetic sample media were preserved byte-for-byte. The original private preview infrastructure is not needed for development and must not enter public Git.
- The [initial Linux receipt](../feasibility/probe-results.txt) records eight synthetic primitive tests. This does not establish native app installation, system Share Target, browser bridge, full sync, real account isolation, local model performance or physical acceptance.
- No production backend, app store, deployed service, licensing decision, model delivery, paid account or release is established. No production code has been started.

## Where things belong

| Record | Authority |
|---|---|
| [STATE](STATE.md) | One live status/next-action tracker; update here, not another chat or competing tracker |
| [PRODUCT](PRODUCT.md) / [REQUIREMENTS](REQUIREMENTS.md) | User-visible behavior, scope, acceptance |
| [DECISIONS](DECISIONS.md) | Settled decisions vs proposed technical choices |
| [ARCHITECTURE](ARCHITECTURE.md) / [M0_VALIDATION](M0_VALIDATION.md) | Candidate engines, data boundaries, feasibility gates and proof |
| [SOP](SOP.md) / [AGENTS](../AGENTS.md) | Development rules, evidence, handoff and promotion |
| [prototype](../prototype/README.md) | Immutable v6.3 visual reference and design baseline |
| [feasibility](../feasibility/README.md) | Reproducible synthetic evidence and experiment notes |
| [user-docs](../user-docs/README.md) | Plain-language guide for owner/users; no engineering promises without acceptance |

## Next work

[Windows RCL1-03 trial and earlier Edge results](RCL1_WINDOWS.md) · [Owner steps](../user-docs/WINDOWS_TRIAL.md). Review the private executable against the report hash. Verify notification-area selection, chooser and physical drop independently. Retain encrypted backups and do not repeat the completed synthetic run.

Resume from [STATE](STATE.md) and [RCL0 review](RCL0_REVIEW.md). Reuse [the browser evidence](RCL1.md) and the completed Linux receipt. Reuse the linked platform results. The [Android physical procedure](../feasibility/rcl0/android/README.md) waits for an approved phone. No automatic worker restart or promotion.

## Handoff discipline

An agent should be able to recover why a feature exists, how it behaves, what passed, what failed, what remains and what to do next from this repository. The owner may continue to discuss future ideas separately; update affected authoritative records when decisions are made. Do not pretend unapproved suggestions are decisions. No ongoing conversation is required to resume an already-agreed task.

For an owner-selected cloud assignment, follow the [bounded exchange and recovery procedure](CLOUD.md). Read both task branches before resuming. No active assignment is implied by this document.

[Standing gates](SOP.md#6-pr-acceptance-gates) apply equally to A/B/C. Verify the full frozen prototype at every review. D24–D29 supersede conflicting proposals.

## Native Mac review

Resume [RCL1-02](RCL1_MAC.md) from its acceptance table and [sample workflow](../user-docs/MAC_TRIAL.md). Keep native data in one library.
