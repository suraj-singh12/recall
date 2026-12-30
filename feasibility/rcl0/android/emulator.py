"""Dedicated disposable API 34 AOSP emulator only. Reboots the AVD while offline."""
import re
import subprocess
import time
import xml.etree.ElementTree as xml

APP = "org.recall.probe"
RUNNER = APP + ".test/androidx.test.runner.AndroidJUnitRunner"


def adb(*args):
    return subprocess.check_output(["adb", "-e", *args], text=True, timeout=180).strip()


def shell(command):
    return adb("shell", command)


def work():
    sql = "select state,run_attempt_count,count(*) from workspec group by 1,2"
    return shell(f"run-as {APP} sqlite3 no_backup/androidx.work.workdb '{sql}'")


def screen():
    path = "/data/local/tmp/recall-probe.xml"
    try:
        shell(f"uiautomator dump {path}")
        return xml.fromstring(shell(f"cat {path}"))
    finally:
        shell(f"rm -f {path}")


def expect(message):
    for _ in range(4):
        if any(message in node.get("text", "") for node in screen().iter("node")):
            return
    raise AssertionError(message)


def confirm(success=True):
    button = screen().find(".//node[@text='New memory']")
    assert button is not None and button.get("enabled") == "true"
    left, top, right, bottom = map(int, re.findall(r"\d+", button.get("bounds")))
    shell(f"input tap {(left + right)//2} {(top + bottom)//2}")
    expect("Saved locally" if success else "Could not save")
    print("Confirmed" if success else "Revoked grant refused")


def fixture(mode):
    print(shell(f"am start -W -f 0x18000000 -n {APP}.test/{APP}.FixtureActivity --es mode {mode}"))


def instrument(mode, method="postRestart"):
    result = shell(f"am instrument -w -e probe {mode} -e class {APP}.LibraryTest#{method} {RUNNER}")
    print(result)
    if mode == "kill":
        assert "Process crashed" in result
    else:
        assert "OK (1 test)" in result


def inspect_logs():
    logs = adb("logcat", "-d", "-b", "all")
    markers = ("cold-note café", "example.invalid/share", "synthetic-local",
               "rcl0 synthetic file", "cmNsMCBzeW50aGV0aWMgZmlsZQ==", "uncommittedtoken")
    assert logs and not any(marker in logs for marker in markers)
    print("No fixture markers in adb log buffers")


def reopen():
    print(shell(f"am start -W -S -a android.intent.action.MAIN -n {APP}/.CaptureActivity"))
    expect("Pending checks · 4")
    print("Offline", work())
    assert "0|0|" in work()


def scenario():
    assert "Active default network: none" in shell("dumpsys connectivity")
    for text in ("cold-note café 東京", "https://example.invalid/share"):
        output = shell(f"am start -W -S -a android.intent.action.SEND -t text/plain "
                       f"--es android.intent.extra.TEXT '{text}' -p {APP}")
        print(output)
        assert "LaunchState: COLD" in output
        confirm()
    shell(f"am force-stop {APP}")
    fixture("image")
    confirm()
    fixture("multiple")
    confirm()
    fixture("multiple")
    fixture("revoke")
    confirm(False)
    shell(f"am force-stop {APP}")
    shell(f"run-as {APP}.test rm files/note.txt files/square.png")
    instrument("kill", "interruptedTransaction")
    assert "killing after insert in open transaction" in adb("logcat", "-d", "-s", "RCL0:I")
    instrument("verify")
    reopen()
    print(shell(f"dumpsys meminfo {APP} | grep 'TOTAL PSS'"))
    print(shell(f"run-as {APP} ls -l databases"))
    inspect_logs()
    print("Rebooting offline")
    adb("reboot")
    adb("wait-for-device")
    shell('until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 1; done')
    shell("wm dismiss-keyguard")
    assert "Active default network: none" in shell("dumpsys connectivity")
    instrument("verify")
    reopen()


def transition():
    retried = False
    previous = None
    for _ in range(120):
        state = work()
        if previous != state:
            print("Work state | attempts | rows", state, flush=True)
            previous = state
        retried |= "0|1|" in state
        if "2|2|" in state and all(row.startswith("2|") for row in state.splitlines()):
            assert retried
            instrument("drained")
            inspect_logs()
            return
        time.sleep(1)
    raise TimeoutError(work())


if __name__ == "__main__":
    assert shell("getprop ro.kernel.qemu") == "1"
    assert shell("getprop ro.build.version.sdk") == "34"
    shell("wm dismiss-keyguard")
    try:
        shell("cmd connectivity airplane-mode enable")
        shell("svc wifi disable")
        time.sleep(2)
        scenario()
    finally:
        shell("cmd connectivity airplane-mode disable")
        shell("svc wifi enable")
    transition()
