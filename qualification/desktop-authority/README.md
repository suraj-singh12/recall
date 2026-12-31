# Desktop framework preflight · Rust authority test, Tauri GUI blocked

31 December 2026 · integrated dev `b36c741c09404b08b4e991b33878f87e5b1c20b1`. Architecture qualification only, including newly proposed Linux desktop feasibility; no replacement of current Mac/Windows/Android implementations or promotion. RCL1 remains under review. Preserve v6.3 prototype, no duplicate library and ₹0.

## Recommendation

**Candidate:** shared React/HTML/CSS workspace components for web plus on-demand Tauri 2 desktop windows, with a narrow typed native-authority boundary. Keep the existing platform-native windowless quick-capture paths (Swift/AppKit on Mac, WinForms on Windows) until measured replacement parity. Do not load a web renderer just to receive a hotkey or save a note. The authoritative native writer owns local data, original capture IDs, encryption, queue and receipts; renderer gets only explicitly allowed view/command results, never a second permanent IndexedDB library or arbitrary filesystem access. A hosted web-only account path remains a different explicit adapter, not a fallback on native failure. If existing native writers host the store, Tauri's Rust commands must delegate to that same authorized writer over separately qualified local OS IPC. If a later accepted migration establishes one Rust-owned vault, retire the old writer atomically; never run both against one library. Cross-platform domain tests first; no migration or protocol commitment now.

| Framework | Useful property | Decision for Recall |
|---|---|---|
| Tauri 2 + Rust + React | System webview can avoid bundling Chromium; Rust core and scoped command/capability model. Supports web frontend reuse | First desktop workspace candidate, conditional on actual Linux/Mac/Windows runtime, process-tree working set, startup, accessibility, IPC and zero-cost packaging. A small binary does not establish low RAM |
| Electron | Chromium/Node included, consistent renderer and mature desktop APIs | Alternative only if a measured Tauri constraint blocks workspace parity; bundling/runtime implications and renderer sandbox, isolated context, IPC allowlist must be measured. Not the default resident capture engine |
| Flutter | Desktop support, native interop/platform plugins | Possible native UI alternative if webview fails, but adds Dart rendering/toolchain and reduces shared web UI reuse |
| Qt | Established multi-platform native toolkit | Not first choice: C++/QML and UI integration overhead; LGPL/GPL obligations and third-party modules require license review. No paid license under current budget |

Official sources, checked 31 December 2026: [Tauri overview](https://v2.tauri.app/start/), [Linux prerequisites](https://v2.tauri.app/start/prerequisites/), [capability/trust boundary guidance](https://v2.tauri.app/security/); [Electron architecture](https://www.electronjs.org/docs/latest/tutorial/process-model), [security](https://www.electronjs.org/docs/latest/tutorial/security/); [Flutter desktop](https://docs.flutter.dev/platform-integration/desktop), [Linux setup](https://docs.flutter.dev/platform-integration/linux/setup); [Qt LGPL obligations](https://www.qt.io/development/open-source-lgpl-obligations). These sources describe supported mechanisms, not Recall-specific measured performance.

Existing evidence must govern: [RCL0 review](../../docs/RCL0_REVIEW.md) records Windows default webview quick-capture **358.41 MiB** process tree versus 200,000,000-byte target; native RCL0 visible/closed/reopened medians **78.59/27.36/76.51 MiB**. [RCL1 Windows exact source guide](https://github.com/suraj-singh12/recall/blob/725aa7a5fd45a6d0571f10d277ddfd2112701e31/docs/RCL1_WINDOWS.md) records **78,098,432 / 81,960,960 / 88,752,128 bytes** visible/closed/reopened for its native quick view test, not full workspace benchmarks. This evidence argues against a mandatory resident WebView; it does not prove Tauri workspace will miss the target. Avoid unconditional full-app adoption or another rewrite.

## Actual cloud checks

Debian GNU/Linux 13 x86_64, 9.7 GiB RAM; ~60 GiB workspace. GCC, pkg-config, Node/npm available. Runtime libraries WebKitGTK 4.1, JavaScriptCoreGTK 4.1 and GTK 3 .so exist. Development metadata missing for `webkit2gtk-4.1`, `javascriptcoregtk-4.1`, `gtk+-3.0`, `glib-2.0`, `gio-2.0`, `libsoup-3.0`, `ayatana-appindicator3-0.1`, `librsvg-2.0`; OpenSSL pkg-config 3.5.10 present. No DISPLAY/Wayland/Xvfb or Rust/cargo/rustup initially. No sudo/system install. Actual Tauri link/build/display runtime **NOT RUN / BLOCKED**. Reproducible prerequisites to check:

```sh
command -v rustc cargo pkg-config
pkg-config --modversion webkit2gtk-4.1 javascriptcoregtk-4.1 gtk+-3.0 glib-2.0 gio-2.0 libsoup-3.0 ayatana-appindicator3-0.1 librsvg-2.0
printf '%s %s\n' "$DISPLAY" "$WAYLAND_DISPLAY"
```

Metadata HEAD for official Rust release manifest, crates index config, npm Tauri API registry package all returned HTTP 200. Official Rust release manifest resolved 1.101.0 (4fe83d837 2026-12-22); downloaded only Rust compiler and standard library archives, matched official manifest SHA-256, installed to an isolated temporary prefix with no global configuration or sudo:

| Official archive | verified SHA-256 |
|---|---|
| rustc-1.101.0-x86_64-unknown-linux-gnu.tar.xz | e4b015cbd2cc8abd44ab79e97f813e9f6053069ef1cb3093829d2f25e1a6baed |
| rust-std-1.101.0-x86_64-unknown-linux-gnu.tar.xz | 6114df92459b012144a6cdefd7779549344a115cb145d55541a51cba7719b3b4 |

Official release URLs: [compiler](https://static.rust-lang.org/dist/2026-12-24/rustc-1.101.0-x86_64-unknown-linux-gnu.tar.xz), [std](https://static.rust-lang.org/dist/2026-12-24/rust-std-1.101.0-x86_64-unknown-linux-gnu.tar.xz); release metadata at [stable manifest](https://static.rust-lang.org/dist/channel-rust-stable.toml). No compiler or package binaries committed.

Actual pure Rust fallback compiled with no crates or webview:

```sh
d=$(mktemp -d)
rustc --edition=2021 --test -D warnings -C opt-level=2 qualification/desktop-authority/native_boundary.rs -o "$d/native-boundary-tests"
"$d/native-boundary-tests" --nocapture
```

**2/2 PASS** on Rust 1.101.0. Concurrent synthetic commands through one native-owned state produced one save plus one exact replay; read/append through same authority and lock refusal passed. Account/device mismatch, invalid/oversized note, wrong-day root and conflicting retry refused without mutation. No second persistence store, file/network command, or key exposure. Test binary was approximately 7.1 MiB and isolated compiler prefix 545 MiB: these are **not** desktop distribution sizes, launch timings or resident-memory metrics. The test-only Rust types are not a wire specification, authentication, cryptographic vault, actual IPC, renderer or production writer. In-memory fixture receipt does not prove durable save; a real native store must complete durable transaction before reporting success.

## Next bounded proof, when prerequisites are available

On an authorized clean Linux desktop lab with existing Rust/Cargo, WebKitGTK 4.1 development libraries and desktop/display session, pin official Tauri 2 dependencies. Build one small local bundled window (no remote URL, no Node, no broad plugins/permissions), a typed invocation to native-owned synthetic authority and two-window/read/retry/locked refusal. No real user data, no native/prototype edits. Bind window capability in the shell, reject untrusted scopes, never authorize a generic file/HTTP command, and check CSP. Record actual build and packaged size, cold window start, process tree RSS when closed/visible/reopened, capture latency and native hotkey/clipboard/tray/share limitations including Wayland. No paid signing, store fee, deployment or CI. Repeat on authorized Mac/Windows labs with exact same corpus before endorsing workspace framework; retain native quick path if workspace exceeds budget or degrades quality. Browser-only WebView testing cannot substitute for actual Tauri runtime. Review Linux distro compatibility and dependency distribution separately. M1 review gate and HQ authority unchanged.
