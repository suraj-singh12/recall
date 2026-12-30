"""Start two isolated shell processes, forcing exit after each receipt."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time

command = [str(Path(sys.argv[1]).resolve())]
if sys.argv[2:] == ["--offline"]:
    command = ["/usr/bin/sandbox-exec", "-p",
               '(version 1)(allow default)(deny network-outbound (remote ip "*:*"))', *command]
with tempfile.TemporaryDirectory(prefix="recall-probe-") as folder:
    for mode, expected in [('hidden', 'Saved'), ('check', 'Reopened')]:
        started = time.monotonic()
        with tempfile.TemporaryFile() as log:
            proc = subprocess.Popen(command,
                env=dict(os.environ, RECALL_TEST=mode, RECALL_FIXTURE=folder),
                stdout=log, stderr=subprocess.STDOUT)
            try:
                while time.monotonic() - started < 20 and proc.poll() is None:
                    time.sleep(.1)
                    log.seek(0)
                    output = log.read().decode(errors='replace')
                    if 'result='+expected in output:
                        print(mode, output.strip(), 'elapsed_ms', round((time.monotonic()-started)*1000))
                        if sys.platform=='darwin':
                            print('parent_RSS_KiB',subprocess.check_output(['ps','-o','rss=','-p',str(proc.pid)]).strip().decode())
                        break
                else:
                    log.seek(0)
                    raise RuntimeError(log.read()[-600:])
            finally:
                proc.kill()
                proc.wait()
        assert [p.name for p in Path(folder).iterdir()]==['fixed-01']
        assert (Path(folder)/'fixed-01').read_bytes()==b'synthetic-01'
