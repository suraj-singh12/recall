# Recall — standing engineering instructions

## Mandatory reading order

Before any task read [README](README.md), [HANDOFF](docs/HANDOFF.md), [STATE](docs/STATE.md), [SOP](docs/SOP.md), [PRODUCT](docs/PRODUCT.md), [REQUIREMENTS](docs/REQUIREMENTS.md), [DECISIONS](docs/DECISIONS.md), [ARCHITECTURE](docs/ARCHITECTURE.md), the [prototype design system](prototype/docs/DESIGN_SYSTEM.md) and [owner guides](user-docs/README.md). Read the relevant qualification plan, initially [M0](docs/M0_VALIDATION.md). Reconcile the latest remote refs, working tree, relevant PRs/issues, recorded evidence and nested instructions. Repository records are the source of truth, not agent chat.

## Rules
1. Keep the accepted v6.3 prototype intact as a reference; do not redesign without approval. Use one vocabulary, explicit visual hierarchy, consistent components, accessible focus, responsive flows and clear, concise wording. No clutter or duplicated steps. Keep main actions discoverable and secondary options in context.
2. Zero cost is hard: no paid plan, account upgrade, commercial signing certificate, model API, mandatory vendor, store fee or paid CI. Do not change repository visibility, run unbounded CI, deploy, publish releases or spend money without explicit owner direction. Verify current limits before any free service or hosted runner usage.
3. No cloud inference, background surveillance, persistent clipboard tracking, automatic scraping or unnecessary permissions. Capture intentional user actions only. Protect data by design; synthetic fixtures exclusively in the public repository. Do not upload personal data, private prototype URL, tokens, credentials, signing keys, real screenshots/recordings or private test evidence.
4. Native app owns one local authoritative library per physical device; paired extensions use native messaging only. Web-only extension saves to authenticated user account; encrypted temporary retry queue may survive offline/restart. Pin original destination/account, avoid timeout-based cloud fallback, retry same event ID until durable acknowledgement. No duplicate capture due to retry; deliberate separate capture is distinct.
5. Offline save and reliable recovery must precede higher intelligence. Prefer deterministic local search/extraction; optional models never block capture. Preserve exact source provenance; no fabricated details or claims.
6. Follow the development cycle: `main` stable accepted baseline; `dev` integration; bounded feature branches from `dev`; review and qualify PR into `dev`; verify staging acceptance first and promote only accepted state to `main` within owner authorization. Follow the [engineering SOP](docs/SOP.md). Do not dispatch redundant jobs or duplicate tasks. Use pinned source, tests and reproducible artifact hashes. Keep release and physical acceptance distinct.
7. Update `docs/STATE.md` at meaningful milestones with evidence, source revision, blockers, decisions and precise next action. After every merge to main review README, product/architecture, user docs and standing instructions and update what changed; do not mark untested behavior passed. New agents must be able to resume solely from the repository.
8. Work through reversible blockers. Preserve public-safe evidence. Do not add unsupported features simply because easy to implement. If an agreed platform capability fails a gate, report the exact limitation and viable fallback before proposing scope change.


## Live project tracker standard

Before work, find the exact next bounded task in [STATE](docs/STATE.md) and reconcile with live refs/evidence. At meaningful milestones record actual source revision and proof type, status, risk, decisions and precise next action in that tracker. Preserve history; never use competing trackers or assume context outside the repo. Before handoff, reconcile all affected engineering and owner/user docs and record skipped tests/limits. New agents must resume from the repository alone.

**After every merge into main:** inspect landed source and diff; review README, HANDOFF, STATE, SOP, product requirements, decision register, architecture/system maps, prototype guidance and all affected user-docs; fix stale commands/links/status and review evidence against revision and environment. Include foreseeable updates in the PR. A task is not complete until these records are accurate. Avoid empty bookkeeping commits for an already-clean review.

## Implementation and acceptance discipline · non-negotiable

These rules bind every local, Conductor and Cloud assignment (A/B/C). Follow the [acceptance procedure](docs/SOP.md#6-pr-acceptance-gates) and [owner decisions](docs/DECISIONS.md#standing-boundaries).

1. Freeze **all** of v6.3 `prototype/`, including assets, checksums and documentation. Never edit, replace or delete it. Verify the original tree and checksums on every PR. Only the owner may approve a successor baseline.
2. Build the real application separately. Match the approved visuals, interactions and workflows. Generic replacements, omissions and redesigns without approval fail review.
3. Identify gaps, risks and dependencies before implementation. Resolve routine work autonomously within scope. Consolidate material choices for the owner before crossing a boundary.
4. Before submitting product work, compare running mobile and desktop experiences against the reference. Verify behavior, consistency, accessibility, responsive layouts, offline persistence and recovery. CI alone cannot establish acceptance.
5. One agent, bounded task and reviewed PR. Reuse applicable evidence. Keep ₹0, local intelligence, privacy and workers.dev-only hosting.
6. Track issue or task → feature or documentation branch → reviewed dev integration → staging acceptance → owner-approved main → separately authorized release. Reconcile tracker, handoff, decisions, engineering and user guides at each meaningful milestone and main merge.
