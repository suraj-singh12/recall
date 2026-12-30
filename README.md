# Recall

**Capture in seconds. Remember across devices. Find anything again.**

Recall is a planned local-first personal memory system for notes, images, links, documents and voice. Save something intentionally, then revisit it by day, device, topic or search. The application should do the organizing, not the person.

## Design prototype

The current baseline is **v6.3**: a responsive, interactive design prototype with Today, unified Search, Patterns, reminders, settings and capture. All data and accounts in the demo are synthetic. It is not a functioning native client or synchronization service.

Try the locally served demo:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype/dist
```

Open http://127.0.0.1:4173 in a browser. No build or package installation is required for the demo.

## Direction

- One capture experience on macOS, Windows, Android, web and browser extensions.
- Save a new memory or continue one from the same day.
- Offline-first native library; optional encrypted account synchronization.
- On-device extraction, search and evidence-backed patterns. No cloud AI or passive surveillance.
- ₹0 operating and development-service budget; no purchases or paid subscriptions.

## Project documentation

| Start here | Purpose |
|---|---|
| [Current state](docs/STATE.md) | Live tracker, evidence, blockers and next step |
| [Product specification](docs/PRODUCT.md) | Agreed features, privacy boundaries and design |
| [System architecture](docs/ARCHITECTURE.md) | Proposed technologies, platform and sync feasibility |
| [Prototype](prototype/README.md) | Exact v6.3 reference, run instructions and limitations |
| [Engineering procedure](AGENTS.md) | Standing instructions for all contributors and agents |
| [Feasibility evidence](feasibility/README.md) | Initial reproducible synthetic checks |

**Status:** design baseline and initial research complete; implementation and physical qualification have not started. No production service or app-store release exists.

Licensing and redistribution terms have not been selected. Do not assume an open-source license solely because this repository is public.
