# M0 — platform feasibility handoff

[Mac menu and local shortcut proof](../feasibility/rcl0/mac/README.md) passed with synthetic events. Chrome, Brave and Edge remain in scope. Android phone testing is deferred. No released app. [Windows report](https://github.com/suraj-singh12/recall/blob/0fab275215edd0b4b02adaaf02fbd4dbae445b13/results/RCL0-WINDOWS.md) remains partial. [Android emulator report](https://github.com/suraj-singh12/recall/blob/82b24abdef9b08479a3d5d11edda1e4fb75481e3/results/RCL0-ANDROID.md) covers encrypted storage and retry. RCL0 remains under review.

[RCL0-01 Mac receipt](../feasibility/rcl0/mac/README.md) · Temporary installation, closed-window document open and isolated encrypted recovery passed. Windows correction 1 partial. Android emulator correction passed according to the returned report. No released app. Use synthetic samples only.

**Objective:** verify the smallest meaningful platform routes before full memory implementation. Evidence from the first eight [synthetic checks](../feasibility/probe-results.txt) is reusable. No product build, release, cloud provisioning, personal data, paid tool or hardware claim is authorized by this plan alone.

| Proof | Minimum experiment | Pass gate / failure action |
|---|---|---|
| M0-A Desktop foundation | Tauri 2 minimal shell and local writer on macOS ARM64 and Windows x64, chosen user-space build/installation with no paid signing or admin changes | Installed/offline launch, responsive basic UI, one captured synthetic item persists through forced restart. Verify package prerequisites/hash. If hardware unavailable label NOT TESTED; compare Flutter/Electron only on specific issue. |
| M0-B macOS capture | Native share candidate, user-approved menu bar/shortcut/drop, app window closed | Actual Finder/Photos/browser synthetic text/file triggers validated destination, durable save and source fidelity. Share extension registration/signing branch conditional; no Gatekeeper changes. |
| M0-C Windows capture | Tray/shortcut/drop baseline first, then conditional native Share Target via MSIX/package identity | Ordinary-user test: share from actual UI with window closed, exact file/text, restart. No global trust change. If native Share blocked, report limitation and preserve tray path. Later signed Store MSIX is candidate subject to separate approval/certification; no registration now. |
| M0-D Android | Kotlin receipt of ACTION_SEND and ACTION_SEND_MULTIPLE, app-private copy while permission available, WorkManager scheduled job, JNI bridge spike if useful | Signed private APK on approved physical phone, capture from gallery/browser/files, multiple URI access, cold start, denied permission/network switch/restart data preserved. No continuous background guarantee; no app-store submission. |
| M0-E Web primitives | Test local [browser probe](../feasibility/browser-probe/index.html) in current Chrome, Brave and Edge (Safari deferred); HTTPS or loopback; no production service | Actual WebCrypto roundtrip and tamper rejection; IndexedDB after closed/reopened client; no claim of persistence if eviction/denial not tested. Explicit unsupported-state behavior. Do not use plaintext server for processing. |
| M0-F Extension | Minimal per-browser manifests, exact IDs, native messaging host registration, bounded attachment framing; native routed proof and web-only synthetic hub stub | Matrix below; browser and OS test status separate. Browser security stays enabled. No permanent extension library. |
| M0-G Storage/security contract | Local store SQLite/SQLCipher availability, FTS5, versioned capture event ID, encrypted local media, transaction+retry crash tests; web cryptographic interoperability | One durable original after retry/restart, wrong account/AAD and corrupted bytes fail, no plaintext server. Earlier 8 tests establish primitive only. Qualify secure key storage/recovery later; no home-grown crypto. |
| M0-H Cost feasibility | Compare documented free tiers, per-project aggregate storage/requests/egress reservations; test quota-reject mock with pending item | Project-wide cap and explicit no bill route, not unlimited media; no provisioning. Actual verified plan before M2. |
| M0-I Experience baseline | Load v6.3 from repo on narrow/wide, compare native shell capture action with same design vocabulary and accessibility | Preserve design and entry point; no additional feature clutter. Measure actual cold start and RSS, not framework marketing. |

### Extension routing receipt matrix (minimum)

1. Native app paired; main window closed but native host can commit → same destination, one durable capture.
2. Native bridge unavailable → queued/visible pending or truthful failure, no cloud request or web-account fallback.
3. Native commit then acknowledgment lost → same ID retried after restart, exactly one capture.
4. Web-only offline → temporary encrypted queue survives browser worker/tab restart, then exact account commits once, queue removed only after acknowledgement.
5. Account switch/logout or destination change with queued items → never send earlier private item to new account/route; explicit recovery or retained original semantics.
6. Attachment exceeds validated limit or transfer interrupted → no incomplete success; original/pending preserved.
7. Wrong/unauthorized host or extension sender, malicious page payload/replay → reject, no filesystem or account access.
8. Browser does not have required registration/native bridge → truthful unsupported status, not silently redirected. Document precise browser/version/OS.

### Explicit limitations

Mac native Share signing, Windows packaged identity, Android background/verification constraints and browser web-only persistence are gates, not guaranteed. If a no-cost native integration is infeasible, propose shortcut/drop/web alternatives and document the limitation; do not eliminate a requested capability or platform without owner decision. Physical device acceptance cannot be replaced by hosted Linux/web mock. M0 does not require full OCR/LLM or cloud service. No app-store enrollment or public deployment.

### Evidence receipt convention

For each proof record: test ID, exact commit, date/time, OS/browser version, tool/command, synthetic input, expected and observed, PASS/FAIL/BLOCKED/NOT TESTED, proof type (docs/synthetic/hosted/physical), relevant sanitised logs/hash, remaining limitation, next action. Attach only public-safe proof. Update [STATE](STATE.md) on milestone. Owner should never need to reconstruct what happened from chat.

### Provisional performance targets (not measured on physical devices)
Local text save median <1 s, small images p95 <2 s excluding system picker, indexed keyword query p95 <150 ms on 10,000 realistic synthetic records; desktop idle process tree target <200 MB and no sustained CPU. Test actual release configuration on 8 GB Mac M3 class machine and representative Windows/Android. Capture/readability take precedence over a misleading framework benchmark.
