# Security Specification — Casa Herrera Hoteles

## 1. Data Invariants
- Public catalog (`products`, `heroSlides`, `gallery`, `settings`) is read-only to visitors; only verified administrators (`casaherrerahoteles@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may create, update, or delete.
- `testimonials` may be read publicly only when `published == true` (or by admins regardless of `published`); public visitors cannot list unpublished testimonials or forge admin-approved timestamps (`createdAt == request.time`).
- `reservations` contains guest PII (`guestName`, `guestPhone`) and MUST NEVER be readable (`get` or `list`) by unauthenticated or non-admin users. Visitors may only `create` a reservation with `status == 'Pendiente'` and `createdAt == request.time`. Only admins can read, update `status`, or delete reservations.
- All document IDs must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
- All string fields have strict `.size()` bounds matching `firebase-blueprint.json`.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/products/p1` -> Denied (not admin).
2. Non-admin `update` on `/settings/business` to hijack `whatsappNumber` -> Denied.
3. Unauthenticated `get` or `list` on `/reservations` -> Denied (PII protection).
4. Visitor `create` on `/reservations/r1` with `status: 'Confirmada'` -> Denied (must start `'Pendiente'`).
5. Visitor `create` on `/reservations/r1` with extra ghost field `isAdmin: true` -> Denied (`hasOnly`).
6. Spoofed admin token with `email: 'casaherrerahoteles@gmail.com'` and `email_verified: false` -> Denied.
7. Admin `create` on `/products/invalid id with spaces` -> Denied (`isValidId`).
8. Visitor `create` on `/reservations/r1` with forged past `createdAt` -> Denied (`request.time`).
9. Visitor `list` on `/testimonials` querying unpublished reviews -> Denied (`resource.data.published == true`).
10. Admin `create` on `/products/p1` with 2KB `name` string -> Denied (`.size() <= 120`).
11. Non-admin `create` on `/admins/hackerUid` -> Denied (self-privilege escalation blocked).
12. Visitor `update` on `/reservations/r1` -> Denied (only admins can update reservations).
