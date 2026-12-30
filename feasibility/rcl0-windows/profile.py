"""Manual lifecycle driver. No UI input. Use only with the disposable installation."""
import argparse
import subprocess
import time
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("directory", type=Path)
parser.add_argument("--baseline", action="store_true",
                    help="force restart after each closed shortcut, for the old shell")
args = parser.parse_args()
directory = args.directory.resolve(strict=True)
exe = directory / "recall-probe.exe"
fixture = directory / "fixture"
receipt = fixture / "receipt"
tools = Path(__file__).parent
flags = subprocess.CREATE_NO_WINDOW


def read(offset):
    with receipt.open("rb") as handle:
        handle.seek(offset)
        return handle.read().decode()


def wait_for(proc, offset, marker, timeout):
    deadline = time.monotonic() + timeout
    while proc.poll() is None and time.monotonic() < deadline:
        if receipt.exists() and marker in read(offset):
            return
        time.sleep(.02)
    raise RuntimeError("Timed out or app exited before " + marker)


def profile(index):
    csv = directory / f"cycle-{index}.csv"
    if csv.exists():
        raise FileExistsError(csv)
    offset = receipt.stat().st_size
    start = time.monotonic()
    with subprocess.Popen([exe], creationflags=flags) as proc:
        try:
            (fixture / "pid").write_text(str(proc.pid))
            wait_for(proc, offset, "saved on this device", 30)
            print("cycle", index, "wall_ms", round((time.monotonic()-start)*1000), flush=True)
            with subprocess.Popen(["pwsh", "-NoProfile", "-File", tools / "measure.ps1",
                                   "-Directory", directory, "-Samples", "1800",
                                   "-IntervalMs", "800", "-Csv", csv]) as meter:
                try:
                    if args.baseline:
                        wait_for(proc, offset, "shortcut Saved", 600)
                        lines = read(offset)
                        assert lines.count("shortcut Saved") == 1
                        assert lines.index("destroyed") < lines.index("shortcut windows=0")
                        time.sleep(8)
                    else:
                        proc.wait(timeout=1800)
                finally:
                    if proc.poll() is None:
                        proc.kill()
                        proc.wait()
                if meter.wait(timeout=15):
                    raise RuntimeError("measurement failed")
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
    subprocess.run([exe, "--verify"], check=True)


subprocess.run(["py", tools / "desktop/check.py", exe, "--kill"], check=True)
for index in range(1, 4 if args.baseline else 2):
    profile(index)
