package org.recall.probe

import android.content.ContextWrapper
import android.util.Log
import androidx.test.platform.app.InstrumentationRegistry
import net.zetetic.database.sqlcipher.SQLiteDatabase
import org.junit.Assert.*
import org.junit.Test
import java.io.File
import java.security.SecureRandom
import java.util.UUID
import javax.crypto.KeyGenerator

fun SQLiteDatabase.hits(word: String) =
    rawQuery("SELECT count(*) FROM search WHERE search MATCH ?", arrayOf(word)).use {
        check(it.moveToFirst())
        it.getInt(0)
    }

class CipherTest {
    private val app = InstrumentationRegistry.getInstrumentation().targetContext
    private val file = app.getDatabasePath("library.db")

    @Test fun unicodeIndexLifecycle() {
        val event = UUID.randomUUID().toString()
        Library(app).use { library ->
            val db = library.writableDatabase
            db.rawQuery("PRAGMA cipher_version", emptyArray<String>()).use {
                assertTrue(it.moveToFirst())
                Log.i("RCL0", "cipher_version=" + it.getString(0))
                assertTrue(it.getString(0).startsWith("4.14."))
            }
            library.save(event, Share("École Καλημέρα", emptyList(), "text/plain"))
            assertEquals(1, db.hits("école"))
            assertEquals(1, db.hits("καλημέρα"))
            db.execSQL("UPDATE captures SET body=? WHERE event=?", arrayOf("mañana", event))
            assertEquals(0, db.hits("école"))
            assertEquals(1, db.hits("mañana"))
            db.execSQL("INSERT INTO search(search) VALUES('rebuild')")
        }
        Library(app).use { library ->
            val db = library.writableDatabase
            assertEquals(1, db.hits("mañana"))
            db.execSQL("DELETE FROM captures WHERE event=?", arrayOf(event))
            assertEquals(0, db.hits("mañana"))
            db.execSQL("INSERT INTO search(search,rank) VALUES('integrity-check',1)")
        }
    }

    @Test fun liveSidecars() {
        val marker = "indexcanary" + UUID.randomUUID().toString().replace("-", "")
        Library(app).use { library ->
            val db = library.writableDatabase
            library.save(UUID.randomUUID().toString(), Share(marker, emptyList(), "text/plain"))
            db.beginTransaction()
            try {
                db.execSQL("UPDATE captures SET pending=0")
                check(File(file.path + "-journal").length() > 0)
                inspectCanaries(app, library)
            } finally {
                db.endTransaction()
            }
            check(db.enableWriteAheadLogging())
            library.save(UUID.randomUUID().toString(), Share(marker, emptyList(), "text/plain"))
            check(File(file.path + "-wal").length() > 0)
            inspectCanaries(app, library)
            db.disableWriteAheadLogging()
        }
    }

    @Test fun refuseDamageAndRecoverSnapshot() {
        val event = UUID.randomUUID().toString()
        Library(app).use { it.save(event, Share("recoverytoken", emptyList(), "text/plain")) }
        val original = file.readBytes()
        val envelope = Vault.envelope(app).readFully()
        val primary = Vault.key(false)
        assertNull(primary.encoded)
        val recoveryKey = KeyGenerator.getInstance("AES").apply { init(256) }.generateKey()
        val secret = Vault.unwrap(envelope, primary)
        val backup = Vault.wrap(secret, recoveryKey)
        secret.fill(0)

        // Simulate losing the local envelope in a disposable restore directory.
        val dir = File(app.cacheDir, UUID.randomUUID().toString()).apply { mkdirs() }
        val restore = object : ContextWrapper(app) {
            override fun getDatabasePath(name: String) = File(dir, name)
            override fun getNoBackupFilesDir() = dir
        }
        val copy = file.copyTo(restore.getDatabasePath("library.db"))
        try {
            assertThrows(IllegalStateException::class.java) { Library(restore).close() }
            val wrong = ByteArray(32).also { SecureRandom().nextBytes(it) }
            val wrapper = Vault.envelope(restore).baseFile
            wrapper.writeBytes(Vault.wrap(wrong, primary))
            assertTrue(runCatching { Library(restore).close() }.isFailure)
            assertArrayEquals(original, copy.readBytes())
            val damaged = envelope.clone()
            damaged[damaged.lastIndex] = (damaged.last().toInt() xor 1).toByte()
            wrapper.writeBytes(damaged)
            assertTrue(runCatching { Library(restore).close() }.isFailure)
            assertArrayEquals(original, copy.readBytes())
            assertTrue(runCatching { Vault.unwrap(backup, primary) }.isFailure)

            // Recover the database secret using independent synthetic material.
            val recovered = Vault.unwrap(backup, recoveryKey)
            wrapper.writeBytes(Vault.wrap(recovered, primary))
            recovered.fill(0)
            Library(restore).use {
                assertEquals("recoverytoken", it.read(event)!!.getString("text"))
                assertTrue(it.writableDatabase.hits("recoverytoken") > 0)
            }
            val corrupt = copy.readBytes()
            corrupt[100] = (corrupt[100].toInt() xor 1).toByte()
            copy.writeBytes(corrupt)
            assertTrue(runCatching { Library(restore).close() }.isFailure)
            assertArrayEquals(corrupt, copy.readBytes())
        } finally {
            dir.deleteRecursively()
        }
        assertArrayEquals(original, file.readBytes())
        assertArrayEquals(envelope, Vault.envelope(app).readFully())
        Library(app).use { assertNotNull(it.read(event)) }
    }
}
