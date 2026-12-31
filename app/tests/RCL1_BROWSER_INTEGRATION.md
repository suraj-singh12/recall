# RCL1 browser integration-only reconciliation

31 December 2026. Exact reviewed parents: search [#13](https://github.com/suraj-singh12/recall/pull/13) at `fe2fdd42f37c2c0965d92ee0d2ae1e03345ec13b`, capture [#14](https://github.com/suraj-singh12/recall/pull/14) at `fea4ba9556ab77a65c8eca8fc9658e74bbca7fae`. Both derive from dev `b36c741c09404b08b4e991b33878f87e5b1c20b1`. This merge commit carries both reviewed histories and a conflict reconciliation, not another implementation. HQ can choose this combined branch instead of integrating #13 then manually resolving #14; leave originals open until HQ determines disposition. Neither native PR nor prototype is affected.

## Conflict resolution

A normal merge of #14 after #13 conflicted in exactly two files: adjacent `app/app.mjs` time-rail and device selector lines, and `app/sw.js` version. Kept #13 `groupTime` and the search ordering/date labels, alongside #14 `deviceLabel` in filter/detail; kept #13 `order.mjs` cache entry and #14 shell version `05`. No other product edits. Existing upgrade test accepts optional `TARGET_SHELL_VERSION=05` for direct dev-to-combined testing, default 04 retained.

## Combined executable evidence

Linux x86_64, existing Chrome for Testing headless 151.0.7922.34, Node 24.24.0, existing Playwright, disposable local profiles and loopback only. These four affected regressions ran once on the resolved combined product tree:

```sh
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-order.cjs
CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-midnight.cjs
CAP_ONLY=1 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-midnight.cjs
BASELINE_APP=/path/to/b36c741/app TARGET_SHELL_VERSION=05 CHROME=/path/to/chrome-headless-shell node --js-base-64 app/tests/browser-upgrade.cjs
```

| Combined-head checks | Result |
|---|---|
| Search order/date labels, Today unchanged, 320/375/414/1200 widths, keyboard, draft cancel, restore/offline reopen | PASS |
| Midnight stale root explicit re-selection, retained editable note/file; pre-midnight batch across midnight, simulated IDB abort/next-day retry, exact persisted snapshot; neutral device labels/filter/search/detail | PASS |
| Real serialized aggregate cap, zero DB puts on refusal, editable fields, smaller retry commits once, previous event hashes and originals retained | PASS |
| Direct normal shell 03→05 upgrade; waiting old client, retired 03, exact encrypted snapshot and original bytes, date/order correction, offline restart/export | PASS |
| Frozen prototype | tree `8dc2f39b79e1b3735102a3a670bb8fc95a9f7386`, original 14/14 checksums match |

Earlier complete browser suite, individual tests and shell03→04 evidence preserved in parent receipts. No pointless full-suite repeat. Direct upgrade tested, not a claim about every intermediate cache or shutdown race. Actual assistive tech, hardware, physical native gates, M1 acceptance and release remain open. No CI dispatch, paid service, dev/main merge, deployment or release. Rollback: reject this draft without touching product data or original branches. HQ must independently review the reconciled tree and decide one integration path, not merge both twice.
