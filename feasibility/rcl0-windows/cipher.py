"""Disposable SQLCipher gate. No user database or persistent keys."""
import os
import secrets
import sqlite3
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path
import sqlcipher3 as sql


def connect(path, key):
    db = sql.connect(path)
    db.execute(f"pragma key='{key}'")
    return db


if len(sys.argv) == 2:
    db = connect(sys.argv[1], sys.stdin.readline().strip())
    db.execute("begin immediate")
    db.execute("insert into events values('partial',zeroblob(2000000))")
    print("inserted", flush=True)
    sys.stdin.readline()
    sys.exit(1)

with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp) / "encrypted.db"
    key = secrets.token_hex(32)
    db = connect(path, key)
    print(sqlite3.sqlite_version, sql.sqlite_version, db.execute("pragma cipher_version").fetchone())
    db.executescript("""
        create table events(id text primary key, data blob);
        create virtual table idx using fts5(note);
    """)
    db.execute("insert into events values('fixed',?)", (b'synthetic-original',))
    db.executemany("insert into idx values(?)", (
        (f"day {i%31} note {i} café 東京 {'needle' if i%100==0 else 'ordinary'}",)
        for i in range(10000)))
    db.commit()
    times = []
    for _ in range(100):
        start = time.perf_counter_ns()
        assert db.execute("select count(*) from idx where idx match 'needle'").fetchone() == (100,)
        times.append((time.perf_counter_ns()-start)/1e6)
    print("FTS5 p95 ms", sorted(times)[94], "bytes", path.stat().st_size)
    db.close()
    assert b'synthetic-original' not in path.read_bytes()
    wrong = connect(path, secrets.token_hex(32))
    try:
        wrong.execute("select * from events").fetchall()
        raise AssertionError("wrong key accepted")
    except sql.DatabaseError as e:
        assert "not a database" in str(e)
    finally:
        wrong.close()
    with subprocess.Popen([sys.executable, __file__, str(path)], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, text=True) as child:
        child.stdin.write(key+"\n")
        child.stdin.flush()
        assert child.stdout.readline().strip() == "inserted"
        child.kill()
        assert child.wait() != 0
    db = connect(path, key)
    assert db.execute("pragma integrity_check").fetchall() == [('ok',)]
    assert db.execute("select * from events").fetchall() == [('fixed', b'synthetic-original')]
    db.close()
    print("PASS encrypted reopen, wrong key, rollback after forced termination")
