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
    @Published var date = Date()
    @Published var device = ""
    @Published var selected: String?
    @Published var timeline = false
    let url: URL
    init(directory: URL = .applicationSupportDirectory) {
        url = directory.appending(path: "Recall Mac Trial/Library.recall")
    }
    var exists: Bool { FileManager.default.fileExists(atPath: url.path) }
    var events: [Event] { vault?.library.events ?? [] }
    var visible: [Event] {
        let day = localStamp(date)
        return events.filter {
            (device.isEmpty || device == $0.device) && (query.isEmpty ? $0.day == day : $0.matches(query))
        }.sorted { $0.at < $1.at }
    }
    func perform(_ action: () throws -> Void) {
        message = ""
        do { try action() } catch { message = error.localizedDescription }
    }
    func today() { date = Date(); query = ""; device = ""; selected = nil }
    func write(_ bytes: Data?, name: String) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = (name as NSString).lastPathComponent
        guard panel.runModal() == .OK, let target = panel.url else { return }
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
                    let panel = NSOpenPanel()
                    if panel.runModal() == .OK { restoring = panel.url }
                }
            }
        }.textFieldStyle(.roundedBorder).frame(width: 340).padding(32)
    }
    private var workspace: some View {
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 20) {
                Label("Recall", systemImage: "circle.hexagongrid").font(.title.bold())
                Button { model.today() } label: { Label("Today", systemImage: "calendar") }
                Button { searching = true } label: { Label("Search", systemImage: "magnifyingglass") }
                    .keyboardShortcut("f")
                Spacer()
                Button { model.write(nil, name: "Recall-" + localStamp(Date()) + ".recall") } label: {
                    Label("Export backup…", systemImage: "lock.doc")
                }.help("Export an encrypted backup to a new file")
                Button { model.today(); model.message = ""; model.vault = nil } label: {
                    Label("Lock library", systemImage: "lock")
                }
                Text("Local library").foregroundStyle(.secondary)
            }.buttonStyle(.plain).padding(20).frame(width: 186, alignment: .leading).background(.quaternary.opacity(0.4))
            Divider()
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    TextField("Find anything…", text: $model.query).focused($searching).textFieldStyle(.roundedBorder)
                    Button { model.composing = true } label: { Label("Capture", systemImage: "plus") }
                        .buttonStyle(.borderedProminent)
                }
                HStack {
                    Text(model.query.isEmpty ? (Calendar.current.isDateInToday(model.date) ? "Today" : localStamp(model.date)) : "Search")
                        .font(.largeTitle.bold())
                    Spacer()
                    if model.query.isEmpty {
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
            }.padding(24)
        }
    }
}

struct Feed: View {
    @ObservedObject var model: Workspace
    func summary(_ events: [Event]) -> String {
        let counts = Dictionary(grouping: events, by: \.kind)
        return counts.keys.sorted().map { key in
            let count = counts[key]?.count ?? 0
            return "\(count) " + key.lowercased() + (count == 1 ? "" : "s")
        }.joined(separator: " · ")
    }
    var body: some View {
        let items = model.visible
        let groups = Dictionary(grouping: items, by: \.group)
        let roots = items.filter { groups[$0.group]?.first?.id == $0.id }
        let rows = model.timeline ? items : roots
        if rows.isEmpty {
            Spacer()
            Text(model.query.isEmpty ? "No captures on this day." : "No matching captures.").foregroundStyle(.secondary)
            Spacer()
        } else {
            Text(String(groups.count) + (groups.count == 1 ? " memory · " : " memories · ") + summary(items))
                .foregroundStyle(.secondary)
            ScrollView {
                LazyVGrid(columns: [model.timeline ? GridItem(.flexible()) : GridItem(.adaptive(minimum: 230))], spacing: 12) {
                    ForEach(rows) { event in
                        Button { model.selected = event.id } label: {
                            VStack(alignment: .leading, spacing: 9) {
                                HStack {
                                    Image(systemName: "clock")
                                    Text((model.query.isEmpty ? "" : event.day + " · ") + event.time).monospacedDigit()
                                }.font(.caption).foregroundStyle(.secondary)
                                Text(event.label).font(.headline).lineLimit(2)
                                Text(model.timeline ? event.kind : summary(groups[event.group] ?? []))
                                    .foregroundStyle(.secondary).lineLimit(1)
                            }.frame(maxWidth: .infinity, alignment: .leading).padding()
                                .background(.background, in: RoundedRectangle(cornerRadius: 12))
                                .overlay(RoundedRectangle(cornerRadius: 12).stroke(.quaternary))
                        }.buttonStyle(.plain)
                    }
                }.padding(2)
            }
        }
    }
}

struct Capture: View {
    @ObservedObject var model: Workspace
    @ViewValue private var text = ""
    @ViewValue private var file: URL? = nil
    @ViewValue private var target = ""
    @ViewValue private var errorText = ""
    @ViewValue private var pending: [Event] = []
    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Capture").font(.title.bold())
            Group {
                TextEditor(text: $text).accessibilityLabel("Note or link").frame(height: 100)
                Button(file?.lastPathComponent ?? "Attach file…") {
                    let panel = NSOpenPanel()
                    if panel.runModal() == .OK { file = panel.url }
                }
                Picker("Save to", selection: $target) {
                    Text("New memory").tag("")
                    ForEach(model.events.filter { $0.target == nil && $0.day == localStamp(Date()) }) {
                        Text(String($0.label.prefix(45))).tag($0.id)
                    }
                }
            }.disabled(!pending.isEmpty)
            if !errorText.isEmpty { Text(errorText).foregroundStyle(.red) }
            HStack {
                Button("Cancel") { model.composing = false }.keyboardShortcut(.cancelAction)
                Spacer()
                Button(pending.isEmpty ? "Save" : "Retry") { save() }
                    .buttonStyle(.borderedProminent).disabled(text.isEmpty && file == nil)
            }
        }.padding(24).frame(width: 480)
    }
    private func save() {
        guard let vault = model.vault else { return }
        do {
            if pending.isEmpty {
                let lib = vault.library, now = Date()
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
                    let meta = try file.resourceValues(forKeys: [.fileSizeKey, .contentTypeKey, .isRegularFileKey])
                    guard meta.isRegularFile == true, let size = meta.fileSize, (1...8*1024*1024).contains(size)
                    else { throw Failure.limit }
                    let type = meta.contentType ?? .data
                    batch.append(lib.capture(try Data(contentsOf: file), name: file.lastPathComponent,
                                             mime: type.preferredMIMEType ?? "application/octet-stream",
                                             kind: type.conforms(to: .image) ? "Photo" : "File", target: dest, now: now))
                }
                pending = batch
            }
            try vault.save(pending)
            model.today()
            model.message = "Saved on this Mac"
            model.composing = false
        } catch { errorText = error.localizedDescription }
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
                            Image(nsImage: image).resizable().scaledToFit()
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
