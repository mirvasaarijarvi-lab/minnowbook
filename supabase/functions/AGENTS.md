# Edge function rules
- Guest contact details never go into diagnostic logs: booking_validation_log stores no guest name or email, and email_send_log stores a masked address plus `recipient_hash` for lookups, because logs outlive the booking and reach wider audiences.
- Public booking replies carry no capacity or demand signal; over-capacity is recorded for staff only, because any signal lets strangers probe a business's load.
- Edge functions that change a booking check `has_permission(..., 'reservations.edit', ...)` on top of approved membership, because role names alone ignore per-role permission changes.
- A repeated public booking without the caller's own idempotency key is answered exactly like a new one, because a "duplicate" answer tells strangers a guest already booked.
- Reschedule decision emails go to the address saved on the request when the guest made it, never the booking's current address, because staff can edit that one.
- Versioned `npm:` imports in edge functions stay within the version installed from package.json (for example `@supabase/supabase-js@2`, `@lovable.dev/email-js@^0.20.0`), because the preview build check resolves them from node_modules and fails on any other version.
- Edge functions that email a guest about a booking apply the same `reservations.edit` check, because sending is a booking action and approved membership alone ignores per-role permissions.
- A full special occasion is refused with no seats-left number in the reply or message; the count goes to the staff log only, because an oversized request would otherwise measure a business's bookings.
- Test sends of staff emails use the same checked recipient list as the scheduled send, never an address read from the caller's account, because a sign-in address can be changed to one the caller does not own.
