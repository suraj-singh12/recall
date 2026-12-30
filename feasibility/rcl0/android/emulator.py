"""Lifecycle receipt for a dedicated disposable API 34 AOSP emulator with both APKs installed."""
import re
import subprocess
import time
import xml.etree.ElementTree as xml

APP = "org.recall.probe"
RUNNER = APP + ".test/androidx.test.runner.AndroidJUnitRunner"


def shell(command):
    return subprocess.check_output(["adb", "-e", "shell", command], text=True, timeout=60).strip()


def query(sql, path="databases/library.db"):
    return shell(f"run-as {APP} sqlite3 {path} '{sql}'")


def counts():
    return query("select count(*),sum(pending) from captures")


def work():
    return query("select state,run_attempt_count,count(*) from workspec group by 1,2",
                 "no_backup/androidx.work.workdb")


def screen():
    shell("uiautomator dump /sdcard/probe.xml")
    return xml.fromstring(shell("cat /sdcard/probe.xml"))


def expect(message):
    texts = [node.get("text") for node in screen().iter("node")]
    assert any(message in item for item in texts), texts


def confirm(success=True):
    button = screen().find(".//node[@text='New memory']")
    assert button is not None and button.get("enabled") == "true"
    left, top, right, bottom = map(int, re.findall(r"\d+", button.get("bounds")))
    shell(f"input tap {(left + right)//2} {(top + bottom)//2}")
    expect("Saved locally" if success else "Could not save")
    print(counts(), flush=True)


def fixture(mode):
    print(shell(f"am start -W -f 0x18000000 -n {APP}.test/{APP}.FixtureActivity --es mode {mode}"))


def instrument(mode, method):
    result = shell(f"am instrument -w -e probe {mode} -e class {APP}.LibraryTest#{method} {RUNNER}")
    print(result)
    return result


def scenario():
    assert "Active default network: none" in shell("dumpsys connectivity")
    for text in ("cold-note", "https://example.invalid/share"):
        output = shell(f"am start -W -S -a android.intent.action.SEND -t text/plain "
                       f"--es android.intent.extra.TEXT {text} -p {APP}")
        print(output)
        assert "LaunchState: COLD" in output
        confirm()
    shell(f"am force-stop {APP}")
    fixture("image")
    confirm()
    fixture("multiple")
    confirm()
    saved = counts()
    total, pending = map(int, saved.split("|"))
    assert total == pending == 4
    fixture("multiple")
    fixture("revoke")
    confirm(False)
    assert counts() == saved
    shell(f"am force-stop {APP}")
    shell(f"run-as {APP}.test rm files/note.txt files/square.png")
    assert "Process crashed" in instrument("kill", "interruptedTransaction")
    assert "OK (1 test)" in instrument("verify", "postRestart")
    assert counts() == saved
    print(shell(f"am start -W -S -a android.intent.action.MAIN -n {APP}/.CaptureActivity"))
    expect(f"Pending checks · {pending}")
    print("Offline", work())
    assert work() == "0|0|4"
    print(shell(f"dumpsys meminfo {APP} | grep 'TOTAL PSS'"))
    print(shell(f"run-as {APP} ls -l databases"))
    return total


def connect():
    shell("cmd connectivity airplane-mode disable")
    shell("svc wifi enable")


def transition(total):
    retried = False
    previous = None
    for _ in range(90):
        state = work()
        if previous != state:
            print("Work state | attempts | rows", state, flush=True)
            previous = state
        retried |= "0|1|" in state
        if counts() == f"{total}|0" and state == "2|2|4":
            assert retried
            print("All checks drained", counts())
            return
        time.sleep(1)
    raise TimeoutError(counts())


if __name__ == "__main__":
    assert shell("getprop ro.kernel.qemu") == "1"
    assert shell("getprop ro.build.version.sdk") == "34"
    shell("wm dismiss-keyguard")
    try:
        shell("cmd connectivity airplane-mode enable")
        shell("svc wifi disable")
        time.sleep(2)
        total = scenario()
    finally:
        connect()
    transition(total)
