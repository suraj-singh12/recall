# Development cycle

```mermaid
flowchart LR
  Dev["dev · integration"] --> Work["Bounded feature branch"]
  Work --> Check["Focused checks + PR"]
  Check --> Dev
  Dev --> Stage["Staging acceptance"]
  Stage -->|Owner approval| Stable["main · stable baseline"]
  Stable --> Review["Review docs and current state"]
```

- M0: prove installation, capture and platform architecture.
- M1: reliable local memory, search and recovery.
- M2: actual encrypted account and device sync.
- M3: local extraction, search modes, reminders and reference packs.
- M4: insights, patterns, decision and working-session continuation.
- M5: release and physical-device qualification.

No phase is finished until the relevant tests pass and evidence is recorded. Agents must maintain the [live tracker](../docs/STATE.md), [handoff](../docs/HANDOFF.md) and user guide. An integrated commit is not automatically deployed or released. [Engineering SOP](../docs/SOP.md).

### Optional Codex Cloud session

For a separately approved task, paste the single coordinator prompt into an authorized included-capacity chat. Keep credentials private. Only Recall's [public exchange](../docs/CLOUD.md) carries sanitized progress. If the chat ends, give the coordinator the last task ID and commit. Resume from the verified checkpoint only after confirming no other worker is active. No automatic billing. Mac review is required before integration. Deployment requires separate approval and workers.dev only.
