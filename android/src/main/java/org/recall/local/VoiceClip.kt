package org.recall.local

import java.nio.ByteBuffer
import java.nio.ByteOrder

internal const val RATE = 16000
internal const val MAX_PCM = RATE * 2 * 60

internal fun voiceClip(pcm: ByteArray): Original {
    require(pcm.size in 2..MAX_PCM && pcm.size % 2 == 0)
    val wav = ByteBuffer.allocate(44 + pcm.size).order(ByteOrder.LITTLE_ENDIAN)
        .put("RIFF".toByteArray()).putInt(36 + pcm.size).put("WAVEfmt ".toByteArray())
        .putInt(16).putShort(1).putShort(1).putInt(RATE).putInt(RATE * 2)
        .putShort(2).putShort(16).put("data".toByteArray()).putInt(pcm.size).put(pcm)
    return Original("Voice.wav", "audio/wav", "Android microphone", "Voice", wav.array())
}

internal fun attachmentBudget(files: Int, voice: Original?): Int {
    require(files in 0..8 && (voice == null || files < 8))
    require(voice == null || (voice.kind == "Voice" && voice.bytes.size in 1..ORIGINAL_LIMIT))
    return 4 * MiB - (voice?.bytes?.size ?: 0)
}
