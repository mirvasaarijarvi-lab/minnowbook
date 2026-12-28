import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const file = readdirSync("drizzle/migrations").find((f) =>
  f.endsWith("server_owned_records_and_timestamps.sql"),
);
const sql = read(`drizzle/migrations/${file}`);
const scrubFile = readdirSync("drizzle/migrations").find((f) =>
  f.endsWith("booking_log_without_guest_contacts.sql"),
);
const scrub = read(`drizzle/migrations/${scrubFile}`);
const weekly = read("supabase/functions/weekly-ops-report/index.ts");

describe("server-owned records", () => {
  it("team members cannot create notifications and may only mark them read", () => {
    expect(sql).toContain(
      'DROP POLICY IF EXISTS "Tenant members can insert notifications"',
    );
    expect(sql).not.toMatch(/CREATE POLICY[^;]*notifications[^;]*FOR INSERT/);
    expect(sql).toContain(
      "to_jsonb(NEW) - 'is_read' IS DISTINCT FROM to_jsonb(OLD) - 'is_read'",
    );
    expect(sql).toMatch(
      /BEFORE UPDATE ON public\.notifications\s+FOR EACH ROW EXECUTE FUNCTION public\.guard_notification_update\(\)/,
    );
  });

  it("reschedule requests are reviewed only through the review function", () => {
    expect(sql).toContain(
      'DROP POLICY IF EXISTS "Reservation editors can review reschedule requests"',
    );
    expect(sql).not.toMatch(/CREATE POLICY[^;]*reschedule_requests/);
  });

  it("users cannot write their own export history", () => {
    expect(sql).toContain(
      'DROP POLICY IF EXISTS "users insert their own export requests"',
    );
    expect(sql).not.toMatch(/CREATE POLICY[^;]*data_export_requests/);
  });

  it("visitor bookings get a system-set creation time", () => {
    const fn = sql.slice(
      sql.indexOf("FUNCTION public.pin_public_reservation_timestamps()"),
    );
    expect(fn).toContain("IF auth.uid() IS NOT NULL THEN RETURN NEW; END IF;");
    expect(fn).toContain("NEW.created_at := now();");
    expect(sql).toMatch(
      /BEFORE INSERT ON public\.reservations\s+FOR EACH ROW EXECUTE FUNCTION public\.pin_public_reservation_timestamps\(\)/,
    );
  });
});

describe("weekly report test send", () => {
  it("uses the checked recipient list, never the caller's own address", () => {
    expect(weekly).not.toContain("callerEmail");
    expect(weekly).toMatch(/const recipients = await approvedRecipients\(/);
    expect(weekly).toContain("email_confirmed_at");
  });
});

describe("booking diagnostics", () => {
  const lib = read("src/lib/booking-validation-log.ts");
  const panel = read("src/components/dashboard/BookingValidationLogPanel.tsx");
  it("the dashboard logger stores no guest name or email", () => {
    expect(lib).toMatch(/guest_name: null,\s+guest_email: null,/);
    expect(lib).not.toContain("guest=");
    expect(panel).not.toMatch(/guest_(name|email)/);
  });
  it("the database blanks guest contact fields on every write", () => {
    expect(scrub).toContain("NEW.guest_name := NULL;");
    expect(scrub).toContain("NEW.guest_email := NULL;");
    expect(scrub).toMatch(
      /BEFORE INSERT OR UPDATE ON public\.booking_validation_log/,
    );
  });
});
