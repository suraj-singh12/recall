# RCL1-03 · dependent Windows review corrections (runtime pending)

Review-only stack on [#10](https://github.com/suraj-singh12/recall/pull/10) exact head `725aa7a5fd45a6d0571f10d277ddfd2112701e31`. HQ owns integration; no duplicate Windows workstream, no edits to that worker's branch or receipt. Its existing native Windows tests and physical HOLD apply only to the original tested revision. No installer, binary, CI, deployment, release or M1 acceptance implied.

## Narrow corrections

- R05: original `windows/Timeline.cs:104–106` sorted descending raw strings, misordering mixed fractional/plain timestamps imported from other platforms. Search and all-date queries now order actual matched captures by parsed DateTimeOffset and ordinal ID. Preserve existing single-day Today order, existing date/time metadata and selected actual item. No new grouping, format or precision claim beyond DateTimeOffset.
- R02: original `windows/Capture.cs:159–162` already shows a bounded list of Today's destinations. Keep it. Original :197–205 froze a stale root into pending before validation. First Save now samples one actual clock instant, checks current-day root prior to reading/preparing an original, refreshes choices with nothing selected if stale and preserves draft text/file. The user must explicitly choose a destination again. The chosen Save instant anchors the item; a prepared Retry does not repeat the destination/day check or create a new ID.
- R02/R21: original Quick pinned pending before `Vault.Write` at Vault.cs:178–185 had validated and sealed the candidate. A deterministic aggregate cap error from :119 could lock the draft for an impossible Retry. The new optional write callback fires only after existing Validate and Seal, just before entering the existing writer gate. Quick retains the candidate only then, so actual storage errors still pin intent. The same sealed bytes proceed to the existing gate/current/atomic publish; no redundant cryptography, protocol change, or weakened concurrency gate. Deterministic capacity refusal has a specific message and leaves the editor/destination/attachment editable.

## Exact-head checks pending

Cloud Linux has no C#/.NET/Mono compiler and cannot exercise WinForms, CNG or Windows file-lock behavior. No installs/downloads. Static review only. Existing native test harness has two new isolated modes:

```powershell
& ./windows/build.ps1 -Output "$lab/bin" -Tests
& "$lab/bin/TrialTests.exe" review-ui "$lab/review-ui"
& "$lab/bin/TrialTests.exe" capacity-ui "$lab/capacity-ui"
```

Use a fresh authorized disposable Windows test lab outside the checkout, existing .NET Framework 4.8 compiler and synthetic input only. Follow `docs/RCL1_WINDOWS.md` resource/physical boundaries. These targeted modes exercise direct list/default, synthetic clock midnight stale destination, explicit reselect and unchanged draft, genuine blocked-writer retry across midnight, cross-day mixed precision and tied IDs with actual selected hit/date metadata, and near-cap refusal (callback not invoked, ciphertext unchanged, editable attachment/destination) followed by smaller replacement. Existing independent capacity mode retains its original test and adds no-pin assertion. No full CI or unrelated suite required for preliminary review. **Not compiled/run** on this cloud host. Record actual exact-head build, targeted test results and remaining physical picker/tray/Windows Share/shell gates before considering acceptance. No changes to frozen prototype or promotion.
