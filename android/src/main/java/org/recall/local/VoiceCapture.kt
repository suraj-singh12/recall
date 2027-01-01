package org.recall.local

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.widget.Toast
import kotlin.concurrent.thread

/** One explicit, foreground-only recording. No temporary file or background service. */
internal class VoiceCapture(private val activity: Activity, private val attach: (Original?) -> Unit) {
    private var dialog: AlertDialog? = null
    @Volatile private var recording = false
    private var discard = false

    fun stop() {
        recording = false
        dialog?.dismiss()
    }

    fun start() {
        if (dialog != null) return
        if (activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            attach(null)
            activity.requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 14)
            return
        }
        val channel = AudioFormat.CHANNEL_IN_MONO
        val format = AudioFormat.ENCODING_PCM_16BIT
        val input = try {
            val minimum = AudioRecord.getMinBufferSize(RATE, channel, format)
            require(minimum > 0)
            AudioRecord(MediaRecorder.AudioSource.MIC, RATE, channel, format, maxOf(minimum, 8192))
        } catch (_: Exception) {
            return unavailable()
        }
        discard = false
        recording = true
        dialog = AlertDialog.Builder(activity)
            .setTitle("Recording voice")
            .setMessage("Up to 60 seconds. Stop to attach, then save your memory.")
            .setPositiveButton("Stop") { _, _ -> stop() }
            .setNegativeButton("Discard") { _, _ -> discard = true; stop() }
            .setOnCancelListener { discard = true; stop() }
            .show()
        thread(name = "Recall voice") {
            val clip = runCatching {
                try {
                    input.startRecording()
                    check(input.recordingState == AudioRecord.RECORDSTATE_RECORDING)
                    val pcm = ByteArray(MAX_PCM)
                    var n = 0
                    while (recording && n < pcm.size) {
                        val read = input.read(pcm, n, minOf(2048, pcm.size - n))
                        check(read > 0)
                        n += read
                    }
                    voiceClip(pcm.copyOf(n))
                } finally {
                    input.release()
                }
            }
            activity.runOnUiThread {
                stop()
                dialog = null
                if (discard) attach(null) else clip.fold(attach) { unavailable() }
            }
        }
    }

    private fun unavailable() {
        attach(null)
        Toast.makeText(activity, "Microphone unavailable. Type a note or attach audio.", Toast.LENGTH_LONG).show()
    }
}
