import Foundation

@main struct Capacity {
    static func timed<T>(_ label: String, _ body: () throws -> T) rethrows -> T {
        let start = ProcessInfo.processInfo.systemUptime
        let value = try body()
        print(label, Int((ProcessInfo.processInfo.systemUptime - start)*1000), "ms")
        return value
    }
    static func main() throws {
        let dest = URL(fileURLWithPath: CommandLine.arguments[1]).appendingPathComponent("large.recall")
        let pass = "measure-synthetic-trial"
        let vault = try Vault.create(dest,password:pass)
        let bytes = Data(repeating: 73, count: 8*1024*1024)
        var events = (0..<1000).map { index in
            vault.library.capture(Data("Fixture-\(index)".utf8), name:"Note",mime:"text/plain",kind:"Note")
        }
        for (index, size) in [bytes.count, bytes.count, bytes.count-524288].enumerated() {
            events.append(vault.library.capture(bytes.prefix(size),name:"Test-\(index)",mime:"application/octet-stream",kind:"File"))
        }
        try timed("batch") { try vault.save(events) }
        let loaded = try timed("unlock") { try Vault.unlock(dest,password:pass) }
        let match = timed("search") { loaded.library.events.filter { $0.matches("Fixture-999") } }
        precondition(match.count == 1)
        let note = loaded.library.capture(Data("End".utf8),name:"Note",mime:"text/plain",kind:"Note")
        try timed("append") { try loaded.save([note]) }
        let before = try Data(contentsOf:dest)
        let plain = JSONEncoder()
        plain.outputFormatting = [.withoutEscapingSlashes]
        print("serialized",try plain.encode(loaded.library).count,"encrypted",before.count)
        do {
            try loaded.save([loaded.library.capture(bytes.prefix(1024*1024),name:"overflow",mime:"application/octet-stream",kind:"File")])
            fatalError("Accepted oversized library")
        } catch Failure.limit {}
        let after = try Data(contentsOf:dest)
        precondition(before == after && loaded.library.events.count == 1004)
        print("PASS refused overflow, original snapshot preserved")
    }
}
