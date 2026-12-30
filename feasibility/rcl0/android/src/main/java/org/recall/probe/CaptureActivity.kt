package org.recall.probe

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.util.UUID
import java.util.concurrent.Executors

class CaptureActivity : Activity() {
    private lateinit var event: String
    private lateinit var status: TextView

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        event = if (state == null) UUID.randomUUID().toString() else {
            val wrapped = state.getByteArray("wrappedEvent") ?: return finish()
            runCatching { String(Vault.unwrap(wrapped, Vault.key(false))) }.getOrElse {
                finish()
                return
            }
        }
        val padding = (24 * resources.displayMetrics.density).toInt()
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(padding, 2 * padding, padding, padding)
        }
        layout.addView(TextView(this).apply {
            setText(R.string.capture)
            textSize = 26f
        })
        status = TextView(this).apply {
            textSize = 18f
            accessibilityLiveRegion = TextView.ACCESSIBILITY_LIVE_REGION_POLITE
            setPadding(0, padding, 0, padding)
        }
        layout.addView(status)
        setContentView(ScrollView(this).apply { addView(layout) })
        val app = applicationContext
        writer.execute { runCatching { CheckWorker.recover(app) } }
        if (intent.action == android.content.Intent.ACTION_MAIN) {
            writer.execute {
                val summary = runCatching {
                    Library(app).use { library ->
                        val ids = library.events()
                        val latest = ids.lastOrNull()?.let { library.read(it) }
                        val count = latest?.getJSONArray("assets")?.length() ?: 0
                        val totals = getString(R.string.summary, ids.size, library.events(true).size)
                        if (latest == null) totals else
                            totals + "\n" + getString(R.string.preview, latest.optString("text"), count)
                    }
                }.getOrDefault(getString(R.string.unreadable))
                runOnUiThread { status.text = summary }
            }
            return
        }
        val share = runCatching { Share.from(intent) }.getOrNull()
        if (share == null) {
            status.setText(R.string.unsupported)
            return
        }
        status.text = getString(R.string.preview, share.text.orEmpty(), share.files.size)
        layout.addView(Button(this).apply {
            setText(R.string.new_memory)
            isAllCaps = false
            setTextColor(Color.WHITE)
            backgroundTintList = android.content.res.ColorStateList.valueOf(Color.rgb(18, 105, 72))
            filterTouchesWhenObscured = true
            setOnClickListener {
                isEnabled = false
                status.setText(R.string.saving)
                writer.execute {
                    val saved = runCatching { Library(app).use { it.save(event, share) } }.isSuccess
                    if (saved) runCatching { CheckWorker.recover(app) }
                    runOnUiThread {
                        isEnabled = !saved
                        status.setText(if (saved) R.string.saved else R.string.failed)
                    }
                }
            }
        })
    }

    override fun onSaveInstanceState(outState: Bundle) {
        runCatching { Vault.wrapEvent(applicationContext, event) }.onSuccess {
            outState.putByteArray("wrappedEvent", it)
        }
        super.onSaveInstanceState(outState)
    }

    companion object {
        private val writer = Executors.newSingleThreadExecutor()
    }
}
