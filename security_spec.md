# Security Specification — AlgoLoka

## 1. Data Invariants
1. **Identity Integrity**: Every document in `/users/{uid}`, `/progress/{uid}`, and `/submissions/{id}` must bind its `uid` field strictly to `request.auth.uid`.
2. **PII Isolation**: User email addresses live only inside `/users/{uid}` and are readable strictly by the owning user (`isOwner(uid)`) or verified researcher admin (`isAdmin()`).
3. **Privilege Escalation Guard**: Newly registered users cannot self-assign `role: "admin"` unless their verified token email matches the bootstrapped researcher email (`synsgate14@gmail.com`) or an existing `/admins/{uid}` document.
4. **Pre-Test / Post-Test Integrity**: Students may submit `preTestScore` and `postTestScore` only once (when existing value is `null`). Only a verified admin may reset or delete records.
5. **Append-Only Submissions**: Audit logs inside `/submissions/{submissionId}` cannot be updated by clients (`allow update: if false`).
6. **Public Academic Profile**: `/appSettings/profile` stores non-PII thesis metadata, learning outcomes, and APA references. Public `get` is permitted; writes are restricted exclusively to `isAdmin()`.
7. **Timestamp Integrity**: `createdAt` and `updatedAt` fields must strictly match `request.time`.

## 2. Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Student tries to create `/users/{otherUid}` with spoofed `uid`.
2. Student tries to update `/users/{ownUid}` setting `role: "admin"`.
3. Unverified email spoof matching admin email tries to `list /progress`.
4. Non-admin authenticated student tries to `get /users/{otherUid}` (PII leak).
5. Non-admin authenticated student tries to `list /progress` (score leak).
6. Student tries to update `/progress/{ownUid}` with a shadow field `isVerified: true`.
7. Student tries to overwrite `preTestScore` after it is already locked (non-null).
8. Student tries to inject a 1MB string into `displayName` or `className`.
9. Student tries to create `/progress/{ownUid}` before `/users/{ownUid}` exists.
10. Student tries to inject invalid `nGainCategory: "Super"`.
11. Student tries to `update` an existing `/submissions/{id}` document.
12. Non-admin tries to overwrite `/appSettings/profile`.
