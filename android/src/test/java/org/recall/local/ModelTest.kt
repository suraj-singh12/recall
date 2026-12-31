package org.recall.local

import org.junit.Assert.*
import org.junit.Test
import java.time.ZonedDateTime

class ModelTest {
    private val lib = Library()
    private val note = Original("Note", "text/plain", "Android", "Note", "Café 東京".toByteArray())
    private val event = lib.prepare(listOf(note), null).single()

    @Test fun replayAndDeliberateRepeat() {
        val first = lib.append(listOf(event))
        assertEquals(first, first.append(listOf(event)))
        assertEquals(2, first.append(lib.prepare(listOf(note), null)).events.size)
        for (wrong in listOf(event.copy(source = "changed"), event.copy(account = uuid()),
            event.copy(device = uuid()), event.copy(target = uuid()))) {
            assertThrows(IllegalArgumentException::class.java) { first.append(listOf(wrong)) }
        }
    }

    @Test fun timeAndGrouping() {
        val now = ZonedDateTime.parse("2026-01-01T00:15:20+05:30")
        val pair = lib.prepare(listOf(note, note), null, now)
        assertEquals("2025-12-31T18:45:20Z", pair.first().at)
        assertEquals("2026-01-01", pair.last().day)
        assertEquals("00:15", pair.last().time)
        assertEquals(pair.first().id, pair.last().target)
        val first = lib.append(pair)
        for (bad in listOf(lib.prepare(listOf(note), pair.first().id, now.plusDays(1)),
            lib.prepare(listOf(note), pair.last().id, now))) {
            assertThrows(IllegalArgumentException::class.java) { first.append(bad) }
        }
    }

    @Test fun normalizedSearch() {
        for (key in listOf("CAFE\u0301", "東京", "android", "text/plain", event.day, event.device)) {
            assertTrue(event.matches(key))
        }
        assertFalse(event.matches("absent"))
    }

    @Test fun validateBeforeImport() {
        assertThrows(IllegalArgumentException::class.java) { lib.append(listOf(event, event), false) }
        assertThrows(IllegalArgumentException::class.java) { lib.append(listOf(event.copy(hash = "bad"))) }
        assertThrows(IllegalArgumentException::class.java) { lib.append(listOf(event.copy(time = "25:45"))) }
    }

    @Test fun limits() {
        assertArrayEquals(note.bytes, note.bytes.inputStream().bounded(note.bytes.size))
        assertThrows(IllegalArgumentException::class.java) { note.bytes.inputStream().bounded(1) }
        assertThrows(IllegalArgumentException::class.java) { byteArrayOf().inputStream().bounded(8) }
    }
}
