"""Install and exercise a private, local-only macOS QA bundle."""
import hashlib
import os
import plistlib
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def wait_for(log, text):
    for _ in range(120):
        lines = log.read_text().splitlines() if log.exists() else []
        if any(line.startswith(text) for line in lines):
            return next(line for line in lines if line.startswith(text))
        time.sleep(.1)
    raise RuntimeError((text, lines[-5:]))


def probe(app, binary, folder, attempt):
    log = folder / f"run{attempt}.log"
    run("open", "-n", "-g", "--stdout", log, "--stderr", log,
        "--env", "RECALL_TEST=closed", "--env", f"RECALL_FIXTURE={folder}", app)
    pid = int(wait_for(log, "pid=").split("=")[1])
    def owned():
        return run("ps", "-p", str(pid), "-o", "comm=") == str(binary)
    try:
        assert owned()
        wait_for(log, "destroyed")
        print(wait_for(log, "ready_ms="), "window destroyed")
        source = folder / "source.txt"
        target = folder / "fixed-01"
        if not attempt:
            source.write_bytes(b"wrong")
            run("open", "-g", "-a", app, source)
            wait_for(log, "refused")
            assert not target.exists()
            print("PASS unexpected input refused")
        if not attempt:
            subprocess.run(["node", Path(__file__).with_name("source.cjs"), source], check=True)
            assert source.read_bytes() == "synthetic café 🔎\n".encode()
        run("open", "-g", "-a", app, source)
        print(wait_for(log, "windowless=" + ("Reopened" if attempt else "Saved")))
        assert target.read_bytes() == source.read_bytes()
        assert not (folder / "pending").exists()
        return target.stat().st_ino
    finally:
        if owned():
            os.kill(pid, signal.SIGKILL)
            for _ in range(50):
                if subprocess.run(["ps", "-p", str(pid)], stdout=subprocess.DEVNULL).returncode:
                    break
                time.sleep(.1)


with tempfile.TemporaryDirectory(dir=Path.home() / "Applications", prefix="RecallQA-") as install, \
        tempfile.TemporaryDirectory(prefix="recall-fixture-") as tmp:
    app = Path(install) / "Recall Probe.app"
    binary = app / "Contents/MacOS/recall-probe"
    binary.parent.mkdir(parents=True)
    (app / "Contents/Info.plist").write_bytes(plistlib.dumps(dict(
        CFBundleName="Recall Probe", CFBundleExecutable=binary.name, CFBundlePackageType="APPL",
        CFBundleIdentifier="local.recall.synthetic", CFBundleVersion="1",
        CFBundleDocumentTypes=[dict(CFBundleTypeRole="Viewer", LSHandlerRank="None",
                                    LSItemContentTypes=["public.plain-text"])])))
    shutil.copy2(sys.argv[1], binary)
    digest = hashlib.sha256(binary.read_bytes()).hexdigest()
    assert digest == hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()
    print("installed executable", digest)
    subprocess.run([sys.executable, Path(__file__).resolve().parents[1] / "desktop/check.py",
                    binary, "--offline"], check=True)
    first = probe(app, binary, Path(tmp), 0)
    assert probe(app, binary, Path(tmp), 1) == first
    print("PASS same file after forced relaunch")
