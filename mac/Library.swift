import Foundation
import CryptoKit
import CommonCrypto

enum Failure: String, LocalizedError {
    case invalid = "Invalid library, capture or backup. Nothing saved."
    case conflict = "Library changed or retry conflicts. Reopen before saving."
    case limit = "Choose a nonempty original up to 8 MiB. Library limit is 32 MiB."
    case password = "Use at least 12 characters and confirm the same passphrase."
    case unlock = "Wrong passphrase or damaged backup. Nothing changed."
    case unavailable = "Storage unavailable. Check free space and access."
    var errorDescription: String? { rawValue }
}

func uuid() -> String { UUID().uuidString.lowercased() }
func digest(_ bytes: Data) -> String {
    SHA256.hash(data: bytes).map { String(format: "%02x", $0) }.joined()
}
func localStamp(_ date: Date, format: String = "yyyy-MM-dd") -> String {
    let formatter = DateFormatter()
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.dateFormat = format
    return formatter.string(from: date)
}

struct Event: Codable, Identifiable, Equatable {
    let id, account, device: String
    let target: String?
    let at, day, time, name, mime, source, kind, hash: String
    let data: Data
    // Browser roots must contain explicit JSON null rather than an omitted key.
    func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(id, forKey: .id)
        try c.encode(account, forKey: .account)
        try c.encode(device, forKey: .device)
        try c.encode(target, forKey: .target)
        try c.encode(at, forKey: .at)
        try c.encode(day, forKey: .day)
        try c.encode(time, forKey: .time)
        try c.encode(name, forKey: .name)
        try c.encode(mime, forKey: .mime)
        try c.encode(source, forKey: .source)
        try c.encode(kind, forKey: .kind)
        try c.encode(hash, forKey: .hash)
        try c.encode(data, forKey: .data)
    }
    var group: String { target ?? id }
    var label: String {
        ["Note", "Link"].contains(kind) ? String(decoding: data, as: UTF8.self) : name
    }
    func matches(_ query: String) -> Bool {
        query.isEmpty || [label, name, day, time, kind, source, device, mime].contains {
            $0.localizedCaseInsensitiveContains(query)
        }
    }
}

// Parse exchange timestamps once per capture. Search orders actual hits newest
// first (ID tie-break); Today keeps chronological order and insertion order on ties.
func orderedCaptures(_ events: [Event], searching: Bool) -> [Event] {
    let fractional = ISO8601DateFormatter()
    fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    let plain = ISO8601DateFormatter()
    plain.formatOptions = [.withInternetDateTime]
    let dated = events.enumerated().map { index, event in
        (index: index, event: event, instant: fractional.date(from: event.at) ?? plain.date(from: event.at))
    }
    return dated.sorted { lhs, rhs in
        if let a = lhs.instant, let b = rhs.instant, a != b { return searching ? a > b : a < b }
        // Retain malformed historical timestamps, but never rank them as recent.
        if (lhs.instant == nil) != (rhs.instant == nil) { return lhs.instant != nil }
        if searching && lhs.event.id != rhs.event.id { return lhs.event.id < rhs.event.id }
        return lhs.index < rhs.index
    }.map { $0.event }
}

struct Library: Codable, Equatable {
    var account = uuid()
    var device = uuid()
    var events: [Event] = []

    func captureRoots(day: String) -> [Event] {
        events.filter { $0.target == nil && $0.day == day }
    }

    func canCapture(to target: String, day: String) -> Bool {
        target.isEmpty || captureRoots(day: day).contains { $0.id == target }
    }

    func capture(_ bytes: Data, name: String, mime: String, kind: String,
                 target: String? = nil, now: Date = Date()) -> Event {
        Event(id: uuid(), account: account, device: device, target: target,
              at: ISO8601DateFormatter().string(from: now), day: localStamp(now),
              time: localStamp(now, format: "HH:mm"), name: name, mime: mime,
              source: "Mac", kind: kind, hash: digest(bytes), data: bytes)
    }

    mutating func append(_ event: Event) throws {
        guard event.account == account, !event.id.isEmpty, !event.device.isEmpty,
              event.day.range(of: #"^\d{4}-\d\d-\d\d$"#, options: .regularExpression) != nil,
              event.time.range(of: #"^([01]\d|2[0-3]):[0-5]\d$"#, options: .regularExpression) != nil,
              ["Photo","Voice","File","Link","Note"].contains(event.kind),
              digest(event.data) == event.hash else { throw Failure.invalid }
        guard (1...8*1024*1024).contains(event.data.count) else { throw Failure.limit }
        if let prior = events.first(where: { $0.id == event.id }) {
            guard event == prior else { throw Failure.conflict }
            return
        }
        if let root = event.target {
            guard events.contains(where: { $0.id == root && $0.target == nil && $0.day == event.day })
            else { throw Failure.invalid }
        }
        events.append(event)
    }
}

// Interoperate with the bounded browser trial. Each write uses a fresh GCM nonce.
private struct Envelope: Codable {
    var version = 1
    let salt, iv, cipher: Data
}
private let context = Data("Recall.local.v1".utf8)
private let limit = 32 * 1024 * 1024
private func derive(_ password: String, salt: Data) throws -> SymmetricKey {
    guard salt.count == 16 else { throw Failure.invalid }
    var output = [UInt8](repeating: 0, count: 32)
    let result = salt.withUnsafeBytes { bytes in
        CCKeyDerivationPBKDF(CCPBKDFAlgorithm(kCCPBKDF2), password, password.utf8.count,
            bytes.bindMemory(to: UInt8.self).baseAddress, salt.count,
            CCPseudoRandomAlgorithm(kCCPRFHmacAlgSHA256), 600000, &output, 32)
    }
    guard result == kCCSuccess else { throw Failure.unavailable }
    return SymmetricKey(data: output)
}

final class Vault {
    let url: URL
    private let key: SymmetricKey
    private let salt: Data
    private var previous: Data?
    private(set) var library: Library

    private init(_ url: URL, _ lib: Library, _ key: SymmetricKey, _ salt: Data, _ previous: Data?) {
        self.url = url
        self.library = lib
        self.key = key
        self.salt = salt
        self.previous = previous
    }

    static func create(_ url: URL, password: String) throws -> Vault {
        guard password.count >= 12 else { throw Failure.password }
        let salt = SymmetricKey(size: .bits128).withUnsafeBytes { Data($0) }
        let vault = try Vault(url, Library(), derive(password, salt: salt), salt, nil)
        try vault.commit(vault.library)
        return vault
    }

    static func unlock(_ url: URL, password: String, restoreTo destination: URL? = nil) throws -> Vault {
        guard let size = try url.resourceValues(forKeys: [.fileSizeKey]).fileSize,
              size <= limit * 4 / 3 + 1024 else { throw Failure.limit }
        let bytes = try Data(contentsOf: url)
        let vault: Vault
        do {
            let box = try JSONDecoder().decode(Envelope.self, from: bytes)
            guard box.version == 1, box.iv.count == 12, box.cipher.count <= limit + 16,
                  box.cipher.count > 16 else { throw Failure.invalid }
            let key = try derive(password, salt: box.salt)
            let sealed = try AES.GCM.SealedBox(combined: box.iv + box.cipher)
            let plain = try AES.GCM.open(sealed, using: key, authenticating: context)
            let lib = try JSONDecoder().decode(Library.self, from: plain)
            guard !lib.account.isEmpty, !lib.device.isEmpty else { throw Failure.invalid }
            var checked = Library(account: lib.account, device: lib.device)
            for event in lib.events { try checked.append(event) }
            guard checked.events.count == lib.events.count else { throw Failure.invalid }
            if destination != nil { checked.device = uuid() }
            vault = Vault(destination ?? url, checked, key, box.salt, destination == nil ? bytes : nil)
        } catch { throw Failure.unlock }
        if destination != nil { try vault.commit(vault.library) }
        return vault
    }

    func save(_ events: [Event]) throws {
        var next = library
        for event in events { try next.append(event) }
        if next != library { try commit(next) }
    }
    func export(to target: URL) throws {
        guard let previous, try Data(contentsOf: url) == previous else { throw Failure.conflict }
        try previous.write(to: target, options: .withoutOverwriting)
    }

    private func commit(_ next: Library) throws {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.withoutEscapingSlashes]
        let plain = try encoder.encode(next)
        guard plain.count <= limit else { throw Failure.limit }
        let sealed = try AES.GCM.seal(plain, using: key, authenticating: context)
        let box = Envelope(salt: salt, iv: sealed.nonce.withUnsafeBytes { Data($0) },
                           cipher: sealed.ciphertext + sealed.tag)
        let bytes = try encoder.encode(box)
        let directory = url.deletingLastPathComponent()
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true,
                                                attributes: [.posixPermissions: 0o700])
        let fd = Darwin.open(url.path + ".lock", O_CREAT | O_RDWR | O_NOFOLLOW, 0o600)
        guard fd >= 0 else { throw Failure.unavailable }
        defer { close(fd) }
        guard flock(fd, LOCK_EX | LOCK_NB) == 0 else { throw Failure.conflict }
        if let previous {
            guard try Data(contentsOf: url) == previous else { throw Failure.conflict }
        } else if FileManager.default.fileExists(atPath: url.path) { throw Failure.conflict }
        try bytes.write(to: url, options: .atomic)
        previous = bytes
        library = next
    }
}
