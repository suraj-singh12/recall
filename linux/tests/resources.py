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

def read_pss(processes):
    """All or nothing. Never mix RSS and PSS, or omit inaccessible children."""
    try:
        values = {}
        for pid, _ in processes:
            lines = Path(f"/proc/{pid}/smaps_rollup").read_text().splitlines()
            values[pid] = int(next(line for line in lines if line.startswith("Pss:")).split()[1]) * 1024
        return values
    except (OSError, StopIteration):
        return None

def measure(pid, seconds):
    start = monotonic()
    before = tree(pid)
    elapsed_ticks = 0
    samples = []
    pss = []
    breakdown = {}
    for _ in range(seconds):
        sleep(1)
        after = tree(pid)
        elapsed_ticks += sum(after[k][0] - before[k][0] for k in before.keys() & after.keys())
        samples.append(sum(rss for _, rss in after.values()) * os.sysconf("SC_PAGE_SIZE"))
        proportional = read_pss(after)
        pss.append(sum(proportional.values()) if proportional else None)
        for key, (_, pages) in after.items():
            child, started = key
            if key not in breakdown:
                try:
                    name = Path(f"/proc/{child}/comm").read_text().strip()
                except OSError:
                    name = "exited"
                breakdown[key] = dict(pid=child, start_ticks=started, name=name, rss=[], pss=[])
            row = breakdown[key]
            row["rss"].append(pages * os.sysconf("SC_PAGE_SIZE"))
            if proportional:
                row["pss"].append(proportional[child])
        before = after
    elapsed = monotonic() - start
    for row in breakdown.values():
        rss = row.pop("rss")
        proportional = row.pop("pss")
        row["samples"] = len(rss)
        row["median_rss_bytes"] = median(rss)
        row["median_pss_bytes"] = median(proportional) if len(proportional) == len(rss) else None
    return dict(per_process=list(breakdown.values()), duration_s=round(elapsed, 2), processes=len(before),
                median_pss_bytes=None if None in pss else median(pss),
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
