"""Synthetic Chromium native messaging host. Only runs inside a fixture folder."""
import json
from pathlib import Path
import struct
import sys

folder = Path(__file__).resolve().parent
origin = (folder / 'expected-origin').read_text()
if sys.argv[1] != origin:
    sys.exit(1)
size, = struct.unpack('=I', sys.stdin.buffer.read(4))
if not 0 < size <= 65536:
    sys.exit(1)
data = sys.stdin.buffer.read(size)
if len(data) != size:
    sys.exit(1)
event = json.loads(data)
if event != dict(id='synthetic-01', account='fixture', destination='native'):
    sys.exit(1)
path = folder / 'synthetic-01'
if not path.exists():
    with path.open('xb') as f:
        f.write(data)
    sys.exit(0)  # Lose the first reply after a save.
if json.loads(path.read_bytes()) != event:
    sys.exit(1)
reply = json.dumps(dict(event, committed=True)).encode()
sys.stdout.buffer.write(struct.pack('=I', len(reply)) + reply)
