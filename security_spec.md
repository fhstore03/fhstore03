# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Product Ownership & Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `/products/{productId}`. `ownerId` and `createdAt` are immutable after creation; `updatedAt` must equal `request.time`.
2. **Campaign Integrity**: Only verified admins may manage `/campaigns/{campaignId}`. `discountPercent` must remain bounded `[0, 90]`, and `ownerId`/`createdAt` are immutable.
3. **StoreConfig Singleton**: `/storeConfig/main` is the single public configuration document (`allow list: if false`, `allow delete: if false`). Only verified admins may create or update it, with `updatedBy == request.auth.uid` and `updatedAt == request.time`.
4. **Privilege Escalation Prevention**: Non-admin authenticated users cannot create or modify `/admins/{userId}` documents or inject shadow fields into any collection.
5. **No PII Exposure**: Publicly readable storefront documents (`products`, `campaigns`, `storeConfig/main`) store zero customer PII.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Create**: Anonymous request attempts `setDoc('/products/p1', ...)` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Create**: Verified non-admin Google user attempts `setDoc('/products/p2', ...)` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Non-admin attempts `setDoc('/admins/' + uid, { email, role: 'admin', createdAt })` -> `PERMISSION_DENIED`.
4. **Unverified Admin Email Spoof**: User with `email == 'fhstore003@gmail.com'` and `email_verified == false` attempts product write -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Product**: Admin payload adds `{ isVerified: true }` -> `PERMISSION_DENIED`.
6. **Oversized Path ID Poisoning**: Document ID of 200 characters or invalid characters (`bad/id!`) -> `PERMISSION_DENIED`.
7. **Negative / Invalid Price**: Product with `price: -50` or `price: "100"` -> `PERMISSION_DENIED`.
8. **Unbounded Variants Array**: Product with `variants: []` or 20 variants -> `PERMISSION_DENIED`.
9. **Spoofed Client Timestamp**: Product create/update with `createdAt: new Date(0)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
10. **Immutable Owner Tampering**: Product update attempting to modify `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
11. **Unauthorized StoreConfig Deletion**: Admin or user attempts `deleteDoc('/storeConfig/main')` -> `PERMISSION_DENIED`.
12. **Arbitrary StoreConfig Doc ID / List**: Attempt to list `/storeConfig` or write `/storeConfig/evil` -> `PERMISSION_DENIED`.
