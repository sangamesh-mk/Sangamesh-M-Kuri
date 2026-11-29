# Firestore Security Specification (`portfolio`)

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the authenticated, email-verified Google user `sangameshmkuri94@gmail.com` can create, update, or delete `/portfolio/main`.
2. **Public Single-Doc Read Only**: Anonymous visitors may call `get` on `/portfolio/main` to view the published portfolio. Collection-wide `list` queries are disabled (`allow list: if false`) to prevent scraping.
3. **Singleton Document Lock**: Only the canonical document ID `main` (validated by `isValidId(docId) && docId == 'main'`) is readable or writable inside `/portfolio/{docId}`.
4. **Immutable Ownership & Creation Timestamp**: `ownerUid` must equal `request.auth.uid` on create and remain identical on update; `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on every write.
5. **Bounded Types & Strict Keys**: `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update block shadow/ghost fields, and all arrays/nested profile maps are type- and size-bounded.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated Write**: `create` on `/portfolio/main` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Non-Owner Google User**: `update` on `/portfolio/main` signed in as `visitor@example.com` (`email_verified: true`) -> `PERMISSION_DENIED`.
3. **Unverified Owner Email Spoof**: `create` on `/portfolio/main` with `email == 'sangameshmkuri94@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
4. **Arbitrary Doc ID Injection**: `create` on `/portfolio/arbitrary-doc` by owner -> `PERMISSION_DENIED` (`docId == 'main'` fails).
5. **Long/Poisoned ID**: `get` on `/portfolio/aaa...` (>128 chars or invalid characters) -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Create**: `create` on `/portfolio/main` including extra key `isAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` rejects).
7. **Shadow Field Injection on Update**: `update` on `/portfolio/main` injecting `adminOverride: true` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly` rejects).
8. **Owner UID Spoofing**: `create` on `/portfolio/main` with `ownerUid: 'other-uid'` -> `PERMISSION_DENIED`.
9. **Immutable Timestamp Tampering**: `update` on `/portfolio/main` attempting to modify `createdAt` -> `PERMISSION_DENIED`.
10. **Forged Future `updatedAt`**: `update` on `/portfolio/main` with `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Oversized/Wrong Type Array Injection**: `update` with `projects: "not-a-list"` or `projects.size() > 50` -> `PERMISSION_DENIED`.
12. **Collection Scrape (`list`)**: `list` query on `/portfolio` -> `PERMISSION_DENIED`.
