"""Sample a running Recall process tree. Linux /proc, standard library only."""
import argparse
import json
import os
from pathlib import Path
from statistics import median
from time import monotonic, sleep

def tree(root):
    rows = {}
    for path in Path("/proc").glob("[0-9]*/stat"):
        try:
            fields = path.read_text().rsplit(")", 1)[1].split()
        except (FileNotFoundError, ProcessLookupError, PermissionError):
            continue
        # stat fields 4, 14, 15, 22 and 24, with the first two stripped
        rows[int(path.parent.name)] = (int(fields[1]), int(fields[11]) + int(fields[12]),
                                      fields[19], int(fields[21]))
    if root not in rows:
        raise SystemExit("Recall exited before sampling completed")
    selected = {root}
    while True:
        children = {pid for pid, row in rows.items() if row[0] in selected}
        if children <= selected:
            break
        selected.update(children)
    return {(pid, rows[pid][2]): (rows[pid][1], rows[pid][3]) for pid in selected}

def measure(pid, seconds):
    start = monotonic()
    before = tree(pid)
    elapsed_ticks = 0
    samples = []
    for _ in range(seconds):
        sleep(1)
        after = tree(pid)
        elapsed_ticks += sum(after[k][0] - before[k][0] for k in before.keys() & after.keys())
        samples.append(sum(rss for _, rss in after.values()) * os.sysconf("SC_PAGE_SIZE"))
        before = after
    elapsed = monotonic() - start
    return dict(duration_s=round(elapsed, 2), processes=len(before),
                median_rss_bytes=median(samples), max_rss_bytes=max(samples),
                cpu_percent_one_core=round(100 * elapsed_ticks / os.sysconf("SC_CLK_TCK") / elapsed, 2))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pid", type=int)
    parser.add_argument("--seconds", type=int, default=15)
    args = parser.parse_args()
    if args.seconds < 1 or Path(f"/proc/{args.pid}/comm").read_text().strip() != "recall-linux":
        parser.error("Supply a running recall-linux PID and positive duration")
    print(json.dumps(measure(args.pid, args.seconds)))
