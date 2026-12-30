package org.recall.probe

import org.junit.Assert.*
import org.junit.Test

class LimitsTest {
    @Test fun boundaryPreservesAllBytes() {
        val data = ByteArray(MAX_BYTES) { it.toByte() }
        assertArrayEquals(data, data.inputStream().boundedCopy(MAX_BYTES))
    }

    @Test fun rejectsAggregateOverflow() {
        assertThrows(IllegalArgumentException::class.java) {
            ByteArray(513).inputStream().boundedCopy(512)
        }
    }

    @Test fun rejectsEmptyStream() {
        assertThrows(IllegalArgumentException::class.java) {
            ByteArray(0).inputStream().boundedCopy(MAX_BYTES)
        }
    }
}
