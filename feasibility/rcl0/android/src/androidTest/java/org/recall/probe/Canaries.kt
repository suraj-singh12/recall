package org.recall.probe

import android.content.Context
import android.util.Base64
import android.util.Log
import java.io.File

// Only use with disposable synthetic fixtures. Never print matching data or log lines.
fun inspectCanaries(app: Context, library: Library) {
    val needles = mutableListOf(ACCOUNT, "cold-note café", "synthetic file", "cmNsMCBzeW50aGV0aWMgZmlsZQ==")
    val binary = mutableListOf<String>()
    for (event in library.events()) {
        val record = library.read(event)!!
        needles.addAll(listOf(event, record.getString("device"), record.getString("memoryId")))
        if (record.has("text")) needles.add(record.getString("text"))
        val assets = record.getJSONArray("assets")
        for (index in 0 until assets.length()) {
            val asset = assets.getJSONObject(index)
            val encoded = asset.getString("bytes")
            needles.addAll(listOf(encoded, asset.getString("id"), asset.getString("sha256")))
            binary.add(String(Base64.decode(encoded, Base64.DEFAULT), Charsets.ISO_8859_1))
        }
    }
    val patterns = needles.flatMap { value ->
        listOf(Charsets.UTF_8, Charsets.UTF_16LE).map { String(value.toByteArray(it), Charsets.ISO_8859_1) }
    } + binary
    fun scan(bytes: ByteArray, label: String) {
        val raw = String(bytes, Charsets.ISO_8859_1)
        check(patterns.none { raw.contains(it) }) { "Canary found in $label" }
    }
    val directories = listOf(app.getDatabasePath("library.db").parentFile!!,
        app.noBackupFilesDir, File(app.dataDir, "shared_prefs"))
    for (dir in directories) {
        val files = dir.listFiles().orEmpty().filter { it.isFile }
        for (file in files) scan(file.readBytes(), file.name)
        Log.i("RCL0", "scanned ${dir.name}: ${files.map { it.name }}")
    }
    val logs = ProcessBuilder("logcat", "-d", "-t", "2000").start()
    val bytes = logs.inputStream.use { it.readBytes() }
    check(logs.waitFor() == 0 && bytes.isNotEmpty())
    scan(bytes, "app logs")
    Log.i("RCL0", "checked ${needles.size} markers and ${bytes.size} log bytes")
}
