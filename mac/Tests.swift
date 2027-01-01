import Foundation

@main struct Checks {
    static func searchAndDestinationChecks() throws {
        let lib = Library()
        func fixture(_ id: String, _ at: String, _ day: String, target: String? = nil) -> Event {
            let bytes = Data("search 東京".utf8)
            return Event(id: id, account: lib.account, device: lib.device, target: target,
                at: at, day: day, time: "10:00", name: "Note", mime: "text/plain",
                source: "Synthetic", kind: "Note", hash: digest(bytes), data: bytes)
        }
        let old = fixture("old", "2026-01-01T10:00:00Z", "2026-01-01")
        let root = fixture("root", "2026-01-02T10:00:00Z", "2026-01-02")
        let middle = fixture("middle", "2026-01-02T10:00:00.050Z", root.day)
        let newest = fixture("a", "2026-01-02T10:00:00.100Z", root.day, target: root.id)
        let equal = fixture("b", "2026-01-02T10:00:00.100Z", root.day)
        let input = [old, root, middle, equal, newest]
        let search = orderedCaptures(input.filter { $0.matches("東京") }, searching: true)
        precondition(search == [newest, equal, middle, root, old])
        let groups = Dictionary(grouping: search, by: \.group)
        precondition(search.filter { groups[$0.group]?.first?.id == $0.id } == [newest, equal, middle, old])
        precondition(orderedCaptures(input.filter { $0.day == root.day }, searching: false) == [root, middle, equal, newest])
        var saved = lib
        for event in input { try saved.append(event) }
        precondition(saved.captureRoots(day: root.day) == [root, middle, equal])
        precondition(saved.canCapture(to: root.id, day: root.day))
        precondition(!saved.canCapture(to: root.id, day: "2026-01-03"))
        precondition(saved.canCapture(to: "", day: "2026-01-03"))
        print("PASS parsed search order, latest matching groups, stable Today order, stale destination guard")
    }

    static func main() throws {
        let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        let live = dir.appendingPathComponent("local.recall")
        let backup = dir.appendingPathComponent("backup.recall")
        let copy = dir.appendingPathComponent("restored.recall")
        let password = "synthetic-東京-only"
        func refuse(_ fn: () throws -> Void) {
            do { try fn(); fatalError("Expected refusal") } catch {}
        }
        if CommandLine.arguments[2] == "write" {
            let v = try Vault.create(live, password: password)
            let note = v.library.capture(Data("Café 東京".utf8), name:"Note", mime:"text/plain", kind:"Note")
            let photo = v.library.capture(Data([0,255,42]), name:"sample.bin", mime:"application/octet-stream", kind:"File", target:note.id)
            try v.save([note,photo])
            try JSONEncoder().encode(note).write(to:dir.appendingPathComponent("retry.json"))
            // Terminate immediately after the durable receipt, before normal shutdown.
            _exit(0)
        }
        if CommandLine.arguments[2] == "browser" {
            let b = try Vault.unlock(dir.appendingPathComponent("browser.recall"),password:password)
            precondition(b.library.events.count == 3 && b.library.events.last?.label == "browser append")
            print("PASS browser append reopened by Mac")
            return
        }
        try searchAndDestinationChecks()
        let v = try Vault.unlock(live,password:password)
        let retry = try JSONDecoder().decode(Event.self,from:Data(contentsOf:dir.appendingPathComponent("retry.json")))
        try v.save([retry])
        precondition(v.library.events.count == 2 && v.library.events.filter{$0.matches("東京")}.count == 1)
        let original = try Data(contentsOf:live)
        precondition(original.range(of:Data("sample.bin".utf8)) == nil)
        try v.export(to:backup)
        refuse { _ = try Vault.unlock(backup,password:"incorrect",restoreTo:copy) }
        var bad = try JSONSerialization.jsonObject(with:original) as! [String:Any]
        var cipher = Data(base64Encoded:bad["cipher"] as! String)!
        cipher[0] ^= 1
        bad["cipher"] = cipher.base64EncodedString()
        let damaged = dir.appendingPathComponent("damaged")
        try JSONSerialization.data(withJSONObject:bad).write(to:damaged)
        refuse { _ = try Vault.unlock(damaged,password:password,restoreTo:copy) }
        precondition(!FileManager.default.fileExists(atPath:copy.path))
        let restored = try Vault.unlock(backup,password:password,restoreTo:copy)
        precondition(restored.library.events == v.library.events && restored.library.device != v.library.device)
        refuse { _ = try Vault.unlock(backup,password:password,restoreTo:live) }
        let stale = try Vault.unlock(copy,password:password)
        let fresh = restored.library.capture(retry.data,name:"Note",mime:"text/plain",kind:"Note")
        try restored.save([fresh])
        refuse { try stale.save([fresh]) }
        refuse { try v.save([fresh,Library().capture(retry.data,name:"Note",mime:"text/plain",kind:"Note")]) }
        let unchanged = try Data(contentsOf:live)
        precondition(unchanged == original)
        let after = try Vault.unlock(copy,password:password)
        precondition(after.library.events.count == 3 && after.library.events[1].data == Data([0,255,42]))
        print("PASS restart, retry, Unicode, original, atomic batch, stale writer, wrong password, tamper, isolated restore")
    }
}
