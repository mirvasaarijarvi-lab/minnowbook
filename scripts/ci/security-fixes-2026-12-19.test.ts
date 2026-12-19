import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read(
  "drizzle/migrations/0060_permission_probe_resources_offers_reschedule.sql",
);
const booking = read("supabase/functions/public-booking/index.ts");
const review = read("supabase/functions/reschedule-review/index.ts");
const portal = read("supabase/functions/guest-booking-portal/index.ts");

describe("a repeated public booking reveals nothing", () => {
  it("only a replay with the caller's own key is flagged duplicate", () => {
    expect(booking.match(/duplicate: true/g)).toHaveLength(1);
    expect(booking).toMatch(/duplicate: true,\s*idempotent_replay: true/);
    expect(booking).toMatch(/id: crypto\.randomUUID\(\)/);
  });
});

describe("permission checks cannot be probed", () => {
  it("visitors cannot run the check and members only for themselves", () => {
    expect(sql).toMatch(
      /REVOKE EXECUTE ON FUNCTION public\.has_permission\(uuid, text, uuid\) FROM PUBLIC, anon/,
    );
    expect(sql).toMatch(/auth\.uid\(\) IS NULL OR p_user_id = auth\.uid\(\)/);
  });
});

describe("resources and offers", () => {
  it("reading resources needs the view permission", () => {
    expect(sql).toMatch(
      /DROP POLICY IF EXISTS "Users can view their tenant resources"/,
    );
    expect(sql).toMatch(
      /has_permission\(auth\.uid\(\), 'resources\.view', tenant_id\)/,
    );
  });
  it("offers need the second sign-in step when one is set up", () => {
    expect(sql).toMatch(
      /ON public\.offers AS RESTRICTIVE FOR ALL TO authenticated\s+USING \(\(SELECT public\.mfa_requirement_met\(\)\)\)/,
    );
  });
});

describe("reschedule decision emails cannot be redirected", () => {
  it("the request saves the guest address and staff cannot change it", () => {
    expect(portal).toMatch(/notify_email: reservation\.guest_email/);
    expect(sql).toMatch(
      /REVOKE UPDATE ON public\.reschedule_requests FROM authenticated/,
    );
    expect(sql).toMatch(
      /GRANT UPDATE \(status, staff_note, reviewed_by, reviewed_at\)/,
    );
  });
  it("the decision goes to the saved address only", () => {
    expect(review).toMatch(/to: notifyEmail,/);
    expect(review).not.toMatch(/to: reservation\.guest_email/);
  });
});
