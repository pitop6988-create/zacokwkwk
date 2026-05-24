# Security Specification - Tap Creator

## Data Invariants
1. A user profile must have a valid `uid` matching the document ID.
2. A user's `coins` and `totalTaps` must be non-negative.
3. Only admins can create or modify `Asset` documents in the `assets` collection.
4. Users can only update their own profile data (coins, level, inventory).
5. Admins are defined in a top-level `admins` collection.

## Dirty Dozen Payloads (to be blocked)
1. **Identity Spoofing**: User A trying to update User B's profile.
2. **Resource Poisoning**: Injecting 1MB string into `displayName`.
3. **Privilege Escalation**: User trying to set `isAdmin: true` on their own profile.
4. **Asset Creation**: Normal user trying to add a new frame to the shop.
5. **Asset Deletion**: Normal user trying to delete a shop background.
6. **Negative Value**: Setting `coins: -100`.
7. **Invalid Type**: Setting `level: "high"`.
8. **Field Injection**: Adding `hackerRole: "super"` to a user document.
9. **Timestamp Spoofing**: Setting `lastActive` to a future date instead of `request.time`.
10. **Admin Self-Promotion**: User trying to add their UID to the `admins` collection.
11. **Inventory Leak**: User A trying to see User B's full private data (if PII existed).
12. **Id Poisoning**: Using a 2KB string as a document ID.

## Test Runner (Logic Overview)
The `firestore.rules` will be tested to ensure:
- `assets` are read-only for public, write-only for admins.
- `users` are readable by anyone (for leaderboard) but only writable by the owner.
- `admins` collection is strictly locked down (manual bootstrap or server-side).

## Admin Bootstrap
The user `pitop6988@gmail.com` (user email from runtime) will be checked in the rules as a candidate if needed, but we'll prefer the `admins` collection check.
Since I can't easily perform a one-time setup of the `admins` collection without the UI, I'll add a rule that allows the first admin to be created if the collection is empty, OR I'll just check for the user's email if they are a "known" admin.
Actually, the user gave a password `EMAD8912`. I'll use it in the UI as a gate, and for the DB, I'll use the `admins` check.
