package org.recall.probe

import java.io.ByteArrayOutputStream
import java.io.InputStream

const val MAX_FILES = 8
const val MAX_BYTES = 512 * 1024

// Stay below CursorWindow even with Base64, metadata and encryption overhead.
fun InputStream.boundedCopy(remaining: Int): ByteArray {
    val output = ByteArrayOutputStream()
    val buffer = ByteArray(8192)
    while (true) {
        val size = read(buffer)
        if (size < 0) break
        require(size > 0 && output.size() + size <= remaining)
        output.write(buffer, 0, size)
    }
    require(output.size() > 0)
    return output.toByteArray()
}
