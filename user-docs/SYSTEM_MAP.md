# Recall system map

**The intended system — not an implemented live service.**

```mermaid
flowchart TD
  Mac["Mac · Share or shortcut"]
  Win["Windows · Share or shortcut"]
  Android["Android · Share or voice"]
  Ext["Browser extension · Save to Recall"]
  Local["Local Recall · durable encrypted memory"]
  Engine["On-device intelligence · search / extraction / patterns"]
  Hub["Encrypted account sync · bounded free capacity"]
  Web["Recall website · authorized account"]
  Mac --> Local
  Win --> Local
  Android --> Local
  Ext -->|Desktop paired| Local
  Ext -->|Web-only account| Hub
  Local --- Engine
  Local <-->|Encrypted updates| Hub
  Web <-->|Encrypted updates| Hub
```

Each installed native device has its **own local library**, synchronized to the same account when connected. The drawing uses one local node to represent this repeated architecture, not one physical database shared by every device.

- With Recall installed, the browser extension talks directly to the local app. If the app's bridge is temporarily unavailable, it queues or reports the problem; it does not silently switch to online saving.
- For web-only users, the extension saves to their own authorized online account, with a temporary encrypted queue if offline. The website need not remain open.
- Search and patterns are processed locally. The sync hub moves encrypted updates; it is not an AI service.
- A device may be offline without stopping local capture or local search. Sync resumes opportunistically. Storage and browser/platform limits are real and will be surfaced.

[Technical architecture](../docs/ARCHITECTURE.md) · [Privacy](PRIVACY.md)
