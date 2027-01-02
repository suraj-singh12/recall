package org.recall.local

import android.content.Context
import net.zetetic.database.sqlcipher.SQLiteDatabase
import java.io.ByteArrayOutputStream
import java.io.File

// A bounded snapshot, chunked below CursorWindow size. All writers use one transaction.
class Store(private val app: Context) {
    fun read() = transact { it }

    fun commit(attempt: List<Event>) = transact { it.append(attempt) }

    fun deleteMemory(root: String, confirmed: List<Event>, afterWrite: () -> Unit = {}) =
        transact(afterWrite) { it.deleteMemory(root, confirmed) }

    fun restore(box: ByteArray, password: CharArray, afterWrite: () -> Unit = {}): Library {
        val candidate = Exchange.open(box, password)
        return transact(afterWrite) { current ->
            require(current.events.isEmpty())
            candidate.copy(device = current.device)
        }
    }

    private fun transact(afterWrite: () -> Unit = {}, change: (Library) -> Library): Library =
        synchronized(writer) {
            // A previously initialized library must never silently reopen as empty.
            val initialized = File(app.noBackupFilesDir, "library.initialized")
            if (initialized.exists()) check(app.getDatabasePath("library.db").length() > 0)
            Vault.open(app).use { handle ->
                val db = handle.db
                db.beginTransaction()
                try {
                    val fresh = db.version == 0
                    val current = if (fresh) {
                        check(!initialized.exists())
                        db.execSQL("CREATE TABLE snapshot(part INTEGER PRIMARY KEY, bytes BLOB NOT NULL)")
                        db.version = 1
                        Library()
                    } else {
                        check(db.version == 1)
                        load(db)
                    }
                    val next = change(current)
                    if (fresh || current != next) {
                        val bytes = Exchange.serialize(next)
                        db.execSQL("DELETE FROM snapshot")
                        for (offset in bytes.indices step MiB) {
                            val chunk = bytes.copyOfRange(offset, minOf(bytes.size, offset + MiB))
                            db.execSQL("INSERT INTO snapshot VALUES(?,?)", arrayOf(offset, chunk))
                        }
                        afterWrite()
                    }
                    db.setTransactionSuccessful()
                    next
                } finally {
                    db.endTransaction()
                }
            }.also {
                if (!initialized.exists()) check(initialized.createNewFile())
            }
        }

    private fun load(db: SQLiteDatabase): Library {
        val bytes = ByteArrayOutputStream()
        db.rawQuery("SELECT part,bytes FROM snapshot ORDER BY part", emptyArray<String>()).use { rows ->
            while (rows.moveToNext()) {
                check(rows.getInt(0) == bytes.size())
                bytes.write(rows.getBlob(1))
                check(bytes.size() <= LIBRARY_LIMIT)
            }
        }
        return Exchange.parse(bytes.toByteArray())
    }

    companion object {
        private val writer = Any()
    }
}
