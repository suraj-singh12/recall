package org.recall.local

import android.content.ContentResolver
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns

@Suppress("DEPRECATION")
fun streams(intent: Intent): List<Uri> {
    val uris = when {
        intent.hasExtra(Intent.EXTRA_STREAM) && intent.action == Intent.ACTION_SEND_MULTIPLE ->
            requireNotNull(intent.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM))
        intent.hasExtra(Intent.EXTRA_STREAM) ->
            listOf(requireNotNull(intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)))
        intent.data != null -> listOf(requireNotNull(intent.data))
        else -> intent.clipData?.let { clip ->
            (0 until clip.itemCount).mapNotNull { clip.getItemAt(it).uri }
        }.orEmpty()
    }
    require(uris.size <= 8 && uris.all { it.scheme == "content" })
    return uris
}

fun originals(resolver: ContentResolver, text: String, files: List<Uri>, shared: Boolean, voice: Original? = null): List<Original> {
    val result = mutableListOf<Original>()
    if (text.isNotBlank()) {
        val kind = if (Regex("https?://\\S+", RegexOption.IGNORE_CASE).matches(text)) "Link" else "Note"
        val bytes = text.encodeToByteArray(throwOnInvalidSequence = true)
        require(bytes.size <= 32768)
        result.add(Original("capture.txt", "text/plain", if (shared) "Android Share" else "Android input", kind, bytes))
    }
    var remaining = attachmentBudget(files.size, voice)
    for (uri in files) {
        require(uri.scheme == "content")
        var name = uri.lastPathSegment ?: "Attachment"
        var size: Long? = null
        val columns = arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)
        resolver.query(uri, columns, null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                val label = cursor.getColumnIndex(columns[0])
                val length = cursor.getColumnIndex(columns[1])
                if (label >= 0 && !cursor.isNull(label)) name = cursor.getString(label)
                if (length >= 0 && !cursor.isNull(length)) size = cursor.getLong(length)
            }
        }
        val mime = resolver.getType(uri) ?: "application/octet-stream"
        val bytes = requireNotNull(resolver.openInputStream(uri)).use { it.bounded(minOf(remaining, ORIGINAL_LIMIT)) }
        require(size == null || size == bytes.size.toLong())
        remaining -= bytes.size
        val kind = when {
            mime.startsWith("image/") -> "Photo"
            mime.startsWith("audio/") -> "Voice"
            else -> "File"
        }
        val method = if (shared) "Android Share" else "Android Files"
        result.add(Original(name, mime, "$method · $uri", kind, bytes))
    }
    if (voice != null) result.add(voice)
    return result
}
