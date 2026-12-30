package org.recall.probe

import android.content.Intent
import android.net.Uri
import android.os.Process
import android.util.Base64
import androidx.test.platform.app.InstrumentationRegistry
import android.util.Log
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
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
            val before = db.read(event)!!.toString()
            db.save(event, text)
            assertEquals(before, db.read(event)!!.toString())
            assertEquals(ACCOUNT, db.read(event)!!.getString("account"))
            assertEquals(db.destination(), db.read(event)!!.getString("device"))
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
        sql.execSQL("INSERT INTO captures(event,payload,body) VALUES ('interrupted',zeroblob(600000),'uncommittedtoken')")
        Log.i("RCL0", "killing after insert in open transaction")
        Process.killProcess(Process.myPid())
    }

    @Test fun postRestart() {
        assumeTrue(mode == "verify" || mode == "drained")
        Library(app).use { db ->
            assertFalse("interrupted" in db.events())
            assertEquals(0, db.writableDatabase.hits("uncommittedtoken"))
            assertEquals(1, db.writableDatabase.hits("東京"))
            assertEquals(1, db.writableDatabase.hits("café"))
            Log.i("RCL0", "counts=${db.events().size} pending=${db.events(true).size}")
            assertEquals(4, db.events().size)
            assertEquals(if (mode == "verify") 4 else 0, db.events(true).size)
            inspectCanaries(app, db)
            val destination = db.destination()
            val rows = db.events().map { event ->
                val record = db.read(event)!!
                assertEquals(event, record.getString("eventId"))
                assertEquals(destination, record.getString("device"))
                assertEquals(ACCOUNT, record.getString("account"))
                record
            }
            assertTrue(rows.any { it.optString("text") == "https://example.invalid/share" && it.getString("kind") == "link" })
            val pair = rows.last { it.getJSONArray("assets").length() == 2 }.getJSONArray("assets")
            fun bytes(i: Int) = Base64.decode(pair.getJSONObject(i).getString("bytes"), Base64.DEFAULT)
            assertEquals("rcl0 synthetic file", String(bytes(1)))
            assertEquals("image/png", pair.getJSONObject(0).getString("mime"))
            assertEquals(2, android.graphics.BitmapFactory.decodeByteArray(bytes(0), 0, bytes(0).size).width)
            val single = rows.last { it.getJSONArray("assets").length() == 1 }.getJSONArray("assets")
            assertEquals(pair.getJSONObject(0).getString("bytes"), single.getJSONObject(0).getString("bytes"))
            assertTrue(rows.any { it.optString("text") == "cold-note café 東京" })
        }
    }
}
