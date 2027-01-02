# Recall

**Save what matters. Find it when you need it.**

A private, local-first memory system for the things you come across every day: notes, screenshots, links, files and voice recordings. Save without deciding where it belongs. Recall is designed to organize the day for you, and let you return to the original whenever you need it.

[Try the design](#try-recall) · [What it does](#one-memory-across-devices) · [How it works](#built-to-stay-private) · [Development](#continue-development)

![An illustrated Recall journey: save a link or note and a photo, revisit the day, then find the original with search.](docs/images/recall-journey.svg)

<sub>Illustrated workflow, using fictional memories. Not a screenshot or a claim of full cross-device availability.</sub>

## One memory across devices

| Experience | What Recall is designed to do |
| :--- | :--- |
| **Capture** | Save text, images, links, files and voice. Start a memory or add to one from today. |
| **Revisit your day** | See a quick summary, browse a chronological timeline, and open the original items. |
| **Find it again** | Search once across saved memories, with date, media type and device filters. |
| **Pick up where you left off** | Continue a memory, retain decisions and connect related items. |
| **Remember what matters** | Contextual reminders and evidence-linked insights and Patterns, processed locally. |

The working local web trial already supports capture, day navigation, exact search, original-file retrieval, encrypted local storage and backup/restore. Cross-device synchronization, system sharing, advanced search, reminders and Patterns are **planned or partially demonstrated in the design**, not released capabilities.

## Try Recall

**In development.** M0 feasibility is accepted; M1 local-library and platform qualification is open. There is no hosted Recall service, public installer, released extension or production account system. Use synthetic sample data only.

### Run the working local web trial

From a fresh terminal, use the current development branch and Node.js 22.12+ (Node 24 qualified):

```sh
git clone --branch dev https://github.com/suraj-singh12/recall.git recall-dev
cd recall-dev
npm --prefix app ci --ignore-scripts --no-audit --no-fund
npm --prefix app run build
npm --prefix app run preview
```

Open **http://127.0.0.1:4174/** in a dedicated browser profile. Create a local library with a unique passphrase, capture a sample note, try Today and Search, and export an encrypted backup in Settings. Use the same profile and address to reopen your library. Clearing browser data can erase it. [Walkthrough and recovery guide](https://github.com/suraj-singh12/recall/blob/dev/user-docs/README.md).

### Explore the full design concept

The immutable [v6.3 prototype](prototype/README.md) illustrates the intended experience, including Patterns, reminders and mobile layouts. It contains fictional data, not a persistent or secure library. From the root of either checkout:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype/dist
```

Open **http://127.0.0.1:4173/**. No build or dependency installation required.

### Platform direction

| Platform | Current development scope |
| :--- | :--- |
| Web | Working local trial, qualification in progress |
| Browser extension | Chrome, Brave and Edge; routing and retry design, not released |
| Android | Native trial; emulator and device qualification incomplete |
| Mac · Linux · Windows | One cross-platform desktop direction; native trials with platform-specific qualification outstanding |
| iPhone | Responsive web access planned; no native iOS release commitment |

See the [current platform tracker](https://github.com/suraj-singh12/recall/blob/dev/docs/STATE.md) for exact evidence, outstanding work and next actions.

## Built to stay private

![Architecture overview distinguishing the local library from planned encrypted sync and extension routing.](docs/images/recall-architecture.svg)

Recall captures only what you deliberately save. The local library remains useful without a network or AI provider. The architecture calls for one native library per installed device, with the browser extension using the appropriate authorized route rather than keeping a duplicate library. Future sync carries encrypted content; search and Patterns are designed to work on-device. No cloud AI or passive surveillance.

- **Web and desktop:** React, TypeScript and Vite for the shared interface; Tauri/Rust for the cross-platform desktop foundation.
- **Android:** Kotlin and native platform integrations against the same memory contracts.
- **Storage:** encrypted local browser trial; native storage, recovery and interoperability are separately qualified.

[Architecture and phase gates](https://github.com/suraj-singh12/recall/blob/dev/docs/ARCHITECTURE.md) · [Privacy and recovery](https://github.com/suraj-singh12/recall/blob/dev/user-docs/PRIVACY.md)

## Continue development

**Repository access is enough.** Start with [AGENTS.md](AGENTS.md). It directs new agents to the live development branch and establishes the mandatory reading and documentation procedure. A separate chat handoff is not required.

| Guide | What it contains |
| :--- | :--- |
| [Live handoff](https://github.com/suraj-singh12/recall/blob/dev/docs/HANDOFF.md) | Product context, boundaries and next task |
| [Live tracker](https://github.com/suraj-singh12/recall/blob/dev/docs/STATE.md) · [Issues](https://github.com/suraj-singh12/recall/issues) | Exact checkpoints, owners, evidence and blockers |
| [Product](https://github.com/suraj-singh12/recall/blob/dev/docs/PRODUCT.md) · [Requirements](https://github.com/suraj-singh12/recall/blob/dev/docs/REQUIREMENTS.md) | Feature and acceptance contracts |
| [Decisions](https://github.com/suraj-singh12/recall/blob/dev/docs/DECISIONS.md) · [SOP](https://github.com/suraj-singh12/recall/blob/dev/docs/SOP.md) | Locked roadmap, development and review rules |
| [User guides](https://github.com/suraj-singh12/recall/blob/dev/user-docs/README.md) | Commands, platform walkthroughs and system maps |
| [Feasibility](https://github.com/suraj-singh12/recall/blob/dev/feasibility/README.md) · [M0 review](https://github.com/suraj-singh12/recall/blob/dev/docs/RCL0_REVIEW.md) | Initial qualification evidence and limitations |

`main` is the stable baseline, not the live development tracker. Read current `dev` and active issues before starting. Preserve the complete frozen `prototype/`. Every task, including blocked or interrupted work, updates its relevant engineering and user documentation and issue checkpoint before handoff or review. The project operates within a ₹0 budget.

## Licence

Licensing and redistribution terms have not been selected. Public repository access does not imply an open-source licence.
