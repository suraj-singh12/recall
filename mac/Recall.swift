import SwiftUI
import UniformTypeIdentifiers

// This command-line toolchain ships SwiftUI without the State macro plugin.
@propertyWrapper struct ViewValue<Value>: DynamicProperty {
    final class Box: ObservableObject {
        @Published var value: Value
        init(_ value: Value) { self.value = value }
    }
    @StateObject private var box: Box
    init(wrappedValue: Value) { _box = StateObject(wrappedValue: Box(wrappedValue)) }
    var wrappedValue: Value {
        get { box.value }
        nonmutating set { box.value = newValue }
    }
    var projectedValue: Binding<Value> { $box.value }
}

#if !PREVIEW
@main struct RecallMac: App {
    @StateObject private var model = Workspace()
    var body: some Scene {
        Window("Recall", id: "library") {
            LibraryView(model: model)
                .frame(minWidth: 790, minHeight: 540)
                .tint(Color(red: 0.15, green: 0.41, blue: 0.33))
        }
        .defaultSize(width: 1040, height: 680)
        .commands {
            CommandGroup(replacing: .newItem) {
                Button("Capture") { model.composing = true }
                    .keyboardShortcut("n").disabled(model.vault == nil || model.selected != nil || model.composing)
            }
        }
    }
}

#endif

@MainActor final class Workspace: ObservableObject {
    @Published var vault: Vault?
    @Published var composing = false
    @Published var message = ""
    @Published var query = ""
    @Published var media = ""
    var browsingDay: Bool { query.isEmpty && media.isEmpty }
    @Published var date = Date()
    @Published var device = ""
    @Published var selected: String?
    @Published var timeline = false
    let url: URL
    var captureClock: () -> Date = { Date() }
    var chooseInput: () -> URL? = {
        let panel = NSOpenPanel()
        return panel.runModal() == .OK ? panel.url : nil
    }
    var chooseOutput: (String) -> URL? = { name in
        let panel = NSSavePanel()
        panel.nameFieldStringValue = name
        return panel.runModal() == .OK ? panel.url : nil
    }
    init(directory: URL = .applicationSupportDirectory) {
        url = directory.appending(path: "Recall Mac Trial/Library.recall")
    }
    var exists: Bool { FileManager.default.fileExists(atPath: url.path) }
    var events: [Event] { vault?.library.events ?? [] }
    var visible: [Event] {
        let day = localStamp(date)
        return orderedCaptures(events.filter {
            (device.isEmpty || device == $0.device) &&
            (media.isEmpty || media == $0.kind) &&
            (browsingDay ? $0.day == day : $0.matches(query))
        }, searching: !browsingDay)
    }
    func perform(_ action: () throws -> Void) {
        message = ""
        do { try action() } catch { message = error.localizedDescription }
    }
    func today() { date = Date(); query = ""; media = ""; device = ""; selected = nil }
    func write(_ bytes: Data?, name: String) {
        guard let target = chooseOutput((name as NSString).lastPathComponent) else { return }
        perform {
            if let bytes { try bytes.write(to: target, options: .withoutOverwriting) }
            else { try vault?.export(to: target) }
            message = "Saved a copy"
        }
    }
}

struct LibraryView: View {
    @ObservedObject var model: Workspace
    @ViewValue private var password = ""
    @ViewValue private var confirmation = ""
    @ViewValue private var restoring: URL? = nil
    @FocusState private var searching: Bool
    private var creating: Bool { !model.exists && restoring == nil }
    var body: some View {
        VStack(spacing: 0) {
            if model.vault == nil { gate } else { workspace }
            if !model.message.isEmpty {
                Text(model.message).padding(10).textSelection(.enabled)
            }
        }
        .sheet(isPresented: $model.composing) { Capture(model: model) }
        .sheet(item: Binding(get: {
            model.events.first { $0.id == model.selected }
        }, set: { model.selected = $0?.id })) { event in
            Detail(model: model, initial: event)
        }
    }
    private var gate: some View {
        VStack(alignment: .leading, spacing: 16) {
            Label("Recall", systemImage: "circle.hexagongrid").font(.largeTitle.bold())
            Text(creating ? "Create a local library" : restoring == nil ? "Unlock your library" : "Restore encrypted backup").font(.title2)
            Text("Only on this Mac. Keep your passphrase and a separate encrypted backup.").foregroundStyle(.secondary)
            SecureField("Passphrase", text: $password)
            if creating { SecureField("Confirm passphrase", text: $confirmation) }
            Button(creating ? "Create library" : restoring == nil ? "Unlock" : "Restore") {
                model.perform {
                    if let restoring {
                        model.vault = try Vault.unlock(restoring, password: password, restoreTo: model.url)
                    } else if creating {
                        guard password == confirmation else { throw Failure.password }
                        model.vault = try Vault.create(model.url, password: password)
                    } else {
                        model.vault = try Vault.unlock(model.url, password: password)
                    }
                    password = ""; confirmation = ""; restoring = nil
                    model.today()
                }
            }.keyboardShortcut(.defaultAction)
            if !model.exists {
                Button(restoring == nil ? "Restore encrypted backup…" : "Cancel restore") {
                    password = ""; confirmation = ""; model.message = ""
                    if restoring != nil { restoring = nil; return }
                    restoring = model.chooseInput()
                }
            }
        }.textFieldStyle(.roundedBorder).frame(width: 340).padding(32)
    }
    private func mediaButton(_ kind: String, _ title: String, _ icon: String) -> some View {
        let active = model.media == kind
        return Button {
            model.media = active ? "" : kind
        } label: {
            Image(systemName: icon).frame(width: 28, height: 24)
                .background(active ? Color.accentColor.opacity(0.2) : .clear,
                            in: RoundedRectangle(cornerRadius: 6))
        }.buttonStyle(.plain).help(title).accessibilityLabel(title)
            .accessibilityAddTraits(active ? .isSelected : [])
    }
    private func navigation(_ title: String, _ icon: String, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: icon).fontWeight(active ? .semibold : .regular)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 10).padding(.vertical, 7)
                .background(active ? Color(red: 0.22, green: 0.58, blue: 0.42).opacity(0.20) : .clear, in: RoundedRectangle(cornerRadius: 9))
                .contentShape(Rectangle())
        }.accessibilityAddTraits(active ? .isSelected : [])
    }
    private var workspace: some View {
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 20) {
                Label("Recall", systemImage: "circle.hexagongrid").font(.title.bold())
                navigation("Today", "calendar", active: model.browsingDay && Calendar.current.isDateInToday(model.date)) { model.today() }
                navigation("Search", "magnifyingglass", active: !model.browsingDay) { searching = true }
                    .keyboardShortcut("f")
                Spacer()
                Button { model.write(nil, name: "Recall-" + localStamp(Date()) + ".recall") } label: {
                    Label("Export backup…", systemImage: "lock.doc")
                }.help("Export an encrypted backup to a new file")
                    .keyboardShortcut("e", modifiers: [.command,.shift])
                Button { model.today(); model.message = ""; model.vault = nil } label: {
                    Label("Lock library", systemImage: "lock")
                }
                    .keyboardShortcut("l", modifiers: [.command,.shift])
                Text("Local library").foregroundStyle(.secondary)
            }.buttonStyle(.plain).padding(20).frame(width: 186, alignment: .leading).background(.quaternary.opacity(0.4))
            Divider()
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    TextField("Find anything…", text: $model.query).accessibilityLabel("Search memories").focused($searching).textFieldStyle(.roundedBorder)
                    mediaButton("Voice", "Find voice recordings", "waveform")
                    mediaButton("Photo", "Find photos", "photo")
                    Button { model.composing = true } label: {
                        Label("Capture", systemImage: "plus").fontWeight(.semibold)
                            .frame(width: 96, height: 26).foregroundStyle(.white)
                            .background(Color(red: 0.15, green: 0.41, blue: 0.33), in: RoundedRectangle(cornerRadius: 8))
                    }.buttonStyle(.plain)
                }
                HStack {
                    Text(model.browsingDay ? (Calendar.current.isDateInToday(model.date) ? "Today" : localStamp(model.date)) : "Search")
                        .font(.largeTitle.bold())
                    Spacer()
                    if model.browsingDay {
                        Text(model.date.formatted(.dateTime.weekday(.wide).month(.wide).day()))
                            .foregroundStyle(.secondary).lineLimit(1)
                        DatePicker("Date", selection: $model.date, in: ...Date(), displayedComponents: .date).labelsHidden()
                    }
                }
                HStack {
                    Picker("Device", selection: $model.device) {
                        Text("All devices").tag("")
                        ForEach(Set(model.events.map(\.device)).sorted(), id: \.self) { id in
                            Text(String(id.prefix(6))).tag(id)
                        }
                    }.labelsHidden().frame(width: 135)
                    Spacer()
                    Picker("Layout", selection: $model.timeline) {
                        Text("Glance").tag(false)
                        Text("Timeline").tag(true)
                    }.labelsHidden().pickerStyle(.segmented).frame(width: 165)
                }
                Feed(model: model)
                    .task(id: [model.query, model.media, model.device]) {
                        guard !model.browsingDay || !model.device.isEmpty else { return }
                        do { try await Task.sleep(nanoseconds: 350_000_000) } catch { return }
                        guard !Task.isCancelled, model.vault != nil, model.selected == nil,
                              !model.composing, NSWorkspace.shared.isVoiceOverEnabled else { return }
                        let count = model.visible.count
                        let result = count == 1 ? "1 matching capture" : "\(count) matching captures"
                        NSAccessibility.post(element: NSApp as Any, notification: .announcementRequested,
                            userInfo: [.announcement: result, .priority: NSAccessibilityPriorityLevel.medium.rawValue])
                    }
            }.padding(24)
        }
    }
}

struct Feed: View {
    @Environment(\.colorScheme) private var scheme
    @ObservedObject var model: Workspace
    func summary(_ events: [Event]) -> String {
        let counts = Dictionary(grouping: events, by: \.kind)
        return counts.keys.sorted().map { key in
            let count = counts[key]?.count ?? 0
            return "\(count) " + key.lowercased() + (count == 1 ? "" : "s")
        }.joined(separator: " · ")
    }
    static func memoryRoots(_ items: [Event], groups: [String: [Event]]) -> [Event] {
        items.filter { groups[$0.group]?.first?.id == $0.id }
    }
    private func railButton(_ first: Event, _ captures: [Event], jump: @escaping () -> Void) -> some View {
        let end = captures.last?.time ?? first.time
        let span: String = first.time == end ? first.time : first.time + "–" + end
        let color: Color = scheme == .dark ? Color(red: 0.56, green: 0.79, blue: 0.65) : Color(red: 0.15, green: 0.41, blue: 0.33)
        let types = summary(captures)
        let label = "Jump to " + span + " " + String(first.label.prefix(32)) + ", " + types
        return Button(action: jump) {
            HStack {
                Text(span).bold().monospacedDigit().foregroundStyle(color).frame(width: 110, alignment: .leading)
                Text(types).lineLimit(1)
                Spacer()
            }.padding(.horizontal, 12).frame(height: 32).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityLabel(label)
    }
    private func rail(_ roots: [Event], _ groups: [String: [Event]], _ scroll: ScrollViewProxy) -> some View {
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(roots) { first in
                    let captures = groups[first.group] ?? [first]
                    railButton(first, captures) { scroll.scrollTo(first.id, anchor: .top) }
                    if first.id != roots.last?.id { Divider().padding(.horizontal, 12) }
                }
            }
        }.frame(height: CGFloat(min(3, roots.count) * 33))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(.secondary.opacity(0.3)).allowsHitTesting(false))
    }
    private func card(_ event: Event, group: [Event]) -> some View {
        let timestamp = model.browsingDay ? event.time : "\(event.day) · \(event.time)"
        let spoken = (model.browsingDay ? "" : event.day + " ") + event.time + " " + String(event.label.prefix(80))
        let subtitle = model.timeline ? event.kind : summary(group)
        let source = event.device == model.vault?.library.device ? "This Mac" : "Device · " + String(event.device.prefix(6))
        let count = model.timeline ? 1 : Set(group.map(\.device)).count
        let devices = count > 1 ? String(count) + " devices" : source
        return Button { model.selected = event.id } label: {
            VStack(alignment: .leading, spacing: 9) {
                HStack {
                    Text(event.label).font(.headline).lineLimit(2)
                    Spacer(minLength: 6)
                    Text(timestamp).font(.caption).monospacedDigit().foregroundStyle(.secondary)
                }
                Text(subtitle).foregroundStyle(.secondary).lineLimit(1)
                Divider()
                HStack {
                    Text(devices)
                    Spacer()
                    Image(systemName: "chevron.right")
                }.font(.caption).foregroundStyle(.secondary)
            }.frame(maxWidth: .infinity, alignment: .leading).padding()
                .background(.background, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(.quaternary))
        }.buttonStyle(.plain).id(event.id)
            .accessibilityLabel(spoken + ", " + subtitle + ", " + devices)
            .accessibilityHint("Open memory")
    }

    var body: some View {
        let items = model.visible
        let groups = Dictionary(grouping: items, by: \.group)
        let roots = Self.memoryRoots(items, groups: groups)
        let rows = model.timeline ? items : roots
        if rows.isEmpty {
            Spacer()
            Text(model.browsingDay ? "No captures on this day." : "No matching captures.").foregroundStyle(.secondary)
            Spacer()
        } else {
            Text(String(groups.count) + (groups.count == 1 ? " memory · " : " memories · ") + summary(items))
                .foregroundStyle(.secondary)
            ScrollViewReader { scroll in
                if model.browsingDay && roots.count > 1 {
                    rail(roots, groups, scroll)
                }
                ScrollView {
                LazyVGrid(columns: [model.timeline ? GridItem(.flexible()) : GridItem(.adaptive(minimum: 230))], spacing: 12) {
                    ForEach(rows) { event in
                        card(event, group: groups[event.group] ?? [])
                    }
                }.padding(2)
                }
            }
        }
    }
}

struct Capture: View {
    @ObservedObject var model: Workspace
    @ViewValue private var text = ""
    @ViewValue private var file: URL? = nil
    @ViewValue private var target = ""
    @ViewValue private var targetConfirmed = true
    @ViewValue private var errorText = ""
    @FocusState private var editing: Bool
    @ViewValue private var pending: [Event] = []
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Capture").font(.title.bold())
            Group {
                TextEditor(text: $text).accessibilityLabel("Note or link").frame(height: 100)
                    .focused($editing).onAppear { editing = true }
                Button(file?.lastPathComponent ?? "Attach file…") {
                    if let chosen = model.chooseInput() { file = chosen }
                }
                if file != nil {
                    Button("Remove attachment") { file = nil }
                }
                let captureDay = pending.first?.day ?? localStamp(model.captureClock())
                let roots = model.events.filter { $0.target == nil && $0.day == captureDay }
                Text("Save to").font(.headline)
                ScrollView {
                    VStack(alignment: .leading, spacing: 4) {
                        destination("", "New memory")
                        ForEach(roots.reversed()) { event in
                            destination(event.id, event.time + " · " + String(event.label.prefix(48)))
                        }
                    }.padding(2)
                }.frame(height: min(120, CGFloat(roots.count + 1) * 32 + 4))
            }.disabled(!pending.isEmpty)
            if !errorText.isEmpty { Text(errorText).foregroundStyle(.red) }
            HStack {
                Button("Cancel") { model.composing = false }.keyboardShortcut(.cancelAction)
                Spacer()
                Button(pending.isEmpty ? "Save" : "Retry") { save() }
                    .keyboardShortcut(.return, modifiers: .command)
                    .buttonStyle(.borderedProminent).disabled(text.isEmpty && file == nil)
            }
        }.padding(24).frame(width: 480)
    }
    private func destination(_ id: String, _ name: String) -> some View {
        Button { target = id; targetConfirmed = true; errorText = "" } label: {
            Label(name, systemImage: targetConfirmed && target == id ? "checkmark.circle.fill" : "circle")
                .lineLimit(1).frame(maxWidth: .infinity, minHeight: 28, alignment: .leading)
                .contentShape(Rectangle())
        }.buttonStyle(.plain)
            .accessibilityAddTraits(targetConfirmed && target == id ? .isSelected : [])
    }
    private func save() {
        guard let vault = model.vault else { return }
        do {
            if pending.isEmpty {
                let lib = vault.library, now = model.captureClock()
                guard targetConfirmed && lib.canCapture(to: target, day: localStamp(now)) else {
                    errorText = targetConfirmed
                        ? "That memory is from a previous day. Choose a destination to save your draft."
                        : "Choose a destination to save your draft."
                    target = ""
                    targetConfirmed = false
                    return
                }
                var dest: String? = target.isEmpty ? nil : target
                var batch = [Event]()
                if !text.isEmpty {
                    let link = ["https", "http"].contains(URL(string: text)?.scheme?.lowercased() ?? "")
                    let note = lib.capture(Data(text.utf8), name: link ? "Link" : "Note", mime: "text/plain",
                                           kind: link ? "Link" : "Note", target: dest, now: now)
                    batch.append(note)
                    dest = note.group
                }
                if let file {
                    let meta = try file.resourceValues(forKeys: [.fileSizeKey, .isRegularFileKey])
                    guard meta.isRegularFile == true, let size = meta.fileSize, (1...8*1024*1024).contains(size)
                    else { throw Failure.limit }
                    // A missing Launch Services type must not reject a readable original.
                    let type = try? file.resourceValues(forKeys: [.contentTypeKey]).contentType
                    batch.append(lib.capture(try Data(contentsOf: file), name: file.lastPathComponent,
                                             mime: type?.preferredMIMEType ?? "application/octet-stream",
                                             kind: type?.conforms(to: .image) == true ? "Photo" : "File", target: dest, now: now))
                }
                pending = batch
            }
            try vault.save(pending)
            model.today()
            model.message = "Saved on this Mac"
            model.composing = false
        } catch {
            // A size refusal occurs before any write. Keep the draft editable.
            if case Failure.limit = error { pending = [] }
            errorText = error.localizedDescription
        }
    }
}

struct Detail: View {
    @ObservedObject var model: Workspace
    let initial: Event
    @ViewValue private var chosen: Event? = nil
    var body: some View {
        let item = chosen ?? initial
        VStack(alignment: .leading) {
            HStack {
                Text("Memory").font(.title.bold())
                Spacer()
                Button("Back") { model.selected = nil }.keyboardShortcut(.cancelAction)
            }
            HStack {
                ScrollView {
                    ForEach(model.events.filter { $0.group == initial.group && (model.device.isEmpty || model.device == $0.device) }) { event in
                        Button(String(event.label.prefix(48))) { chosen = event }.lineLimit(2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }.frame(width: 170)
                Divider()
                ScrollView {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(item.label).textSelection(.enabled)
                        if item.kind == "Photo", let image = NSImage(data: item.data) {
                            Image(nsImage: image).resizable().scaledToFit().accessibilityLabel(item.name)
                        }
                        Text(item.day + " · " + item.time + " · " + item.source + " · " + item.device.prefix(6))
                        Text(item.mime + " · " + String(item.data.count) + " bytes").foregroundStyle(.secondary)
                        Button("Save original…") { model.write(item.data, name: item.name) }
                        Text(model.message)
                    }.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }.padding(24).frame(width: 690, height: 440)
    }
}
