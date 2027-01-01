package org.recall.local

import org.junit.Assert.*
import org.junit.Test
import java.time.ZonedDateTime

class ModelTest {
    private val lib = Library()
    private val note = Original("Note", "text/plain", "Android", "Note", "Café 東京".toByteArray())
    private val event = lib.prepare(listOf(note), null).single()

    @Test fun deletionRequiresFullUnfilteredGroupAndPreservesOtherEvents() {
        val child = event.copy(id = uuid(), target = event.id, device = uuid())
        val unrelated = event.copy(id = uuid())
        val before = lib.append(listOf(event, unrelated, child), local = false)
        for (invalid in listOf(listOf(event), listOf(child), listOf(event, child.copy(name = "changed")))) {
            assertThrows(IllegalArgumentException::class.java) { before.deleteMemory(event.id, invalid) }
        }
        assertThrows(IllegalArgumentException::class.java) { before.deleteMemory(child.id, emptyList()) }
        val after = before.deleteMemory(event.id, listOf(event, child))
        assertEquals(lib.copy(events = listOf(unrelated)), after)
        assertArrayEquals(decode(unrelated.data), decode(after.events.single().data))
        assertEquals(3, before.events.size)
        assertNull(after.currentOriginal(child))
        assertNull(before.currentOriginal(child.copy(name = "changed")))
        assertArrayEquals(decode(unrelated.data), after.currentOriginal(unrelated))
    }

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

    @Test fun searchOrderUsesActualLatestMatchAndInstantPrecision() {
        val now = ZonedDateTime.parse("2026-01-01T10:00:00Z")
        val old = lib.prepare(listOf(note), null, now.minusDays(1)).single().copy(id = "old")
        val root = lib.prepare(listOf(note), null, now).single().copy(id = "root")
        val middle = lib.prepare(listOf(note), null, now.plusNanos(100)).single().copy(id = "middle")
        val newest = lib.prepare(listOf(note), root.id, now.plusNanos(200)).single().copy(id = "a")
        val equal = lib.prepare(listOf(note), null, now.plusNanos(200)).single().copy(id = "b")
        val candidates = listOf(old, root, middle, equal, newest)
        val search = orderCaptures(candidates.filter { it.matches("東京") }, true)
        assertEquals(listOf(newest, equal, middle, root, old), search)
        assertEquals(listOf(newest, equal, middle, old), search.groupBy { it.group }.values.map { it.first() })
        assertEquals(listOf(root, middle, equal, newest), orderCaptures(candidates.filter { it.day == root.day }, false))
    }

    @Test fun staleDestinationRefusesBeforePreparationAndFrozenBatchRetries() {
        val now = ZonedDateTime.parse("2026-01-01T23:59:59Z")
        val root = lib.prepare(listOf(note), null, now).single()
        val saved = lib.append(listOf(root))
        assertEquals(listOf(root), saved.captureRoots(root.day))
        assertTrue(saved.canCaptureTo(root.id, root.day))
        assertFalse(saved.canCaptureTo(root.id, now.plusSeconds(2).toLocalDate().toString()))
        assertTrue(saved.canCaptureTo(null, now.plusSeconds(2).toLocalDate().toString()))
        val prepared = saved.prepare(listOf(note, note), root.id, now)
        assertTrue(prepared.all { it.target == root.id && it.day == root.day && it.at == root.at })
        val committed = saved.append(prepared)
        assertEquals(committed, committed.append(prepared))
    }

    @Test fun limits() {
        assertArrayEquals(note.bytes, note.bytes.inputStream().bounded(note.bytes.size))
        assertThrows(IllegalArgumentException::class.java) { note.bytes.inputStream().bounded(1) }
        assertThrows(IllegalArgumentException::class.java) { byteArrayOf().inputStream().bounded(8) }
    }
}
