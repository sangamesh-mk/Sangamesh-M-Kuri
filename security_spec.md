# Firestore Security Specification (`portfolio`, `analytics`, `analytics_visitors`)

## 1. Data Invariants
1. **Owner-Only Portfolio Mutations**: Only the authenticated, email-verified Google user `sangameshmkuri94@gmail.com` can create, update, or delete `/portfolio/main`.
2. **Public Single-Doc Read Only**: Anonymous visitors may call `get` on `/portfolio/main` and `/analytics/profile_visits`. Collection-wide `list` queries are disabled (`allow list: if false`) on `/portfolio`, `/analytics`, and `/analytics_visitors` to prevent scraping or visitor enumeration.
3. **Singleton Document Locks**: Only `/portfolio/main` and `/analytics/profile_visits` are permitted inside their respective collections.
4. **Atomic +1 Visit Counters & Zero Fraudulent Bulk Jumps**:
   - Creating `/analytics/profile_visits` requires `totalVisits == 1`, `uniqueVisitors == 1`, `updatedAt == request.time`, and atomic creation of the referenced `/analytics_visitors/{lastVisitorId}` document (`existsAfter(...)`).
   - Updating `/analytics/profile_visits` requires `totalVisits == existing().totalVisits + 1`, `uniqueVisitors == existing().uniqueVisitors` OR `uniqueVisitors == existing().uniqueVisitors + 1`, and `updatedAt == request.time`.
   - Incrementing `uniqueVisitors` by `+1` is strictly gated by Pillar 7 atomicity (`!exists(/databases/$(database)/documents/analytics_visitors/$(incoming().lastVisitorId)) && existsAfter(/databases/$(database)/documents/analytics_visitors/$(incoming().lastVisitorId))`), preventing unique-visitor inflation without a genuinely new anonymous visitor document.
5. **Privacy & Bounded Schema**: `/analytics_visitors/{visitorId}` stores zero PII—only an anonymous alphanumeric ID (`8..64` chars), integer `visitCount` (starting at `1` and strictly incrementing by `+1` per visit), immutable `createdAt == request.time`, and `lastSeenAt == request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated Portfolio Write**: `create` on `/portfolio/main` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Non-Owner Google User**: `update` on `/portfolio/main` signed in as `visitor@example.com` (`email_verified: true`) -> `PERMISSION_DENIED`.
3. **Unverified Owner Email Spoof**: `create` on `/portfolio/main` with `email == 'sangameshmkuri94@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
4. **Arbitrary Doc ID Injection**: `create` on `/analytics/other-doc` -> `PERMISSION_DENIED` (`docId == 'profile_visits'` fails).
5. **Long/Poisoned ID**: `get` on `/analytics_visitors/aaa...` (>64 chars or invalid chars) -> `PERMISSION_DENIED`.
6. **Bulk Counter Inflation**: `update` on `/analytics/profile_visits` setting `totalVisits: existing().totalVisits + 500` -> `PERMISSION_DENIED`.
7. **Unbacked Unique Counter Inflation**: `update` on `/analytics/profile_visits` setting `uniqueVisitors: existing().uniqueVisitors + 1` with an already-existing `lastVisitorId` -> `PERMISSION_DENIED` (`!exists(...)` fails).
8. **Shadow Field Injection on Analytics**: `update` on `/analytics/profile_visits` adding `fakeField: true` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly` + `hasOnly` rejects).
9. **Immutable Timestamp / ID Tampering**: `update` on `/analytics_visitors/{id}` modifying `createdAt` or `visitorId` -> `PERMISSION_DENIED`.
10. **Forged Future `updatedAt`**: `update` on `/analytics/profile_visits` with `updatedAt != request.time` -> `PERMISSION_DENIED`.
11. **Arbitrary `visitCount` Jump**: `update` on `/analytics_visitors/{id}` setting `visitCount: existing().visitCount + 10` -> `PERMISSION_DENIED`.
12. **Visitor Enumeration (`list`)**: `list` query on `/analytics_visitors` or `/analytics` -> `PERMISSION_DENIED`.
