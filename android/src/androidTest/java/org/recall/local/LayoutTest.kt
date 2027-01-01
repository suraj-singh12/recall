package org.recall.local

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.TextView
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test
import java.io.File

// Explicit emulator-only fixture mode. Keep private renderings out of build reports.
class LayoutTest {
    private val runner = InstrumentationRegistry.getInstrumentation()
    private val app = runner.targetContext

    private fun tree(view: View): List<View> {
        val children = if (view is ViewGroup) (0 until view.childCount).flatMap { tree(view.getChildAt(it)) }
            else emptyList()
        return listOf(view) + children
    }

    @Test fun syntheticLayouts() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("mode") == "layout")
        val library = Store(app).read()
        check(library.events.size == 4 && library.events.any { it.content == "Café 東京" })
        val intent = Intent(app, MainActivity::class.java).setAction(Intent.ACTION_MAIN)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
        val activity = runner.startActivitySync(intent)
        fun views() = tree(activity.findViewById(android.R.id.content))
        fun awaitText(text: String) {
            for (attempt in 1..100) {
                runner.waitForIdleSync()
                var ready = false
                runner.runOnMainSync {
                    ready = views().filterIsInstance<TextView>().any { it.text.toString() == text && it.width > 0 }
                }
                if (ready) return
                Thread.sleep(100)
            }
            error("Missing fixture control: $text")
        }
        fun draw(name: String) {
            runner.runOnMainSync {
                val root = activity.findViewById<View>(android.R.id.content)
                val bitmap = Bitmap.createBitmap(root.width, root.height, Bitmap.Config.ARGB_8888)
                root.draw(Canvas(bitmap))
                File(app.cacheDir, "$name.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
                for (button in views().filterIsInstance<Button>().filter { it.visibility == View.VISIBLE }) {
                    assertTrue(button.text.isNotBlank() || !button.contentDescription.isNullOrBlank())
                    assertTrue(button.isFocusable)
                    assertTrue(button.text.toString(), button.left >= 0 && button.right <= (button.parent as View).width)
                    assertTrue(button.text.toString(), button.height >= 48 * app.resources.displayMetrics.density)
                    assertTrue(button.text.toString(), button.width >= 48 * app.resources.displayMetrics.density)
                }
            }
        }
        try {
            awaitText("Today")
            draw("today")
            runner.runOnMainSync {
                val today = views().filterIsInstance<TextView>().first { it.text == "Today" }
                assertTrue(today.isAccessibilityHeading)
                assertTrue(activity.onKeyShortcut(android.view.KeyEvent.KEYCODE_F,
                    android.view.KeyEvent(0, 0, 0, android.view.KeyEvent.KEYCODE_F, 0, android.view.KeyEvent.META_CTRL_ON)))
                assertTrue(activity.currentFocus is EditText)
            }
            runner.runOnMainSync {
                val controls = views()
                assertEquals("Find anything…", controls.filterIsInstance<EditText>().single().hint.toString())
                controls.first { it.contentDescription == "Capture a memory" }.performClick()
            }
            awaitText("Save memory")
            draw("capture")
            runner.runOnMainSync {
                val destinations = views().filterIsInstance<RadioGroup>().single()
                val options = tree(destinations).filterIsInstance<RadioButton>()
                val roots = library.captureRoots(java.time.LocalDate.now().toString())
                assertEquals(listOf("New memory") + roots.map { it.time + " · " + it.content.take(48) },
                    options.map { it.text.toString() })
                assertTrue(options.first().isChecked)
                assertTrue((destinations.parent as View).height <= 160 * app.resources.displayMetrics.density + 1)
                if (roots.isNotEmpty()) {
                    options.last().performClick()
                    assertTrue(options.last().isChecked)
                    assertFalse(options.first().isChecked)
                }
            }
            runner.runOnMainSync { views().first { it.contentDescription == "Cancel capture" }.performClick() }
            awaitText("Today")
            runner.runOnMainSync {
                views().filterIsInstance<TextView>().first { it.text.toString() == "Café 東京" }
                    .let { (it.parent.parent as View).performClick() }
            }
            val compact = app.resources.configuration.screenWidthDp < 720
            if (compact) {
                awaitText("Captures (2)")
                draw("overview")
                runner.runOnMainSync {
                    val link = views().filterIsInstance<TextView>().single { it.text.toString() == "https://example.invalid" }
                    assertTrue((link.parent.parent as View).performClick())
                }
            }
            awaitText("Save original")
            draw("detail")
            runner.runOnMainSync { activity.onBackPressed() }
            if (compact) {
                awaitText("Captures (2)")
                runner.runOnMainSync { activity.onBackPressed() }
            }
            awaitText("Today")
            runner.runOnMainSync {
                val period = views().first { it.contentDescription?.startsWith("Jump to ") == true }
                assertTrue(period.isFocusable && period.height >= 48 * app.resources.displayMetrics.density)
                assertTrue(period.performClick())
            }
            awaitText("https://example.invalid")
            draw("timeline")
            runner.runOnMainSync {
                views().filterIsInstance<Button>().single { it.text.toString() == "Settings" }.performClick()
            }
            awaitText("Backup and restore")
            draw("settings")
            runner.runOnMainSync {
                views().filterIsInstance<Button>().single { it.text.toString() == "Backup and restore" }.performClick()
            }
            awaitText("Export encrypted backup")
            draw("backup")
        } finally {
            runner.runOnMainSync { activity.finish() }
        }
    }
}
