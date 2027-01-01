import SwiftUI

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
            CommandGroup(after: .saveItem) {
                Button("Export encrypted backup…") { model.exportBackup() }
                    .keyboardShortcut("e", modifiers: [.command, .shift])
                    .disabled(model.vault == nil || model.composing || model.selected != nil || model.settings)
                Button("Lock library") { model.lock() }
                    .keyboardShortcut("l", modifiers: [.command, .shift])
                    .disabled(model.vault == nil || model.composing || model.selected != nil || model.settings)
            }
            CommandGroup(replacing: .newItem) {
                Button("Capture") { model.composing = true }
                    .keyboardShortcut("n").disabled(model.vault == nil || model.selected != nil || model.composing || model.settings)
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
    @Published var searching = false
    @Published var settings = false
    var browsingDay: Bool { !searching && query.isEmpty && media.isEmpty }
    func deviceLabel(_ id: String) -> String {
        id == vault?.library.device ? "This Mac" : "Device · " + String(id.prefix(6))
    }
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
    func exportBackup() { write(nil, name: "Recall-" + localStamp(Date()) + ".recall") }
    func lock() { settings = false; today(); message = ""; vault = nil }
    func today() { searching = false; date = Date(); query = ""; media = ""; device = ""; selected = nil }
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
    @AppStorage("recall.appearance") private var appearance = "System"
    @Environment(\.colorScheme) private var scheme
    private var creating: Bool { !model.exists && restoring == nil }
    var body: some View {
        VStack(spacing: 0) {
            if model.vault == nil { gate } else { workspace }
            if !model.message.isEmpty && !model.settings && model.selected == nil {
                Text(model.message).padding(10).textSelection(.enabled)
                    .task(id: model.message) {
                        guard model.message == "Saved on this Mac" || model.message == "Saved a copy" else { return }
                        do { try await Task.sleep(for: .seconds(6)) } catch { return }
                        model.message = ""
                    }
            }
        }
        .preferredColorScheme(appearance == "Dark" ? .dark : appearance == "Light" ? .light : nil)
        .sheet(isPresented: $model.settings) { preferences }
        .sheet(isPresented: $model.composing) { Capture(model: model) }
        .sheet(item: Binding(get: {
            model.events.first { $0.id == model.selected }
        }, set: { model.selected = $0?.id })) { event in
            Detail(model: model, initial: event)
        }
    }
    private var gate: some View {
        VStack(alignment: .leading, spacing: 16) {
            Label("Recall", systemImage: "scope").font(.largeTitle.bold())
            Text(creating ? "Create a local library" : restoring == nil ? "Unlock your library" : "Restore encrypted backup").font(.title2)
            Text("Only on this Mac. Keep your passphrase and a separate encrypted backup.").foregroundStyle(.secondary)
            SecureField("Passphrase", text: $password).help("Use at least 12 characters")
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
            model.searching = true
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

    private var preferences: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text("Settings").font(.title.bold())
                Spacer()
                Button("Done") { model.settings = false }.keyboardShortcut(.cancelAction)
            }
            Divider()
            Picker("Appearance", selection: $appearance) {
                ForEach(["Light", "Dark", "System"], id: \.self) { Text($0) }
            }.pickerStyle(.segmented)
            Divider()
            Text("Data & privacy").font(.headline)
            Text("Keep an encrypted backup and your passphrase separately.").foregroundStyle(.secondary)
            Button("Export encrypted backup…", action: model.exportBackup)
            Button("Lock library", action: model.lock)
            if !model.message.isEmpty { Text(model.message) }
        }.padding(24).frame(width: 430)
    }
    private var toolbar: some View {
        HStack(spacing: 12) {
            HStack(spacing: 6) {
                Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
                TextField("Find anything…", text: $model.query)
                    .accessibilityLabel("Find anything").focused($searching).textFieldStyle(.plain)
                    .onChange(of: model.query) { _, value in if !value.isEmpty { model.searching = true } }
                mediaButton("Voice", "Find voice recordings", "waveform")
                mediaButton("Photo", "Find photos", "photo")
            }.padding(.horizontal, 10).frame(maxWidth: 580, minHeight: 40)
                .background(.quaternary.opacity(0.5), in: RoundedRectangle(cornerRadius: 9))
                .overlay(RoundedRectangle(cornerRadius: 9).stroke(searching ? Color.accentColor : .secondary.opacity(0.25)))
            Spacer(minLength: 0)
            Button { model.composing = true } label: {
                Label("Capture", systemImage: "plus").fontWeight(.semibold)
                    .frame(width: 106, height: 40).foregroundStyle(.white)
                    .background(Color(red: 0.15, green: 0.41, blue: 0.33), in: RoundedRectangle(cornerRadius: 9))
            }.buttonStyle(.plain)
        }
    }
    private var workspace: some View {
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Image(systemName: "scope").foregroundStyle(.white).frame(width: 30, height: 30)
                        .background(Color(red: 0.15, green: 0.41, blue: 0.33), in: RoundedRectangle(cornerRadius: 9))
                    Text("Recall").font(.title.bold())
                }.padding(.leading, 8).padding(.bottom, 16)
                navigation("Today", "calendar", active: model.browsingDay) { model.today() }
                navigation("Search", "magnifyingglass", active: !model.browsingDay) {
                    model.searching = true
                    searching = true
                }.keyboardShortcut("f")
                Spacer()
                navigation("Settings", "gearshape", active: model.settings) {
                    model.message = ""
                    model.settings = true
                }.keyboardShortcut(",")
                Text("Local library").foregroundStyle(.secondary).padding(10)
            }.buttonStyle(.plain).padding(.horizontal, 12).padding(.vertical, 24)
                .frame(width: 170, alignment: .leading).background(.quaternary.opacity(0.4))
            Divider()
            VStack(alignment: .leading, spacing: 16) {
                toolbar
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
                .background(scheme == .dark ? Color(red: 0.13, green: 0.15, blue: 0.16) : Color(red: 0.975, green: 0.98, blue: 0.985))
        }
    }
}
