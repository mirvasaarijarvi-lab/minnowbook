import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read(
  "drizzle/migrations/0061_kitchen_order_writes_and_settings_mfa.sql",
);
const booking = read("supabase/functions/public-booking/index.ts");
const reminder = read("supabase/functions/send-reminder/index.ts");

describe("guest emails need booking-edit access", () => {
  it("the reminder sender checks the permission before reading the request", () => {
    const check = reminder.indexOf('p_permission: "reservations.edit"');
    expect(check).toBeGreaterThan(-1);
    expect(check).toBeLessThan(reminder.indexOf("await req.json()"));
  });
});

describe("a full special occasion reveals no seat count", () => {
  it("the public reply never carries the seats left", () => {
    expect(booking).not.toMatch(/seat\(s\) left/);
    expect(booking).not.toMatch(/remaining:\s*(typeof )?check\.remaining/);
    expect(booking).not.toMatch(/new Error\(insertErr\.message\)/);
    expect(booking.match(/remaining: null,/g)).toHaveLength(2);
  });
});

describe("kitchen orders and business settings", () => {
  it("kitchen order writes need the view-bookings permission", () => {
    for (const op of ["insert", "update", "delete"]) {
      expect(sql).toContain(
        `DROP POLICY IF EXISTS "Tenant members can ${op} kitchen orders"`,
      );
    }
    expect(
      sql.match(
        /has_permission\(auth\.uid\(\), 'reservations\.view', tenant_id\)/g,
      ),
    ).toHaveLength(4);
    expect(sql).not.toMatch(/CREATE POLICY[^;]*is_user_tenant_member/);
  });
  it("business settings need the second sign-in step when one is set up", () => {
    expect(sql).toMatch(
      /ON public\.tenant_settings AS RESTRICTIVE FOR ALL TO authenticated\s+USING \(\(SELECT public\.mfa_requirement_met\(\)\)\)/,
    );
  });
});
