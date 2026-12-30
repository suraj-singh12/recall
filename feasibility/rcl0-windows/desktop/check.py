"""Run exclusively with an initialized, isolated Windows proof installation."""
import argparse
import os
import subprocess
import time
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("exe", type=Path)
parser.add_argument("--kill", action="store_true")
args = parser.parse_args()
exe = args.exe.resolve(strict=True)
root = exe.parent / "fixture"
receipt = root / "receipt"
offset = receipt.stat().st_size if receipt.exists() else 0
start = time.perf_counter()
proc = subprocess.Popen([exe], creationflags=subprocess.CREATE_NO_WINDOW)
(root / "pid").write_text(str(proc.pid))
try:
    while time.perf_counter() - start < 30 and proc.poll() is None:
        if receipt.exists():
            with receipt.open("rb") as f:
                f.seek(offset)
                lines = f.read().decode()
            if "saved on this device" in lines:
                print(lines.strip(), "wall_ms", round((time.perf_counter()-start)*1000))
                break
        time.sleep(.02)
    else:
        raise RuntimeError(f"no ready receipt, exit={proc.poll()}")
    if not args.kill:
        proc.wait()
finally:
    if proc.poll() is None:
        proc.kill()
        proc.wait()
