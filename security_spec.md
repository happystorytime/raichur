# Security Specification: Karnataka RTO & Tractor Showroom ERP Cross-Device Sync

## 1. Data Invariants
1. Every document lives strictly under `/users/{userId}/...` where `userId == request.auth.uid` and `request.auth.token.email_verified == true`.
2. Every document stores `ownerId == request.auth.uid`, which is immutable after creation (`incoming().ownerId == existing().ownerId`).
3. Every document ID (`{clientId}`, `{vehicleId}`, `{tractorId}`, `{workId}`, `{expenseId}`, `{metaId}`) must match `^[a-zA-Z0-9_\-]+$` (`1..128` chars) and match `incoming().id`.
4. Every write enforces strict schema key sets (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` + full schema validation on update) and server timestamps (`serverUpdatedAt == request.time`).
5. No user may read, list, create, update, or delete any document under another user's `/users/{otherUserId}` path.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read/list**: `get(/users/u1/clients/KA-CL-001)` with `auth == null` -> DENY.
2. **Cross-user read (PII leak)**: User `u2` reads `/users/u1/clients/KA-CL-001` (contains Aadhaar/mobile/address) -> DENY.
3. **Cross-user list (scraping)**: User `u2` lists `/users/u1/clients` -> DENY.
4. **Unverified email spoof**: `auth = { uid: 'u1', token: { email_verified: false } }` writes `/users/u1/clients/KA-CL-001` -> DENY.
5. **Identity spoofing (`ownerId` mismatch)**: User `u1` creates `/users/u1/clients/KA-CL-001` with `ownerId: 'u2'` -> DENY.
6. **Document ID poisoning**: User `u1` writes `/users/u1/clients/bad$id..150chars` -> DENY.
7. **Shadow / ghost field injection**: User `u1` creates client with extra key `isAdmin: true` -> DENY.
8. **Immutable field mutation**: User `u1` updates `/users/u1/clients/KA-CL-001` changing `ownerId` or `id` -> DENY.
9. **Client-forged timestamp**: User `u1` creates/updates record with `serverUpdatedAt: new Date('2020-01-01')` instead of `request.time` -> DENY.
10. **Negative / poisoned numeric values**: User `u1` creates work item with `fees: -500` or `pendingAmount: "free"` -> DENY.
11. **Oversized string DoS / Denial-of-Wallet**: User `u1` writes client with `notes` of 10,000 characters (`> 500`) -> DENY.
12. **Unprotected / unknown collection write**: User `u1` attempts write to `/clients/KA-CL-001` or `/users/u1/other/doc1` -> DENY by catch-all deny rule.
