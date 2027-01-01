import SwiftUI
import UniformTypeIdentifiers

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
                    .overlay(alignment: .topLeading) {
                        if text.isEmpty {
                            Text("Write a thought or paste a link…").foregroundStyle(.secondary)
                                .padding(6).allowsHitTesting(false).accessibilityHidden(true)
                        }
                    }
                    .clipShape(RoundedRectangle(cornerRadius: 9))
                    .overlay(RoundedRectangle(cornerRadius: 9).stroke(editing ? Color.accentColor : .secondary.opacity(0.4)))
                Button {
                    if let chosen = model.chooseInput() { file = chosen }
                } label: {
                    Label(file?.lastPathComponent ?? "Attach file…", systemImage: "paperclip").lineLimit(1)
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
                    .buttonStyle(.borderedProminent).disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && file == nil)
            }
        }.padding(24).frame(width: 480)
    }
    private func destination(_ id: String, _ name: String) -> some View {
        Button { target = id; targetConfirmed = true; errorText = "" } label: {
            Label(name, systemImage: targetConfirmed && target == id ? "checkmark.circle.fill" : "circle")
                .lineLimit(1).frame(maxWidth: .infinity, minHeight: 28, alignment: .leading)
                .padding(.horizontal, 8)
                .background(targetConfirmed && target == id ? Color.accentColor.opacity(0.15) : .clear,
                            in: RoundedRectangle(cornerRadius: 9))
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
                if !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    let link = text.range(of: #"(?i)^https?://\S+$"#, options: .regularExpression) != nil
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
