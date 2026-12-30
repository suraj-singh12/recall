"""Reject invalid native frames before committing any item."""
import json
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    host = root / "host.py"
    shutil.copyfile(Path(__file__).resolve().parents[1] / "host.py", host)
    (root / "expected-origin").write_text("synthetic")
    valid = json.dumps(dict(id="synthetic-01", account="fixture", destination="native")).encode()
    for actor, data, length in [
        ("foreign", valid, len(valid)), ("synthetic", valid, 65537),
        ("synthetic", valid[:-1], len(valid)), ("synthetic", b"{}", 2),
        ("synthetic", b"", 0), ("synthetic", valid.replace(b"native", b"remote"), len(valid))
    ]:
        run = subprocess.run([sys.executable, host, actor], input=struct.pack("=I", length) + data,
                             capture_output=True, timeout=5)
        assert run.returncode == 1 and not run.stdout and not run.stderr
        assert not (root / "synthetic-01").exists()
    print("PASS six invalid native frames or senders, zero commits")
