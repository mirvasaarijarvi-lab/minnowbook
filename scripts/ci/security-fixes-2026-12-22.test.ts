import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read(
  "drizzle/migrations/0062_staffing_discount_read_and_code_self_redeem.sql",
);
const digest = read("supabase/functions/daily-ops-digest/index.ts");
const shiftList = read("src/components/dashboard/staffing/ShiftListTab.tsx");

describe("worked hours feed payroll", () => {
  it("only owners and admins may change a shift", () => {
    expect(sql).toContain('DROP POLICY IF EXISTS "Members update shifts"');
    const policy = sql.slice(
      sql.indexOf('CREATE POLICY "Managers update shifts"'),
    );
    const body = policy.slice(0, policy.indexOf(";"));
    expect(
      body.match(/is_tenant_manager\(auth\.uid\(\), tenant_id\)/g),
    ).toHaveLength(2);
    expect(body).not.toContain("is_user_tenant_member");
  });

  it("both hour editors are switched off for other team members", () => {
    expect(shiftList).toMatch(/!isAdmin \|\|\s+\(mode === "actual"/);
    expect(shiftList).toMatch(/!isAdmin \|\|\s+payrollBusy \|\|\s+!cells\[i\]/);
  });
});

describe("staff list and discount codes", () => {
  it("the staff list needs the view-bookings permission", () => {
    expect(sql).toContain('DROP POLICY IF EXISTS "Members read staff"');
    expect(sql).toMatch(
      /ON public\.staff_members\s+FOR SELECT TO authenticated\s+USING \(public\.has_permission\(auth\.uid\(\), 'reservations\.view', tenant_id\)\)/,
    );
  });

  it("team members without a managing role cannot read discount codes", () => {
    expect(sql).toContain(
      'DROP POLICY IF EXISTS "Staff can view discount codes"',
    );
    expect(sql).not.toMatch(/CREATE POLICY[^;]*discount_codes/);
  });
});

describe("access codes", () => {
  it("the creator of a code is refused before anything is granted", () => {
    const self = sql.indexOf("v_code.created_by = p_user_id");
    expect(self).toBeGreaterThan(-1);
    expect(self).toBeLessThan(
      sql.indexOf("INSERT INTO public.access_code_redemptions"),
    );
    expect(self).toBeLessThan(sql.indexOf("UPDATE public.tenants"));
  });
});

describe("test run sheet email", () => {
  it("never goes to an address read from the caller's account", () => {
    expect(digest).not.toContain("callerEmail");
    expect(digest).not.toMatch(/\?\s*\[caller/);
    expect(digest.match(/await approvedRecipients\(/g)).toHaveLength(1);
  });

  it("counts a member's address only once it is confirmed", () => {
    const fn = digest.slice(
      digest.indexOf("async function approvedRecipients"),
    );
    expect(fn.indexOf("email_confirmed_at")).toBeGreaterThan(-1);
    expect(fn.indexOf("email_confirmed_at")).toBeLessThan(
      fn.indexOf("allowed.add(e)"),
    );
  });
});

describe("booking prices", () => {
  const priceSql = read(
    "drizzle/migrations/0063_reservation_price_changes_managers_only.sql",
  );
  const editor = read("src/components/dashboard/EditReservationDialog.tsx");

  it("only owners and admins may change a booking's price or discount", () => {
    for (const column of [
      "price_eur",
      "original_price_eur",
      "discount_type",
      "discount_value",
      "discount_reason",
      "discount_code_id",
      "stall_fee",
    ]) {
      expect(priceSql).toContain(
        `NEW.${column} IS NOT DISTINCT FROM OLD.${column}`,
      );
    }
    expect(priceSql).toContain(
      "IF public.is_tenant_manager(auth.uid(), OLD.tenant_id) THEN RETURN NEW;",
    );
    expect(priceSql).toMatch(/RAISE EXCEPTION[^;]+ERRCODE = '42501'/);
    expect(priceSql).toMatch(
      /BEFORE UPDATE ON public\.reservations\s+FOR EACH ROW EXECUTE FUNCTION public\.guard_reservation_price_change\(\)/,
    );
  });

  it("the booking editor switches price fields off for other team members", () => {
    expect(editor.match(/disabled=\{!isAdmin\}/g)).toHaveLength(4);
    expect(editor).toMatch(
      /if \(!isAdmin\) \{\s+for \(const key of \[\s+"price_eur"/,
    );
  });
});
