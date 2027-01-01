package org.recall.local

import android.content.ContextWrapper
import android.os.Process
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import java.io.File

class RecoveryTest {
    private val runner = InstrumentationRegistry.getInstrumentation()
    private val app = runner.targetContext
    private val mode = InstrumentationRegistry.getArguments().getString("mode")
    private val store = Store(app)
    private val password get() = File(app.filesDir, "test-password").readText().toCharArray()
    private val box get() = File(app.filesDir, "input.enc").readBytes()

    @Test fun isolationAndRetry() {
        val dir = File(app.cacheDir, uuid()).apply { mkdirs() }
        val scope = object : ContextWrapper(app) {
            override fun getDatabasePath(name: String) = File(dir, name)
            override fun getNoBackupFilesDir() = dir
        }
        try {
            val local = Store(scope)
            val before = local.read()
            val lib = Library()
            val original = Original("fixture", "text/plain", "Android", "Note", "résumé 東京".toByteArray())
            val saved = lib.append(lib.prepare(listOf(original), null))
            val key = uuid().toCharArray()
            val encrypted = Exchange.seal(saved, key)
            val wrong = uuid().toCharArray()
            val damaged = encrypted.copyOf()
            val index = String(damaged).indexOf("\"cipher\":\"") + 10
            damaged[index] = (if (damaged[index] == 65.toByte()) 66 else 65).toByte()
            assertThrows(Exception::class.java) { local.restore(encrypted, wrong) }
            assertThrows(Exception::class.java) { local.restore(damaged, key) }
            assertEquals(before, local.read())
            assertThrows(IllegalStateException::class.java) { local.restore(encrypted, key) { error("abort") } }
            assertEquals(before, local.read())
            val restored = local.restore(encrypted, key)
            assertEquals(saved.copy(device = before.device), restored)
            val attempt = restored.prepare(listOf(original), restored.events.first().id)
            val committed = local.commit(attempt)
            assertEquals(committed, local.commit(attempt))
            assertThrows(IllegalArgumentException::class.java) { local.restore(encrypted, key) }
            assertEquals(committed, local.read())
            val root = restored.events.single().id
            assertThrows(IllegalArgumentException::class.java) { local.deleteMemory(root, restored.events) }
            assertThrows(IllegalStateException::class.java) {
                local.deleteMemory(root, committed.events) { error("abort deletion") }
            }
            assertEquals(committed, local.read())
            val unrelated = committed.prepare(listOf(original), null)
            local.commit(unrelated)
            local.deleteMemory(root, committed.events)
            assertEquals(committed.copy(events = unrelated), local.read())
            val file = scope.getDatabasePath("library.db")
            val db = file.readBytes()
            val isolated = File(dir, "isolated")
            assertTrue(file.renameTo(isolated))
            assertThrows(IllegalStateException::class.java) { local.read() }
            assertFalse(file.exists())
            assertTrue(isolated.renameTo(file))
            for (marker in listOf(saved.account, restored.device, attempt.first().id, original.source, "résumé")) {
                assertFalse(String(db).contains(marker))
            }
            val envelope = Vault.envelope(scope).baseFile
            assertTrue(envelope.delete())
            assertThrows(IllegalStateException::class.java) { local.read() }
            assertArrayEquals(db, scope.getDatabasePath("library.db").readBytes())
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test fun exchange() {
        assumeTrue(mode != null)
        val current = store.read()
        val checkpoint = File(app.filesDir, "before")
        when (mode) {
            "interrupt" -> {
                assertTrue(current.events.isEmpty())
                checkpoint.writeText(sha(Exchange.serialize(current)))
                store.restore(box, password) {
                    File(app.filesDir, "in-transaction").writeText("written")
                    Process.killProcess(Process.myPid())
                }
                fail("Process survived")
            }
            "import" -> {
                assertTrue(File(app.filesDir, "in-transaction").exists())
                assertEquals(checkpoint.readText(), sha(Exchange.serialize(current)))
                val imported = store.restore(box, password)
                assertEquals(current.device, imported.device)
                val note = Original("android.txt", "text/plain", "Android input", "Note", "Android résumé".toByteArray())
                val batch = imported.prepare(listOf(note), null)
                store.commit(batch)
                store.commit(batch)
                File(app.filesDir, "output.enc").writeBytes(Exchange.seal(store.read(), password))
            }
            "verify" -> {
                assertEquals(4, current.events.size)
                val image = current.events.single { it.kind == "Photo" }
                assertTrue(image.source.contains("square.png"))
                val png = java.io.ByteArrayOutputStream()
                android.graphics.Bitmap.createBitmap(2, 2, android.graphics.Bitmap.Config.ARGB_8888)
                    .compress(android.graphics.Bitmap.CompressFormat.PNG, 100, png)
                assertArrayEquals(png.toByteArray(), decode(image.data))
                assertEquals("rcl0 synthetic file", String(decode(current.events.single { it.kind == "File" }.data)))
                assertEquals(image.id, current.events.single { it.kind == "File" }.target)
                assertTrue(current.events.any { it.matches("CAFÉ 東京") })
                assertTrue(current.events.any { it.kind == "Link" })
                assertEquals(2, current.events.map { it.group }.distinct().size)
            }
            else -> fail("Unknown scenario")
        }
    }
}
