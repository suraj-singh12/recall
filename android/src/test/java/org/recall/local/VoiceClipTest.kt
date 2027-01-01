package org.recall.local

import java.nio.ByteBuffer
import java.nio.ByteOrder
import org.junit.Assert.*
import org.junit.Test

class VoiceClipTest {
    @Test fun recordedSamplesSurviveAppendAndRetry() {
        val lib = Library()
        val root = lib.prepare(listOf(voiceClip(byteArrayOf(0, 0))), null)
        val samples = byteArrayOf(1, 2, 3, 4)
        val batch = lib.prepare(listOf(voiceClip(samples)), root.single().id)
        val saved = lib.append(root).append(batch).append(batch)
        assertEquals(2, saved.events.size)
        val event = saved.events.last()
        assertEquals("Voice", event.kind)
        assertEquals(root.single().id, event.target)
        val bytes = decode(event.data)
        val header = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
        assertEquals("RIFF", String(bytes, 0, 4))
        assertEquals(bytes.size - 8, header.getInt(4))
        assertEquals("WAVEfmt ", String(bytes, 8, 8))
        assertEquals(16000, header.getInt(24))
        assertEquals(32000, header.getInt(28))
        assertEquals(samples.size, header.getInt(40))
        assertArrayEquals(samples, bytes.copyOfRange(44, bytes.size))
    }

    @Test fun boundedCompleteFramesOnly() {
        assertTrue(voiceClip(ByteArray(MAX_PCM)).bytes.size <= ORIGINAL_LIMIT)
        for (length in listOf(0, 3, MAX_PCM + 2)) {
            assertThrows(IllegalArgumentException::class.java) { voiceClip(ByteArray(length)) }
        }
    }
}
