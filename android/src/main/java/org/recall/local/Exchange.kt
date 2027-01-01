package org.recall.local

import android.util.JsonReader
import android.util.JsonToken
import org.json.JSONArray
import org.json.JSONObject
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

// The app/library.mjs v1 wire format. Reject extensions rather than silently dropping fields.
object Exchange {
    private val random = SecureRandom()
    private val fields = listOf("id", "account", "device", "target", "at", "day", "time",
        "name", "mime", "source", "kind", "hash", "data")

    fun serialize(lib: Library): ByteArray {
        val rows = JSONArray()
        for (e in lib.events) {
            val values = listOf(e.id, e.account, e.device, e.target, e.at, e.day, e.time, e.name,
                e.mime, e.source, e.kind, e.hash, e.data)
            val row = JSONObject()
            fields.zip(values).forEach { (key, value) -> row.put(key, value ?: JSONObject.NULL) }
            rows.put(row)
        }
        val bytes = JSONObject().put("account", lib.account).put("device", lib.device)
            .put("events", rows).toString().encodeToByteArray()
        require(bytes.size <= LIBRARY_LIMIT)
        return bytes
    }

    private fun JsonReader.obj(names: List<String>, read: (String) -> Unit) {
        val remaining = names.toMutableSet()
        beginObject()
        while (hasNext()) {
            val key = nextName()
            require(remaining.remove(key))
            read(key)
        }
        endObject()
        require(remaining.isEmpty())
    }

    private fun JsonReader.string(): String {
        require(peek() == JsonToken.STRING)
        return nextString().also { it.encodeToByteArray(throwOnInvalidSequence = true) }
    }

    private fun JsonReader.event(): Event {
        val values = mutableMapOf<String, String>()
        obj(fields) { key ->
            if (key == "target" && peek() == JsonToken.NULL) nextNull() else values[key] = string()
        }
        fun value(key: String) = values.getValue(key)
        return Event(value("id"), value("account"), value("device"), values["target"],
            value("at"), value("day"), value("time"), value("name"), value("mime"),
            value("source"), value("kind"), value("hash"), value("data"))
    }

    fun parse(bytes: ByteArray): Library {
        require(bytes.size <= LIBRARY_LIMIT)
        val rows = mutableListOf<Event>()
        var account = ""
        var device = ""
        JsonReader(bytes.decodeToString(throwOnInvalidSequence = true).reader()).use { reader ->
            reader.obj(listOf("account", "device", "events")) {
                when (it) {
                    "account" -> account = reader.string()
                    "device" -> device = reader.string()
                    "events" -> {
                        reader.beginArray()
                        while (reader.hasNext()) {
                            require(rows.size < MAX_EVENTS)
                            rows.add(reader.event())
                        }
                        reader.endArray()
                    }
                }
            }
            require(reader.peek() == JsonToken.END_DOCUMENT)
        }
        require(account.isNotBlank() && device.isNotBlank())
        return Library(account, device).append(rows, local = false)
    }

    private fun crypt(mode: Int, password: CharArray, salt: ByteArray, iv: ByteArray, bytes: ByteArray): ByteArray {
        require(password.isNotEmpty() && salt.size == 16 && iv.size == 12)
        val spec = PBEKeySpec(password, salt, 600000, 256)
        val key = try {
            SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        } finally {
            spec.clearPassword()
        }
        return try {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(mode, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv))
            cipher.updateAAD("Recall.local.v1".encodeToByteArray())
            cipher.doFinal(bytes)
        } finally {
            key.fill(0)
        }
    }

    fun seal(lib: Library, password: CharArray): ByteArray {
        require(password.size >= 12)
        val salt = ByteArray(16).also(random::nextBytes)
        val iv = ByteArray(12).also(random::nextBytes)
        val cipher = crypt(Cipher.ENCRYPT_MODE, password, salt, iv, serialize(lib))
        return JSONObject().put("version", 1).put("salt", encode(salt)).put("iv", encode(iv))
            .put("cipher", encode(cipher)).toString().encodeToByteArray()
    }

    fun open(box: ByteArray, password: CharArray): Library {
        val values = mutableMapOf<String, ByteArray>()
        JsonReader(box.decodeToString(throwOnInvalidSequence = true).reader()).use { reader ->
            reader.obj(listOf("version", "salt", "iv", "cipher")) { key ->
                if (key == "version") {
                    require(reader.peek() == JsonToken.NUMBER && reader.nextString() == "1")
                } else values[key] = decode(reader.string())
            }
            require(reader.peek() == JsonToken.END_DOCUMENT)
        }
        return parse(crypt(Cipher.DECRYPT_MODE, password, values.getValue("salt"),
            values.getValue("iv"), values.getValue("cipher")))
    }
}
