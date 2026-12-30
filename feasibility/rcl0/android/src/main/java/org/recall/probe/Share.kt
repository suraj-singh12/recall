package org.recall.probe

import android.content.ContentResolver
import android.content.Intent
import android.net.Uri
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest
import java.time.ZonedDateTime
import java.util.UUID

data class Share(val text: String?, val files: List<Uri>, val type: String) {
    init {
        require(!text.isNullOrBlank() || files.isNotEmpty())
        require(text == null || text.toByteArray().size <= 32768)
        require(files.size <= MAX_FILES && type.length <= 256)
        require(files.all { it.scheme == "content" && !it.authority.isNullOrBlank() && it.toString().length <= 4096 })
    }

    fun capture(resolver: ContentResolver, event: String, device: String): JSONObject {
        val assets = JSONArray()
        var remaining = MAX_BYTES
        for (uri in files) {
            val mime = resolver.getType(uri) ?: type
            require(mime.length <= 256)
            val bytes = requireNotNull(resolver.openInputStream(uri)).use { it.boundedCopy(remaining) }
            remaining -= bytes.size
            val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
            assets.put(JSONObject()
                .put("id", UUID.randomUUID().toString())
                .put("uri", uri.toString())
                .put("mime", mime)
                .put("sha256", Base64.encodeToString(digest, Base64.NO_WRAP))
                .put("bytes", Base64.encodeToString(bytes, Base64.NO_WRAP)))
        }
        val now = ZonedDateTime.now()
        val kind = when {
            files.isNotEmpty() -> "attachments"
            Uri.parse(text!!).scheme?.lowercase() in listOf("http", "https") -> "link"
            else -> "text"
        }
        return JSONObject()
            .put("version", 1)
            .put("account", ACCOUNT)
            .put("device", device)
            .put("eventId", event)
            .put("captureId", event)
            .put("memoryId", UUID.randomUUID().toString())
            .put("day", now.toLocalDate().toString())
            .put("savedAt", now.toString())
            .put("zone", now.zone.id)
            .put("source", "android-share")
            .put("kind", kind)
            .put("text", text)
            .put("assets", assets)
    }

    companion object {
        @Suppress("DEPRECATION")
        fun from(intent: Intent): Share {
            val multiple = intent.action == Intent.ACTION_SEND_MULTIPLE
            require(multiple || intent.action == Intent.ACTION_SEND)
            val files = when {
                intent.hasExtra(Intent.EXTRA_STREAM) && multiple ->
                    requireNotNull(intent.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM))
                intent.hasExtra(Intent.EXTRA_STREAM) ->
                    listOf(requireNotNull(intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)))
                else -> intent.clipData?.let { clip ->
                    (0 until clip.itemCount).mapNotNull { clip.getItemAt(it).uri }
                }.orEmpty()
            }
            require(multiple || files.size <= 1)
            val text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString()
            return Share(text, files, intent.type ?: "*/*")
        }
    }
}
