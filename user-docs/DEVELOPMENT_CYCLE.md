# Development cycle

```mermaid
flowchart LR
  Dev["dev · integration"] --> Work["Bounded feature branch"]
  Work --> Check["Focused checks + PR"]
  Check --> Dev
  Dev -->|Accepted promotion| Stable["main · stable baseline"]
  Stable --> Review["Review docs and current state"]
```

- M0: prove installation, capture and platform architecture.
- M1: reliable local memory, search and recovery.
- M2: actual encrypted account and device sync.
- M3: local extraction, search modes, reminders and reference packs.
- M4: insights, patterns, decision and working-session continuation.
- M5: release and physical-device qualification.

No phase is finished until the relevant tests pass and evidence is recorded. Agents must maintain the [live tracker](../docs/STATE.md), [handoff](../docs/HANDOFF.md) and user guide. An integrated commit is not automatically deployed or released. [Engineering SOP](../docs/SOP.md).
