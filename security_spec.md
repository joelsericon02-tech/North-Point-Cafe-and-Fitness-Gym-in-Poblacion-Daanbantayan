# Security Specification — North Point Bookings

## 1. Data Invariants
- A `Booking` document may only be created with `status == "new"` and `createdAt == request.time`.
- Customer PII (`customerName`, `email`, `phone`, `details`) stored in `/bookings/{bookingId}` can only be read (`get`/`list`), updated, or deleted by a verified admin (`isAdmin()`).
- Updates to a `Booking` may only change `status` and `updatedAt` (`request.time`), keeping `createdAt` and `type` immutable.
- Every document ID path variable must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- No client can write to `/admins/{userId}`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated List Scrape**: Unauthenticated `list` on `/bookings`.
2. **Non-Admin Read**: Signed-in non-admin user attempts `get` or `list` on `/bookings`.
3. **Email Spoofing**: Signed-in user with `email == "joelsericon02@gmail.com"` and `email_verified == false` attempts `list` on `/bookings`.
4. **Shadow Field Injection on Create**: Create booking with extra field `isAdmin: true` or `verified: true`.
5. **Status Skipping on Create**: Create booking with `status: "confirmed"` instead of `"new"`.
6. **Client Timestamp Forgery**: Create booking with client-chosen `createdAt` instead of `request.time`.
7. **Oversized Customer Name**: Create booking with `customerName` length > 100 chars.
8. **Invalid Booking Type**: Create booking with `type: "membership_hack"`.
9. **Negative Price Injection**: Create booking with `totalPhp: -500`.
10. **ID Poisoning**: Create or get `/bookings/` with ID containing invalid characters or length > 128.
11. **Admin Self-Escalation**: Non-admin attempts `setDoc` on `/admins/{uid}`.
12. **Immutable Field Overwrite on Update**: Admin attempts to modify `createdAt` or `customerName` during a status update instead of only `['status', 'updatedAt']`.
