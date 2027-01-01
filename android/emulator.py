"""Synthetic test for one disposable API 34 emulator. Requires empty app data."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET

APP = 'org.recall.local'
RUNNER = APP + '.test/androidx.test.runner.AndroidJUnitRunner'


def adb(*args):
    return subprocess.check_output(['adb', '-e', *args], timeout=180, text=True).strip()


def shell(cmd):
    return adb('shell', cmd)


def tree():
    path = '/data/local/tmp/rcl1-test.xml'
    try:
        shell('uiautomator dump ' + path)
        return ET.fromstring(shell('cat ' + path))
    finally:
        shell('rm -f ' + path)


def find(text):
    for _ in range(3):
        root = tree()
        for node in root.iter('node'):
            if text in (node.get('text'), node.get('content-desc')):
                return node
    raise AssertionError(text)


def tap(text):
    node = find(text)
    assert node.get('enabled') == 'true'
    x, y, right, bottom = map(int, re.findall(r'\d+', node.get('bounds')))
    shell(f'input tap {(x + right) // 2} {(y + bottom) // 2}')


def home():
    shell(f'am start -W -S -a android.intent.action.MAIN -n {APP}/.MainActivity')
    find('Today')


def share(value):
    result = shell(f"am start -W -S -a android.intent.action.SEND -t text/plain "
                   f"--es android.intent.extra.TEXT '{value}' -p {APP}")
    assert 'LaunchState: COLD' in result
    find('Save memory')


def fixture(mode):
    shell(f'am start -W -f 0x18000000 -n {APP}.test/{APP}.FixtureActivity --es mode {mode}')


def instrument(mode):
    test = 'LayoutTest#syntheticLayouts' if mode == 'layout' else 'RecoveryTest#exchange'
    result = shell(f'am instrument -w -e mode {mode} -e class {APP}.{test} {RUNNER}')
    assert 'OK (1 test)' in result, result


def saved():
    tap('Save memory')
    for _ in range(60):
        resumed = shell('dumpsys activity activities | grep topResumedActivity || true')
        if resumed and APP + '/.MainActivity' not in resumed:
            break
        time.sleep(0.2)
    else:
        raise AssertionError('Save did not close the share')
    time.sleep(1)


def rotate_share(option, draft):
    """Exercise activity recreation before committing the pending append."""
    automatic = shell('settings get system accelerometer_rotation')
    preferred = shell('settings get system user_rotation')
    initial = int(tree().attrib['rotation'])
    assert automatic in ('0', '1') and preferred in ('0', '1', '2', '3', 'null')

    def rotate(target):
        shell(f'wm user-rotation lock {target}')
        for _ in range(5):
            if tree().get('rotation') == str(target):
                return
        raise AssertionError(f'Display never reached rotation {target}')

    try:
        rotate(1 if initial % 2 == 0 else 0)
        find(draft)
        rotate(initial)
        find(draft)
        assert find(option).get('checked') == 'true', 'Append destination changed'
    finally:
        if preferred == 'null':
            shell('settings delete system user_rotation')
        else:
            shell(f'settings put system user_rotation {preferred}')
        shell(f'settings put system accelerometer_rotation {automatic}')


def captures():
    assert 'Active default network: none' in shell('dumpsys connectivity')
    share('Cancelled')
    tap('Cancel capture')
    home()
    find('0 memories · 0 captures')
    print('PASS cancel')
    share('Café 東京')
    saved()
    share('https://example.invalid')
    # R02: existing today's memory and the selected New memory default are both present without a popup.
    nodes = list(tree().iter('node'))
    assert any(n.get('text') == 'New memory' and n.get('checked') == 'true' for n in nodes)
    option = next(n.get('text') for n in nodes if n.get('text', '').endswith(' · Café 東京'))
    tap(option)
    rotate_share(option, 'https://example.invalid')
    saved()
    home()
    find('1 memory · 2 captures')
    print('PASS cold text and append')
    shell('am force-stop ' + APP)
    fixture('chooser')
    tap('Recall')
    saved()
    home()
    find('2 memories · 4 captures')
    print('PASS Android chooser and pair')
    fixture('multiple')
    find('Save memory')
    fixture('revoke')
    tap('Save memory')
    find('Could not save. Check access, destination and size limits.')
    tap('Cancel capture')
    shell(f'run-as {APP}.test rm files/note.txt files/square.png')
    shell('am force-stop ' + APP)
    instrument('verify')
    print('PASS grant revocation, deleted sources, force-stop')
    home()
    tap('Café 東京')
    find('Captures (2)')
    tap('+ Add')
    assert find(option).get('checked') == 'true'
    tap('Cancel capture')
    find('Captures (2)')
    tap('https://example.invalid')
    tap('Previous')
    find('Café 東京')
    tap('Next')
    find('https://example.invalid')
    tap('Previous')
    find('Café 東京')
    shell('input keyevent BACK')
    find('Captures (2)')
    shell('input keyevent BACK')
    tap('All devices')
    tap('This device')
    find('2 memories · 4 captures')
    tap('Search')
    shell('input text example')
    find('1 memory · 1 capture')
    find('https://example.invalid')
    print('PASS detail, back and keyboard search')


def reboot():
    adb('reboot')
    adb('wait-for-device')
    shell('until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 1; done')
    shell('wm dismiss-keyguard')
    assert 'Active default network: none' in shell('dumpsys connectivity')
    instrument('verify')
    print('PASS offline reboot')


def layouts():
    for width, height in [(320, 700), (375, 800), (414, 860), (900, 700)]:
        shell(f'wm size {width * 2}x{height * 2}')
        time.sleep(2)
        instrument('layout')
        print('PASS layout', width)


if __name__ == '__main__':
    assert shell('getprop ro.kernel.qemu') == '1'
    assert shell('getprop ro.build.version.sdk') == '34'
    try:
        shell('wm dismiss-keyguard')
        shell('cmd connectivity airplane-mode enable')
        shell('svc wifi disable')
        time.sleep(2)
        captures()
        reboot()
        layouts()
    finally:
        shell('wm size reset')
        shell('cmd connectivity airplane-mode disable')
        shell('svc wifi enable')
