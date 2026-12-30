// Disposable AppKit feasibility fixture. No global hotkey or clipboard monitoring.
import AppKit
import Foundation

final class Capture: NSObject {
    let board = NSPasteboard.withUniqueName()
    let root: URL
    var event = "one"
    var outcome = ""
    init(_ root: URL) { self.root = root }

    @objc func capture(_ sender: Any?) {
        outcome = "refused"
        guard let text = board.string(forType: .string), text == "Recall 👋 नमस्ते\n",
              let data = text.data(using: .utf8) else { return }
        let url = root.appendingPathComponent(event)
        do {
            if FileManager.default.fileExists(atPath: url.path) {
                if try Data(contentsOf: url) == data { outcome = "reopened" }
                return
            }
            try data.write(to: url, options: .atomic)
            outcome = "saved"
        } catch { outcome = "error" }
    }
}

func exercise() throws {
    let app = NSApplication.shared
    app.setActivationPolicy(.accessory)
    app.finishLaunching()
    let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    try FileManager.default.createDirectory(at: root, withIntermediateDirectories: false)
    defer { try? FileManager.default.removeItem(at: root) }
    let target = Capture(root)
    defer { target.board.releaseGlobally() }
    let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    defer { NSStatusBar.system.removeStatusItem(item) }
    let menu = NSMenu(title: "Recall")
    let action = menu.addItem(withTitle: "Capture", action: #selector(Capture.capture(_:)), keyEquivalent: "k")
    action.keyEquivalentModifierMask = [.command]
    action.target = target
    item.button!.title = "Recall QA"
    item.menu = menu
    menu.update()
    precondition(action.isEnabled && app.mainWindow == nil && item.isVisible)
    menu.performActionForItem(at: 0)
    precondition(target.outcome == "refused")
    precondition(target.board.setString("Recall 👋 नमस्ते\n", forType: .string))
    menu.performActionForItem(at: 0)
    precondition(target.outcome == "saved")
    target.outcome = ""
    let key = NSEvent.keyEvent(with: .keyDown, location: .zero, modifierFlags: [.command],
        timestamp: 1, windowNumber: 0, context: nil, characters: "k", charactersIgnoringModifiers: "k",
        isARepeat: false, keyCode: 40)!
    precondition(menu.performKeyEquivalent(with: key) && target.outcome == "reopened")
    let first = try Data(contentsOf: root.appendingPathComponent("one"))
    precondition(first == Data("Recall 👋 नमस्ते\n".utf8))
    target.event = "two"
    precondition(menu.performKeyEquivalent(with: key) && target.outcome == "saved")
    let names = try FileManager.default.contentsOfDirectory(atPath: root.path)
    precondition(names.sorted() == ["one", "two"] && app.mainWindow == nil)
    print("PASS closed window, empty refusal, status menu, Unicode, local shortcut, retry and deliberate repeat")
}
try exercise()
