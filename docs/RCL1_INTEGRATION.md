# RCL1 · Browser and Mac integration

Tested code: `04c670eee0f0b025fa4871fa7ce56a070ccc6047` over dev b36c741. Web #22 (2a211ce) includes #13–15 and #20. Mac #17 (aedbe40) needed a smaller SwiftUI card expression to compile. The browser harness now waits for the React fields before entering a passphrase. No production data, hosted jobs or release.

## Local results with synthetic data

- Node 26.12.1, locked dependencies, production typecheck/build and 6 Node checks passed. Chrome 159 passed browser, order, midnight, capacity, Glance, empty-state and competing restore checks. Upgrading shell 03 to 08 waited for old clients, retired the old shell and preserved the encrypted library, original files and IDs through offline reopen. See [web commands](RCL1_WEB02.md). Use a separate checkout at b36c741 for the shell 03 baseline.
- Inspected narrow and wide Today views against v6.3. Search, capture, day rail, Glance and Timeline are present. The trial has fewer search shortcuts and different card content. Browser layout exercises covered 320, 375, 414 and 1200 px. These are simulated sizes. Visual parity and physical accessibility remain open.
- [Mac harness](RCL1_MAC_REVIEW.md) passed library write, restart, wrong password, tamper, concurrent writer, retry, isolated restore and Mac → browser library → Mac exchange. AppKit tests passed capture, append, search, detail, lock, export, restore and the midnight sheet with a synthetic clock. File paths were injected. Optimized local trial executable SHA-256 `de136866b6e62d1de349ac12cd8afae86076d0e3d655088006887cf00cc1ef2a`. Native picker, assistive technology and physical interaction remain separate gates.
- Original prototype tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 and 14 manifest hashes verified.

## Initial handoff after #23

Windows #18 (4e0d2a3) needs compilation, review-ui, capacity-ui and Edge verification against the React build. Android #16 (dd14615) needs focused JVM, lint, emulator and isolated #12 backup tests. Earlier #10 and #11 evidence does not qualify these corrections. Keep phone acceptance deferred. No RCL1 sign-off, sync, deployment or release.

## Native integration review

[PR #24](https://github.com/suraj-singh12/recall/pull/24) consolidates #10–12, #16 and #18 with the Windows rollover fix. [Windows and Edge](RCL1_WINDOWS_REVIEW.md) and [Android emulator](RCL1-ANDROID-REVIEW.md) passed the targeted automated gates. The coordinator matched the candidate subtrees to the tested sources.

| Path | Git tree |
|---|---|
| windows | be7b0151a6f57aaa2b0caac98f0affe98a87bcd5 |
| android | f9c4a0e43ef351f3872d75e74c18637b83967409 |
| qualification/rcl1-backup | 501239b472f897b9b9f11bca3cc6a0d8fdd8387f |
| app | 655ec38be3c2aab1278664749e01c820769397f9 |

**RCL1 remains open.** Verify the native Windows tray, real picker and shell drop, Mac picker, accessibility and v6.3 visual and workflow gaps. Keep Android phone and Windows Share registration deferred. Track native extension routing separately. No staging, sync, production qualification or release claim. For source rollback, use a separate checkout of b7ac398 and keep existing data and backups intact.

## Glance and saved media review · 1 January 2027

Code 9859af2310a7688d853e329e3482e0e1e9980872 on dev base 194ee8d. The interface previously omitted both search shortcuts and put metadata above the title. Browser and Mac now place the title beside the time and the device context beside a disclosure chevron. The shortcuts filter existing Photo or Voice captures across days. They never start a recording, upload a file or infer content. Voice queries and image similarity remain later work. Today sorts browser timestamps by instant even when fractional precision differs.

- Node 26.12.1 and Chrome 159.0.8154.113. Production typecheck and build, six Node tests, browser.cjs, browser-glance.cjs, browser-order.cjs and browser-midnight.cjs passed. Real key events in the browser harness exercised filter selection, detail, Escape, clearing and device isolation. Checked 320/375/414/1200 px and both themes. The synthetic 320 px card measured 296 × 163 px. Compared with the frozen reference. Shortcuts are limited to saved media and cards retain trial-specific content.
- For browser-upgrade.cjs point BASELINE_APP at a saved production dist from 194ee8d and set BASELINE_SHELL_VERSION=08-d8b9c12bfc73. Normal activation to 08-5c9f607eb290 waited for existing clients and retired the prior cache. The encrypted backup matched byte-for-byte and the library reopened offline.
- Mac SwiftUI previews in light and dark and AppKit Interaction.swift passed. Save, append, detail, lock, restore, rollover and filter checks used a disposable library. Media filter fixtures check classification, not playback. Local optimized executable SHA-256 65d98c7edd993907a3b66804897f74986b8e80100dab0e8f68f29f0f81619970. Local ad hoc signature verified.
- Remaining checks are [listed here](../user-docs/RCL1_CHECKS.md). Windows and Android sources are unchanged. Earlier Edge results cover the prior shell. This review does not establish full design parity, physical acceptance or permission for RCL2.
