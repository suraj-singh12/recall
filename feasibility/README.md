# Initial feasibility checks

These are small independent synthetic checks, not Recall application code. No accounts or hosted services are needed.

Prior result: [probe-results.txt](probe-results.txt), 8 checks PASS on Linux x86_64. Requires Python with FTS5, Pillow and cryptography, Node WebCrypto, Tesseract English and DejaVuSans. Use existing or project-local dependencies only, no global installs. From this directory: `python3 probe.py`.

`browser-probe/index.html` is an unqualified isolated synthetic proof for browser WebCrypto and IndexedDB. Serve locally, then open in an actual browser. The earlier preview connection was refused; the check has NOT passed. Do not label other browsers or operating systems qualified.

No real data included. The measurements are synthetic on one host, not product latency guarantees.
