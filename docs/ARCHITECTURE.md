# Recall — architecture map and feasibility gates
**Decision brief · 30 Dec 2026 · Draft for owner review**  
Design reference: [Recall v6.3](../prototype/README.md). Research and isolated synthetic checks only. No production implementation, live accounts, deployment, paid services or changes to the accepted prototype.

## 1. The decision at a glance

**One product, one memory model, one local authoritative library per installed device.** Native capture on Windows/macOS/Android; browser capture on Chrome/Brave/Edge; browser-only account access from any authorized device. Same Today, time rail, Search, Patterns, reminders and capture vocabulary. No cloud AI, passive surveillance, duplicate library or mandatory configuration.

| Layer | Recommended candidate | Reason |
|---|---|---|
| Design | Shared tokens, components and flow specifications from v6.3 | Consistent behavior, not identical forced layouts |
| Windows quick capture | Windowless resident and on-demand native view preferred | One writer. Full workspace technology requires a separate budget. See [M0 review](RCL0_REVIEW.md). |
| Full desktop workspace | Tauri 2 and shared UI remain candidates | Default WebView failed the Windows quick-capture memory target. |
| Android | Kotlin + Jetpack Compose + WorkManager; Rust core via JNI feasibility gate | Native sharing, lifecycle, accessibility; same domain logic |
| Web | TypeScript/React/Vite, responsive installable PWA | Same UI components as desktop, no native install required |
| Browser add-on | Manifest V3 WebExtension, shared TypeScript UI and routing | Chromium family together |
| Store/search | SQLite + FTS5, SQLCipher candidate on native; encrypted IndexedDB/web-worker search on browser | Offline, durable, no LLM dependency |
| Sync | Versioned encrypted append log; Workers Free/D1 Free + Firebase Spark sign-in **pilot candidate** | No recurring service bill when strictly limited |
| Intelligence | Local OCR, transcription, search, optional model packs, deterministic Patterns | Useful even without models, evidence on every result |

These are proposed technology choices, **not proven release commitments**. Tauri mobile is an alternative spike, but do not force the mobile webview if it compromises Share, cold start, battery, accessibility or native lifecycle. Flutter/Electron/native alternatives only if a concrete gate fails. A shared Rust domain is a candidate: if JNI/WASM packaging fails, share schemas, contract vectors and acceptance tests before proliferating business logic.

## 2. System map

```
Intentional capture only
  Mac Share/shortcut      Windows Share/shortcut      Android Share/voice
              \                   |                   /
               +---- Native capture adapter ---------+
                                  |
 Browser extension --- native messaging (installed/paired)
          |                       |
          |                 Recall local service
          |                  single durable writer
          |                       |
          |             encrypted local DB + media
          |                       |
          |      local workers: extract -> index -> insights
          |                       |
          |                encrypted push/pull
          |                       |
          +-- web-only signed-in capture --> blind sync hub
                                                |
                                   encrypted events / blobs
                                                |
                                   authorized Recall web UI
                                   decrypt + index locally
```

- Native apps own their local library and run a lightweight user-approved background capture/sync helper; the main window may be closed. Android background tasks are opportunistic, not a continuous daemon. On open, pull missing changes; queue outbound work until network returns.
- App installed and paired: extension sends to the native messaging host; keep one local writer. If unavailable, retry or offer explicit recovery, **never silently assume web-only or change accounts**. Persist each pending event with its originally authorized destination and account. A lost acknowledgment after successful native commit must replay the same ID to that same native destination, even across browser restarts or account switches. No HTTP localhost listener exposed to websites. Website in paired browser can read authorized synchronized data without creating a second permanent full library; local-only items stay native unless a restricted, explicitly paired bridge is enabled.
- Web-only: extension saves to the signed-in Recall account, directly through authenticated encrypted API; no open website tab necessary. If offline, temporary encrypted pending capture queue; remove only after acknowledged durable commit. Extension is not a second memory app. Website may cache selected encrypted items/offline packs; browser storage can be cleared/evicted, so never promise it as the sole durable backup.
- Same capture sheet: New memory + directly visible today's memories (no intermediate "add to today's memory" screen). Timestamp/device/source retained separately for every capture, including appended attachments. Capture source provenance is truthful; unknown location or originating app stays unknown. No arbitrary browsing history/site-wide read permission.
- Native messaging uses browser allow-listed host, per-user installer, explicit pairing and account binding, input/size validation, isolated service with a private IPC endpoint. Chunk attachments under the browser's transport message ceilings (Chrome: 64 MiB extension-to-host, 1 MB host-to-extension). Allow-list exact installed browser extension IDs; stable idempotent event ID. Native queue only until verified handoff; bulk bytes never base64 in indefinite UI state.

## 3. Platform plan and limits

| Platform | Capture + access | ₹0 distribution route | Gate before claiming parity |
|---|---|---|---|
| macOS | Finder/Photos/compatible apps share extension, menu bar, shortcut, drop | Local/private build in user space | Share registration, entitlement and background handoff; no notarized consumer distribution without paid developer ID. |
| Windows | Share Target registration deferred, tray, shortcut, file drop/right-click if safely installed | Current-user NSIS installer; preinstalled WebView2 or offline prerequisite; later certified Store MSIX candidate | Signed MSIX/sparse identity may need trust/admin action for private test. System Share not guaranteed at ₹0; tray/drop fallback needs testing. |
| Android | ACTION_SEND/SEND_MULTIPLE from browser/gallery/files; quick voice capture; WorkManager | Signed APK sideload; stable offline release key | Temporary content URI lifetime, cold start, force-stop/reboot, OS background/battery. Google's evolving developer verification must be checked before any public distribution. Free limited distribution guide currently permits up to 50 specifically authorized devices for eligible noncommercial use. |
| Web | Responsive Today/Search/Patterns, user-selected files/paste/record; authorized account from any browser | Static free-tier host, no mandatory app install | Browser local storage quotas, private mode, tabs suspended, Safari mobile/HTTPS. iPhone uses website and user-driven Shortcut/share workflow where feasible; no native iOS release fee. |
| Extension | Click toolbar, right-click selection/image/link, user-triggered screenshot/article, shared capture sheet | Chrome/Brave manual Load unpacked; Edge reviewed store distribution | Actual installed-browser handoff in each OS, same extension/account pairing. Chrome Web Store publisher fee excluded; Safari extension deferred. |

**Conditional no-cost distribution research:** [Microsoft Store's new onboarding](https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/open-a-developer-account) offers free registration subject to identity/business verification, and [certified Store MSIX signing](https://learn.microsoft.com/en-gb/windows/apps/package-and-deploy/code-signing-options) is free. Existing EXE/MSI submissions still require publisher signing. This is a later candidate, not approval or evidence of Share, installed upgrade, native messaging or app-data migration. Prove standard-user tray/drop before pursuing package identity. [Web Share Target](https://developer.chrome.com/docs/capabilities/web-apis/web-share-target) is an installed PWA candidate separately qualified for explicit web-only destination. Its action POST must be intercepted/dealt with client-side; no raw original upload to a server or fallback from failed native bridge. If platform or browser can't guarantee it, retain explicit web import.

Do not disable Gatekeeper, certificate policies or browser protections. Do not force user/admin installs or upload signing keys. Browser API compatibility is a test gate; source app decides what data it shares. No global screen recording, clipboard polling, automatic location capture or passive history harvesting. User-triggered location/person/activity reminders use explicit data and OS permissions. Unsupported context triggers remain manual/time reminders.

## 4. Data, account and privacy model

**Day → memory → captures** (append-only original captures; attachments and annotations linked, not overwritten). A capture has globally unique ID, account/device ID, saved timestamp + timezone, optional actual occurrence time/source/authorized location, kind, original asset ID/hash and metadata. Mutable title/annotation/reminder/reading-progress fields are separate versioned records. Temporary memory is a review state, not automatic destruction. Offline reference packs keep only selected content; shared spaces/private vault not required for initial release.

**Authoritative native store:** SQLite transactions; evaluate audited SQLCipher build on Windows/Mac/Android and app-private encrypted media. One local writer. Originals saved atomically with queued operation; ACK only after durable commit. A sync worker uses append events and durable outbox, accounts separated, stable device+event IDs, cursor persisted with apply transaction. Uploaded encrypted blob must be verified before publishing reference. Duplicate retries are no-ops; conflict in mutable fields is explicit/preserved; tombstones survive stale-device reconnect. No sync by copying a live SQLite file. Derived indexes are rebuildable. Keep time zone at capture, avoid clock skew ordering as an authorization rule.

**Encryption and login:** login authenticates account, not vault decryption. Generate an account content key on first trusted client, authorize new device by explicit pairing or high-entropy recovery code; store only encrypted wrapped keys on hub. OS key storage where available; browser WebCrypto client-side with bounded encrypted storage. Use reviewed authenticated encryption (AES-GCM with fresh unique nonces for per-key writes, bound version/account/event context), vetted key wrapping and key derivation, not a custom cipher. Server receives opaque blobs, sizes, traffic timing, account and sync-routing IDs; it must still validate authentication and tenant ownership. Plaintext data/derived OCR/embeddings never intentionally reaches an AI service. Content including titles, source URLs and notes encrypted before sync. Web endpoint serves trusted client code over HTTPS with CSP, no third-party scripts in unlocked vault; compromised server-delivered JS is a real threat, so don't claim zero knowledge against a malicious active web host. Native persistent index/thumbnail/logs/temp files need same protection; web plaintext index is memory-only until an encrypted persistence design is qualified. Lost vault key cannot be restored by resetting login password. Revocation blocks future hub access and rotates future key epoch; cannot magically erase copies already decrypted offline. Export and restore are mandatory before real use.

For approved optional personal-agent insights on authenticated web only, default OFF and **deferred**. Never grant agents raw database, key or automatic access. If revisited, user approves a narrowly scoped derived report and its destination; external disclosure is not local inference. Patterns and all default intelligence remain local.

## 5. Local intelligence engines

| Engine | Candidate | Qualification |
|---|---|---|
| Capture/extraction | SQLite, native file/media metadata; local PDF.js, Mammoth DOCX text | Preserve original and exact page offsets. Untrusted HTML is inert. |
| OCR | Tesseract + fast language packs, WASM worker Tesseract.js browser; Android native bundled ML Kit/Apple Vision optional adapter | No runtime CDN fallback; EN/Hindi and rotated scans tested; distinguish unsupported from no text. |
| Voice | whisper.cpp multilingual tiny/base local CPU/Metal/WASM | Upstream estimates tiny 75 MiB file/~273 MB RAM, base 142 MiB/~388 MB; browser/device benchmarks pending. Preserve original if transcription not available. No cloud speech API fallback. |
| Search | SQLite FTS5 BM25 Unicode, prefix/trigram candidate + edit distance; browser worker index with shared ranking spec | Keyword, fuzzy and OCR/transcript search integrated in same bar; voice input and image query beside it. |
| Semantic relation | Optional quantized MiniLM via ONNX Runtime native/Web/WASM, English ~23 MB candidate; multilingual ~118 MB | No required large model; sizes are weights not peak RAM. Benchmark relevance, licenses, RAM, language and offline execution. No cross-model vector comparison. |
| Image similarity | Perceptual hash for resize/recompression; optional quantized CLIP vision encoder ~89 MB for semantic visual matching | Near-duplicate hash not equivalent to image meaning. Separate accuracy gate. |
| Insights/Patterns | Deterministic SQL counts, local TF-IDF/keyword clustering plus gated embeddings | Recurring themes, connections, saved-content habits across distinct days; minimum evidence and explainable graph to originals. Never infer general behavior from isolated saves or include activity surveillance. |
| Context/reminders | Local event rules, OS notification adapters | User-selected time/location/device/activity/person; selected event or explicit encounter, not passive recognition. Browser and Android delivery limits honestly surfaced. |

All derived evidence keyed to capture ID + engine/model/version + page/bbox/time offsets; indexes replaceable without changing originals. Open-before-ready capture and search; background jobs single bounded worker, stop/throttle on battery/storage constraints. Voice/image and semantic feature gates must not block basic capture. Train nothing; models are local optional downloads from approved sources, cached offline, licenses reproducibly recorded. No cloud inference.

## 6. ₹0 boundary — where free becomes limited

**Recommended pilot:** Cloudflare Workers Free (100k requests/day, 10 ms CPU per invocation), D1 Free (500 MB per DB, 5 GB aggregate; 5M rows read and 100k rows written/day; 2 MB row limit), Firebase Spark email/password auth without paid Identity Platform/SMS. Verify actual plan and shared quotas with other services sharing the account before provisioning. Start with a **proposed 100 MB total pilot storage cap** across this project, encrypted text and bounded small media chunks, explicit reservations/conservative request limits. Hub doesn't run OCR or embeddings. No payment method, upgrade, new paid domain or automatic billing. Recall hosting is restricted to workers.dev, including staging. Storage quota rejection leaves native originals or web extension encrypted queue intact and clearly pending. Web-only backup/export required if pending cannot sync.

D1 is a capped feasibility pilot, not a scalable video store. Full-resolution photos/videos can exhaust it quickly; do not silently downgrade/lose originals. **Unlimited always-available full-media cloud synchronization and guaranteed zero spending are incompatible.** R2 has a free allowance but metered overages/billing subscription: not allowed under strict ₹0 without separately proven hard cap. Alternative hosts and personal servers are excluded by D28. No provider switch or provisioning. Recheck free limits before any approved pilot.


## 7. Feasibility status — actual evidence, not optimistic labels

| Check | Result now |
|---|---|
| SQLite FTS5 + transactional capture/outbox, repeated event, account-scoped lookup, tombstone retry | **PASS — isolated synthetic Linux host** |
| 10,000 synthetic text records exact lookup | **PASS — 100 expected hits**; host-only 323.2 ms insertion/index and 0.43 ms lookup, not hardware/SLA |
| Tesseract English test image | **PASS — isolated synthetic host** |
| AES-GCM Python ↔ Node WebCrypto, wrong account AAD | **PASS — primitive compatibility only** |
| [Android probe](../feasibility/rcl0/android/README.md) | API 34 emulator sharing, Keystore-wrapped SQLCipher, FTS5, snapshot recovery and test-only JNI passed. Physical M0-D deferred. |
| [Mac](../feasibility/rcl0/mac/README.md) | Installed bundle and document open, separate AppKit shortcut, SQLCipher and disposable Keychain proofs. Signed Share unverified. |
| [Browser routes](../feasibility/rcl0/README.md) | Chrome and Brave WebCrypto and IndexedDB probes, isolated Chromium messaging and web-only retry. Installed production bridge pending. |
| Shared domain, offline models, production key recovery, live quota and sync | Unverified |
| [Windows proof](../feasibility/rcl0-windows/README.md) | Native quick capture met memory target. Share activation unverified. |
| Production/public deployment | **Not started** |

No real memories or cloud accounts used. The [small Python probe](../feasibility/probe.py) and [output](../feasibility/probe-results.txt) accompany this document; it does not implement Recall and does not prove security or app installation. Host was Linux x86_64, Python SQLite 3.55.0 with FTS5, Tesseract 5.5.0 English, Node 24.24.0. Neither current owner machine nor Android phone was connected.

## 8. Execution path

**Locked implementation order and priorities:** see [D34](DECISIONS.md#d34--platform-priority-and-execution-lock--2-january-2027). Platform priority does not waive phase dependencies. One shared desktop renderer and Tauri/Rust authority; platform adapters for macOS/Linux/Windows. Native Android and the browser authority implement the same portable memory contract. Keep the tested v1 encrypted snapshot/transfer semantics until a separately reviewed versioned change with recovery and parity evidence. The M0/M1 product trials are not a mandate to replace storage engines merely to match this earlier feasibility discussion.

1. **M0 — contracts and platform spikes.** Preserve accepted v6.3 as reference. Set README/AGENTS/STATE/ARCHITECTURE and acceptance matrix. Pin dependencies. Prototype Tauri Mac/Win, Compose Android/JNI (or alternate mobile shell if evidence warrants), extension/web with one fixture. Test each ordinary-user installed entry point, source permissions and browser connection; no over-budget CI.
2. **M1 — reliable local memory.** New/append capture, durable store and encrypted media, Today/time rail, device filters, exact keyword/metadata search, viewing, deletion, local export/restore. Native share where feasible; app/website/extension same capture contract. Extension readiness can be tested with synthetic transport before M2; real routes are not accepted until M2. Forced termination/storage-full/denied permissions negative tests.
3. **M2 — actual cross-device encrypted sync.** Account setup, pairing/recovery, outbox/pull, bounded blobs, retries, conflict, deletion, tenant isolation; web-only account capture and router. No real private data until independent crypto/privacy review. Keep synchronized content limits visible; no deployments without approval.
4. **M3 — local intelligence.** OCR, document extraction, voice transcription, unified voice/image/fuzzy search (including typo recovery), annotation/timecodes, reading progress, temporary memories, contextual reminders and offline packs. Model availability never blocks saving.
5. **M4 — higher utility.** Evidence-linked Insights/Patterns, decision history, memory-chain comparison, session continuation, optional semantic visual matches. Preserve v6.3's focus and visual hierarchy; no extra dashboard clutter.
6. **M5 — release qualification.** Same corpus across Windows, Mac M3 8GB, Android physical device, web narrow/wide and supported browser extension combinations. Deterministic parity, reliable upgrades, accessibility, package hashes, recovery + zero-spend plan. Human review before release.

Suggested production repository shape (not implemented): `apps/desktop`, `apps/android`, `apps/web`, `apps/extension`; `packages/ui`, `packages/contracts`, `core/`, `services/sync/`, `fixtures/`, `docs/`. Keep source-of-truth tracker in the repository rather than agent chat. Avoid separate source-control orchestrator or duplicated trackers.

### Acceptance tests that must decide adoption

- Save 50 mixed intentional inputs per platform while online/offline/closed. Cold start, restart, revoke permissions, switch network and preserve exact originals. No successful receipt before durable save. New vs append keeps two separate timestamps. User never needs a separate capture mode.
- Extension paired/not paired, native window closed/helper missing, wrong account/no credential, app uninstalled, retry after response loss, multiple browser profiles, large/chunked attachment, malicious page input. No silent duplicate or cross-account route.
- Two devices simultaneously append/edit/delete; reconnect stale device; duplicate message and reorder; corruption/failure between blob, manifest, transaction, cursor and acknowledgement. One committed capture ID. Quota rejection and expired credentials preserve pending state.
- Add/revoke device, wrong key/malformed ciphertext, reset password vs owner recovery, verify server stores no plaintext. Browser cache cleared after web-only upload -> restore; cache cleared before offline sync -> clear risk/confirmation, never claim uploaded.
- 10,000 records realistic corpus on actual M3 8GB/Windows/Android/browser; proposed targets p95 exact search <150 ms; median durable text capture <1s, small local images p95 <2s excluding OS picker; idle process tree desktop <200MB target, no sustained idle CPU. Measure, don't claim. OCR/STT Hindi+English/CJK if selected, retrieval typo/top-3 corpus, image positive/distractor benchmarks; model packs unavailable/offline no AI network.
- Same outcome and label in all app forms, responsive widths 320/375/414+ and desktop; native keyboard/screen-reader/touch, back/focus restoration; time rail, settings and single-line actions remain consistent, preserve approved prototype.
- Build without admin/global installs where feasible, install and upgrade signed/reproducible candidate without data loss; verify private CI allowance/hard spend cap. No public store or paid sign-in.

**Stop at the next feasibility gate, not at an attractive screenshot.** If a native share or mandatory distribution path fails, keep explicit shortcut/drag/drop path and report the unresolved limitation. If cloud capacity cannot support intended media at ₹0, document local-only/pending state and seek an owner decision rather than quietly escalating a bill.

## 9. Primary-source reference set

- [Tauri architecture](https://v2.tauri.app/concept/architecture/), [mobile JNI plugins](https://v2.tauri.app/develop/plugins/develop-mobile/), [Windows installer](https://v2.tauri.app/distribute/windows-installer/), [global shortcut](https://v2.tauri.app/plugin/global-shortcut/).
- [Apple Share extension](https://developer.apple.com/library/archive/documentation/General/Conceptual/ExtensibilityPG/Share.html), [shared app groups](https://developer.apple.com/documentation/technologyoverviews/shared-data), [notarization](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution), [Developer ID](https://developer.apple.com/help/glossary/developer-id-certificate/).
- [Windows Share Target](https://learn.microsoft.com/en-us/windows/apps/develop/windows-integration/integrate-sharesheet-receive), [MSIX trust troubleshooting](https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues).
- [Android receive data](https://developer.android.com/develop/ui/compose/sharing/receive), [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent), [sign APK](https://developer.android.com/studio/publish/app-signing), [free limited distribution](https://developer.android.com/developer-verification/guides/limited-distribution).
- [Chrome native messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging), [load unpacked](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world), [publisher fee](https://developer.chrome.com/docs/webstore/register), [Brave compatibility](https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave), [Edge no registration fee](https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/create-dev-account).
- [Browser storage criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [WebCrypto](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API), [SQLite wasm persistence](https://sqlite.org/wasm/doc/tip/persistence.md).
- [SQLite FTS5](https://sqlite.org/fts5.html), [SQLCipher](https://github.com/sqlcipher/sqlcipher), [Tesseract](https://github.com/tesseract-ocr/tesseract), [Tesseract.js local assets](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md), [ML Kit bundled OCR](https://developers.google.com/ml-kit/vision/text-recognition/v2/android), [whisper.cpp](https://github.com/ggml-org/whisper.cpp#memory-usage), [PDF.js](https://github.com/mozilla/pdf.js), [Mammoth](https://github.com/mwilliamson/mammoth.js), [MiniLM](https://huggingface.co/Xenova/all-MiniLM-L6-v2/blob/main/onnx/model_quantized.onnx), [multilingual MiniLM](https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/blob/main/onnx/model_quantized.onnx), [CLIP candidate](https://huggingface.co/Xenova/clip-vit-base-patch32/blob/main/onnx/vision_model_quantized.onnx).
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [Cloudflare billing limits FAQ](https://developers.cloudflare.com/billing/understand/faq/), [Firebase Auth limits](https://firebase.google.com/docs/auth/limits), [Firebase Storage billing](https://firebase.google.com/docs/storage/faq-and-troubleshooting), [Supabase pricing](https://supabase.com/pricing).


See [M0 qualification](M0_VALIDATION.md), [decision register](DECISIONS.md) and [requirements matrix](REQUIREMENTS.md) for the live engineering gates. Follow [SOP](SOP.md) to maintain this record after changes.

## RCL1-01 · Browser trial

[Implementation](../app/library.mjs) uses a random library and device ID, immutable events, local capture day and time, UTC instant, input source and original SHA-256. An append points at the root capture for that day. One strict IndexedDB transaction checks the previous salt and IV before replacing a snapshot. Same-ID retries must match the original event. A failed tab must reload and reconcile. Retries in memory do not survive closing an unsaved form.

PBKDF2-SHA256 with 600,000 iterations and a random 16-byte salt derives a nonextractable AES-256-GCM key. Each write uses a new 12-byte IV and authenticated format label. Encrypted exports use the same passphrase. Restore checks authentication, shape, hashes and references before committing to an empty profile. Restores preserve the source library identity. Size and timing are observable. Full rewrites, browser eviction, local origin trust, unlocked memory and lack of password recovery constrain this trial. Shell cache holds only static UI. Bump its version when changing shell files. No production security sign-off.

## RCL1-03 · Windows local trial

The [Windows candidate](RCL1_WINDOWS.md) uses an on-demand native capture surface, one windowless WinForms resident and one encrypted v1 snapshot per trial folder. Both capture and Today share the writer. A cooperative lock protects comparison and replacement. Backup exchange is explicit, with no browser mirroring or live sync. The SQLite roadmap remains open beyond the bounded snapshot trial.
