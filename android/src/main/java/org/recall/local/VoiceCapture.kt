package org.recall.local

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.widget.Toast

// All recorder operations run on the activity thread. No asynchronous start,
// blocking read or recorder worker can outlive onPause.
internal class VoiceCapture(private val activity: Activity, private val attach: (Original?) -> Unit) {
    private val handler = Handler(Looper.getMainLooper())
    private var dialog: AlertDialog? = null
    private var input: AudioRecord? = null
    private val pcm = ByteArray(MAX_PCM)
    private var used = 0
    private var deadline = 0L
    private var finished = false

    private val poll = object : Runnable {
        override fun run() {
            val mic = input ?: return
            val count = try {
                mic.read(pcm, used, minOf(8192, pcm.size - used), AudioRecord.READ_NON_BLOCKING)
            } catch (_: RuntimeException) { -1 }
            if (count < 0) return unavailable()
            used += count
            if (used == pcm.size || SystemClock.elapsedRealtime() >= deadline) stop()
            else handler.postDelayed(this, 25)
        }
    }

    fun stop(keep: Boolean = true) {
        if (finished) return
        finished = true
        handler.removeCallbacks(poll)
        input?.let { mic ->
            input = null
            try {
                mic.stop()
            } catch (_: IllegalStateException) {
                // Initialization or start failed. Still release the native handle.
            } finally {
                mic.release()
            }
        }
        dialog?.dismiss()
        dialog = null
        attach(if (keep && used >= 2 && used % 2 == 0) voiceClip(pcm.copyOf(used)) else null)
    }

    fun start() {
        if (finished || input != null) return
        if (!activity.hasWindowFocus() || activity.isFinishing || activity.isDestroyed) return stop(false)
        if (activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            stop(false)
            activity.requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 14)
            return
        }
        val channel = AudioFormat.CHANNEL_IN_MONO
        val format = AudioFormat.ENCODING_PCM_16BIT
        try {
            val minimum = AudioRecord.getMinBufferSize(RATE, channel, format)
            require(minimum > 0)
            val mic = AudioRecord(MediaRecorder.AudioSource.MIC, RATE, channel, format, maxOf(minimum, 16384))
            input = mic
            mic.startRecording()
            check(mic.recordingState == AudioRecord.RECORDSTATE_RECORDING)
            deadline = SystemClock.elapsedRealtime() + 60000
            dialog = AlertDialog.Builder(activity)
                .setTitle("Recording voice")
                .setMessage("Up to 60 seconds. Stop to attach, then save your memory.")
                .setPositiveButton("Stop") { _, _ -> stop() }
                .setNegativeButton("Discard") { _, _ -> stop(false) }
                .setOnCancelListener { stop(false) }
                .show()
            handler.post(poll)
        } catch (_: RuntimeException) {
            unavailable()
        }
    }

    private fun unavailable() {
        stop(false)
        Toast.makeText(activity, "Microphone unavailable. Type a note or attach audio.", Toast.LENGTH_LONG).show()
    }
}
