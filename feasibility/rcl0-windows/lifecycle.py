"""Observe a live resident process. Manual input only, no simulated window events."""
import argparse
import subprocess
import time
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("directory", type=Path)
parser.add_argument("name")
parser.add_argument("mode", choices=("resident", "native-resident", "native-narrow", "native-large"))
args = parser.parse_args()
root = args.directory.resolve(strict=True)
exe = root / "recall-probe.exe"
receipt = root / "fixture/receipt"
csv = root / (args.name + ".csv")
if csv.parent != root or csv.exists():
    raise ValueError("use a fresh run name")
offset = receipt.stat().st_size if receipt.exists() else 0
start = time.perf_counter()
with subprocess.Popen([exe, "--" + args.mode], creationflags=subprocess.CREATE_NO_WINDOW) as proc:
    try:
        (root / "fixture/pid").write_text(str(proc.pid))
        while proc.poll() is None and time.perf_counter() - start < 30:
            if receipt.exists() and b"shortcut registered" in receipt.read_bytes()[offset:]:
                print("registered_ms", round(1000 * (time.perf_counter() - start)), flush=True)
                break
            time.sleep(.01)
        else:
            raise RuntimeError("registration failed")
        meter = Path(__file__).with_name("measure.ps1")
        subprocess.run(["pwsh", "-NoProfile", "-File", meter, "-Directory", root,
                        "-Csv", csv, "-Samples", "1800", "-IntervalMs", "800"], check=True)
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
subprocess.run([exe, "--verify"], check=True)
