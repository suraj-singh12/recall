# Recall — engineering operating procedure

## 1. Start an assignment

- Follow the mandatory reading order in [AGENTS](../AGENTS.md). Reconcile repository records with live remote refs, branch, open PRs/issues, current working tree and actual code. Preserve unrelated changes. Identify phase, exact goal, owner authorizations, dependencies and exit criteria.
- Use one bounded task/PR; don't repeat a previous solved problem or dispatch another agent/CI job while an active one produces the same evidence. No full project redesign or unrelated implementation. Check [STATE](STATE.md) for existing work. Start from latest dev.
- Plan which minimal checks prove the change. Prefer standard local tools and pinned project-local dependencies, no global installation, no paid accounts. Before hosted use verify free availability and hard spend boundary. Do not apply for accounts, accept terms, submit ID, expose private services or pay anything on behalf of owner without explicit authority.

## 2. Development cycle

`main` is stable accepted source, `dev` integration, `feature/<bounded-scope>` (or `docs/<scope>`) branched from current dev. Commit reproducible atomic changes, including applicable documentation and tests. Open PR into dev with source revision, scope, evidence, rollback and remaining limitations. Review diff and credentials/data exposure. Qualify only relevant jobs; record failure rather than relabeling or endless reruns. Integrate reviewed changes into dev, verify staging acceptance, then promote qualified dev to main only with owner approval; never publish a release or service by implication. No force-push, history rewrite, permission change, signing-key upload or destructive migration.

Documentation-only maintenance uses the same branch workflow and focused link/command/static-source checks, not a redundant full OS CI matrix. Initial public baseline at 24ba2e3 is already owner-authorized and not a feature release.

## 3. Evidence and release discipline

- Distinguish research (official documentation), synthetic local, hosted/emulator, installed/physical tests, independent acceptance, integrated source, release and deployment. Every result records exact commit, command/environment, fixture, pass/fail/not tested, reason and link. Never transform a candidate into proof.
- Use only synthetic fixture data in this public repo. Do not publish credentials, private URLs, actual user account/data or screenshots, raw environment caches, keys or private evidence. Never use the approved mock UI as proof a real feature works.
- Installed entry-point tests for actual macOS/Windows/Android/web/extension when applicable. Verify installer/permissions, offline operation, restore and update data preservation. Hash downloadable packages if later authorized, retain safe evidence and signing identity. Keep no real credentials in app or tests.
- Scope failures and owner decisions explicitly; do not keep retrying equivalent run. If build or distribution requires expense/admin permissions or an unsupported device, preserve evidence and fallback, stop affected gate.

## 4. Standing documentation and live tracker standard

**Before work:** read STATE, HANDOFF, SOP, decisions, relevant product/architecture/requirements, user-docs and prototype. Check live refs/issues/PRs. No chat required.  
**At each meaningful milestone:** update [STATE](STATE.md) with date, actual source revision, implementation/PR/CI/physical status, evidence, decision and rationale, blocker, accepted limitations and exact next step. Keep one live tracker.  
**Before handoff:** capture completed, pending, skipped checks, risks, owner decisions, exact next task and acceptance criteria. Update changed requirements/architecture and owner instructions. Link, don't duplicate authoritative records.  
**After every merge into main (including docs-only):** inspect actual landed main/diff; reconcile code, README, engineering docs, handoff/state, architecture diagrams, feature matrix, user-docs, operations, commands; correct broken links/obsolete wording; validate revised commands/rendered diagrams and distinguish release/install vs source. Include foreseeable updates in original PR. Record review in closeout; no empty follow-up commit just to say review occurred. A task is not complete if relevant records are stale.

## 5. Do not reopen settled decisions
The owner continues to discuss ideas; record new decisions rather than relying on chat. If a new proposal contradicts an agreed boundary, show concrete evidence and request a decision before expanding scope. Do not create a second tracker, agent coordinator, hidden data collector or mandatory AI backend.

## 6. PR acceptance gates

Apply to A, B and C. The coordinator reviews independently. Record the actual candidate SHA, original tree ID, checksum result and scope at every PR acceptance. Stop on drift. Never regenerate the reference to make a check pass. Only the owner can approve a successor.

Run from a clean checkout of the exact PR tip with original history available. The tree covers all 17 tracked entries including the manifest and guides. The original manifest also verifies 14 distribution files.

```sh
set -eu
base=24ba2e394a9c51df227c13cb529b7d73848c25a9
tree=8dc2f39b79e1b3735102a3a670bb8fc95a9f7386
test "$(git rev-parse "$base:prototype")" = "$tree"
test "$(git rev-parse HEAD:prototype)" = "$tree"
test -z "$(git status --porcelain --untracked-files=all --ignored -- prototype/)"
git show "$base:prototype/SHA256SUMS" | shasum -a 256 -c -
```

Before coding, map affected capabilities to reference screens, interactions and failure states. List risks, dependencies and missing evidence. Work independently inside the agreed task. Bring material decisions together for owner review. Keep one worker and one reviewed PR. Reuse same-scope proof where revision and environment still apply.

Before product submission, exercise the separate running implementation on mobile and desktop alongside v6.3. Follow each changed workflow end to end with synthetic data. Compare hierarchy, controls, typography, spacing, focus, navigation and feedback. Check narrow and wide layouts, keyboard and touch, legibility, assistive labels, denied permissions, offline save, restart persistence and recovery after interruption. Record device, viewport, expected and observed behavior, failures and corrections. Block missing capability, generic substitutes, unapproved redesign or missing required evidence even if CI passes. Documentation-only work records product checks as inapplicable with reason and still verifies the frozen tree and links.

Use the [development sequence](../user-docs/DEVELOPMENT_CYCLE.md). Confirm staging acceptance before owner-approved main. Never infer release permission. Keep intelligence local and data private. Enforce ₹0 and workers.dev-only hosting. No provisioning by implication. At each material milestone and every main merge review and update STATE, HANDOFF, decisions, engineering docs and user guidance together.
