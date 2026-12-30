"""Disposable SQLCipher tests. No real account, media or credentials."""
import os
import secrets
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import sqlcipher3 as sql

event = ("evt-01", "fixture", "native", "synthetic résumé 🔎")
media = b"sample-attachment" * 512

def connect(path, key):
    assert len(key) == 32
    db = sql.connect(str(path))
    db.execute(f"""PRAGMA key="x'{key.hex()}'" """)
    db.execute("PRAGMA cipher_memory_security = ON")
    db.execute("PRAGMA synchronous = FULL")
    return db

def save(db, fields):
    with db:
        old = db.execute("SELECT * FROM items WHERE id=?", fields[:1]).fetchone()
        if old and old != fields + (media,):
            raise ValueError("conflicting retry")
        if not old:
            db.execute("INSERT INTO items VALUES(?,?,?,?,?)", fields + (media,))
            db.execute("INSERT INTO search VALUES(?)", fields[-1:])
            db.execute("INSERT INTO pending VALUES(?,?,?)", fields[:3])

def test(root):
    path = root / "library.db"
    key = secrets.token_bytes(32)
    db = connect(path, key)
    version = db.execute("PRAGMA cipher_version").fetchone()
    assert version
    print("SQLCipher", version[0])
    db.executescript("""
        CREATE TABLE items(id PRIMARY KEY, account, destination, body, media);
        CREATE TABLE pending(id PRIMARY KEY, account, destination);
        CREATE VIRTUAL TABLE search USING fts5(body);
    """)
    db.close()
    # Child stops before commit. A second run loses the acknowledgement.
    for stage in ("uncommitted", "committed"):
        result = subprocess.run([sys.executable, "-IB", __file__, stage, str(path)], input=key)
        assert result.returncode == 19
        db = connect(path, key)
        for table in ("items", "pending", "search"):
            assert db.execute(f"SELECT COUNT(*) FROM {table}").fetchone() == (int(stage == "committed"),)
        db.close()
    db = connect(path, key)
    save(db, event)
    for pos in (1, 2):
        try:
            save(db, event[:pos] + ("other",) + event[pos+1:])
        except ValueError:
            continue
        raise AssertionError("route changed")
    assert db.execute("SELECT * FROM items").fetchall() == [event + (media,)]
    assert db.execute("SELECT * FROM pending").fetchall() == [event[:3]]
    assert db.execute("SELECT body FROM search WHERE search MATCH 'synthetic'").fetchall() == [(event[-1],)]
    assert db.execute("PRAGMA integrity_check").fetchall() == [("ok",)]
    assert not db.execute("PRAGMA cipher_integrity_check").fetchall()
    db.close()
    raw = path.read_bytes()
    assert all(v not in raw for v in (event[-1].encode(), media, b"SQLite format 3"))
    altered = root / "altered.db"
    altered.write_bytes(bytes([raw[0] ^ 1]) + raw[1:])
    for target, secret in [(path, secrets.token_bytes(32)), (altered, key)]:
        try:
            db = connect(target, secret)
            db.execute("SELECT * FROM items").fetchall()
        except sql.DatabaseError as exc:
            assert "not a database" in str(exc), str(exc)
        else:
            raise AssertionError("unexpected decryption")
        finally:
            db.close()
    print("PASS encrypted FTS5, media, rollback, replay, route binding, wrong key and tamper refusal")

if __name__ == "__main__":
    if len(sys.argv) == 1:
        with TemporaryDirectory(prefix="recall-synthetic-") as folder:
            test(Path(folder))
    elif sys.argv[1] in ("vault-create", "vault-open"):
        path = Path(sys.argv[2])
        assert path.name == "isolated.db" and not path.is_symlink()
        creating = sys.argv[1] == "vault-create"
        assert path.exists() != creating
        db = connect(path, sys.stdin.buffer.read(32))
        assert db.execute("PRAGMA cipher_version").fetchone()
        if creating:
            with db:
                db.execute("CREATE TABLE proof(id PRIMARY KEY, body, media)")
                db.execute("INSERT INTO proof VALUES(?,?,?)", (event[0], event[-1], media))
        else:
            assert db.execute("SELECT * FROM proof").fetchall() == [(event[0], event[-1], media)]
            assert not db.execute("PRAGMA cipher_integrity_check").fetchall()
            print("PASS new process retrieved SQLCipher note and media with recovered key")
        db.close()
    else:
        assert sys.argv[1] in ("committed", "uncommitted")
        db = connect(Path(sys.argv[2]), sys.stdin.buffer.read(32))
        if sys.argv[1] == "uncommitted":
            db.execute("INSERT INTO items VALUES(?,?,?,?,?)", event + (media,))
            db.execute("INSERT INTO pending VALUES(?,?,?)", event[:3])
            db.execute("INSERT INTO search VALUES(?)", event[-1:])
        else:
            save(db, event)
        os._exit(19)
