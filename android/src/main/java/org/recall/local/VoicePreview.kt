package org.recall.local

import android.media.MediaDataSource
import android.media.MediaPlayer
import android.widget.Button

// Read the bounded original directly. No path, external player, or plaintext cache.
private class VoiceSource(private val bytes: ByteArray) : MediaDataSource() {
    override fun getSize() = bytes.size.toLong()

    override fun readAt(position: Long, buffer: ByteArray, offset: Int, size: Int): Int {
        if (position !in 0 until getSize()) return -1
        val start = position.toInt()
        val count = minOf(size, bytes.size - start)
        bytes.copyInto(buffer, offset, start, start + count)
        return count
    }

    override fun close() = Unit
}

internal class VoicePreview {
    private var player: MediaPlayer? = null
    private var control: Button? = null

    fun stop() {
        player?.release()
        player = null
        control?.setText(R.string.play_audio)
        control = null
    }

    fun toggle(button: Button, event: Event) {
        if (player != null) return stop()
        control = button
        fun failed() {
            stop()
            button.setText(R.string.audio_unavailable)
            button.isEnabled = false
        }
        try {
            val next = MediaPlayer()
            player = next
            button.setText(R.string.stop_audio)
            next.setOnErrorListener { source, _, _ ->
                if (player === source) failed()
                true
            }
            next.setOnCompletionListener { if (player === it) stop() }
            next.setDataSource(VoiceSource(decode(event.data)))
            next.setOnPreparedListener { if (player === it) it.start() }
            next.prepareAsync()
        } catch (_: Exception) {
            failed()
        }
    }
}
