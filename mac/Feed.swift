import SwiftUI
import ImageIO

struct CapturePreview: View {
    let event: Event
    let size: CGFloat
    private var thumbnail: CGImage? {
        guard event.kind == "Photo",
              let source = CGImageSourceCreateWithData(event.data as CFData, nil) else { return nil }
        return CGImageSourceCreateThumbnailAtIndex(source, 0, [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: Int(size * 2)
        ] as CFDictionary)
    }
    var body: some View {
        Group {
            if let image = thumbnail {
                Image(decorative: image, scale: 2).resizable().scaledToFill()
            } else {
                let icons = ["Photo": "photo", "Voice": "waveform", "Link": "link", "Note": "note.text"]
                Image(systemName: icons[event.kind] ?? "doc").font(.title3)
            }
        }.frame(width: size, height: size).background(.quaternary.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: 8)).accessibilityHidden(true)
    }
}

struct Feed: View {
    @Environment(\.colorScheme) private var scheme
    @ObservedObject var model: Workspace
    @FocusState private var focused: String?
    private var green: Color {
        scheme == .dark ? Color(red: 0.56, green: 0.79, blue: 0.65) : Color(red: 0.15, green: 0.41, blue: 0.33)
    }
    private var paper: Color {
        scheme == .dark ? Color(red: 0.17, green: 0.19, blue: 0.20) : .white
    }
    private func summary(_ events: [Event]) -> String {
        let counts = Dictionary(grouping: events, by: \.kind)
        return counts.keys.sorted().map { key in
            let count = counts[key]?.count ?? 0
            return String(count) + " " + key.lowercased() + (count == 1 ? "" : "s")
        }.joined(separator: " · ")
    }
    static func memoryRoots(_ items: [Event], groups: [String: [Event]]) -> [Event] {
        items.filter { groups[$0.group]?.first?.id == $0.id }
    }
    private func time(_ first: Event, _ group: [Event]) -> String {
        if !model.browsingDay { return first.day + " · " + first.time }
        let end = group.last?.time ?? first.time
        return first.time == end ? first.time : first.time + "–" + end
    }
    private func step(_ delta: Int) {
        if let day = Calendar.current.date(byAdding: .day, value: delta, to: model.date) {
            model.date = min(day, Date())
        }
    }
    private func heading(_ items: [Event], _ count: Int) -> some View {
        let current = Calendar.current.isDateInToday(model.date)
        let devices = Set(items.map(\.device)).count
        let memories = String(count) + (count == 1 ? " memory" : " memories")
        let captures = String(items.count) + (items.count == 1 ? " capture" : " captures")
        let sources = String(devices) + (devices == 1 ? " device" : " devices")
        return HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(model.browsingDay ? model.date.formatted(.dateTime.weekday(.wide).month(.wide).day()) : "Your local library")
                    .font(.system(size: 11, weight: .semibold)).textCase(.uppercase).foregroundStyle(.secondary)
                Text(model.browsingDay ? (current ? "Today" : localStamp(model.date)) : "Search")
                    .font(.system(size: 30, weight: .bold))
                Text(memories + " · " + captures + (devices > 0 ? " · " + sources : "")).foregroundStyle(.secondary)
            }
            Spacer()
            if model.browsingDay {
                Button { step(-1) } label: { Image(systemName: "chevron.left").frame(width: 24, height: 32) }
                    .buttonStyle(.plain).accessibilityLabel("Previous day").keyboardShortcut(.leftArrow, modifiers: [.command, .option])
                DatePicker("Pick date", selection: $model.date, in: ...Date(), displayedComponents: .date).labelsHidden()
                Button { step(1) } label: { Image(systemName: "chevron.right").frame(width: 24, height: 32) }
                    .buttonStyle(.plain).accessibilityLabel("Next day").disabled(current)
                    .keyboardShortcut(.rightArrow, modifiers: [.command, .option])
            } else {
                Button("Clear") { model.today() }
            }
        }
    }
    private var controls: some View {
        HStack {
            Picker("Device", selection: $model.device) {
                Text("All devices").tag("")
                ForEach(Set(model.events.map(\.device)).sorted(), id: \.self) { id in
                    Text(model.deviceLabel(id)).tag(id)
                }
            }.labelsHidden().frame(width: 154)
            Spacer()
            Picker("Layout", selection: $model.timeline) {
                Label("Glance", systemImage: "square.grid.2x2").tag(false)
                Label("Timeline", systemImage: "list.bullet").tag(true)
            }.labelsHidden().pickerStyle(.segmented).frame(width: 190)
        }.controlSize(.large)
    }
    private func railButton(_ first: Event, _ captures: [Event], _ scroll: ScrollViewProxy) -> some View {
        let span = time(first, captures)
        let types = summary(captures)
        let label = "Jump to " + span + " " + String(first.label.prefix(32)) + ", " + types
        return Button {
            scroll.scrollTo("card-" + first.id, anchor: .top)
            focused = first.id
        } label: {
            HStack {
                Text(span).bold().monospacedDigit().foregroundStyle(green).frame(width: 110, alignment: .leading)
                Text(types).lineLimit(1)
                Spacer()
            }.padding(.horizontal, 12).frame(height: 36).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityLabel(label)
    }
    private func rail(_ roots: [Event], _ groups: [String: [Event]], _ scroll: ScrollViewProxy) -> some View {
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(roots) { first in
                    let captures = groups[first.group] ?? [first]
                    railButton(first, captures, scroll)
                    if first.id != roots.last?.id { Divider().padding(.horizontal, 12) }
                }
            }
        }.frame(height: CGFloat(min(3, roots.count) * 37))
            .background(paper, in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(.secondary.opacity(0.25)).allowsHitTesting(false))
    }
    private func glance(_ event: Event, _ group: [Event], _ devices: String) -> some View {
        let photos = group.filter { $0.kind == "Photo" }.prefix(2)
        return VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .top) {
                Text(String(event.label.prefix(120))).font(.system(size: 16, weight: .semibold)).lineLimit(2)
                Spacer(minLength: 4)
                Text(time(event, group)).font(.system(size: 12)).monospacedDigit().foregroundStyle(.secondary).fixedSize()
            }
            HStack(spacing: 6) {
                if photos.isEmpty { CapturePreview(event: event, size: 36) }
                ForEach(photos) { CapturePreview(event: $0, size: 76) }
                Text(summary(group)).font(.system(size: 12, weight: .medium)).lineLimit(3)
            }.foregroundStyle(green)
            Divider()
            HStack {
                Text(devices).lineLimit(1)
                Spacer()
                Image(systemName: "chevron.right")
            }.font(.system(size: 12)).foregroundStyle(.secondary)
        }
    }
    private func card(_ event: Event, group: [Event]) -> some View {
        let timeline = model.timeline
        let count = Set(group.map(\.device)).count
        let devices = !timeline && count > 1 ? String(count) + " devices" : model.deviceLabel(event.device)
        let stamp = time(event, timeline ? [event] : group)
        let label = stamp + " " + String(event.label.prefix(80)) + ", " + (timeline ? event.kind : summary(group)) + ", " + devices
        let open = {
            model.message = ""
            model.selected = event.id
        }
        return Button(action: open) {
            Group {
                if timeline {
                    HStack(spacing: 12) {
                        Text(stamp).monospacedDigit().foregroundStyle(.secondary)
                        CapturePreview(event: event, size: 44).foregroundStyle(green)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(String(event.label.prefix(100))).font(.headline).lineLimit(2)
                            Text(event.kind + " · " + devices).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Image(systemName: "chevron.right").foregroundStyle(.secondary)
                    }
                } else { glance(event, group, devices) }
            }.frame(maxWidth: .infinity, alignment: .leading).padding(14)
                .background(paper, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(focused == event.id ? green : .secondary.opacity(0.25)))
                .contentShape(Rectangle())
        }.buttonStyle(.plain)
            .focusable(true, interactions: .edit)
            .focused($focused, equals: event.id)
            .onKeyPress(keys: [.space, .return]) { _ in open(); return .handled }
            .id("card-" + event.id)
            .accessibilityLabel(label).accessibilityHint("Open memory")
    }
    var body: some View {
        let items = model.visible
        let groups = Dictionary(grouping: items, by: \.group)
        let roots = Self.memoryRoots(items, groups: groups)
        let rows = model.timeline ? items : roots
        heading(items, roots.count)
        ScrollViewReader { scroll in
            if model.browsingDay && !roots.isEmpty { rail(roots, groups, scroll) }
            controls
            if rows.isEmpty {
                Text(model.browsingDay ? "No captures on this day." : model.events.isEmpty ? "No captures in this library yet." : "No matches. Try a different keyword or device.")
                    .foregroundStyle(.secondary).frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                ScrollView {
                    LazyVGrid(columns: [model.timeline ? GridItem(.flexible()) : GridItem(.adaptive(minimum: 252), spacing: 12, alignment: .top)], spacing: 12) {
                        ForEach(rows) { event in card(event, group: groups[event.group] ?? []) }
                    }.padding(3)
                }
            }
        }
    }
}
