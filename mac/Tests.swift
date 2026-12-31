import Foundation

@main struct Checks {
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
