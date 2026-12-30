package org.recall.probe

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import org.json.JSONObject
import java.security.KeyStore
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

const val ACCOUNT = "synthetic-local"
private const val ALIAS = "recall-probe-v1"

object Vault {
    @Synchronized
    fun key(create: Boolean): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val existing = store.getKey(ALIAS, null)
        if (existing != null) return existing as SecretKey
        check(create)
        val spec = KeyGenParameterSpec.Builder(ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        return KeyGenerator.getInstance("AES", "AndroidKeyStore").run {
            init(spec)
            generateKey()
        }
    }

    fun seal(event: String, record: JSONObject, first: Boolean): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key(first))
        cipher.updateAAD("v1:$ACCOUNT:$event".toByteArray())
        check(cipher.iv.size == 12)
        return cipher.iv + cipher.doFinal(record.toString().toByteArray())
    }

    fun open(event: String, bytes: ByteArray): JSONObject {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, key(false), GCMParameterSpec(128, bytes, 0, 12))
        cipher.updateAAD("v1:$ACCOUNT:$event".toByteArray())
        return JSONObject(String(cipher.doFinal(bytes, 12, bytes.size - 12), Charsets.UTF_8))
    }
}

class Library(private val context: Context) : SQLiteOpenHelper(context, "library.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE captures(event TEXT PRIMARY KEY, sealed BLOB NOT NULL, pending INTEGER NOT NULL DEFAULT 1)")
    }

    override fun onUpgrade(db: SQLiteDatabase, old: Int, new: Int) = error("Unsupported schema")

    fun events(pendingOnly: Boolean = false): List<String> {
        val filter = if (pendingOnly) " WHERE pending=1" else ""
        return readableDatabase.rawQuery("SELECT event FROM captures$filter ORDER BY rowid", null).use {
            buildList { while (it.moveToNext()) add(it.getString(0)) }
        }
    }

    fun read(event: String): JSONObject? =
        readableDatabase.rawQuery("SELECT sealed FROM captures WHERE event=?", arrayOf(event)).use {
            if (it.moveToFirst()) Vault.open(event, it.getBlob(0)) else null
        }

    // One process-wide writer. Never need a second grant for a committed event.
    fun save(event: String, share: Share) = synchronized(writer) {
        if (read(event) != null) return@synchronized
        val prefs = context.getSharedPreferences("installation", Context.MODE_PRIVATE)
        val device = prefs.getString("device", null) ?: UUID.randomUUID().toString().also {
            check(prefs.edit().putString("device", it).commit())
        }
        val record = share.capture(context.contentResolver, event, device)
        val sealed = Vault.seal(event, record, events().isEmpty())
        val db = writableDatabase
        db.beginTransaction()
        try {
            db.insertOrThrow("captures", null, ContentValues().apply {
                put("event", event)
                put("sealed", sealed)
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
