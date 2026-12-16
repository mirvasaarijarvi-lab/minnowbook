import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read(
  "drizzle/migrations/0059_kitchen_price_guard_and_email_log_hash.sql",
);
const booking = read("supabase/functions/public-booking/index.ts");
const review = read("supabase/functions/reschedule-review/index.ts");
const mail = read("supabase/functions/_shared/managed-email.ts");

describe("kitchen prices belong to settings managers", () => {
  it("menu writes need the settings permission", () => {
    expect(sql).not.toMatch(/CREATE POLICY "Tenant members can/);
    for (const action of ["INSERT", "UPDATE", "DELETE"]) {
      expect(sql).toMatch(
        new RegExp(
          `FOR ${action} TO authenticated[\\s\\S]{0,80}has_permission\\(auth\\.uid\\(\\), 'settings\\.manage', tenant_id\\)`,
        ),
      );
    }
  });
  it("other members may only use an active menu price on an order", () => {
    expect(sql).toMatch(/BEFORE INSERT OR UPDATE ON public\.kitchen_orders/);
    expect(sql).toMatch(
      /NEW\.unit_price_eur IS NOT DISTINCT FROM OLD\.unit_price_eur/,
    );
    expect(sql).toMatch(/m\.unit_price_eur = NEW\.unit_price_eur/);
    expect(sql).toMatch(/RAISE EXCEPTION/);
  });
});

describe("public booking keeps guest details and load private", () => {
  it("the diagnostic log never stores guest contact details", () => {
    expect(booking).toMatch(
      /insert\(\{\s*\.\.\.row,\s*guest_name: null,\s*guest_email: null,\s*\}\)/,
    );
    expect(booking).not.toMatch(/guest="\$\{guest_name\}"/);
  });
  it("the reply carries no capacity signal", () => {
    expect(booking).toMatch(/const warning: string \| null = null;/);
    expect(booking).not.toMatch(/warning = "/);
    expect(booking).not.toMatch(/^\s*capacity_total,\s*\n\s*requested/m);
    expect(booking.match(/await computeCapacity\(/g)).toHaveLength(1);
  });
  it("the acknowledgment email escapes the business name and logo", () => {
    expect(booking).not.toMatch(/[">]\$\{businessName\}/);
    expect(booking).toMatch(/src="\$\{escapeHtml\(logoUrl\)\}"/);
    expect(booking).toMatch(/\.replace\(\/\[\\r\\n<>"\]\/g, " "\)/);
  });
});

describe("reschedule review and the delivery log", () => {
  it("approving a move needs the booking-edit permission", () => {
    expect(review).toMatch(/p_permission: "reservations\.edit"/);
    expect(review).toMatch(/authorized = !permErr && canEdit === true/);
  });
  it("the delivery log stores a masked address and a fingerprint", () => {
    expect(mail).toMatch(/recipient_email: maskEmail\(email\.to\)/);
    expect(mail).toMatch(/recipient_hash: await emailHash\(email\.to\)/);
    expect(mail).not.toMatch(/recipient_email: email\.to/);
  });
});
