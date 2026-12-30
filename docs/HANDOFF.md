# Recall — repository handoff

[Mac menu and local shortcut proof](../feasibility/rcl0/mac/README.md) passed with synthetic events. Chrome, Brave and Edge remain in scope. Android phone testing is deferred. No released app. [Windows report](https://github.com/suraj-singh12/recall/blob/0fab275215edd0b4b02adaaf02fbd4dbae445b13/results/RCL0-WINDOWS.md) remains partial. [Android emulator report](https://github.com/suraj-singh12/recall/blob/82b24abdef9b08479a3d5d11edda1e4fb75481e3/results/RCL0-ANDROID.md) covers encrypted storage and retry. RCL0 remains under review.

[RCL0-01 Mac receipt](../feasibility/rcl0/mac/README.md) · Temporary installation, closed-window document open and isolated encrypted recovery passed. Windows correction 1 partial. Android emulator correction passed according to the returned report. No released app. Use synthetic samples only.

**Audience:** any developer or coding agent starting without prior conversation.  
**Prepared:** 2026-12-30. This is a maintained entry point, not a replacement for the live tracker.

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

For RCL0-ANDROID see the [Android probe](../feasibility/rcl0/android/README.md) for build, emulator and physical steps. Reuse the evidence in STATE before scheduling work.

The first implementation assignment is bounded M0, not a full application. Prove individual platform capture/availability, browser routing, encryption and storage contracts without paid accounts, real data or release. See the live STATE tracker for the actual next action, known blockers and exact acceptance gate. Start on current dev in a feature branch. Reuse prior evidence; do not repeat work just to create more logs. If new architecture contradicts a requirement, stop at the gate and record the concrete reason and alternative.

## Handoff discipline

An agent should be able to recover why a feature exists, how it behaves, what passed, what failed, what remains and what to do next from this repository. The owner may continue to discuss future ideas separately; update affected authoritative records when decisions are made. Do not pretend unapproved suggestions are decisions. No ongoing conversation is required to resume an already-agreed task.

For an owner-selected cloud assignment, follow the [bounded exchange and recovery procedure](CLOUD.md). Read both task branches before resuming. No active assignment is implied by this document.

[Standing gates](SOP.md#6-pr-acceptance-gates) apply equally to A/B/C. Verify the full frozen prototype at every review. D24–D29 supersede conflicting proposals.
