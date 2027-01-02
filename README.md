# Recall

[RCL1-01 · Local browser trial](docs/RCL1.md) and [RCL1-02 · Mac trial](user-docs/MAC_TRIAL.md) are integrated on `dev`. See the [Windows](user-docs/WINDOWS_TRIAL.md) and [Android](user-docs/ANDROID.md) local trials. Full milestone acceptance remains open.

**Capture in seconds. Remember across devices. Find anything again.**

**WEB-02 candidate:** the working browser application uses React + TypeScript + Vite. See [local launch and evidence](docs/RCL1_WEB02.md). See [integration results and remaining gates](docs/RCL1_INTEGRATION.md). The prototype still runs separately below.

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

## Start working without a handoff prompt

If you have repository access, start with **[AGENTS.md](AGENTS.md)**. It automatically directs you to the current development branch. Read the [live handoff](https://github.com/suraj-singh12/recall/blob/dev/docs/HANDOFF.md), [tracker](https://github.com/suraj-singh12/recall/blob/dev/docs/STATE.md), [locked roadmap and decisions](https://github.com/suraj-singh12/recall/blob/dev/docs/DECISIONS.md) and [active issues](https://github.com/suraj-singh12/recall/issues). The stable `main` snapshot is not a substitute for current `dev` and live evidence. Every task updates its relevant docs and checkpoints before handoff or review.

## Start here

| Start here | Purpose |
|---|---|
| [Owner and user guides](user-docs/README.md) | Simple guides, system map and commands |
| [Developer handoff](docs/HANDOFF.md) | Full context for a new agent, no conversation required |
| [Current state](docs/STATE.md) | Live tracker, evidence, blockers and next step |
| [Product specification](docs/PRODUCT.md) | Agreed features, privacy boundaries and design |
| [Requirement and acceptance matrix](docs/REQUIREMENTS.md) | Exact behaviors and delivery gates |
| [Decision register](docs/DECISIONS.md) | Settled choices, proposals and deferred ideas |
| [System architecture](docs/ARCHITECTURE.md) | Proposed technologies, platform and sync feasibility |
| [Prototype](prototype/README.md) | Exact v6.3 reference, run instructions and limitations |
| [Standing agent instructions](AGENTS.md) | Mandatory starting point for contributors |
| [Engineering SOP](docs/SOP.md) | Development, evidence and documentation maintenance |
| [M0 qualification plan](docs/M0_VALIDATION.md) | First bounded feasibility assignment |
| [Feasibility evidence](feasibility/README.md) | Initial reproducible synthetic checks |

**Status** · [RCL0 feasibility findings](docs/RCL0_REVIEW.md) accepted on dev; M1 development and platform qualification remain open. Read [live state](docs/STATE.md) and exact evidence, not this dated design introduction. No released app or production service.

Licensing and redistribution terms have not been selected. Do not assume an open-source license solely because this repository is public.

