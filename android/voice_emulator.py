"""Run on a fresh disposable API 34 emulator, separate from emulator.py."""
import time
from emulator import APP, find, home, shell, tap

MIC = 'android.permission.RECORD_AUDIO'


def voice():
    assert shell('getprop ro.kernel.qemu') == '1'
    assert shell('getprop ro.build.version.sdk') == '34'
    home()
    find('0 memories · 0 captures')
    tap('Capture a memory')
    tap('Record voice')
    tap("Don’t allow")
    find('Microphone denied. Type a note or attach audio.')
    tap('Cancel capture')
    try:
        shell(f'pm grant {APP} {MIC}')
        home()
        tap('Capture a memory')
        tap('Record voice')
        find('Recording voice')
        tap('Discard')
        find('Record voice')
        tap('Record voice')
        find('Recording voice')
        time.sleep(2)
        tap('Stop')
        find('Remove voice recording')
        tap('Save memory')
        find('1 memory · 1 capture')
    finally:
        shell(f'pm revoke {APP} {MIC}')
    home()
    find('1 memory · 1 capture')
    find('Voice.wav')
    print('PASS denied, discard, record, save, revoke and reopen. Audio quality untested.')


if __name__ == '__main__':
    voice()
