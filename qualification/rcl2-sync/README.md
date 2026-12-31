# RCL2 prep · local synthetic encrypted sync contract

**Qualification only**, pinned integrated Recall dev `b36c741c09404b08b4e991b33878f87e5b1c20b1`. RCL1 remains under review and RCL2 requires its acceptance. This executable experiment addresses selected R09/R10/R11/R21 failure boundaries from the approved architecture before implementation. It is not a production service, website integration, cloud account setup, authentication system or adopted wire contract. No cost, deployment, service provisioning, real user material, or prototype change.

## One small runnable experiment

```sh
node --js-base-64 --test qualification/rcl2-sync/contract.test.mjs
```

Node versions supporting typed-array Base64/hex natively need no flag. No package dependencies, network, browser, DB server or persistent personal files. The tests create and remove private temp directories of synthetic material.

- Each client uses actual integrated v1 `capture`, `append`, `seal`, `open` and original hash/reference validation. Its temporary outbox contains encrypted event envelopes only; the local library remains v1-encrypted. Account, device, cursor and encrypted snapshot/outbox replace together in one fixture-file transaction.
- WebCrypto AES-256-GCM, random 96-bit IV, explicit authenticated context of fixture version/account/device/event ID. Fixture-generated in-memory, nonextractable account keys; no wrapping or key recovery implementation. Event IDs and captured metadata remain unchanged inside authenticated ciphertext.
- The log accepts only a synthetic pre-authorized account/device principal, exact bounded envelope fields and canonical Base64. No plaintext event, hash, title, source URL or original sent to this log. Routing IDs, sizes, order, traffic metadata remain visible. Exact replay returns the original sequence and a digest of the identical envelope; conflicting replay refuses. The fixture serializes concurrent calls in one process and writes an opaque JSON file using exclusive temporary write, file fsync, rename and directory fsync before returning ACK. Client removes its pinned pending event only on matching account/device/ID/envelope digest; does not change pull cursor.
- Pull sequence is per account. Client verifies page routing/contiguity, authenticates each event and validates via existing v1 library before atomically persisting snapshot and cursor. Failed decryption or validation does not advance cursor. Server cannot authenticate an unknown ciphertext with no content key; a syntactically valid malicious item could still enter an opaque log. Client detects it. A recovery/quarantine policy is required before production.

## Measured result

31 December 2026 · Linux x86_64, Node 24.24.0, existing pinned v1 module. Actual local executable test, not a mock API call. Initial primary scenario executed with `node --js-base-64 --test`: **PASS 1/1** (test 11.23 s). Additional quota scenario executed separately with `--test-name-pattern='quota refusal'`: **PASS 1/1** (2.42 s). No paid service or full browser-suite repetition.

| Boundary | Observed |
|---|---|
| Lost durable ACK and reconstructed client/log from disk | Replay returns identical original sequence and acknowledgement; wrong-device ACK retains queue; correct ACK removes one event |
| Concurrent exact duplicate, conflicting ciphertext reuse | Identical receipt and sequence; conflict refused |
| Account/device mismatch, wrong authorized tenant, invalid device, revoked fixture principal | Refused or empty tenant-scoped pull; old decrypted offline copy still readable |
| Corrupted ciphertext and stale pull page | File unchanged and cursor unchanged after failed authentication; compatible page applies; replayed old page rejected |
| Two-device append and another separate account | Both original events and group link exact after pull/reopen; other account has independent sequence and content |
| Opaque files | Synthetic plaintext markers and original's Base64 text absent from log and client snapshots |
| Fixture quota | Seven bounded opaque entries admitted; next write refused; original log/client bytes, pinned queued ID and local original unchanged after reopening; alternate principal cannot open pinned local state |

## Not yet selected or qualified

This is a single-process Linux file-backed conformance fixture; no production database transaction, power-loss/fault injection, multi-process writer, TLS/real authentication, token verification/expiry, actual IndexedDB/SQLite integration, browser eviction, signed acknowledgements, paging, provider quotas, blob/chunk upload verification, key pairing/recovery/rotation, mutable operations/tombstones, conflict-resolution policy or physical synchronization proof. Server-to-client boundary here is a trusted local function call; SHA-256 ACK digest compares identity, not authentication/signature. Fixture limits (64 KiB envelope, 256 KiB serialized log) are deliberately tiny test bounds and **not** proposed production limits. Client commands are deliberately sequential; concurrency across client processes remains unqualified. The name `recall.sync.fixture.v1` labels experimental associated data, not an accepted production format. Review canonical wire/versioning, nonce/key lifecycle, authorization and negative tests with independent security review before real data.

Next: HQ must accept RCL1; reconcile v1 trial limits and sync contract requirements; choose the production provider, authentication, recovery and quota design only under the existing no-cost gate. Reuse this test's acceptance cases rather than deploying this filesystem harness. No changes to the browser app, cloud resources, native clients, or authoritative live tracker in this review-only draft; HQ records its disposition.

## Follow-up · ambiguous rename before parent directory sync

Independent review identified a visible-but-unconfirmed state: if rename succeeds and parent-directory fsync fails, replay previously could observe the entry and return its ACK without confirming durability. The fixture now starts a reconstructed log unconfirmed, clears confirmation before any publish attempt, and re-fsyncs the visible file plus parent directory before identical replay ACK or pull. Known-confirmed serialized state in the same instance need not repeat fsync. New successful atomic publication still fsyncs the temp file, renames and fsyncs the parent before its receipt.

The third test injects a synthetic failure at the exact post-rename/pre-parent-sync boundary. The row is visible, initial push rejects without ACK, client bytes and queued original remain unchanged. Reconstructed replay **and pull** still reject when confirmation sync is injected to fail. With the fault removed, reconstruction confirms durability, returns the original ID/sequence, removes the queue exactly once and stores no duplicate; a subsequent known-confirmed replay/pull performs no repeated sync. A fresh reconstruction reconfirms before pull.

Actual combined **3/3 PASS** at Node 24.24.0 (10.39 s total; fault case 1.43 s), rerunning only the three affected fixture scenarios. The callback is a test-only timing/failure seam in this local filesystem fixture, not production API. This simulates a directory-sync failure and reconstructed state, **not real power loss, filesystem crash testing, client-side write-fault qualification, or a production durability guarantee**. No application changes or real data.
