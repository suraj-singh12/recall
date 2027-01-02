package org.recall.local

import android.app.AlertDialog
import android.app.DatePickerDialog
import android.content.Intent
import android.os.Build
import android.net.Uri
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.*
import android.view.inputmethod.InputMethodManager
import android.widget.*
import java.time.LocalDate
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.concurrent.Executors

private enum class Page { HOME, CAPTURE, OVERVIEW, DETAIL, SETTINGS, BACKUP }

private class Session {
    var library: Library? = null
    var page = Page.HOME
    var date = LocalDate.now()
    var device: String? = null
    var query = ""
    var timeline = false
    var origin = ""
    var fromOverview = false
    var adding = false
    var selected = ""
    var scrollY = 0
    var voice: Original? = null
    var recorder: VoiceCapture? = null
    var draft = ""
    var files = emptyList<Uri>()
    var target: String? = null
    var targetConfirmed = true
    var attempt: List<Event>? = null
    var message = ""
    var working = false
    var owner: MainActivity? = null
    var output: ByteArray? = null
    var backupUri: Uri? = null

    fun clearDraft() {
        recorder?.stop(false)
        recorder = null
        voice = null
        draft = ""
        files = emptyList()
        target = null
        targetConfirmed = true
        attempt = null
    }
}

class MainActivity : Controls() {
    private lateinit var session: Session
    private lateinit var store: Store
    private val library get() = checkNotNull(session.library)
    private val shared get() = intent.action == Intent.ACTION_SEND || intent.action == Intent.ACTION_SEND_MULTIPLE
    private var listScroll: ScrollView? = null
    private var searchField: EditText? = null
    private val audio = VoicePreview()
    private var foreground = false
    private var resumedOnce = false

    internal override val activeRecording get() = session.recorder

    private fun recordVoice() {
        if (session.page != Page.CAPTURE || session.recorder != null || session.attempt != null) return
        if (!foreground || shared || session.voice != null) return
        if (session.files.size >= 8) {
            session.message = "Up to 8 attachments including voice."
            return render()
        }
        session.message = ""
        lateinit var recorder: VoiceCapture
        recorder = VoiceCapture(this) { clip ->
            if (session.recorder === recorder) {
                session.recorder = null
                session.voice = clip
                session.owner?.render()
            }
        }
        session.recorder = recorder
        recorder.start()
    }

    override fun onRequestPermissionsResult(code: Int, permissions: Array<out String>, results: IntArray) {
        super.onRequestPermissionsResult(code, permissions, results)
        if (code != 14 || session.page != Page.CAPTURE) return
        // Permission can return after a pause or recreation. Only a foreground tap starts audio.
        session.message = if (results.firstOrNull() == android.content.pm.PackageManager.PERMISSION_GRANTED)
            "Microphone ready. Tap Record voice to start."
        else "Microphone denied. Type a note or attach audio."
        render()
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        window.statusBarColor = paper
        window.navigationBarColor = paper
        if (!dark) window.decorView.systemUiVisibility =
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        store = Store(applicationContext)
        val retained = lastNonConfigurationInstance as? Session
        session = retained ?: Session()
        session.owner = this
        if (retained != null) {
            resumedOnce = true
            render()
            return
        }
        if (shared) {
            // Never automatically repeat an external delivery after process loss.
            if (state != null) return finish()
            try {
                session.files = streams(intent)
                session.draft = intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString().orEmpty()
                require(session.files.isNotEmpty() || session.draft.isNotBlank())
                session.page = Page.CAPTURE
            } catch (_: Exception) {
                Toast.makeText(this, "Unable to read this share", Toast.LENGTH_LONG).show()
                return finish()
            }
        }
        load()
    }

    override fun onPause() {
        foreground = false
        audio.stop()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        foreground = true
        if (resumedOnce && !session.working && session.page in
            listOf(Page.HOME, Page.DETAIL, Page.OVERVIEW, Page.SETTINGS)) load()
        resumedOnce = true
    }

    override fun onRetainNonConfigurationInstance(): Any = session
    override fun onDestroy() {
        if (session.owner === this) session.owner = null
        super.onDestroy()
    }

    private fun load() {
        val selected = session.library?.events?.find { it.id == session.selected }
        session.library = null
        work("Cannot open the encrypted library. Try again after unlocking.", { store.read() }) {
            session.library = it
            if (session.page in listOf(Page.DETAIL, Page.OVERVIEW) &&
                (selected == null || selected !in it.events)) {
                session.page = Page.HOME
                session.selected = ""
                session.message = "This capture is no longer available."
            }
            render()
        }
    }

    private fun <T> work(error: String, operation: () -> T, done: MainActivity.(T) -> Unit) {
        if (session.working) return
        session.working = true
        session.message = ""
        render()
        worker.execute {
            val result = runCatching(operation)
            runOnUiThread {
                session.working = false
                val owner = session.owner ?: return@runOnUiThread
                result.fold({ owner.done(it) }, {
                    session.message = error
                    owner.render()
                })
            }
        }
    }

    private fun show(page: Page) {
        if (session.page == Page.HOME) {
            session.scrollY = listScroll?.scrollY ?: 0
            session.origin = when (page) {
                Page.CAPTURE -> "capture"
                Page.SETTINGS -> "settings"
                else -> session.selected
            }
        }
        currentFocus?.let { getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(it.windowToken, 0) }
        session.message = ""
        session.page = page
        render()
    }

    @Deprecated("Activity back navigation")
    override fun onBackPressed() {
        when {
            session.working -> return
            session.page == Page.CAPTURE -> {
                session.clearDraft()
                if (shared) finish() else show(if (session.adding) Page.OVERVIEW else Page.HOME)
                session.adding = false
            }
            session.page == Page.DETAIL -> show(if (session.fromOverview) Page.OVERVIEW else Page.HOME)
            session.page == Page.OVERVIEW || session.page == Page.SETTINGS -> show(Page.HOME)
            session.page == Page.BACKUP -> {
                session.output = null
                session.backupUri = null
                show(Page.SETTINGS)
            }
            session.query.isNotEmpty() -> {
                session.query = ""
                render()
            }
            else -> finish()
        }
    }

    override fun onKeyUp(keyCode: Int, event: KeyEvent): Boolean {
        if (keyCode == KeyEvent.KEYCODE_ESCAPE) {
            onBackPressed()
            return true
        }
        return super.onKeyUp(keyCode, event)
    }

    override fun onKeyShortcut(keyCode: Int, event: KeyEvent): Boolean {
        if (event.isCtrlPressed && session.page == Page.HOME && !session.working && session.library != null) {
            when (keyCode) {
                KeyEvent.KEYCODE_N -> show(Page.CAPTURE)
                KeyEvent.KEYCODE_F -> searchField?.requestFocus()
                else -> return super.onKeyShortcut(keyCode, event)
            }
            return true
        }
        return super.onKeyShortcut(keyCode, event)
    }

    private fun render() {
        audio.stop()
        val margin = if (wide) 24 else 16
        val maxWidth = if (session.page in listOf(Page.CAPTURE, Page.SETTINGS, Page.BACKUP)) 540 else 1080
        val side = maxOf(dp(margin), (resources.displayMetrics.widthPixels - dp(maxWidth)) / 2)
        val frame = column().apply { setPadding(side, dp(margin), side, dp(margin)) }
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener { view, insets ->
                val safe = insets.getInsets(WindowInsets.Type.systemBars() or
                    WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
                view.setPadding(side + safe.left, dp(margin) + safe.top,
                    side + safe.right, dp(margin) + safe.bottom)
                insets
            }
        }
        frame.setBackgroundColor(paper)
        frame.isFocusableInTouchMode = true
        if (session.message.isNotEmpty()) frame.put(label(session.message, 14, green, true).apply {
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
            setPadding(0, dp(6), 0, dp(12))
        })
        when {
            session.working -> frame.put(ProgressBar(this).apply { contentDescription = "Working" })
            session.library == null -> frame.put(button("Try again") { load() })
            session.page == Page.CAPTURE -> frame.put(scroll(capture()))
            session.page == Page.BACKUP -> frame.put(scroll(backup()))
            session.page == Page.SETTINGS -> frame.put(scroll(settings()))
            session.page == Page.OVERVIEW -> frame.put(overview())
            session.page == Page.DETAIL -> frame.put(detail())
            else -> home(frame)
        }
        setContentView(frame)
        val target = when (session.page) {
            Page.HOME -> session.origin
            Page.OVERVIEW -> session.selected
            else -> ""
        }
        if (session.page == Page.HOME && session.library != null && !session.working) session.origin = ""
        if (target.isNotEmpty()) frame.post {
            val origin = frame.findViewWithTag<View>(target)
            if (!frame.isInTouchMode) origin?.requestFocus()
            else if (session.page == Page.OVERVIEW && origin != null) {
                origin.requestRectangleOnScreen(android.graphics.Rect(0, 0, origin.width, origin.height), true)
            }
        }
    }

    private fun EditText.listen(change: (String) -> Unit) {
        addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable) = change(s.toString())
        })
    }

    private fun home(frame: LinearLayout) {
        val body = column()
        val today = navigation("Today", R.drawable.calendar) {
            session.date = LocalDate.now()
            session.query = ""
            session.scrollY = 0
            render()
        }
        val search = input("Find anything…")
        val find = navigation("Search", R.drawable.search) {
            search.requestFocus()
            getSystemService(InputMethodManager::class.java).showSoftInput(search, 0)
        }
        val clear = button("×", description = "Clear search") {
            search.text.clear()
            search.requestFocus()
        }
        fun updateNavigation() {
            today.highlight(session.query.isBlank())
            find.highlight(session.query.isNotBlank())
            clear.visibility = if (session.query.isEmpty()) View.GONE else View.VISIBLE
        }
        updateNavigation()
        search.apply {
            setSingleLine()
            setCompoundDrawablesWithIntrinsicBounds(icon(R.drawable.search, muted), null, null, null)
            compoundDrawablePadding = dp(8)
            setText(session.query)
            setSelection(length())
            listen {
                session.query = it
                updateNavigation()
                session.scrollY = 0
                listScroll?.scrollTo(0, 0)
                results(body)
            }
        }
        searchField = search
        frame.put(row().apply {
            if (wide) put(ImageView(this@MainActivity).apply {
                setImageResource(R.drawable.recall)
                adjustViewBounds = true
            }, size = 32)
            if (wide) put(heading("Recall"), 8)
            put(search, if (wide) 24 else 0, grow = true)
            put(clear, 4)
            put(button(if (wide) "+  Capture" else "+", true, "Capture a memory") { show(Page.CAPTURE) }.apply { tag = "capture" }, 8)
        })
        val scroller = scroll(body)
        listScroll = scroller
        frame.put(scroller, 12, true)
        results(body)
        scroller.post { scroller.scrollTo(0, session.scrollY) }
        frame.divider(4)
        frame.put(row().apply {
            put(today, grow = true)
            put(find, 4, true)
            put(navigation("Settings", R.drawable.settings) {
                show(Page.SETTINGS)
            }.apply { tag = "settings" }, 4, true)
        }, 8)
    }

    private fun pickDate() {
        val day = session.date
        val dialog = DatePickerDialog(this, { _, y, m, d ->
            session.date = LocalDate.of(y, m + 1, d)
            session.scrollY = 0
            render()
        }, day.year, day.monthValue - 1, day.dayOfMonth)
        dialog.datePicker.maxDate = System.currentTimeMillis()
        dialog.show()
    }

    private fun deviceName(id: String) = if (id == library.device) "This device" else "Device · " + id.take(8)

    private fun kinds(events: List<Event>) = events.groupingBy { it.kind }.eachCount()
        .entries.joinToString(" · ") { (kind, n) -> "$n " + kind.lowercase() + if (n == 1) "" else "s" }

    private fun results(body: LinearLayout): Unit = with(body) {
        removeAllViews()
        val searching = session.query.isNotBlank()
        val current = session.date
        val visible = library.events.filter { session.device == null || it.device == session.device }
        val events = visible.filter {
            if (searching) it.matches(session.query) else it.day == current.toString()
        }.let { orderCaptures(it, searching) }
        val groups = events.groupBy { it.group }
        if (!searching) put(label(current.format(DateTimeFormatter.ofPattern("EEEE d MMMM yyyy")).uppercase(), 12, muted, true))
        val title = if (searching) "Search" else if (current == LocalDate.now()) "Today" else "Memories"
        put(row().apply {
            put(heading(title), grow = true)
            if (!searching) {
                put(button("‹", description = "Previous day") { session.date = current.minusDays(1); render() })
                put(button("›", description = "Next day") { session.date = current.plusDays(1); render() }.apply {
                    isEnabled = current < LocalDate.now()
                    if (!isEnabled) alpha = 0.4f
                }, 4)
                put(button("", description = "Pick date") { pickDate() }.apply {
                    setCompoundDrawablesWithIntrinsicBounds(icon(R.drawable.calendar), null, null, null)
                    setPadding(dp(14), 0, dp(14), 0)
                }, 4)
            }
        })
        val count = if (groups.size == 1) "1 memory" else "${groups.size} memories"
        put(label("$count · ${events.size} " + if (events.size == 1) "capture" else "captures", 13, muted), 2)
        if (events.isNotEmpty() && !searching) {
            val rail = column(4).apply { background = box(surface) }
            events.groupBy { period(it) }.values.forEachIndexed { index, entries ->
                if (index > 0) rail.divider()
                rail.put(row().apply {
                    minimumHeight = dp(48)
                    setPadding(dp(8), dp(4), dp(8), dp(4))
                    put(label(range(entries), 12, green, true), size = 96)
                    put(label(kinds(entries), 13, muted), 4, true)
                    background = states(surface, surface)
                    isFocusable = true
                    contentDescription = "Jump to ${period(entries.first())}, ${range(entries)}, ${kinds(entries)}"
                    setOnClickListener {
                        session.timeline = true
                        results(body)
                        jumpTo(body, entries.first())
                    }
                })
            }
            put(rail, 12)
        }
        val devices = library.events.map { it.device }.distinct()
        val choices = listOf("All devices") + devices.map(::deviceName)
        val compact = resources.configuration.screenWidthDp < 360 || resources.configuration.fontScale > 1.15f
        val filters = if (compact) column() else row()
        val modes = row().apply { background = box(field) }
        filters.put(button(session.device?.let(::deviceName) ?: "All devices") {
            AlertDialog.Builder(this@MainActivity).setTitle("Device").setItems(choices.toTypedArray()) { _, i ->
                session.device = devices.getOrNull(i - 1)
                results(body)
            }.show()
        }, grow = !compact)
        listOf("Glance", "Timeline").forEachIndexed { i, mode ->
            val active = session.timeline == (i == 1)
            modes.put(button(mode) {
                session.timeline = i == 1
                results(body)
            }.apply {
                isSelected = active
                background = if (active) states() else states(field, field)
                val color = if (active) ink else muted
                setTextColor(color)
                setPadding(dp(6), dp(4), dp(6), dp(4))
                if (resources.configuration.screenWidthDp >= 400) {
                    val resource = if (i == 0) R.drawable.glance else R.drawable.timeline
                    setCompoundDrawablesWithIntrinsicBounds(icon(resource, color), null, null, null)
                    compoundDrawablePadding = dp(4)
                }
            }, grow = compact)
        }
        filters.put(modes, 8)
        put(filters, 12)
        if (events.isEmpty()) {
            put(label(if (searching) "No matching captures" else "No memories for this day", 16, muted, true), 24)
            return@with
        }
        if (session.timeline) {
            if (!searching) put(hourRail(body, events), 8)
            var last = ""
            for (event in events) {
                val section = if (searching) event.day else period(event)
                if (section != last) put(label(section, 14, muted, true), 12)
                last = section
                put(captureRow(event) { open(event, false) }, 8)
            }
        } else if (wide) {
            for (pair in groups.values.chunked(2)) put(row().apply {
                put(card(pair.first()), grow = true)
                put(pair.getOrNull(1)?.let(::card) ?: View(this@MainActivity), 12, true)
            }, 12)
        } else groups.values.forEach { put(card(it), 12) }
    }

    private fun period(event: Event) = when (event.time.take(2).toInt()) {
        in 0..5 -> "Night"
        in 6..11 -> "Morning"
        in 12..17 -> "Afternoon"
        else -> "Evening"
    }

    private fun jumpTo(body: LinearLayout, event: Event) {
        body.post {
            val target = body.findViewWithTag<View>(event.id) ?: return@post
            listScroll?.scrollTo(0, target.top)
            if (!target.isInTouchMode) target.requestFocus()
        }
    }

    private fun hourRail(body: LinearLayout, events: List<Event>) = row().apply {
        val hour = label("", 13, green, true)
        put(hour, size = 64)
        put(SeekBar(this@MainActivity).apply {
            max = 23
            minimumHeight = dp(48)
            contentDescription = "Jump to hour"
            progressTintList = android.content.res.ColorStateList.valueOf(green)
            thumbTintList = progressTintList
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar, value: Int, user: Boolean) {
                    hour.text = getString(R.string.timeline_hour, value)
                    if (user && !bar.isPressed) jump(value)
                }

                private fun jump(value: Int) {
                    jumpTo(body, events.firstOrNull { it.time.take(2).toInt() >= value } ?: events.last())
                }

                override fun onStartTrackingTouch(bar: SeekBar) = Unit
                override fun onStopTrackingTouch(bar: SeekBar) = jump(bar.progress)
            })
            progress = events.first().time.take(2).toInt()
            hour.text = getString(R.string.timeline_hour, progress)
        }, grow = true)
    }

    private fun open(event: Event, grouped: Boolean) {
        session.selected = event.id
        session.fromOverview = grouped && !wide
        show(if (session.fromOverview) Page.OVERVIEW else Page.DETAIL)
    }

    private fun range(rows: List<Event>, descending: Boolean = false): String {
        val start = (if (descending) rows.last() else rows.first()).time
        val end = (if (descending) rows.first() else rows.last()).time
        return if (start == end) start else "$start–$end"
    }

    private fun card(events: List<Event>): LinearLayout {
        val event = events.first()
        return column(12).apply {
            tag = event.id
            background = states()
            isFocusable = true
            put(row().apply {
                put(label(event.content.lineSequence().firstOrNull { it.isNotBlank() } ?: event.kind, 16, ink, true, 2), grow = true)
                put(label(range(events, session.query.isNotBlank()), 12, muted), 6)
            })
            put(row().apply {
                val photo = events.firstOrNull { it.kind == "Photo" }
                put(thumbnail(photo ?: event, 68), size = if (photo == null) 44 else 76)
                put(column().apply {
                    val description = event.content.substringAfter('\n', "").trim().ifEmpty {
                        events.drop(1).firstOrNull { it.kind == "Note" }?.content ?: ""
                    }
                    if (description.isNotBlank()) put(label(description, 13, muted, lines = 2))
                    put(label(kinds(events), 13, green, true), 4)
                }, 10, true)
            }, 8)
            divider(8)
            val prefix = if (session.query.isBlank()) "" else event.day + " · "
            put(row().apply {
                put(label(prefix + events.map { deviceName(it.device) }.distinct().joinToString(" · "),
                    12, muted, lines = 2), grow = true)
                put(label("›", 18, muted).apply { importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO })
            }, 6)
            setOnClickListener { open(event, true) }
        }
    }

    private fun captureRow(item: Event, click: () -> Unit) = row().apply {
        tag = item.id
        background = states()
        isFocusable = true
        minimumHeight = dp(64)
        setPadding(dp(8), dp(8), dp(8), dp(8))
        put(label(item.time, 12, muted), size = 52)
        put(thumbnail(item, 44), size = 44)
        put(column().apply {
            put(label(item.content.substringBefore('\n').ifBlank { item.kind }, 15, ink, true, 2))
            put(label("${deviceName(item.device)} · ${item.kind}", 12, muted), 4)
        }, 8, true)
        put(label("›", 20, muted), 8)
        setOnClickListener { click() }
    }

    private fun members(event: Event) = library.events.filter {
        it.group == event.group && (session.device == null || it.device == session.device)
    }

    private fun overview(): LinearLayout = column().apply {
        val event = library.events.first { it.id == session.selected }
        val group = members(event)
        put(row().apply {
            put(button("‹ Back") { onBackPressed() })
            put(label("Memory", 18, ink, true), 8, true)
            if (library.canCaptureTo(event.group, LocalDate.now().toString())) {
                put(button("+ Add", true) {
                    session.adding = true
                    session.target = event.group
                    show(Page.CAPTURE)
                })
            }
        })
        put(scroll(column().apply {
            put(label(group.first().content.substringBefore('\n').ifBlank { event.kind }, 21, ink, true, 2), 16)
            put(label(event.day, 13, muted), 4)
            put(label("Captures (${group.size})", 15, ink, true), 20)
            group.forEach { item ->
                put(captureRow(item) {
                    session.selected = item.id
                    show(Page.DETAIL)
                }.apply { if (item == event) background = states(surface, green) }, 8)
            }
        }), 8, true)
    }

    private fun confirmDelete(event: Event) {
        audio.stop()
        val all = library.events.filter { it.group == event.group }
        val root = all.single { it.id == event.group }
        val count = if (all.size == 1) "1 capture" else "${all.size} captures"
        AlertDialog.Builder(this)
            .setTitle("Delete entire memory?")
            .setMessage("“${root.content.take(80)}” · ${root.day}\n\n" +
                "Delete $count from this device, including any hidden by filters. " +
                "Backups and other devices stay unchanged. You can’t undo this.")
            .setNegativeButton("Cancel", null)
            .setPositiveButton("Delete memory") { _, _ ->
                work("Could not delete. Reopen Today and review the memory again.", {
                    store.deleteMemory(root.id, all)
                }) {
                    session.library = it
                    session.selected = ""
                    session.scrollY = 0
                    session.page = Page.HOME
                    session.message = "Memory deleted from this device"
                    render()
                }
            }.show()
    }

    private fun detail(): LinearLayout {
        val event = library.events.first { it.id == session.selected }
        val group = members(event)
        val index = group.indexOf(event)
        fun select(item: Event) {
            session.selected = item.id
            render()
        }
        val focus = column(12).apply {
            background = box(surface, radius = 12)
            put(label(event.kind, 13, green, true))
            put(label(event.content, 19, ink, true).apply { setTextIsSelectable(true) }, 8)
            preview(event, 320)?.let { put(it, 12) }
            if (event.kind == "Voice") {
                put(button(getString(R.string.play_audio)) { audio.toggle(this, event) }, 12)
            }
            put(label("${event.day} · ${event.time} · ${deviceName(event.device)}", 14, muted), 16)
            put(label(event.source, 13, muted), 8)
            put(label("${event.mime} · ${decode(event.data).size} bytes", 13, muted), 4)
            put(button("Save original") {
                createDocument(ORIGINAL, event.name, "application/octet-stream")
            }, 16)
            put(button("Delete memory…") { confirmDelete(event) }, 12)
        }
        return column().apply {
            put(row().apply {
                put(button("‹ Back") { onBackPressed() })
                put(label("Memory", 20, ink, true), 12, true)
                put(label("${index + 1} of ${group.size}", 13, muted))
            })
            if (wide) {
                val items = column()
                group.forEach { item ->
                    items.put(captureRow(item) { select(item) }.apply {
                        if (item == event) background = states(tint)
                    }, 6)
                }
                put(row().apply {
                    put(scroll(items), grow = true)
                    put(scroll(focus), 16, true)
                }, 12, true)
            } else put(scroll(focus), 12, true)
            put(row().apply {
                put(button("Previous") { select(group[index - 1]) }.apply { isEnabled = index > 0 }, grow = true)
                put(button("Next") { select(group[index + 1]) }.apply { isEnabled = index < group.lastIndex }, 8, true)
            }, 12)
        }
    }

    private fun capture(): LinearLayout = column(12).apply {
        background = box(surface)
        put(row().apply {
            put(heading("Capture a memory").apply { textSize = 20f }, grow = true)
            put(button("×", description = "Cancel capture") { onBackPressed() }, 4)
        })
        val editable = session.attempt == null
        val captureDay = session.attempt?.firstOrNull()?.day ?: LocalDate.now().toString()
        val roots = library.captureRoots(captureDay)
        if (shared) {
            put(label("Android Share", 13, green, true), 12)
            if (session.draft.isNotEmpty()) put(label(session.draft, lines = 5), 8)
        } else {
            put(row().apply {
                put(label("Thought or link", 14, ink, true), grow = true)
                put(button("Attach files") { pickDocument(ATTACH, true) }.apply { isEnabled = editable })
            }, 12)
            put(input("What do you want to remember?").apply {
                setSingleLine(false)
                minLines = 3
                maxLines = 6
                gravity = Gravity.TOP
                setText(session.draft)
                listen { session.draft = it }
                isEnabled = editable
            }, 8)
            if (session.voice == null) {
                put(button("Record voice") { recordVoice() }.apply {
                    isEnabled = editable && session.recorder == null
                }, 8)
            } else {
                put(button("Remove voice recording") {
                    session.voice = null
                    render()
                }.apply { isEnabled = editable }, 8)
            }
        }
        if (session.voice != null || session.files.isNotEmpty() && !shared)
            put(label("Up to 8 attachments · 2 MiB each · 4 MiB total including voice", 13, muted), 6)
        session.files.forEach { put(label(it.lastPathSegment ?: "Attachment", 14, muted, lines = 2), 6) }
        put(label("Save to · This device", 14, ink, true), 16)
        fun option(root: Event) = root.time + " · " + root.content.take(48)
        val destinations = RadioGroup(this@MainActivity).apply {
            orientation = LinearLayout.VERTICAL
            val ids = mutableMapOf<Int, String?>()
            val choices = listOf(null to "New memory") + roots.map { it.id to option(it) }
            for ((target, title) in choices) {
                val control = RadioButton(this@MainActivity).apply {
                    id = View.generateViewId()
                    buttonTintList = android.content.res.ColorStateList.valueOf(green)
                    text = title
                    setTextColor(ink)
                    minHeight = dp(48)
                    maxLines = 2
                    ellipsize = android.text.TextUtils.TruncateAt.END
                    isEnabled = editable
                    isFocusable = true
                }
                ids[control.id] = target
                addView(control, RadioGroup.LayoutParams(-1, -2))
                if (session.targetConfirmed && session.target == target) check(control.id)
            }
            setOnCheckedChangeListener { _, id ->
                if (id in ids) {
                    session.target = ids[id]
                    session.targetConfirmed = true
                }
            }
        }
        val picker = object : ScrollView(this@MainActivity) {
            override fun onInterceptTouchEvent(event: MotionEvent): Boolean {
                if (event.actionMasked == MotionEvent.ACTION_DOWN &&
                    (canScrollVertically(-1) || canScrollVertically(1))) {
                    parent.requestDisallowInterceptTouchEvent(true)
                }
                return super.onInterceptTouchEvent(event)
            }
        }
        picker.addView(destinations)
        picker.post { picker.findViewById<View>(destinations.checkedRadioButtonId)?.let { option ->
            if (option.bottom > picker.height) picker.scrollTo(0, option.bottom - picker.height)
        } }
        addView(picker, LinearLayout.LayoutParams(-1,
            dp(minOf(160, 48 * (roots.size + 1)))).apply { topMargin = dp(6) })
        put(label("No title, folder or tag required.", 13, muted), 8)
        put(button(if (editable) "Save memory" else "Retry save", true) { save() }, 16)
    }

    private fun save() {
        if (session.recorder != null) return
        val voice = session.voice
        val current = library
        val text = session.draft
        val files = session.files
        val destination = session.target
        val now = ZonedDateTime.now()
        if (session.attempt == null &&
            (!session.targetConfirmed || !current.canCaptureTo(destination, now.toLocalDate().toString()))) {
            session.message = if (session.targetConfirmed)
                "That memory is from a previous day. Choose a destination to save your draft."
            else "Choose a destination to save your draft."
            session.target = null
            session.targetConfirmed = false
            render()
            return
        }
        work("Could not save. Check access, destination and size limits.", {
            val attempt = session.attempt ?: current.prepare(
                originals(contentResolver, text, files, shared, voice), destination, now
            ).also { session.attempt = it }
            store.commit(attempt)
        }) {
            session.library = it
            session.clearDraft()
            if (shared) {
                Toast.makeText(this, "Saved locally", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                session.adding = false
                session.date = LocalDate.now()
                session.device = null
                session.query = ""
                session.scrollY = 0
                session.page = Page.HOME
                session.message = "Saved locally"
                render()
            }
        }
    }

    private fun settings(): LinearLayout = column().apply {
        put(row().apply {
            put(heading("Settings"), grow = true)
            put(button("Back") { onBackPressed() })
        })
        divider(12)
        put(label("Data and privacy", 16, ink, true), 20)
        put(label("This device · ${library.events.size} captures", 14, muted), 8)
        put(button("Backup and restore") { show(Page.BACKUP) }, 16)
    }

    private fun backup(): LinearLayout = column(12).apply {
        background = box(surface)
        put(row().apply {
            put(heading("Backup"), grow = true)
            put(button("Back") { onBackPressed() })
        })
        put(label("This device · ${library.events.size} captures", 14, green, true), 12)
        put(label("Keep your encrypted file and passphrase separately. Uninstalling erases this library. Restore requires an empty library.", 14, muted), 8)
        if (session.backupUri != null) {
            val password = input("Backup passphrase", true)
            put(password, 16)
            put(button("Restore", true) {
                val uri = checkNotNull(session.backupUri)
                val key = password.text.toString().toCharArray()
                work("Cannot restore. Check the file, passphrase and limits. Nothing changed.", {
                    try {
                        val bytes = requireNotNull(contentResolver.openInputStream(uri)).use { it.bounded(10 * MiB) }
                        store.restore(bytes, key)
                    } finally {
                        key.fill(' ')
                    }
                }) {
                    session.backupUri = null
                    session.library = it
                    session.device = null
                    session.query = ""
                    session.date = LocalDate.now()
                    session.page = Page.HOME
                    session.message = "Restored on this device"
                    render()
                }
            }, 12)
        } else {
            if (library.events.isEmpty()) put(button("Restore encrypted backup") { pickDocument(RESTORE, false) }, 12)
            put(label("Use at least 12 characters", 14, ink, true), 16)
            val password = input("Passphrase", true)
            val repeat = input("Confirm passphrase", true)
            put(password, 16)
            put(repeat, 8)
            put(button("Export encrypted backup", true) {
                if (password.length() < 12 || password.text.toString() != repeat.text.toString()) {
                    repeat.error = "Use matching passphrases of at least 12 characters"
                    return@button
                }
                val key = password.text.toString().toCharArray()
                work("Cannot encrypt backup", {
                    try { Exchange.seal(store.read(), key) } finally { key.fill(' ') }
                }) {
                    session.output = it
                    render()
                    createDocument(EXPORT, "Recall.json", "application/json")
                }
            }, 12)
        }
    }

    private fun pickDocument(code: Int, multiple: Boolean) {
        launch(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, multiple), code)
    }

    private fun createDocument(code: Int, name: String, mime: String) {
        launch(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(mime).putExtra(Intent.EXTRA_TITLE, name.substringAfterLast('/').take(128)), code)
    }

    private fun launch(request: Intent, code: Int) {
        try {
            startActivityForResult(request, code)
        } catch (_: android.content.ActivityNotFoundException) {
            session.message = "No document picker available"
            render()
        }
    }

    @Deprecated("Document picker result")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        val output = session.output
        session.output = null
        if (resultCode != RESULT_OK || data == null || session.library == null) return
        try {
            if (requestCode == ATTACH) {
                val picked = streams(data)
                require(picked.isNotEmpty())
                if (session.files.size + picked.size + (if (session.voice != null) 1 else 0) > 8) {
                    session.message = "Up to 8 attachments including voice. No files added."
                    return render()
                }
                session.files = session.files + picked
                render()
                return
            }
            val uri = requireNotNull(data.data)
            require(uri.scheme == "content")
            if (requestCode == RESTORE) {
                session.backupUri = uri
                render()
                return
            }
            require(requestCode == EXPORT || requestCode == ORIGINAL)
            val selected = if (requestCode == ORIGINAL)
                library.events.first { it.id == session.selected } else null
            work("Could not finish writing. Discard the incomplete file.", {
                val latest = if (selected != null) store.read() else null
                val bytes = if (selected == null) requireNotNull(output) else latest?.currentOriginal(selected)
                if (bytes != null)
                    requireNotNull(contentResolver.openOutputStream(uri, "wt")).use { it.write(bytes) }
                latest to (bytes != null)
            }) { (latest, saved) ->
                if (latest != null) session.library = latest
                if (!saved) {
                    session.selected = ""
                    session.page = Page.HOME
                }
                session.message = if (saved) "File saved" else "Capture changed. No original written."
                render()
            }
        } catch (_: Exception) {
            session.message = "Cannot use this selection"
            render()
        }
    }

    companion object {
        private val worker = Executors.newSingleThreadExecutor()
        private const val ATTACH = 10
        private const val EXPORT = 11
        private const val RESTORE = 12
        private const val ORIGINAL = 13
    }
}
