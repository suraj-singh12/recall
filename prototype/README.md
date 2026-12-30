# Recall v6.3 — accepted design reference

This folder contains the full static, interactive design concept source, including CSS, scripts and synthetic sample voice clips. Its source files are preserved without visual changes from the accepted v6.3 design. It is deliberately separate from future native/web production implementation.

From repository root:
```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype/dist
```
Open http://127.0.0.1:4173. No dependencies beyond a static HTTP server. Use browser narrow and wide layouts for Android/mobile and Mac/Windows/web concepts.

- All displayed data, account/device links, sync and reminder outcomes are fictional.
- Patterns calculations execute on synthetic records in the browser. Visual example search is a local demo, not a proven semantic engine.
- No real account/authentication, encryption service, persistent library, sharing extension, OCR/transcription engine or production notification system exists.
- No private hosted preview metadata is included; this is an offline local presentation.
- [Design system and concept verification](docs/DESIGN_SYSTEM.md).

Do not use the prototype for sensitive real memories or as production security evidence.
