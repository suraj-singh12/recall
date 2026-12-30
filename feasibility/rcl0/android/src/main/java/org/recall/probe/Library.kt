package org.recall.probe

import android.content.ContentValues
import android.content.Context
import net.zetetic.database.sqlcipher.SQLiteDatabase
import org.json.JSONObject
import java.io.Closeable
import java.util.UUID

const val ACCOUNT = "synthetic-local"

class Library(private val context: Context) : Closeable {
    private val handle = synchronized(writer) {
        val handle = Vault.open(context)
        val db = handle.db
        try {
            if (db.version == 0) initialize(db)
            check(db.version == 2)
            handle
        } catch (error: Exception) {
            handle.close()
            throw error
        }
    }

    private fun initialize(db: SQLiteDatabase) {
        db.beginTransaction()
        try {
            db.execSQL("CREATE TABLE installation(device TEXT NOT NULL)")
            db.execSQL("INSERT INTO installation VALUES (?)", arrayOf(UUID.randomUUID().toString()))
            db.execSQL("""CREATE TABLE captures(
                id INTEGER PRIMARY KEY, event TEXT UNIQUE NOT NULL, payload TEXT NOT NULL,
                pending INTEGER NOT NULL DEFAULT 1, body TEXT NOT NULL)""")
            db.execSQL("""CREATE VIRTUAL TABLE search USING fts5(
                body, content='captures', content_rowid='id', tokenize='unicode61')""")
            db.execSQL("""CREATE TRIGGER index_insert AFTER INSERT ON captures BEGIN
                INSERT INTO search(rowid,body) VALUES(new.id,new.body);
                END""")
            db.execSQL("""CREATE TRIGGER index_delete AFTER DELETE ON captures BEGIN
                INSERT INTO search(search,rowid,body) VALUES('delete',old.id,old.body);
                END""")
            db.execSQL("""CREATE TRIGGER index_update AFTER UPDATE OF body ON captures BEGIN
                INSERT INTO search(search,rowid,body) VALUES('delete',old.id,old.body);
                INSERT INTO search(rowid,body) VALUES(new.id,new.body);
                END""")
            db.version = 2
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }

    val writableDatabase get() = handle.db

    override fun close() = handle.close()

    fun events(pendingOnly: Boolean = false): List<String> {
        val filter = if (pendingOnly) " WHERE pending=1" else ""
        return writableDatabase.rawQuery("SELECT event FROM captures$filter ORDER BY id", emptyArray<String>()).use {
            buildList { while (it.moveToNext()) add(it.getString(0)) }
        }
    }

    fun read(event: String): JSONObject? =
        writableDatabase.rawQuery("SELECT payload FROM captures WHERE event=?", arrayOf(event)).use {
            if (it.moveToFirst()) JSONObject(it.getString(0)) else null
        }

    fun destination(): String = writableDatabase.rawQuery("SELECT device FROM installation", emptyArray<String>()).use {
        check(it.moveToFirst())
        it.getString(0)
    }

    fun save(event: String, share: Share) = synchronized(writer) {
        if (read(event) != null) return@synchronized
        val record = share.capture(context.contentResolver, event, destination())
        val db = writableDatabase
        db.beginTransaction()
        try {
            db.insertOrThrow("captures", null, ContentValues().apply {
                put("event", event)
                put("payload", record.toString())
                put("body", share.text.orEmpty())
            })
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }

    companion object {
        private val writer = Any()
    }
}
