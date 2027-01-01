import SwiftUI
import AVFAudio

private struct VoicePlayer: View {
    let event: Event
    @ViewValue private var player: AVAudioPlayer? = nil
    @ViewValue private var unavailable = false
    var body: some View {
        if unavailable {
            Text("Preview unavailable. Save the original to play it in another app.").foregroundStyle(.secondary)
        } else {
            HStack {
                Button("Play recording") {
                    do {
                        if player == nil { player = try AVAudioPlayer(data: event.data) }
                        unavailable = player?.play() != true
                    } catch { unavailable = true }
                }
                Button("Pause") { player?.pause() }.disabled(player == nil)
            }.onDisappear { player?.stop() }
        }
    }
}

struct Detail: View {
    @ObservedObject var model: Workspace
    let initial: Event
    @ViewValue private var chosen: String? = nil
    private func original(_ item: Event, _ position: String) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(item.kind + " · " + position).font(.headline)
                Text(item.label).textSelection(.enabled)
                if item.kind == "Photo", let image = NSImage(data: item.data) {
                    Image(nsImage: image).resizable().scaledToFit().accessibilityLabel(item.name)
                } else if item.kind == "Voice" {
                    VoicePlayer(event: item)
                } else if item.kind == "Link", let url = URL(string: item.label),
                          ["http", "https"].contains(url.scheme?.lowercased() ?? ""), url.host != nil {
                    Link("Open link", destination: url)
                }
                Text(item.day + " · " + item.time + " · " + item.source + " · " + model.deviceLabel(item.device))
                    .foregroundStyle(.secondary)
                DisclosureGroup("Original details") {
                    Text(item.at + " · " + item.mime + " · " + String(item.data.count) + " bytes · SHA-256 " + item.hash)
                        .textSelection(.enabled).foregroundStyle(.secondary)
                }
                Button("Save original…") { model.write(item.data, name: item.name) }
                if !model.message.isEmpty { Text(model.message) }
            }.frame(maxWidth: .infinity, alignment: .leading).padding(6)
        }.id(item.id)
    }
    var body: some View {
        let items = model.events.filter { $0.group == initial.group && (model.device.isEmpty || model.device == $0.device) }
        let index = items.firstIndex { $0.id == (chosen ?? initial.id) } ?? 0
        if !items.isEmpty {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text("Memory").font(.title.bold())
                    Spacer()
                    Button("Back") { model.selected = nil }.keyboardShortcut(.cancelAction)
                }
                Divider()
                HStack(alignment: .top, spacing: 12) {
                    ScrollViewReader { scroll in
                        ScrollView {
                            LazyVStack(alignment: .leading, spacing: 4) {
                                ForEach(items) { event in
                                    let selected = event.id == items[index].id
                                    Button {
                                        model.message = ""
                                        chosen = event.id
                                    } label: {
                                        HStack {
                                            CapturePreview(event: event, size: 36)
                                            VStack(alignment: .leading, spacing: 4) {
                                                Text(String(event.label.prefix(64))).lineLimit(2)
                                                Text(event.time + " · " + event.kind).foregroundStyle(.secondary)
                                            }
                                        }.padding(8).frame(maxWidth: .infinity, alignment: .leading)
                                            .background(selected ? Color.accentColor.opacity(0.18) : .clear, in: RoundedRectangle(cornerRadius: 9))
                                            .contentShape(Rectangle())
                                    }.buttonStyle(.plain).accessibilityAddTraits(selected ? .isSelected : []).id(event.id)
                                }
                            }.padding(4)
                        }.frame(width: 208)
                            .onChange(of: index, initial: true) { _, _ in scroll.scrollTo(items[index].id) }
                    }
                    Divider()
                    original(items[index], String(index + 1) + " of " + String(items.count))
                }
                if items.count > 1 {
                    Divider()
                    HStack {
                        Spacer()
                        Button("Previous") { model.message = ""; chosen = items[index-1].id }
                            .disabled(index == 0).keyboardShortcut(.leftArrow, modifiers: [])
                        Button("Next") { model.message = ""; chosen = items[index+1].id }
                            .disabled(index == items.count-1).keyboardShortcut(.rightArrow, modifiers: [])
                    }
                }
            }.padding(24).frame(width: 690, height: 440)
        }
    }
}
