// Disposable macOS keychain only. Never query a default keychain.
import Foundation
import Security
import CryptoKit

struct Failure: Error { let status: OSStatus }
func check(_ result: OSStatus) throws {
    if result != errSecSuccess { throw Failure(status: result) }
}
func test() throws {
    let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    try FileManager.default.createDirectory(at: root, withIntermediateDirectories: false,
                                            attributes: [.posixPermissions: 0o700])
    defer { try? FileManager.default.removeItem(at: root) }
    let path = root.appendingPathComponent("synthetic.keychain").path
    let password = UUID().uuidString
    let key = SymmetricKey(size: .bits256)
    var ref: SecKeychain?
    try check(SecKeychainCreate(path, UInt32(password.utf8.count), password, false, nil, &ref))
    guard let vault = ref else { throw Failure(status: errSecParam) }
    var removed = false
    defer { if !removed { _ = SecKeychainDelete(vault) } }
    let service = "recall-qa", account = "synthetic"
    try key.withUnsafeBytes { bytes in
        try check(SecKeychainAddGenericPassword(vault, UInt32(service.utf8.count), service,
            UInt32(account.utf8.count), account, UInt32(bytes.count), bytes.baseAddress!, nil))
    }
    let original = Data("synthetic memory".utf8)
    let encrypted = try AES.GCM.seal(original, using: key)
    func read() throws -> SymmetricKey {
        var length: UInt32 = 0
        var ptr: UnsafeMutableRawPointer?
        try check(SecKeychainFindGenericPassword(vault, UInt32(service.utf8.count), service,
            UInt32(account.utf8.count), account, &length, &ptr, nil))
        guard let data = ptr else { throw Failure(status: errSecParam) }
        defer { SecKeychainItemFreeContent(nil, data) }
        return SymmetricKey(data: Data(bytes: data, count: Int(length)))
    }
    // Supply a disposable test key over an anonymous pipe, never argv or disk.
    func database(_ stage: String, _ secret: SymmetricKey) throws {
        let child = Process()
        child.executableURL = URL(fileURLWithPath: CommandLine.arguments[1])
        child.arguments = ["-IB", CommandLine.arguments[2], stage,
                           root.appendingPathComponent("isolated.db").path]
        let pipe = Pipe()
        child.standardInput = pipe
        try child.run()
        try pipe.fileHandleForWriting.write(contentsOf: secret.withUnsafeBytes { Data($0) })
        try pipe.fileHandleForWriting.close()
        child.waitUntilExit()
        guard child.terminationStatus == 0 else { throw Failure(status: errSecDecode) }
    }
    guard CommandLine.arguments.count == 3 else { throw Failure(status: errSecParam) }
    try database("vault-create", key)
    try check(SecKeychainLock(vault))
    do {
        _ = try read()
        throw Failure(status: errSecSuccess)
    } catch let error as Failure where [errSecInteractionNotAllowed, errSecAuthFailed].contains(error.status) {
        print("PASS locked refusal", error.status)
    }
    try check(SecKeychainUnlock(vault, UInt32(password.utf8.count), password, true))
    let recovered = try read()
    let restored = try AES.GCM.open(encrypted, using: recovered)
    try database("vault-open", recovered)
    guard restored == original else { throw Failure(status: errSecDecode) }
    try check(SecKeychainDelete(vault))
    removed = true
    print("PASS disposable unlock, key retrieval, AES-GCM recovery and removal")
}
do {
    try check(SecKeychainSetUserInteractionAllowed(false))
    try test()
} catch { print("Vault check failed", error); exit(1) }
