package org.recall.local

import android.app.Activity
import android.content.res.Configuration
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.StateListDrawable
import android.text.InputType
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.*
import android.widget.*

open class Controls : Activity() {
    internal open val activeRecording: VoiceCapture? get() = null

    override fun onPause() {
        activeRecording?.stop()
        super.onPause()
    }

    protected val dark get() = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
    private fun color(light: String, night: String) = Color.parseColor(if (dark) night else light)
    protected val ink get() = color("#202B29", "#E9EBED")
    protected val muted get() = color("#586861", "#BBC5C1")
    protected val paper get() = color("#FBFCFA", "#191D20")
    protected val surface get() = color("#FFFFFF", "#2B3033")
    protected val line get() = color("#DBE2DE", "#464F52")
    protected val tint get() = color("#E4F0E8", "#364B40")
    protected val green get() = color("#176A55", "#9CDCB3")
    protected val action get() = color("#176A55", "#306D4D")
    protected val field get() = color("#F0F3F3", "#222729")
    protected val wide get() = resources.configuration.screenWidthDp >= 720
    protected fun dp(value: Int) = (resources.displayMetrics.density * value + 0.5f).toInt()

    protected fun box(fill: Int, border: Int = line, radius: Int = 12) = GradientDrawable().apply {
        cornerRadius = dp(radius).toFloat()
        setColor(fill)
        setStroke(dp(1), border)
    }

    protected fun states(fill: Int = surface, edge: Int = line) = StateListDrawable().apply {
        addState(intArrayOf(android.R.attr.state_pressed), box(if (fill == action) action else tint, green))
        addState(intArrayOf(android.R.attr.state_focused), box(fill, green).apply { setStroke(dp(3), green) })
        addState(intArrayOf(), box(fill, edge))
    }

    protected fun column(padding: Int = 0) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(dp(padding), dp(padding), dp(padding), dp(padding))
    }

    protected fun row() = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }

    protected fun LinearLayout.put(child: View, gap: Int = 0, grow: Boolean = false, size: Int = 0) {
        val horizontal = orientation == LinearLayout.HORIZONTAL
        val width = when {
            !horizontal -> MATCH_PARENT
            grow -> 0
            size > 0 -> dp(size)
            else -> WRAP_CONTENT
        }
        val height = if (grow && !horizontal) 0 else WRAP_CONTENT
        addView(child, LinearLayout.LayoutParams(width, height, if (grow) 1f else 0f).apply {
            if (horizontal) marginStart = dp(gap) else topMargin = dp(gap)
        })
    }

    protected fun scroll(child: View) = ScrollView(this).apply {
        isFillViewport = true
        addView(child)
    }

    protected fun label(value: String, sp: Int = 14, color: Int = ink, bold: Boolean = false, lines: Int = 0) =
        TextView(this).apply {
            text = value
            textSize = sp.toFloat()
            setTextColor(color)
            if (bold) typeface = Typeface.DEFAULT_BOLD
            if (lines > 0) {
                maxLines = lines
                ellipsize = TextUtils.TruncateAt.END
            }
        }

    protected fun heading(value: String) = label(value, 25, ink, true).apply {
        if (android.os.Build.VERSION.SDK_INT >= 28) isAccessibilityHeading = true
    }

    protected fun button(title: String, primary: Boolean = false, description: String? = null,
                         click: Button.() -> Unit) = Button(this).apply {
        isAllCaps = false
        text = title
        textSize = if (title in listOf("‹", "›", "+", "×")) 24f else 14f
        if (description != null) contentDescription = description
        setTextColor(if (primary) Color.WHITE else ink)
        typeface = Typeface.DEFAULT_BOLD
        minWidth = dp(48)
        minimumWidth = dp(48)
        minHeight = dp(48)
        minimumHeight = dp(48)
        background = if (primary) states(action, action) else states()
        setPadding(dp(10), dp(6), dp(10), dp(6))
        setOnClickListener { click() }
    }

    protected fun input(prompt: String, password: Boolean = false) = EditText(this).apply {
        hint = prompt
        isSaveEnabled = false
        setTextColor(ink)
        setHintTextColor(muted)
        setPadding(dp(12), dp(10), dp(12), dp(10))
        textSize = 16f
        minHeight = dp(48)
        minimumHeight = dp(48)
        background = states(field)
        importantForAutofill = View.IMPORTANT_FOR_AUTOFILL_NO
        inputType = InputType.TYPE_CLASS_TEXT or if (password) InputType.TYPE_TEXT_VARIATION_PASSWORD
            else InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
    }

    protected fun icon(resource: Int, color: Int = green) =
        requireNotNull(getDrawable(resource)).mutate().apply { setTint(color) }

    protected fun navigation(title: String, resource: Int, click: () -> Unit) =
        button(title) { click() }.apply {
            background = states(paper, paper)
            setTextColor(muted)
            textSize = 12f
            setPadding(dp(4), dp(6), dp(4), dp(6))
            setCompoundDrawablesWithIntrinsicBounds(null, icon(resource, muted), null, null)
            compoundDrawablePadding = dp(4)
        }

    protected fun Button.highlight(active: Boolean) {
        val color = if (active) green else muted
        isSelected = active
        setTextColor(color)
        compoundDrawables[1]?.setTint(color)
    }

    protected fun thumbnail(event: Event, size: Int): ImageView =
        preview(event, size) ?: ImageView(this).apply {
            val resource = when (event.kind) {
                "Voice" -> R.drawable.voice
                "Link" -> R.drawable.link
                "Note" -> R.drawable.note
                else -> R.drawable.file
            }
            setImageDrawable(icon(resource))
            scaleType = ImageView.ScaleType.CENTER
            background = box(tint, tint)
            minimumHeight = dp(44)
        }

    protected fun LinearLayout.divider(gap: Int = 0) {
        addView(View(this@Controls).apply { setBackgroundColor(line) },
            LinearLayout.LayoutParams(MATCH_PARENT, dp(1)).apply { topMargin = dp(gap) })
    }

    protected fun preview(event: Event, size: Int): ImageView? {
        if (event.kind != "Photo") return null
        val bytes = decode(event.data)
        val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)
        if (options.outWidth <= 0 || options.outHeight <= 0) return null
        while (maxOf(options.outWidth, options.outHeight) / options.inSampleSize.coerceAtLeast(1) > dp(size) * 2) {
            options.inSampleSize = options.inSampleSize.coerceAtLeast(1) * 2
        }
        options.inJustDecodeBounds = false
        val bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options) ?: return null
        return ImageView(this).apply {
            setImageBitmap(bitmap)
            adjustViewBounds = true
            maxHeight = dp(size)
            contentDescription = event.name
        }
    }
}
