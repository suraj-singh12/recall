package org.recall.local

import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.security.MessageDigest
import java.text.Normalizer
import java.time.*
import java.time.temporal.ChronoUnit
import java.util.Base64
import java.util.UUID

const val MiB = 1024 * 1024
const val LIBRARY_LIMIT = 6 * MiB
const val ORIGINAL_LIMIT = 2 * MiB
const val MAX_EVENTS = 500
fun uuid() = UUID.randomUUID().toString()
fun encode(bytes: ByteArray): String = Base64.getEncoder().encodeToString(bytes)
fun decode(text: String): ByteArray = Base64.getDecoder().decode(text).also { require(encode(it) == text) }
fun sha(bytes: ByteArray) = MessageDigest.getInstance("SHA-256").digest(bytes)
    .joinToString("") { "%02x".format(it) }

fun InputStream.bounded(limit: Int): ByteArray {
    val out = ByteArrayOutputStream()
    val buffer = ByteArray(16384)
    while (true) {
        val count = read(buffer)
        if (count == -1) break
        require(count > 0 && count <= limit - out.size()) { "File too large or unreadable" }
        out.write(buffer, 0, count)
    }
    require(out.size() > 0)
    return out.toByteArray()
}

data class Original(val name: String, val mime: String, val source: String, val kind: String, val bytes: ByteArray)

data class Event(
    val id: String, val account: String, val device: String, val target: String?,
    val at: String, val day: String, val time: String, val name: String, val mime: String,
    val source: String, val kind: String, val hash: String, val data: String
) {
    val group get() = target ?: id
    val content by lazy {
        if (kind == "Note" || kind == "Link") decode(data).decodeToString(throwOnInvalidSequence = true) else name
    }

    fun matches(query: String): Boolean {
        fun normalize(value: String) = Normalizer.normalize(value, Normalizer.Form.NFC).lowercase()
        return normalize(listOf(content, day, time, kind, source, device, name, mime).joinToString(" "))
            .contains(normalize(query.trim()))
    }

    fun validate() {
        require(id.isNotBlank() && device.isNotBlank() && kind in listOf("Note", "Link", "File", "Photo", "Voice"))
        require(day.length == 10 && time.matches(Regex("(?:[01][0-9]|2[0-3]):[0-5][0-9]")))
        LocalDate.parse(day)
        Instant.parse(at)
        val bytes = decode(data)
        require(bytes.size in 1..ORIGINAL_LIMIT && sha(bytes) == hash)
        if (kind == "Note" || kind == "Link") require(content.isNotEmpty())
    }
}

// Search filters actual matching captures before ordering and grouping. Today remains chronological.
fun orderCaptures(events: List<Event>, searching: Boolean): List<Event> =
    if (searching) events.sortedWith(compareByDescending<Event> { Instant.parse(it.at) }.thenBy { it.id })
    else events.sortedBy { Instant.parse(it.at) }

data class Library(val account: String = uuid(), val device: String = uuid(), val events: List<Event> = emptyList()) {
    fun captureRoots(day: String): List<Event> = events.filter { it.target == null && it.day == day }

    fun canCaptureTo(target: String?, day: String): Boolean =
        target == null || captureRoots(day).any { it.id == target }

    fun currentOriginal(selected: Event): ByteArray? =
        events.firstOrNull { it == selected }?.let { decode(it.data) }

    fun deleteMemory(root: String, confirmed: List<Event>): Library {
        val current = events.filter { it.group == root }
        require(current.any { it.id == root && it.target == null } && current == confirmed)
        return copy(events = events.filterNot { it.group == root })
    }

    fun append(batch: List<Event>, local: Boolean = true): Library {
        val indexed = events.associateByTo(linkedMapOf()) { it.id }
        for (event in batch) {
            require(event.account == account && (!local || event.device == device))
            val prior = indexed[event.id]
            if (prior != null) {
                require(local && prior == event) { "Conflicting retry" }
                continue
            }
            event.validate()
            if (event.target != null) {
                val root = requireNotNull(indexed[event.target])
                require(root.target == null && root.day == event.day)
            }
            indexed[event.id] = event
            require(indexed.size <= MAX_EVENTS)
        }
        return copy(events = indexed.values.toList())
    }

    fun prepare(originals: List<Original>, target: String?, now: ZonedDateTime = ZonedDateTime.now()): List<Event> {
        require(originals.isNotEmpty())
        val root = target ?: uuid()
        return originals.mapIndexed { index, original ->
            val first = index == 0 && target == null
            Event(if (first) root else uuid(), account, device, if (first) null else root,
                now.toInstant().toString(), now.toLocalDate().toString(),
                now.toLocalTime().truncatedTo(ChronoUnit.MINUTES).toString(),
                original.name, original.mime, original.source, original.kind,
                sha(original.bytes), encode(original.bytes))
        }
    }
}
