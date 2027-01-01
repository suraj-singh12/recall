import SwiftUI

@main @MainActor struct Interaction {
    static func settle(_ delay: Double = 0.2) {
        RunLoop.main.run(until: Date().addingTimeInterval(delay))
    }
    static func views(_ v: NSView) -> [NSView] { [v] + v.subviews.flatMap(views) }
    static func key(_ w: NSWindow, _ s: String, _ code: UInt16, _ flags: NSEvent.ModifierFlags = []) {
        for type in [NSEvent.EventType.keyDown, .keyUp] {
            let e = NSEvent.keyEvent(with:type, location:.zero, modifierFlags:flags,
                timestamp:ProcessInfo.processInfo.systemUptime, windowNumber:w.windowNumber,
                context:nil,characters:s,charactersIgnoringModifiers:s,isARepeat:false,keyCode:code)!
            if type == .keyDown && w.performKeyEquivalent(with:e) { continue }
            w.sendEvent(e)
        }
        settle()
    }
    static func click(_ w:NSWindow,_ x:CGFloat,_ y:CGFloat) {
        for type in [NSEvent.EventType.leftMouseDown,.leftMouseUp] {
            w.sendEvent(NSEvent.mouseEvent(with:type,location:NSPoint(x:x,y:w.contentView!.bounds.height-y),
                modifierFlags:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:w.windowNumber,
                context:nil,eventNumber:1,clickCount:1,pressure:1)!)
        }
        settle(0.45)
    }
    static func render(_ window: NSWindow, _ path: URL) throws {
        guard let host = window.contentView, let rep = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { throw Failure.invalid }
        host.cacheDisplay(in: host.bounds, to: rep)
        guard let image = NSImage(data: rep.representation(using: .png, properties: [:])!) else { throw Failure.invalid }
        let flat = NSImage(size: host.bounds.size)
        flat.lockFocus()
        NSColor.white.setFill()
        host.bounds.fill()
        image.draw(in: host.bounds)
        flat.unlockFocus()
        try NSBitmapImageRep(data: flat.tiffRepresentation!)?.representation(using: .png, properties: [:])?.write(to: path)
    }
    static func main() throws {
        _ = NSApplication.shared
        let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        let model = Workspace(directory: dir)
        let backup = dir.appendingPathComponent("export.recall")
        model.chooseOutput = { _ in backup }
        let w = NSWindow(contentRect:NSRect(x:20,y:20,width:890,height:580),styleMask:[.titled],backing:.buffered,defer:false)
        let host = NSHostingView(rootView: LibraryView(model:model).frame(width:890,height:580))
        w.contentView = host
        w.setContentSize(NSSize(width:890,height:580))
        w.setFrameOrigin(NSPoint(x:-10000,y:-10000))
        w.makeKeyAndOrderFront(nil)
        host.layoutSubtreeIfNeeded()
        settle()
        let fields = views(host).compactMap { $0 as? NSSecureTextField }
        precondition(fields.map { $0.accessibilityLabel() ?? $0.placeholderString } == ["Passphrase","Confirm passphrase"])
        for f in fields {
            w.makeFirstResponder(f)
            f.currentEditor()?.insertText("synthetic-fixture")
            w.makeFirstResponder(nil)
        }

        key(w,"\r",36)
        precondition(model.vault != nil)
        for i in 0...1 {
            click(w,810,36)
            guard let sheet = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 480 }) else {fatalError("No capture sheet")}
            try render(sheet, dir.appendingPathComponent("capture.png"))
            let controls = views(sheet.contentView!)
            let editor = controls.compactMap { $0 as? NSTextView }.first!
            sheet.makeFirstResponder(editor)
            editor.insertText(i == 0 ? "First note" : "Café 東京", replacementRange:NSRange(location:0,length:0))
            settle()
            let height = sheet.contentView!.bounds.height
            if i == 1 { click(sheet,70,height-90) }
            if i == 1 { key(sheet,"\r",36,.command) }
            else { click(sheet,425,height-34) }
            precondition(!model.composing && model.events.count == i+1)
            settle()
        }
        precondition(model.events[1].target == model.events[0].id)
        print("PASS Return create, click new, select append, Command-Return save")
        key(w,"f",3,.command)
        let search = views(host).compactMap { $0 as? NSTextField }.first!

        precondition(search.currentEditor() != nil && model.searching && !model.browsingDay)
        search.currentEditor()?.insertText("東京")
        settle()
        precondition(model.visible.count == 1 && model.query == "東京")
        try render(w, dir.appendingPathComponent("search.png"))
        click(w,330,250)
        precondition(model.selected == model.events[1].id)
        if let detail = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 690 }) {
            try render(detail, dir.appendingPathComponent("detail.png"))
            let saved = dir.appendingPathComponent("original.txt")
            model.chooseOutput = { _ in saved }
            key(detail, "\u{f702}", 123)
            click(detail, 320, 213)
            let bytes = try Data(contentsOf: saved)
            precondition(bytes == model.events[0].data)
            model.chooseOutput = { _ in backup }
            key(detail, "\u{f703}", 124)
            key(detail,"\u{1b}",53)
            settle(0.45)
        }
        precondition(model.selected == nil && model.query == "東京")

        click(w,72,493)
        guard let settings = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 430 }) else { fatalError("Settings missing") }
        try render(settings, dir.appendingPathComponent("settings.png"))
        let height = settings.contentView!.bounds.height
        click(settings,86,height-85)
        precondition(FileManager.default.fileExists(atPath:backup.path))
        try render(settings, dir.appendingPathComponent("export.png"))
        click(settings,72,settings.contentView!.bounds.height-68)
        precondition(model.vault == nil && model.query.isEmpty)
        print("PASS Command-F, Unicode search, detail, Escape, export, lock")
        func enter(_ field: NSSecureTextField) {
            w.makeFirstResponder(field)
            field.currentEditor()?.insertText("synthetic-fixture")
            w.makeFirstResponder(nil)
            key(w,"\r",36)
        }
        enter(views(host).compactMap { $0 as? NSSecureTextField }.first!)
        precondition(model.events.count == 2)
        let fresh = Workspace(directory:dir.appendingPathComponent("restore"))
        fresh.chooseInput = { backup }
        let next = NSHostingView(rootView:LibraryView(model:fresh).frame(width:890,height:580))
        w.contentView = next
        settle()
        click(w,370,420)
        let remaining = views(next).compactMap { $0 as? NSSecureTextField }
        precondition(remaining.count == 1)
        enter(remaining[0])
        precondition(fresh.events == model.events && fresh.vault?.library.device != model.vault?.library.device)
        print("PASS unlock and isolated restore via UI with injected file selections")
        let original = Data([0, 7, 255, 42])
        let attachment = dir.appendingPathComponent("sample.bin")
        try original.write(to: attachment)
        fresh.chooseInput = { attachment }
        click(w,810,36)
        guard let sheet = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 480 }) else { fatalError("Missing file sheet") }
        click(sheet,75,194)
        settle()
        click(sheet,425,sheet.contentView!.bounds.height-34)
        precondition(!fresh.composing && fresh.events.count == 3)
        precondition(fresh.events.last?.data == original && fresh.events.last?.name == "sample.bin")
        print("PASS file attachment and original bytes")

        // Advance the capture clock only. Keep the real machine clock untouched.
        click(w,810,36)
        guard let draft = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 480 }),
              let editor = views(draft.contentView!).compactMap({ $0 as? NSTextView }).first else {
            fatalError("Missing midnight draft")
        }
        draft.makeFirstResponder(editor)
        editor.insertText("Keep overnight", replacementRange:NSRange(location:0,length:0))
        settle()
        click(draft,75,194)
        click(draft,70,draft.contentView!.bounds.height-90)
        let tomorrow = Calendar.current.date(byAdding:.day, value:1, to:Date())!
        fresh.captureClock = { tomorrow }
        key(draft,"\r",36,.command)
        precondition(fresh.composing && fresh.events.count == 3 && editor.string == "Keep overnight")
        key(draft,"\r",36,.command)
        precondition(fresh.composing && fresh.events.count == 3)
        click(draft,70, draft.contentView!.bounds.height-118)
        key(draft,"\r",36,.command)
        precondition(!fresh.composing && fresh.events.count == 5)
        let note = fresh.events[3], file = fresh.events[4]
        precondition(note.day == localStamp(tomorrow) && note.target == nil && note.data == Data("Keep overnight".utf8))
        precondition(file.target == note.id && file.data == original)
        print("PASS midnight refusal, explicit new destination, draft and attachment preserved")
        let active = fresh.vault!
        let image = try Data(contentsOf: dir.appendingPathComponent("capture.png"))
        let photo = active.library.capture(image, name:"fixture.png", mime:"image/png", kind:"Photo")
        let voice = active.library.capture(original, name:"fixture.wav", mime:"audio/wav", kind:"Voice")
        try active.save([photo,voice])
        fresh.today()
        settle()
        try render(w, dir.appendingPathComponent("media.png"))
        click(w,710,118)
        precondition(!Calendar.current.isDateInToday(fresh.date) && fresh.visible.isEmpty)
        click(w,853,118)
        precondition(Calendar.current.isDateInToday(fresh.date))
        click(w,790,302)
        precondition(fresh.timeline)
        try render(w, dir.appendingPathComponent("timeline.png"))
        click(w,730,302)
        precondition(!fresh.timeline)
        click(w,320,225)
        try render(w, dir.appendingPathComponent("focused.png"))
        key(w," ",49)
        precondition(fresh.selected == fresh.events[2].id)
        guard let focused = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 690 }) else { fatalError("Missing rail detail") }
        key(focused,"\u{1b}",53)
        settle(0.45)
        print("PASS date arrows, Timeline, Glance, second rail target with keyboard activation")
        click(w,679,44)
        precondition(fresh.media == "Voice" && fresh.visible.map(\.id) == [voice.id])
        click(w,310,250)
        guard let playback = NSApp.windows.first(where: { $0 !== w && $0.isVisible && $0.frame.width == 690 }) else { fatalError("Missing voice detail") }
        click(playback,320,157)
        try render(playback, dir.appendingPathComponent("voice.png"))
        key(playback,"\u{1b}",53)
        settle(0.45)
        click(w,714,44)
        precondition(fresh.media == "Photo" && fresh.visible.map(\.id) == [photo.id])
        try render(w, dir.appendingPathComponent("photo.png"))
        fresh.query = "fixture.wav"
        precondition(fresh.visible.isEmpty)
        fresh.query = ""
        fresh.device = "unrelated"
        precondition(fresh.visible.isEmpty)
        click(w,60,94)
        precondition(fresh.media.isEmpty && fresh.device.isEmpty && fresh.browsingDay)
        print("PASS Mac media buttons, query and device intersection, Today reset")
    }
}
