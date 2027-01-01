package org.recall.local

import android.content.ContextWrapper
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Test
import java.io.File

/** Compile only in a disposable Android trial checkout; never run with personal data. */
class BackupLimitConformanceTest {
    @Test fun unsupportedOriginalRefusesAtomicallyThenCompatibleRestoreSucceeds() {
        val runner = InstrumentationRegistry.getInstrumentation()
        val app = runner.targetContext
        val password = "Recall synthetic conformance only".toCharArray()
        val dir = File(app.cacheDir, uuid()).apply { check(mkdirs()) }
        val scope = object : ContextWrapper(app) {
            override fun getDatabasePath(name: String) = File(dir, name)
            override fun getNoBackupFilesDir() = dir
        }
        fun fixture(name: String) = runner.context.assets.open("rcl1-conformance/$name.enc").use { it.readBytes() }
        try {
            val store = Store(scope)
            val before = store.read()
            assertTrue(before.events.isEmpty())
            var wrote = false
            val oversized = fixture("oversized")
            assertThrows(IllegalArgumentException::class.java) {
                store.restore(oversized, password) { wrote = true }
            }
            assertFalse("Unsupported backup reached write stage", wrote)
            assertEquals(before, Store(scope).read())
            assertTrue(Store(scope).read().events.isEmpty())
            val good = fixture("compatible")
            val expected = Exchange.open(good, password)
            assertEquals(2, expected.events.size)
            assertEquals("Café 東京", expected.events[0].content)
            assertEquals(expected.events[0].id, expected.events[1].target)
            assertArrayEquals(ByteArray(4096) { (it % 251).toByte() }, decode(expected.events[1].data))
            val restored = Store(scope).restore(good, password)
            assertEquals(expected.copy(device = before.device), restored)
            assertEquals(restored, Store(scope).read())
            val note = Original("retry.txt", "text/plain", "Synthetic qualification", "Note", "retry".toByteArray())
            val attempt = restored.prepare(listOf(note), null)
            val committed = Store(scope).commit(attempt)
            assertEquals(committed, Store(scope).commit(attempt))
            assertEquals(3, committed.events.size)
            assertEquals(committed, Exchange.open(Exchange.seal(committed, password), password))
            assertThrows(IllegalArgumentException::class.java) { Store(scope).restore(good, password) }
            assertEquals(committed, Store(scope).read())
        } finally {
            password.fill('\u0000')
            dir.deleteRecursively()
        }
    }
}
