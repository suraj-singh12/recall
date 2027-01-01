# RCL1 · Browser and Mac integration

Tested code: `04c670eee0f0b025fa4871fa7ce56a070ccc6047` over dev b36c741. Web #22 (2a211ce) includes #13–15 and #20. Mac #17 (aedbe40) needed a smaller SwiftUI card expression to compile. The browser harness now waits for the React fields before entering a passphrase. No production data, hosted jobs or release.

## Local results with synthetic data

- Node 26.12.1, locked dependencies, production typecheck/build and 6 Node checks passed. Chrome 159 passed browser, order, midnight, capacity, Glance, empty-state and competing restore checks. Upgrading shell 03 to 08 waited for old clients, retired the old shell and preserved the encrypted library, original files and IDs through offline reopen. See [web commands](RCL1_WEB02.md). Use a separate checkout at b36c741 for the shell 03 baseline.
- Inspected narrow and wide Today views against v6.3. Search, capture, day rail, Glance and Timeline are present. The trial has fewer search shortcuts and different card content. Browser layout exercises covered 320, 375, 414 and 1200 px. These are simulated sizes. Visual parity and physical accessibility remain open.
- [Mac harness](RCL1_MAC_REVIEW.md) passed library write, restart, wrong password, tamper, concurrent writer, retry, isolated restore and Mac → browser library → Mac exchange. AppKit tests passed capture, append, search, detail, lock, export, restore and the midnight sheet with a synthetic clock. File paths were injected. Optimized local trial executable SHA-256 `de136866b6e62d1de349ac12cd8afae86076d0e3d655088006887cf00cc1ef2a`. Native picker, assistive technology and physical interaction remain separate gates.
- Original prototype tree 8dc2f39b79e1b3735102a3a670bb8fc95a9f7386 and 14 manifest hashes verified.

## Next gates

Windows #18 (4e0d2a3) needs compilation, review-ui, capacity-ui and Edge verification against the React build. Android #16 (dd14615) needs focused JVM, lint, emulator and isolated #12 backup tests. Earlier #10 and #11 evidence does not qualify these corrections. Keep phone acceptance deferred. No RCL1 sign-off, sync, deployment or release.
