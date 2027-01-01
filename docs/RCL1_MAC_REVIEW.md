# RCL1-02 · Mac search and capture destination review correction

[Current browser and Mac qualification](RCL1_INTEGRATION.md) includes the React upgrade and native midnight test. Earlier evidence below applies to its original revision.

Source-only draft from integrated dev `b36c741c09404b08b4e991b33878f87e5b1c20b1`. HQ owns integration. This is not an independent Mac development workstream. Original integrated browser/Mac acceptance evidence applies only to its tested revision. No AppKit/macOS runtime, Swift compiler, build, CI, installation, deployment, release or M1 acceptance in this increment.

## Narrow changes

- R05: original `mac/Recall.swift:64–68,199–202` sorted raw ISO timestamp strings ascending and represented groups with the oldest matching capture. Order actual filtered matches by parsed ISO8601 instant (fractional or plain), descending for search then ascending ID on equal parsed instants. Today remains chronological; equal instants keep original insertion order. Do not change original timestamp strings or the exchange format. Malformed historical timestamps remain visible but last, not assigned invented timestamps. Date resolution is Foundation's; no claim of sub-millisecond cross-platform ordering.
- R05: search group representative is the newest actual matching item. Visual card metadata already includes date/time; add the date to the corresponding accessibility label. Clicking still opens that exact selected event. Today preserves time-only labels and direct same-day destination list.
- R02: original capture drafts validated stale destination only when saving the prepared batch. Check the explicit root against the Save date before preparing/fixing pending IDs. If yesterday's root is selected, preserve editor text and chosen file, refresh current roots and require explicit reselection. Keep the existing single Save instant for each batch and prepared retry. Existing aggregate `Failure.limit` handler clears pending so the draft stays editable; no change to payload cap or persistence.

## Pending exact-head checks

Cloud Linux host has neither `swift` nor `swiftc`, and no AppKit. No downloads or installs. Static source review only. The existing Swift library harness now includes a synthetic two-day case with fractional/plain timestamps, competing groups, equal instants and same-day root guards. **Not compiled or run.**

HQ can qualify on existing authorized Mac toolchain, in a fresh disposable test location, without repeating previous unrelated checks:

```sh
d=$(mktemp -d)
swiftc -module-cache-path "$d/cache" mac/Library.swift mac/Tests.swift -o "$d/tests"
"$d/tests" "$d" write
"$d/tests" "$d" read
swiftc -D PREVIEW -module-cache-path "$d/cache" mac/Library.swift mac/Recall.swift mac/Feed.swift mac/Capture.swift mac/Detail.swift mac/Interaction.swift -o "$d/interaction"
mkdir "$d/qa"
"$d/interaction" "$d/qa"
```

Use synthetic data only. Check Glance and Timeline newest matching capture ordering across days (with both actual matches in the same group), date accessibility and opening the newest match, Today chronological order, and capture sheet remaining open across midnight with an explicit old destination: draft/file stay intact and no auto-selection; choose current root or New memory yourself. Confirm genuine storage retry after midnight uses existing pending identities. If any additional capacity or cross-device issue emerges, preserve its evidence; don't silently alter the original exchange contract. Do not edit prototype, deploy, merge or promote prior to HQ decision and exact-head qualification.
