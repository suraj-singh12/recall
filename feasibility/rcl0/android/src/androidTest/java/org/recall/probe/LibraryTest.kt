package org.recall.probe

import android.content.Intent
import android.net.Uri
import android.os.Process
import android.util.Base64
import androidx.test.platform.app.InstrumentationRegistry
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import java.security.GeneralSecurityException
import java.util.UUID

class LibraryTest {
    private val app = InstrumentationRegistry.getInstrumentation().targetContext
    private val mode = InstrumentationRegistry.getArguments().getString("probe")
    private val text = Share("https://example.invalid/fixture", emptyList(), "text/plain")
    private fun id() = UUID.randomUUID().toString()

    @Test fun replayReopenAndIntentionalRepeat() {
        val event = id()
        val repeat = id()
        Library(app).use { db ->
            db.save(event, text)
            db.save(event, text)
            db.save(repeat, text)
            assertEquals(1, db.events(true).count { it == event })
        }
        Library(app).use { db ->
            val first = db.read(event)!!
            val second = db.read(repeat)!!
            assertEquals("link", first.getString("kind"))
            assertEquals(text.text, first.getString("text"))
            assertEquals(first.getString("device"), second.getString("device"))
            assertNotEquals(first.getString("memoryId"), second.getString("memoryId"))
        }
    }

    @Test fun denyFileSchemeAndMissingGrant() {
        val unsafe = Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_STREAM, Uri.parse("file:///sample"))
        assertTrue(runCatching { Share.from(unsafe) }.isFailure)
        val noGrant = Share(null, listOf(Uri.parse("content://org.recall.probe.fixtures/note.txt")), "text/plain")
        Library(app).use { db ->
            val event = id()
            val error = runCatching { db.save(event, noGrant) }.exceptionOrNull()
            assertTrue(error.toString(), error is SecurityException)
            assertNull(db.read(event))
        }
    }

    @Test fun authenticatedPayloadAndNonExportableKey() {
        val event = id()
        val sealed = Vault.seal(event, JSONObject().put("value", "sample"), true)
        assertNull(Vault.key(false).encoded)
        assertEquals("sample", Vault.open(event, sealed).getString("value"))
        fun rejects(id: String) {
            val error = runCatching { Vault.open(id, sealed) }.exceptionOrNull()
            assertTrue(error.toString(), error is GeneralSecurityException)
        }
        rejects(id())
        sealed[sealed.lastIndex] = (sealed.last().toInt() xor 1).toByte()
        rejects(event)
    }

    @Test fun rollbackAfterInsert() {
        Library(app).use { db ->
            val sql = db.writableDatabase
            sql.execSQL("CREATE TEMP TRIGGER abort_save AFTER INSERT ON captures BEGIN SELECT RAISE(ABORT,'fixture'); END")
            val event = id()
            assertTrue(runCatching { db.save(event, text) }.isFailure)
            assertNull(db.read(event))
            sql.execSQL("DROP TRIGGER abort_save")
            db.save(event, text)
            assertTrue(event in db.events(true))
        }
    }

    @Test fun repeatedTextTiming() {
        Library(app).use { db ->
            val samples = List(11) {
                val event = id()
                val start = System.nanoTime()
                db.save(event, text)
                (System.nanoTime() - start) / 1000
            }.sorted()
            android.util.Log.i("RCL0", "11 link commits in microseconds $samples")
        }
    }

    @Test fun interruptedTransaction() {
        assumeTrue(mode == "kill")
        val sql = Library(app).writableDatabase
        sql.beginTransaction()
        sql.execSQL("INSERT INTO captures VALUES ('interrupted', zeroblob(600000), 1)")
        Process.killProcess(Process.myPid())
    }

    @Test fun postRestart() {
        assumeTrue(mode == "verify")
        Library(app).use { db ->
            assertFalse("interrupted" in db.events())
            val rows = db.events().map { db.read(it)!! }
            assertTrue(rows.any { it.optString("text") == "https://example.invalid/share" && it.getString("kind") == "link" })
            val pair = rows.last { it.getJSONArray("assets").length() == 2 }.getJSONArray("assets")
            fun bytes(i: Int) = Base64.decode(pair.getJSONObject(i).getString("bytes"), Base64.DEFAULT)
            assertEquals("rcl0 synthetic file", String(bytes(1)))
            assertEquals("image/png", pair.getJSONObject(0).getString("mime"))
            assertEquals(2, android.graphics.BitmapFactory.decodeByteArray(bytes(0), 0, bytes(0).size).width)
            val single = rows.last { it.getJSONArray("assets").length() == 1 }.getJSONArray("assets")
            assertEquals(pair.getJSONObject(0).getString("bytes"), single.getJSONObject(0).getString("bytes"))
            assertTrue(rows.any { it.optString("text") == "cold-note" })
        }
    }
}
