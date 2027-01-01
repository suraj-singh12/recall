import SwiftUI

// Render only disposable synthetic views. Never capture the user's desktop.
@main struct Preview {
    @MainActor static func main() throws {
        _ = NSApplication.shared
        let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        let model = Workspace(directory: dir)
        let vault = try Vault.create(model.url, password: "preview-only-fixture")
        let a = vault.library.capture(Data("Design notes".utf8),name:"Note",mime:"text/plain",kind:"Note")
        let b = vault.library.capture(Data("An offline library".utf8),name:"Note",mime:"text/plain",kind:"Note",target:a.id)
        let c = vault.library.capture(Data("Reading list".utf8),name:"Note",mime:"text/plain",kind:"Note")
        try vault.save([a,b,c])
        model.vault = vault
        let groups = Dictionary(grouping: [a, b, c], by: \.group)
        precondition(Feed.memoryRoots([a, b, c], groups: groups).map(\.id) == [a.id, c.id])
        for theme in [ColorScheme.light, .dark] {
            let view = LibraryView(model:model).frame(width: 980,height:580).background(.background).environment(\.colorScheme,theme)
            let host = NSHostingView(rootView: view.tint(Color(red:0.15,green:0.41,blue:0.33)))
            let frame = NSRect(x:0, y:0, width:980, height:580)
            let window = NSWindow(contentRect:frame,styleMask:[.borderless],backing:.buffered,defer:false)
            window.contentView = host
            host.frame = frame
            host.layoutSubtreeIfNeeded()
            RunLoop.main.run(until:Date().addingTimeInterval(0.4))
            guard let rep = host.bitmapImageRepForCachingDisplay(in:frame) else { throw Failure.invalid }
            host.cacheDisplay(in:frame,to:rep)
            guard let image = rep.representation(using:.png,properties:[:]) else { throw Failure.invalid }
            try image.write(to:dir.appendingPathComponent(theme == .light ? "light.png" : "dark.png"))
        }
    }
}
