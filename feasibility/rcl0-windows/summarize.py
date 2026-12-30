"""Compare settled samples from lifecycle.py. Include every descendant, even conhost."""
import csv
import sys
from datetime import datetime
from statistics import median

def intervals(filename, native):
    with open(filename, encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    pos = 0

    def settled(label, prefix, children):
        nonlocal pos
        while pos < len(rows):
            block = rows[pos:pos+6]
            pos += 1
            if len(block) == 6 and all(r["State"].startswith(prefix) and
                                       int(r["Children"]) == children for r in block):
                break
        else:
            raise ValueError("No six-sample interval: " + label)
        # One actual row nearest median complete working set of samples 4–6.
        row = sorted(block[-3:], key=lambda r: int(r["TotalWS"]))[1]
        duration = (datetime.fromisoformat(block[-1]["Utc"]) -
                    datetime.fromisoformat(block[0]["Utc"])).total_seconds()
        cpu = float(block[-1]["CPUSeconds"]) - float(block[0]["CPUSeconds"])
        if duration <= 0 or cpu < 0:
            raise ValueError("Unstable child tree")
        ws, private = int(row["TotalWS"]), int(row["PrivateBytes"])
        assert ws == int(row["ParentWS"]) + int(row["ChildWS"])
        assert private == int(row["ParentPrivate"]) + int(row["ChildPrivate"])
        print(label, children, row["WebView2"], row["ParentWS"], row["ChildWS"],
              ws, row["TotalMiB"], private, row["PrivateMiB"],
              f"{cpu:.4f}/{duration:.2f}")
        return ws, private

    settled("cold", "shortcut registered", 1)
    # Skip one intentional warm-up open and close.
    visible = "native ready_ms=" if native else '{"width":'
    closed = "native destroyed" if native else "resident windows=0"
    def skip(prefix):
        nonlocal pos
        while pos < len(rows) and not rows[pos]["State"].startswith(prefix):
            pos += 1
        if pos == len(rows):
            raise ValueError("Missing phase: " + prefix)
        pos += 1

    skip(visible)
    skip(closed)
    active, resident = [], []
    for i in range(3):
        active.append(settled("visible"+str(i+1), visible, 2 if native else 7))
        resident.append(settled("closed"+str(i+1), closed, 1))
        skip("shortcut Saved")
    reopened = settled("reopen3", visible, 2 if native else 7)
    for name, values in [("visible", active), ("closed", resident),
                         ("reopened", active[1:]+[reopened])]:
        print(name, "medians", *[median(column) for column in zip(*values)])

if __name__ == "__main__":
    intervals(sys.argv[1], False)
    if len(sys.argv) > 2:
        intervals(sys.argv[2], True)
