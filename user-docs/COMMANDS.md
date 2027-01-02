# Quick commands

For the real [browser trial on dev](README.md#try-the-browser-library-with-sample-data), use the local build and preview commands in the user guide.

## Get the repository

```sh
git clone https://github.com/suraj-singh12/recall.git
cd recall
```

## Try the design

With Python 3 available, from repository root on Mac/Linux or Windows with Python:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory prototype/dist
```

On Windows if Python is exposed as `py` instead:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1 --directory prototype/dist
```

Open **http://127.0.0.1:4173**. Stop the server with Ctrl+C. It is intentionally loopback-only, static and mock; do not publish this local server or enter personal data.

## Verify the reference files

On macOS / Linux with Python 3, use this cross-platform hash check from repo root:

```sh
python3 -c "from pathlib import Path; import hashlib; rows=Path('prototype/SHA256SUMS').read_text().splitlines(); bad=[name for sha,name in (line.split('  ',1) for line in rows) if hashlib.sha256(Path(name).read_bytes()).hexdigest()!=sha]; print('PASS' if not bad else bad); raise SystemExit(bool(bad))"
```

On Windows replace `python3` with `py -3` when needed. If Node is already available, `node --check prototype/dist/app.js` checks script syntax without dependencies; it does not validate the real product. See [engineering probe](../feasibility/README.md) for optional synthetic checks. Production deployment remains outside the trial.
