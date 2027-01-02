# Decision register

### D33 · Native Mac bounded library

[Mac trial](RCL1_MAC.md) uses one passphrase-encrypted snapshot and interoperable original events for this increment. File exchange is explicit and isolated. Revisit native indexing and migration before increasing capacity. D31 and D32 belong to browser draft #7.

### RCL0 scope update to D06 and D14

Owner removed Firefox from the browser and extension targets. Chrome, Brave and Edge remain. Safari remains deferred. Preserve historical observations without treating them as qualification requirements. Android physical M0-D is deferred until an approved phone is available. Continue independent feasible checks. No hardware pass or milestone promotion follows from deferral.

**Date of initial decisions:** December 2026. Status labels are deliberate: **Agreed** describes product intent, **Candidate** a proposal requiring evidence, **Deferred** work outside the immediate release path. Use this record and STATE rather than inferring decisions from demo behavior.

30 December 2026 · D19 evidence · [Mac isolated SQLCipher and key recovery passed](../feasibility/rcl0/mac/README.md). Keep the cross-platform decision open.

| ID | Status | Choice and reason |
|---|---|---|
| D01 | Agreed | Cross-device memory, not device-specific note storage. Mac, Windows, Android and web are equally meaningful surfaces; iPhone web/Shortcut route if native app distribution costs money. |
| D02 | Agreed | Intentional capture only: one-tap OS/browser share, quick note/voice or explicit selection. No passive monitoring, automatic screenshots, unsolicited clipboard reads or browsing history. |
| D03 | Agreed | Day-oriented timeline, memory groups within each day, individual capture timestamps/devices/source. New memory default or select today's visible memory immediately. No mandatory folders/titles/tags; never silently merge. |
| D04 | Agreed | Preserve original data and source context, display missing metadata honestly. Global default search supports keywords, typo tolerance, voice and image query; no separate search-mode gallery. |
| D05 | Agreed | Local-first native store, durable offline capture and push/pull synchronization when possible. Central authorized account service for cross-device access, independent accounts. Simplicity of login must not sacrifice confidentiality. |
| D06 | Agreed | One extension codebase for Chrome/Brave/Edge with browser adapters. Paired installed desktop receives directly into its local library; web-only sends to user's authenticated online account. Pending event pinned to account+destination; no timeout cloud fallback or permanent duplicate extension library. Safari deferred. |
| D07 | Agreed | No cloud AI. Local extraction, deterministic evidence-linked search, optional compact local models. Default functionality remains available without models. Patterns use only intentionally saved records, not inferred personality or ambient actions. |
| D08 | Agreed | Patterns is dedicated but visually integrated. Meaningful evidence across distinct memories/days, evolving trends and connections across saved ideas, media and highlights. Show focused graph and the supporting memories; insufficient history shows no pattern. |
| D09 | Agreed | Local reminders with explicit time/device/location/event/activity/person context where permission and platform support allow. Do not track persons or activities passively. |
| D10 | Agreed | Rich memories with multiple attachments, annotations and video timestamps. Support working-session continuation, decision history and comparison of memory chains as related capabilities, not independent competing dashboards. |
| D11 | Agreed | User-selected authorized sources, temporary reviewable memories, offline reference packs, reading progress, permitted web archival and personal dictionary. Preserve originals; no hidden auto-delete. |
| D12 | Agreed | Premium and consistent experience: important content/action first, lower-priority controls secondary, no technical labels or duplicate copy. Keep buttons/dropdowns within a compact row where possible. Inline in normal flow unless a focused/detail presentation is warranted. Mobile memory overview → focused capture screen, bounded scrolling, back restores state. Standardized settings, dark mode, padding and spacing. |
| D13 | Agreed | User-facing prototype v6.3 is accepted design baseline. It must not be redesigned gratuitously. Minor polish can be refined during implementation when justified by measured usability. |
| D14 | Agreed | Hard ₹0 budget. No paid cloud/server/LLM, account upgrade, app-store fee, trusted signing certificate, paid CI or automatic billing. Manual Chromium extension install permitted; Edge free reviewed distribution candidates. Finite storage and platform limitations must be explicit. |
| D15 | Agreed | Public repository contains sanitized source, docs and synthetic evidence only. Private hosted preview access, real memories, secrets and private records never belong in Git. Maintain self-sufficient records, dev/main workflow and user-docs. No release or deployment implied. |
| D16 | Deferred | Shared spaces and extra private vault feature not necessary for initial delivery; independent accounts and encryption are core, not collaboration. The ideas were discussed, retain them as later product decisions rather than adding UI now. |
| D17 | Deferred | No agent-wide memory access. Optional personal agent on web for insights only may be explored later by explicit opt-in to a narrowly scoped derived report; default local insights need no agent. External transfer cannot be described as local processing. Never raw DB, credentials or keys. |
| D18 | Agreed implementation direction; qualification ongoing | One Tauri 2/Rust desktop application for macOS, Linux and Windows using the shared React/TypeScript/Vite renderer; native Kotlin/Compose Android against the same domain contracts; React/TypeScript/Vite website; one Chromium extension codebase with browser adapters. Further Rust/JNI/WASM reuse is subject to qualification. Do not maintain independent desktop UI forks or duplicate native databases. |
| D19 | Candidate | SQLite/FTS5 and SQLCipher native, encrypted IndexedDB/cache and local browser worker. Tesseract/local platform OCR, whisper.cpp, optional compact embedding/visual models, deterministic graph. Choose after M0/M3 evidence; do not promise specific accuracy or speed before benchmarks. |
| D20 | Candidate | Capped Workers Free/D1 Free + Firebase Spark account sign-in pilot. No provisioning approved; hard aggregate quota and key management must be tested. No metered R2/Blaze spend. Hosting is restricted to workers.dev under D28. |
| D21 | Candidate | Windows low-friction tray/drop baseline, native Share requires package identity. Certified Store MSIX might be distributed/signed at no cost after separate verified onboarding; do not buy a certificate or enroll without approval. See architecture. |
| D22 | Candidate | Prototype Patterns threshold of at least four distinct memories across at least three dates spanning five days is a useful demo rule, not a locked production science/behavior threshold. Validate against corpus and explain counts. |
| D23 | Deferred | Real product licensing, app stores, publication and public production deployment; owner decision required. Public visibility of repo is not itself a license grant. |

## Change procedure
Append or amend a dated decision only after its status changes. Give reason, owner acceptance when relevant and which requirements/architecture/state/user docs changed. Do not overturn an agreed decision through implementation detail. Record proposed alternatives as candidates and distinguish observed evidence from opinions.

## Standing boundaries

30 December 2026 · D24–D29 · Agreed for all execution engines. These owner rules take precedence over candidate designs. See [PR acceptance gates](SOP.md#6-pr-acceptance-gates).

| ID | Decision and rationale |
|---|---|
| D24 | Freeze the entire original v6.3 prototype. Check Git tree and checksums at every PR acceptance to detect drift. No edits, replacement or deletion. Only the owner may approve a successor. |
| D25 | The visual, interaction and workflow reference governs the separate real implementation. Reject generic replacements, omitted capabilities and unauthorized redesign. |
| D26 | Identify gaps, risks and dependencies first. Work autonomously within scope and consolidate material decisions for owner approval. |
| D27 | Inspect running mobile and desktop behavior before product submission. Compare design, functions, accessibility, responsiveness, offline persistence and recovery. Passing CI alone leaves these gates open. |
| D28 | One agent, bounded task and reviewed PR. Reuse evidence. Protect privacy, keep intelligence local, spend ₹0 and limit hosting to workers.dev. |
| D29 | Task or issue → feature branch → dev → staging acceptance → owner-approved main → separately authorized release. Maintain tracker, handoff, decisions, engineering and user documentation after each meaningful milestone and main merge for independent continuity. |

### D30 · Windows quick capture, 30 December 2026

Owner approved a windowless resident with an on-demand native capture view as the preferred Windows direction. Retain one writer and the v6.3 interaction model. Windows Share Target registration is deferred to implementation planning. Preserve the feature and verify genuine chooser delivery before advertising it. [Evidence](RCL0_REVIEW.md).

### D31 · RCL1-01 browser trial, 31 December 2026

Use an encrypted, size-limited snapshot for this bounded browser trial. Keep passphrase keys in memory and use the transaction completion event for receipts. The browser-only profile is independent of native installations. No silent fallback or parallel native database. Review capacity and migration before adopting this format beyond the trial.

### D32 · Restore provenance and failed saves

Keep existing capture origins when restoring into a fresh profile. Assign subsequent captures to that profile and apply device filters inside memory details. Distinguish stale writes from storage failure so a user can retry a failed save without first discarding input.

### RCL1 · Midnight and search behavior

Use the newest matching capture for grouped search while keeping Today chronological. Require an explicit new destination after an unsaved target expires. Preserve the identities and timestamps of a prepared retry. See [trial evidence](RCL1_INTEGRATION.md).

### D33 · Windows local trial, 31 December 2026

For this [bounded trial](RCL1_WINDOWS.md), keep one Windows resident with optional native views and one CNG-encrypted v1 file. Keep quick capture independent of WebView2. Preserve the failed WebView measurement. Device-filtered results must withhold parent titles recorded by other devices. This does not settle production storage, migration, auto-lock or installer decisions.

### RCL1 · Cross-platform backup limits

Each receiver validates the entire authenticated backup against its own limits before writing. Do not strip oversized originals or change the receiving device ID to make a restore fit. Keep the original library available. [Android emulator evidence](RCL1-ANDROID-REVIEW.md).

### RCL1 · Saved media shortcuts

Intersect the selected media type with the keyword and device before grouping. Open the matching capture within its memory and keep detail limited to the selected device. Use saved metadata only. No new microphone or camera request. [Trial evidence](RCL1_INTEGRATION.md).

### RCL1 · Mac time rail

Use the visible memory identity for each jump. A shared minute can contain different memories. Keep appended captures together and announce only result counts when filters settle. [Review](RCL1_MAC.md#hands-on-review).


### D34 · Platform priority and execution lock · 2 January 2027

Owner order: **Website → Extension → Android → Mac → Linux → Windows**. This determines review, available-resource and next-assignment priority, not the order in which independent in-flight work must stop. The product remains one architecture with the ordered M0–M5 gates in [ARCHITECTURE](ARCHITECTURE.md#8-execution-path), acceptance requirements in [REQUIREMENTS](REQUIREMENTS.md), and immutable v6.3 under D24. Only the owner can change the approved scope, design baseline, major architecture, milestone gates or spending/deployment boundaries. A routine implementation choice within these constraints is not a new owner decision.

[Shared blueprint](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8289348864) and [extension readiness card](https://github.com/suraj-singh12/recall/issues/28#issuecomment-8310083645) define assignment boundaries and dependencies. M1 proves local authority and exact search; broad fuzzy/voice/image search and extraction are M3. Extension preparation is second priority; real account/desktop routing stays gated by M2 and must use existing authority, not a temporary independent backend. No duplicate worker, repeated equivalent CI or unqualified completion. The issue ledger records live ownership and exact evidence; [STATE](STATE.md) summarizes checkpoints; [HANDOFF](HANDOFF.md) is the entry point.
