import { createClient as _createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { computeReservationPrice } from "../_shared/reservation-pricing.ts";
import {
  BOOKING_ERROR_CODES,
  OCCASION_ERROR_CODES,
  OCCASION_REASON_TO_CODE,
  type OccasionErrorContext,
} from "../_shared/booking-error-codes.ts";
import { corsHeaders } from "../_shared/http-headers.ts";
import { sendManagedEmail } from "../_shared/managed-email.ts";
import {
  applyDedupFilters,
  RETRY_WINDOW_MINUTES,
} from "../_shared/booking-dedup.ts";
import {
  parseSeatingTimes,
  validateOccasionBooking,
} from "../_shared/special-occasions.ts";

function escapeHtml(str: string): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Indirection layer around external dependencies the handler reaches
 * for AFTER the service-role-key guard. Exported so unit tests can
 * swap `createClient` for a spy and assert that the guard refuses to
 * proceed: any call to `createClient` past the guard would mean a DB
 * path is executable without a service-role key, which is exactly the
 * regression we want to fail loudly on.
 */
export const _publicBookingTestHooks: {
  createClient: typeof _createClient;
} = {
  createClient: _createClient,
};

/**
 * Result of {@link assertServiceRoleKey}. Either the key is present
 * (so the caller can proceed) or it is missing and the helper has
 * built the exact `Response` the function should return immediately,
 * before any DB work. Exposed so unit tests can assert the contract
 * without spinning up Deno.serve.
 */
export type ServiceRoleKeyCheck =
  { ok: true; serviceRoleKey: string } | { ok: false; response: Response };

/**
 * Guard executed at the top of the request handler, BEFORE createClient
 * and BEFORE any DB write. Returns a 400 with `error_code:
 * "SERVICE_ROLE_KEY_MISSING"` when the env var is absent or empty so
 * the public booking UI can surface a precise misconfig message
 * instead of a generic 500.
 *
 * Pure: takes the raw env value as input rather than reading
 * `Deno.env` so tests can drive every branch deterministically.
 */
export function assertServiceRoleKey(
  rawKey: string | undefined,
  cors: HeadersInit = corsHeaders,
): ServiceRoleKeyCheck {
  const trimmed = typeof rawKey === "string" ? rawKey.trim() : "";
  if (trimmed.length > 0) {
    return { ok: true, serviceRoleKey: trimmed };
  }
  const response = new Response(
    JSON.stringify({
      error:
        "Booking service is not fully configured (missing service-role key). " +
        "Please contact the venue.",
      error_code: BOOKING_ERROR_CODES.SERVICE_ROLE_KEY_MISSING,
    }),
    {
      status: 400,
      headers: { ...corsHeaders, ...cors, "Content-Type": "application/json" },
    },
  );
  return { ok: false, response };
}

// --- Rate limiting: 5 bookings per IP per minute ---
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMIT_MAX;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateLimitMap) {
    if (now > val.resetAt) rateLimitMap.delete(key);
  }
}, 300_000);

// --- Input validation ---
function validateString(
  val: unknown,
  field: string,
  maxLen: number,
  required = false,
): string | null {
  if (val === undefined || val === null || val === "") {
    if (required) throw new Error(`${field} is required`);
    return null;
  }
  if (typeof val !== "string") throw new Error(`Invalid ${field}`);
  const trimmed = val.trim();
  if (trimmed.length > maxLen) throw new Error(`${field} too long`);
  if (required && trimmed.length === 0) throw new Error(`${field} is required`);
  return trimmed;
}

function validateEmail(val: unknown): string {
  const s = validateString(val, "email", 255, true)!;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
    throw new Error("Invalid email format");
  return s.toLowerCase();
}

function validateInt(
  val: unknown,
  field: string,
  min: number,
  max: number,
): number | null {
  if (val === undefined || val === null || val === "") return null;
  const n = typeof val === "number" ? val : parseInt(String(val), 10);
  if (isNaN(n) || n < min || n > max) throw new Error(`Invalid ${field}`);
  return n;
}

function validateDate(val: unknown, field: string): string | null {
  const s = validateString(val, field, 10);
  if (!s) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s))
    throw new Error(`Invalid ${field} format`);
  return s;
}

function validateTime(val: unknown, field: string): string | null {
  const s = validateString(val, field, 8);
  if (!s) return null;
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(s))
    throw new Error(`Invalid ${field} format`);
  return s;
}

function validateUuid(
  val: unknown,
  field: string,
  required = false,
): string | null {
  const s = validateString(val, field, 36, required);
  if (!s) return null;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
  )
    throw new Error(`Invalid ${field} format`);
  return s;
}

const VALID_TYPES = ["restaurant", "venue", "guesthouse", "hotel", "custom"];
const VALID_ROOM_TYPES = ["single", "double", "suite", "dorm"];
const VALID_EVENT_TYPES = [
  "wedding",
  "corporate",
  "birthday",
  "conference",
  "other",
];
const VALID_PRICING_TYPES = ["menu", "fixed_price", "quote"];
const VALID_SUB_TYPES = ["dine_in", "catering", "popup"];
const VALID_STALL_SIZES = ["small", "medium", "large"];

// Monitoring tag: booking refusals carry their machine-readable error code in
// the validation log so the dashboard can count them per code over time.
// Keep the shape in sync with src/lib/booking-rejection-monitor.ts.
function rejectionTag(code: unknown): string {
  return `[error_code:${typeof code === "string" && code ? code : "UNKNOWN"}]`;
}

// Helper: write a row to booking_validation_log (best-effort, never throws)

async function logValidation(
  adminClient: any,
  row: {
    tenant_id: string;
    site_id: string | null;
    source: string;
    reservation_type: string | null;
    reservation_date: string | null;
    start_time: string | null;
    guest_name: string | null;
    guest_email: string | null;
    guests_requested: number | null;
    current_load: number | null;
    capacity_total: number | null;
    outcome: "accepted" | "soft_warning" | "rejected";
    reasons: string[];
    reservation_id?: string | null;
  },
) {
  try {
    await adminClient.from("booking_validation_log").insert(row);
  } catch (e) {
    console.error("Failed to write booking_validation_log:", e);
  }
}

// Compute existing guest load + total capacity for given tenant/type/date/(site)
async function computeCapacity(
  adminClient: any,
  tenantId: string,
  reservationType: string,
  date: string,
  siteId: string | null,
) {
  // Sum capacity across active resources of matching type
  const accommodationTypes = ["hotel", "guesthouse"];
  const matchingTypes = accommodationTypes.includes(reservationType)
    ? accommodationTypes
    : [reservationType];

  let resQuery = adminClient
    .from("resources")
    .select("capacity, site_id")
    .eq("tenant_id", tenantId)
    .in("resource_type", matchingTypes)
    .eq("is_active", true)
    .eq("approval_status", "approved");
  if (siteId) resQuery = resQuery.eq("site_id", siteId);
  const { data: resRows } = await resQuery;
  const capacity_total = (resRows ?? []).reduce(
    (s: number, r: any) =>
      s + (typeof r.capacity === "number" ? r.capacity : 0),
    0,
  );

  // Sum existing guests for that date+type+(site), excluding cancelled
  let bookQuery = adminClient
    .from("reservations")
    .select("guests_count, estimated_guests")
    .eq("tenant_id", tenantId)
    .eq("date", date)
    .eq("reservation_type", reservationType)
    .neq("status", "cancelled");
  if (siteId) bookQuery = bookQuery.eq("site_id", siteId);
  const { data: existing } = await bookQuery;
  const current_load = (existing ?? []).reduce(
    (s: number, r: any) => s + (r.guests_count ?? r.estimated_guests ?? 0),
    0,
  );

  return { capacity_total, current_load };
}

/**
 * The actual request handler for the public-booking edge function.
 *
 * Exported (rather than inlined into `Deno.serve`) so integration tests
 * can drive it in-process with a controlled environment, e.g. with
 * `SUPABASE_SERVICE_ROLE_KEY` deliberately unset, and assert the
 * resulting DB-state invariants without going through the deployed
 * function URL.
 */
export const handlePublicBookingRequest = async (
  req: Request,
): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";
  if (!checkRateLimit(clientIp)) {
    return new Response(
      JSON.stringify({
        error: "Too many booking requests. Please try again later.",
      }),
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": "60",
        },
      },
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  // Hard-fail BEFORE any DB work (and before createClient) when the
  // service-role key is not configured. The function relies on the
  // service role to bypass RLS for the reservations insert and for the
  // booking_validation_log write; without it we'd either crash mid-write
  // (potentially after partial side effects) or silently no-op. We
  // return 400 with a clear, machine-readable `error_code` so the
  // dashboard / public booking UI can surface a precise misconfig
  // message instead of a generic 500.
  const keyCheck = assertServiceRoleKey(
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  );
  if (!keyCheck.ok) {
    console.error(
      "[public-booking] SUPABASE_SERVICE_ROLE_KEY is missing or empty. " +
        "Refusing to proceed: no DB write will be attempted.",
    );
    return keyCheck.response;
  }
  const serviceRoleKey = keyCheck.serviceRoleKey;
  const adminClient = _publicBookingTestHooks.createClient(
    supabaseUrl,
    serviceRoleKey,
  );

  // Set once an idempotency key has been claimed but not yet bound to a
  // reservation, so a rejected request releases the key for a genuine retry.
  let pendingIdempotency: { tenant_id: string; key: string } | null = null;

  try {
    const contentLength = parseInt(
      req.headers.get("content-length") || "0",
      10,
    );
    if (contentLength > 50 * 1024) {
      return new Response(JSON.stringify({ error: "Request too large" }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();

    // Warmup ping: lets callers (CI smoke tests, schedulers) wake the worker
    // without performing a real booking. Returns 200 so logs read "warmup OK".
    // We tag every log line with [public-booking][warmup] and echo back a
    // request id so CI runs can correlate the client-side log with the
    // server-side log when diagnosing cold-start latency.
    //
    // Detection is intentionally narrow: we only enter this branch when the
    // body is a plain object that has a `warmup` key. That way real booking
    // payloads (which never include `warmup`) fall straight through to the
    // reservation validators below, and malformed warmup pings get a clear
    // 400 instead of being silently treated as bookings.
    const isPlainObject =
      body !== null && typeof body === "object" && !Array.isArray(body);
    const hasWarmupKey =
      isPlainObject && Object.prototype.hasOwnProperty.call(body, "warmup");

    if (hasWarmupKey) {
      const warmupStartedAt = Date.now();
      const requestId =
        req.headers.get("x-request-id") ||
        req.headers.get("cf-ray") ||
        (globalThis.crypto?.randomUUID?.() ?? `warmup-${warmupStartedAt}`);

      // Strict shape: warmup must be boolean true, tenant_id must be absent,
      // and no other reservation fields may be mixed in (ambiguous intent).
      const allowedKeys = new Set(["warmup", "source"]);
      const extraKeys = Object.keys(body).filter((k) => !allowedKeys.has(k));
      const sourceRaw = (body as Record<string, unknown>).source;
      const sourceFromBody =
        typeof sourceRaw === "string" &&
        sourceRaw.length > 0 &&
        sourceRaw.length <= 100
          ? sourceRaw
          : undefined;

      let shapeError: string | null = null;
      if (body.warmup !== true) {
        shapeError = "warmup must be the boolean value true";
      } else if (extraKeys.length > 0) {
        shapeError = `warmup payload must not include: ${extraKeys.join(", ")}`;
      } else if (sourceRaw !== undefined && sourceFromBody === undefined) {
        shapeError = "source must be a string of 1 to 100 chars when provided";
      }

      if (shapeError) {
        console.warn(
          `[public-booking][warmup] rejected request_id=${requestId} ` +
            `reason="${shapeError}"`,
        );
        return new Response(
          JSON.stringify({
            ok: false,
            warmup: true,
            error: shapeError,
            error_code: "warmup_invalid_shape",
            request_id: requestId,
          }),
          {
            status: 400,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
              "x-request-id": requestId,
              "x-warmup": "true",
            },
          },
        );
      }

      const source =
        sourceFromBody ||
        req.headers.get("x-warmup-source") ||
        req.headers.get("user-agent") ||
        "unknown";
      console.log(
        `[public-booking][warmup] received request_id=${requestId} ` +
          `source="${source}"`,
      );
      const durationMs = Date.now() - warmupStartedAt;
      console.log(
        `[public-booking][warmup] responding 200 request_id=${requestId} ` +
          `duration_ms=${durationMs}`,
      );
      return new Response(
        JSON.stringify({
          ok: true,
          warmup: true,
          request_id: requestId,
          duration_ms: durationMs,
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "x-request-id": requestId,
            "x-warmup": "true",
          },
        },
      );
    }

    const tenant_id = validateUuid(body.tenant_id, "tenant_id", true)!;
    const guest_name = validateString(
      body.guest_name,
      "guest_name",
      100,
      true,
    )!;
    const guest_email = validateEmail(body.guest_email);
    const guest_phone = validateString(body.guest_phone, "guest_phone", 30);
    const guests_count = validateInt(body.guests_count, "guests_count", 1, 500);
    const date = validateDate(body.date, "date");
    if (!date) throw new Error("date is required");
    const start_time = validateTime(body.start_time, "start_time");
    const special_requests = validateString(
      body.special_requests,
      "special_requests",
      500,
    );

    // Optional cross-booking link. When the same guest is booked across
    // multiple resources/services in one flow, the caller passes a single
    // shared `linked_group_id` (UUID) on every leg. Each leg is still its
    // own row, but they're discoverable as siblings via this column.
    const linked_group_id = validateUuid(
      body.linked_group_id,
      "linked_group_id",
      false,
    );

    // Optional special occasion (staff-defined event day, e.g. a Christmas
    // dinner with fixed sittings). Validated against the stored occasion
    // further below, once tenant and date are known.
    const special_occasion_id = validateUuid(
      body.special_occasion_id,
      "special_occasion_id",
      false,
    );

    const reservation_type = validateString(
      body.reservation_type,
      "reservation_type",
      20,
      true,
    )!;
    if (!VALID_TYPES.includes(reservation_type))
      throw new Error("Invalid reservation type");

    const isAccommodation =
      reservation_type === "hotel" || reservation_type === "guesthouse";
    const isVenue = reservation_type === "venue";
    const isRestaurant = reservation_type === "restaurant";

    let check_out_date: string | null = null;
    let room_type: string | null = null;
    let breakfast_included = false;
    if (isAccommodation) {
      check_out_date = validateDate(body.check_out_date, "check_out_date");
      room_type = validateString(body.room_type, "room_type", 20);
      if (room_type && !VALID_ROOM_TYPES.includes(room_type))
        throw new Error("Invalid room type");
      breakfast_included = body.breakfast_included === true;
    }

    let event_type: string | null = null;
    let estimated_guests: number | null = null;
    let catering_needed = false;
    if (isVenue) {
      event_type = validateString(body.event_type, "event_type", 20);
      if (event_type && !VALID_EVENT_TYPES.includes(event_type))
        throw new Error("Invalid event type");
      estimated_guests = validateInt(
        body.estimated_guests,
        "estimated_guests",
        1,
        10000,
      );
      catering_needed = body.catering_needed === true;
    }

    let pricing_type: string | null = null;
    let price_eur: number | null = null;
    let restaurant_sub_type: string | null = null;
    let delivery_address: string | null = null;
    let dietary_notes: string | null = null;
    let equipment_needed = false;
    let staff_needed = false;
    let festival_name: string | null = null;
    let stall_size: string | null = null;
    let electricity_needed = false;
    let water_needed = false;
    let food_permits: string | null = null;
    let stall_fee: number | null = null;

    if (isRestaurant) {
      restaurant_sub_type =
        validateString(body.restaurant_sub_type, "restaurant_sub_type", 20) ??
        "dine_in";
      if (!VALID_SUB_TYPES.includes(restaurant_sub_type))
        throw new Error("Invalid restaurant sub-type");

      if (restaurant_sub_type === "dine_in") {
        pricing_type = validateString(body.pricing_type, "pricing_type", 20);
        if (pricing_type && !VALID_PRICING_TYPES.includes(pricing_type))
          throw new Error("Invalid pricing type");
        if (pricing_type === "fixed_price" && body.fixed_price) {
          const fp = parseFloat(String(body.fixed_price));
          if (isNaN(fp) || fp < 0 || fp > 999999)
            throw new Error("Invalid price");
          price_eur = fp;
        }
      }

      if (restaurant_sub_type === "catering") {
        delivery_address = validateString(
          body.delivery_address,
          "delivery_address",
          200,
        );
        dietary_notes = validateString(
          body.dietary_notes,
          "dietary_notes",
          300,
        );
        equipment_needed = body.equipment_needed === true;
        staff_needed = body.staff_needed === true;
      }

      if (restaurant_sub_type === "popup") {
        festival_name = validateString(
          body.festival_name,
          "festival_name",
          100,
        );
        stall_size = validateString(body.stall_size, "stall_size", 20);
        if (stall_size && !VALID_STALL_SIZES.includes(stall_size))
          throw new Error("Invalid stall size");
        electricity_needed = body.electricity_needed === true;
        water_needed = body.water_needed === true;
        food_permits = validateString(body.food_permits, "food_permits", 300);
        if (body.stall_fee !== undefined && body.stall_fee !== null) {
          const sf = parseFloat(String(body.stall_fee));
          if (isNaN(sf) || sf < 0 || sf > 999999)
            throw new Error("Invalid stall fee");
          stall_fee = sf;
        }
      }
    }

    // Optional: explicit resource selection (used for custom-type bookings, etc.)
    const resource_id = validateUuid(body.resource_id, "resource_id");

    // Optional: sub-services for custom OR wellness type.
    // For wellness, each selected service carries a duration_min in 5-min
    // steps (5 to 480). Total duration is later used to compute end_time.
    let selected_sub_services:
      | {
          id: string;
          name: string;
          price_eur: number | null;
          qty: number;
          duration_min?: number | null;
        }[]
      | null = null;
    if (
      (reservation_type === "custom" || reservation_type === "wellness") &&
      Array.isArray(body.selected_sub_services)
    ) {
      if (body.selected_sub_services.length > 50)
        throw new Error("Too many sub-services");
      const cleaned: {
        id: string;
        name: string;
        price_eur: number | null;
        qty: number;
        duration_min?: number | null;
      }[] = [];
      for (const raw of body.selected_sub_services) {
        if (!raw || typeof raw !== "object") continue;
        const id = validateString((raw as any).id, "sub_service.id", 64, true)!;
        const name = validateString(
          (raw as any).name,
          "sub_service.name",
          100,
          true,
        )!;
        // Wellness services don't multiply: a customer either ticks a service or not.
        const qtyN =
          reservation_type === "wellness"
            ? 1
            : (validateInt((raw as any).qty, "sub_service.qty", 1, 99) ?? 1);
        let price: number | null = null;
        const rawPrice = (raw as any).price_eur;
        if (rawPrice !== undefined && rawPrice !== null && rawPrice !== "") {
          const p =
            typeof rawPrice === "number"
              ? rawPrice
              : parseFloat(String(rawPrice));
          if (isNaN(p) || p < 0 || p > 999999)
            throw new Error("Invalid sub_service.price_eur");
          price = p;
        }
        let duration: number | null = null;
        const rawDur = (raw as any).duration_min;
        if (rawDur !== undefined && rawDur !== null && rawDur !== "") {
          const d =
            typeof rawDur === "number" ? rawDur : parseInt(String(rawDur), 10);
          if (isNaN(d) || d < 5 || d > 480 || d % 5 !== 0) {
            throw new Error(
              "sub_service.duration_min must be a multiple of 5 between 5 and 480",
            );
          }
          duration = d;
        }
        if (reservation_type === "wellness" && duration === null) {
          throw new Error("Wellness services require a duration_min");
        }
        cleaned.push({
          id,
          name,
          price_eur: price,
          qty: qtyN,
          duration_min: duration,
        });
      }
      if (cleaned.length > 0) selected_sub_services = cleaned;
    }

    // Verify tenant
    const { data: tenant, error: tenantErr } = await adminClient
      .from("tenants")
      .select("id, name, is_active, allowed_reservation_types")
      .eq("id", tenant_id)
      .maybeSingle();
    if (tenantErr) {
      // Database hiccup, not a bad link: tell the guest to retry.
      console.error("[public-booking] business lookup failed", {
        code: tenantErr.code,
      });
      const e: any = new Error(
        "Booking is temporarily unavailable. Please try again in a moment.",
      );
      e.http_status = 503;
      e.error_code = "TENANT_LOOKUP_FAILED";
      throw e;
    }
    if (!tenant) {
      // Never log the ID itself; only whether it is one of the all-zero test IDs.
      const testProbe = tenant_id.startsWith("00000000-0000-0000-0000-");
      console.warn("[public-booking] unknown business in booking link", {
        test_probe: testProbe,
      });
      const e: any = new Error("Tenant not found");
      e.http_status = 404;
      e.error_code = "TENANT_NOT_FOUND";
      throw e;
    }
    if (!tenant.is_active) throw new Error("Tenant is not active");
    if (
      tenant.allowed_reservation_types.length > 0 &&
      !tenant.allowed_reservation_types.includes(reservation_type)
    ) {
      throw new Error("This reservation type is not available");
    }

    // ---------- Explicit idempotency key ----------
    // A client may send its own key (header `Idempotency-Key`, or
    // `idempotency_key` in the body) with a create request. Repeating the
    // request with the same key never creates a second reservation and never
    // claims a promo code again: the key maps to the one reservation the first
    // accepted request produced.
    const rawIdemKey =
      (req.headers.get("idempotency-key") ?? "").trim() ||
      (typeof body.idempotency_key === "string"
        ? body.idempotency_key.trim()
        : "");
    let idempotencyKey: string | null = null;
    if (rawIdemKey) {
      if (
        rawIdemKey.length < 8 ||
        rawIdemKey.length > 200 ||
        /[\u0000-\u001f]/.test(rawIdemKey)
      ) {
        return new Response(
          JSON.stringify({
            error:
              "Idempotency key must be 8 to 200 characters without control characters",
          }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
      idempotencyKey = rawIdemKey;
    }

    /** Return the reservation a previous request with this key already created. */
    const respondWithExisting = async (reservationId: string) => {
      const { data: existingRow } = await adminClient
        .from("reservations")
        .select("id, linked_group_id, guests_count")
        .eq("id", reservationId)
        .maybeSingle();
      const { capacity_total: capTotal, current_load: capLoad } =
        await computeCapacity(
          adminClient,
          tenant_id,
          reservation_type,
          date,
          validateUuid(body.site_id, "site_id", false),
        );
      return new Response(
        JSON.stringify({
          success: true,
          duplicate: true,
          idempotent_replay: true,
          warning: null,
          reservation: {
            id: reservationId,
            linked_group_id: existingRow?.linked_group_id ?? null,
          },
          linked_group_id: existingRow?.linked_group_id ?? null,
          linked_siblings: [],
          capacity: {
            current_load: null,
            capacity_total: capTotal,
            requested: guests_count ?? estimated_guests ?? 0,
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    };

    if (idempotencyKey) {
      // Wait for the request that owns this key to bind its reservation, then
      // answer with that reservation. Returns null when the owner never
      // finished (crashed, or refused before inserting), so a genuine retry can
      // claim the key again instead of hanging forever.
      const awaitWinner = async (): Promise<string | null> => {
        for (let attempt = 0; attempt < 10; attempt++) {
          const { data: winner } = await adminClient
            .from("booking_idempotency")
            .select("reservation_id")
            .eq("tenant_id", tenant_id)
            .eq("idempotency_key", idempotencyKey)
            .maybeSingle();
          if (winner?.reservation_id) return winner.reservation_id;
          // The claim was released (the owner failed): the key is free again.
          if (!winner) return null;
          await new Promise((r) => setTimeout(r, 300));
        }
        return null;
      };
      const stillInProgress = () =>
        new Response(
          JSON.stringify({
            error: "A booking with this idempotency key is still in progress",
          }),
          {
            status: 409,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );

      const { data: known } = await adminClient
        .from("booking_idempotency")
        .select("reservation_id")
        .eq("tenant_id", tenant_id)
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (known?.reservation_id) {
        console.log(
          `[public-booking] idempotent replay; returning reservation ${known.reservation_id}`,
        );
        return await respondWithExisting(known.reservation_id);
      }

      if (known) {
        // The key is claimed but not yet bound to a reservation: another
        // request is mid-flight. Never fall through to a second booking.
        const winnerId = await awaitWinner();
        if (winnerId) {
          console.log(
            `[public-booking] idempotent replay; returning reservation ${winnerId}`,
          );
          return await respondWithExisting(winnerId);
        }
        return stillInProgress();
      }

      // Claim the key before doing any work that has side effects (promo
      // claim, reservation insert, emails). A concurrent request with the
      // same key loses this insert and waits for the winner's reservation.
      const { error: claimErr } = await adminClient
        .from("booking_idempotency")
        .insert({ tenant_id, idempotency_key: idempotencyKey });
      if (claimErr) {
        const winnerId = await awaitWinner();
        if (winnerId) {
          console.log(
            `[public-booking] idempotent replay; returning reservation ${winnerId}`,
          );
          return await respondWithExisting(winnerId);
        }
        // The claim vanished before it was bound: try once more to own it.
        const { error: retryClaimErr } = await adminClient
          .from("booking_idempotency")
          .insert({ tenant_id, idempotency_key: idempotencyKey });
        if (retryClaimErr) return stillInProgress();
        pendingIdempotency = { tenant_id, key: idempotencyKey };
      } else {
        pendingIdempotency = { tenant_id, key: idempotencyKey };
      }
    }

    // ---------- Retry de-duplication ----------
    // A guest's browser (or a flaky network) can re-send the very same booking
    // request: a double click, a refresh mid-submit, an automatic retry. Such a
    // retry must not create a second reservation and must NOT claim the promo
    // code a second time. If an IDENTICAL booking already exists for this
    // tenant within a short window, the existing reservation is returned as-is.
    //
    // "Identical" must compare every field a guest can vary, otherwise genuinely
    // distinct bookings (two hotel rooms for the same nights, a second table for
    // the same evening) would be silently swallowed. When the client supplied an
    // explicit idempotency key, that mechanism above already covers retries and
    // this heuristic is skipped entirely.
    if (!idempotencyKey) {
      const since = new Date(
        Date.now() - RETRY_WINDOW_MINUTES * 60_000,
      ).toISOString();
      const baseDupQuery = adminClient
        .from("reservations")
        .select("id, linked_group_id, guests_count, created_at")
        .eq("tenant_id", tenant_id)
        .eq("guest_email", guest_email)
        .eq("reservation_type", reservation_type)
        .eq("date", date)
        .neq("status", "cancelled")
        .gte("created_at", since)
        .order("created_at", { ascending: true })
        .limit(1);
      // Every guest-variable field must match too, or two different bookings
      // made in the same 15 minutes would collapse into one. The rules live in
      // ../_shared/booking-dedup.ts so they are unit tested in isolation.
      const dupQuery = applyDedupFilters(baseDupQuery, {
        start_time,
        room_type,
        check_out_date,
        guests_count,
        estimated_guests,
        special_requests,
      });
      const { data: existing, error: dupErr } = await dupQuery.maybeSingle();

      if (dupErr) {
        console.warn(
          "[public-booking] duplicate lookup failed",
          dupErr.message,
        );
      } else if (existing) {
        console.log(
          `[public-booking] duplicate request ignored; returning reservation ${existing.id}`,
        );
        const { capacity_total: dupCapacity, current_load: dupLoad } =
          await computeCapacity(
            adminClient,
            tenant_id,
            reservation_type,
            date,
            validateUuid(body.site_id, "site_id", false),
          );
        // Never echo the existing booking's references: the caller has not
        // proved they own it, so only a generic "already received" answer
        // is returned.
        return new Response(
          JSON.stringify({
            success: true,
            duplicate: true,
            warning: null,
            reservation: null,
            linked_group_id: null,
            linked_siblings: [],
            capacity: {
              current_load: null,
              capacity_total: dupCapacity,
              requested: guests_count ?? estimated_guests ?? 0,
            },
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // ---------- Promo code policy: exactly one code per booking ----------
    // Discounts never stack on the public booking path. A request that carries
    // more than one code (an array, a plural field, or several codes packed
    // into one string) is refused outright rather than silently picking one,
    // so a guest can never combine codes and staff always see which single
    // code was applied.
    const MULTI_CODE_ERROR = "Only one promo code can be used per booking";
    if (
      Array.isArray(body.promo_code) ||
      Array.isArray((body as Record<string, unknown>).promo_codes)
    ) {
      throw new Error(MULTI_CODE_ERROR);
    }
    const pluralCode = (body as Record<string, unknown>).promo_codes;
    if (typeof pluralCode === "string" && pluralCode.trim() !== "") {
      throw new Error(MULTI_CODE_ERROR);
    }
    if (
      typeof body.promo_code === "string" &&
      /[,;+|/&]|\s/.test(body.promo_code.trim())
    ) {
      throw new Error(MULTI_CODE_ERROR);
    }
    const promo_code = validateString(body.promo_code, "promo_code", 50);
    let discount_type: string | null = null;
    let discount_value: number | null = null;
    let discount_code_id: string | null = null;

    if (promo_code) {
      // Atomic claim: validates active/window/max_uses/applies_to and increments
      // used_count in a single SQL statement, preventing concurrent overuse.
      const { data: claimed, error: claimErr } = await adminClient.rpc(
        "claim_discount_code",
        {
          p_tenant_id: tenant_id,
          p_code: promo_code.toUpperCase(),
          p_reservation_type: reservation_type,
        },
      );

      if (claimErr) {
        console.error("[public-booking] claim_discount_code failed", claimErr);
        throw new Error("Invalid or expired promo code");
      }

      const claimedRow = Array.isArray(claimed) ? claimed[0] : claimed;
      if (!claimedRow) {
        throw new Error("Invalid or expired promo code");
      }

      discount_type = claimedRow.discount_type;
      discount_value = claimedRow.discount_value;
      discount_code_id = claimedRow.id;
    }

    // Resolve site_id
    let site_id: string | null = validateUuid(body.site_id, "site_id", false);
    if (!site_id) {
      const { data: matchingSite } = await adminClient
        .from("resources")
        .select("site_id")
        .eq("tenant_id", tenant_id)
        .eq("resource_type", reservation_type)
        .not("site_id", "is", null)
        .limit(1)
        .maybeSingle();
      site_id = matchingSite?.site_id ?? null;
    }

    // ---------- SPECIAL OCCASION VALIDATION (hard block) ----------
    // An occasion has a real seat limit per sitting (or per day when it is
    // open booking), so unlike the general capacity rule below this one
    // refuses the booking instead of warning.
    let validatedOccasionSeating: string | null = null;
    if (special_occasion_id) {
      const { data: occasion, error: occasionErr } = await adminClient
        .from("special_occasions")
        .select(
          "id, name, occasion_date, reservation_type, capacity, booking_type, seating_times, is_active",
        )
        .eq("tenant_id", tenant_id)
        .eq("id", special_occasion_id)
        .maybeSingle();
      if (occasionErr) {
        console.error(
          "[public-booking] special occasion lookup failed",
          occasionErr,
        );
        throw new Error("Special occasion could not be verified");
      }

      const { data: occasionBookings } = await adminClient
        .from("reservations")
        .select("start_time, guests_count, estimated_guests, status")
        .eq("tenant_id", tenant_id)
        .eq("special_occasion_id", special_occasion_id);

      const check = validateOccasionBooking({
        occasion: occasion as any,
        date,
        reservationType: reservation_type,
        startTime: start_time,
        guests: guests_count ?? estimated_guests ?? 1,
        bookings: (occasionBookings ?? []) as any,
      });

      if (!check.ok) {
        // English fallback copy only, for non-localized clients. The
        // booking page renders its own localized message from
        // `error_code` + the `occasion` payload below.
        const messages: Record<string, string> = {
          NOT_FOUND: "This special occasion is no longer available",
          INACTIVE: "This special occasion is no longer available",
          WRONG_DATE: "This special occasion is on a different date",
          WRONG_TYPE: "This special occasion is not available for this service",
          SEATING_REQUIRED:
            "Please choose a sitting time for this special occasion",
          INVALID_SEATING: "Please choose one of the offered sitting times",
          FULL: `This special occasion is fully booked${
            typeof check.remaining === "number"
              ? ` (${check.remaining} seat(s) left)`
              : ""
          }`,
        };
        const err = new Error(
          messages[check.reason] ?? "This special occasion cannot be booked",
        );
        (err as any).error_code =
          OCCASION_REASON_TO_CODE[check.reason] ??
          OCCASION_ERROR_CODES.OCCASION_UNAVAILABLE;
        (err as any).occasion = {
          name: (occasion as any)?.name ?? null,
          remaining:
            typeof check.remaining === "number" ? check.remaining : null,
          seatingTimes: parseSeatingTimes((occasion as any)?.seating_times),
          seating: start_time ? String(start_time).slice(0, 5) : null,
        } satisfies OccasionErrorContext;
        // Production monitoring: record every occasion refusal with its
        // machine-readable error code so staff can see how often occasions
        // fill up, how often a sitting is gone, and how often a guest picks
        // a date the occasion does not cover.
        await logValidation(adminClient, {
          tenant_id,
          site_id,
          source: "public_booking",
          reservation_type,
          reservation_date: date,
          start_time,
          guest_name,
          guest_email,
          guests_requested: guests_count ?? estimated_guests ?? null,
          current_load: null,
          capacity_total: (occasion as any)?.capacity ?? null,
          outcome: "rejected",
          reasons: [
            rejectionTag((err as any).error_code),
            `[OCCASION_REFUSED] ${(err as any).message} (occasion=${
              (occasion as any)?.name ?? "unknown"
            }, date=${date}, time=${start_time ?? "n/a"})`,
          ],
        });
        throw err;
      }

      validatedOccasionSeating = check.seating;
    }

    // ---------- CAPACITY OBSERVATION (no hard block) ----------
    const requestedGuests = guests_count ?? estimated_guests ?? 0;
    const { capacity_total, current_load } = await computeCapacity(
      adminClient,
      tenant_id,
      reservation_type,
      date,
      site_id,
    );
    const reasons: string[] = [];
    let outcome: "accepted" | "soft_warning" = "accepted";
    let warning: string | null = null;
    const idCtx = [
      `tenant=${tenant_id.slice(0, 8)}`,
      `site=${site_id ? site_id.slice(0, 8) : "none"}`,
      `type=${reservation_type}`,
      `date=${date}`,
      `time=${start_time ?? "n/a"}`,
      `guest="${guest_name}" <${guest_email}>`,
    ].join(", ");
    if (capacity_total > 0 && requestedGuests > 0) {
      const projected = current_load + requestedGuests;
      reasons.push(
        `[CAPACITY_CHECK] ${requestedGuests} guest(s) requested; ${current_load}/${capacity_total} already booked on ${date}; projected ${projected}/${capacity_total}. (${idCtx})`,
      );
      if (projected > capacity_total) {
        outcome = "soft_warning";
        warning = `This date is near or above capacity (${projected}/${capacity_total} guests including your booking). Your request was accepted and is pending staff confirmation.`;
        reasons.push(
          `[CAPACITY_OVERFLOW] Projected total ${projected} exceeds capacity ${capacity_total} by ${projected - capacity_total}. Soft warning shown to guest — booking still allowed. (${idCtx})`,
        );
      } else {
        reasons.push(
          `[CAPACITY_OK] Projected ${projected} is within capacity ${capacity_total}. (${idCtx})`,
        );
      }
    } else if (capacity_total === 0) {
      reasons.push(
        `[CAPACITY_UNDEFINED] No active resources with capacity found for type "${reservation_type}"${site_id ? " at this site" : ""}. Capacity rule skipped — booking allowed without limit. (${idCtx})`,
      );
    } else {
      reasons.push(
        `[CAPACITY_SKIPPED] Requested guests=${requestedGuests}; nothing to check. (${idCtx})`,
      );
    }

    // ---------- Server-side price computation (shared helper) ----------
    // Inherits any prices defined by the tenant on resources / sub-services
    // and writes both `original_price_eur` (pre-discount) and `price_eur` (final).
    let pricingResource: any = null;
    if (resource_id) {
      const { data: r } = await adminClient
        .from("resources")
        .select(
          "id, resource_type, price_per_night, breakfast_price_per_person, room_type_pricing, sub_services",
        )
        .eq("tenant_id", tenant_id)
        .eq("id", resource_id)
        .maybeSingle();
      pricingResource = r ?? null;
    } else if (isAccommodation) {
      const { data: r } = await adminClient
        .from("resources")
        .select(
          "id, resource_type, price_per_night, breakfast_price_per_person, room_type_pricing, sub_services",
        )
        .eq("tenant_id", tenant_id)
        .in("resource_type", ["hotel", "guesthouse"])
        .eq("is_active", true)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      pricingResource = r ?? null;
    }

    // SECURITY: For restaurant fixed_price bookings and popup stall_fee, the
    // client-supplied price is NOT trusted. We resolve the canonical amount
    // from the resource's `sub_services` configuration on the server and
    // ignore the request body value. If no server-side price is configured
    // we drop the price entirely (staff must set it at confirmation time)
    // rather than echo back whatever the caller submitted.
    const subServicesList: Array<{ name?: string; price_eur?: number | null }> =
      Array.isArray(pricingResource?.sub_services)
        ? pricingResource.sub_services
        : [];
    const maxSubPrice =
      subServicesList.length > 0
        ? Math.max(
            0,
            ...subServicesList.map((s) =>
              s && s.price_eur != null && isFinite(Number(s.price_eur))
                ? Number(s.price_eur)
                : 0,
            ),
          )
        : 0;

    if (pricing_type === "fixed_price") {
      const canonical = maxSubPrice > 0 ? maxSubPrice : null;
      if (price_eur != null && canonical !== price_eur) {
        reasons.push(
          `[PRICE_OVERRIDE_FIXED] Client-supplied fixed_price=${price_eur} ignored; using server canonical=${canonical ?? "null"} from resource sub_services. (${idCtx})`,
        );
      }
      price_eur = canonical;
    }

    if (restaurant_sub_type === "popup") {
      const stallEntry = subServicesList.find(
        (s) =>
          typeof s?.name === "string" &&
          /stall\s*fee|booth\s*fee|pitch\s*fee/i.test(s.name),
      );
      let canonical: number | null = null;
      if (
        stallEntry &&
        stallEntry.price_eur != null &&
        isFinite(Number(stallEntry.price_eur))
      ) {
        canonical = Number(stallEntry.price_eur);
      } else if (maxSubPrice > 0) {
        canonical = maxSubPrice;
      }
      if (canonical != null && stall_fee != null && canonical !== stall_fee) {
        reasons.push(
          `[PRICE_OVERRIDE_STALL] Client-supplied stall_fee=${stall_fee} ignored; using server canonical=${canonical} from resource sub_services. (${idCtx})`,
        );
      } else if (canonical == null && stall_fee != null) {
        reasons.push(
          `[PRICE_GUEST_DECLARED_STALL] No server-side stall fee configured; client-declared stall_fee=${stall_fee} dropped pending staff confirmation. (${idCtx})`,
        );
      }
      stall_fee = canonical;
    }

    // SECURITY: sub-service prices are never trusted from the request. Each
    // selected service is matched (by id, then name) against the resource's
    // server-side sub_services configuration and its price replaced with the
    // canonical one. Unknown services keep no price.
    if (selected_sub_services) {
      const canonList = subServicesList as Array<{
        id?: string;
        name?: string;
        price_eur?: number | null;
      }>;
      selected_sub_services = selected_sub_services.map((s) => {
        const match =
          canonList.find(
            (c) => c && typeof c.id === "string" && c.id === s.id,
          ) ??
          canonList.find(
            (c) =>
              c &&
              typeof c.name === "string" &&
              c.name.trim().toLowerCase() === s.name.trim().toLowerCase(),
          );
        const canonical =
          match && match.price_eur != null && isFinite(Number(match.price_eur))
            ? Number(match.price_eur)
            : null;
        if (s.price_eur != null && s.price_eur !== canonical) {
          reasons.push(
            `[PRICE_OVERRIDE_SUBSERVICE] Client-supplied sub_service price ignored; using server canonical=${canonical ?? "null"}. (${idCtx})`,
          );
        }
        return { ...s, price_eur: canonical };
      });
    }

    const priced = computeReservationPrice({
      reservation_type,
      resource: pricingResource,
      check_in_date: date,
      check_out_date,
      room_type,
      guests_count,
      breakfast_included,
      selected_sub_services,
      restaurant_sub_type,
      pricing_type,
      fixed_price_eur: pricing_type === "fixed_price" ? price_eur : null,
      stall_fee_eur: stall_fee,
      discount_type: discount_type as any,
      discount_value: discount_value as any,
    });
    const gross_eur = priced.gross_eur;
    const final_eur = priced.final_eur;

    // Insert reservation (always proceeds)
    const insertData: Record<string, unknown> = {
      tenant_id,
      site_id,
      guest_name,
      guest_email,
      guest_phone,
      guests_count,
      reservation_type,
      date,
      start_time,
      special_requests,
      status: "pending",
    };

    if (linked_group_id) {
      insertData.linked_group_id = linked_group_id;
    }

    if (special_occasion_id) {
      insertData.special_occasion_id = special_occasion_id;
      // For a sittings occasion the validated sitting time is authoritative.
      if (validatedOccasionSeating)
        insertData.start_time = `${validatedOccasionSeating}:00`;
    }

    if (discount_type && discount_value) {
      insertData.discount_type = discount_type;
      insertData.discount_value = discount_value;
      insertData.discount_code_id = discount_code_id;
      insertData.discount_reason = `Promo code: ${promo_code}`;
    }

    // Persist computed prices (final = what guest will actually pay)
    if (gross_eur != null) {
      insertData.original_price_eur = gross_eur;
      insertData.price_eur = final_eur;
    }

    if (isAccommodation) {
      insertData.check_out_date = check_out_date;
      insertData.room_type = room_type;
      insertData.breakfast_included = breakfast_included;
      // Persist the breakfast rate actually used in the calculation (from the
      // resource, never the request body) so reports can split the stored
      // total into room and breakfast lines without guessing a default.
      if (
        breakfast_included &&
        pricingResource?.breakfast_price_per_person != null
      ) {
        const bf = Number(pricingResource.breakfast_price_per_person);
        if (isFinite(bf) && bf >= 0) insertData.breakfast_price_per_person = bf;
      }
    }
    if (isVenue) {
      insertData.event_type = event_type;
      insertData.estimated_guests = estimated_guests;
      insertData.catering_needed = catering_needed;
    }
    if (isRestaurant) {
      insertData.restaurant_sub_type = restaurant_sub_type;
      insertData.pricing_type = pricing_type;
      // Only fall back to client-provided price if server-side computation didn't yield one
      if (insertData.price_eur === undefined) insertData.price_eur = price_eur;
      insertData.delivery_address = delivery_address;
      insertData.dietary_notes = dietary_notes;
      insertData.equipment_needed = equipment_needed;
      insertData.staff_needed = staff_needed;
      insertData.festival_name = festival_name;
      insertData.stall_size = stall_size;
      insertData.electricity_needed = electricity_needed;
      insertData.water_needed = water_needed;
      insertData.food_permits = food_permits;
      insertData.stall_fee = stall_fee;
    }

    if (selected_sub_services) {
      insertData.selected_sub_services = selected_sub_services;
    }

    // Record which resource the guest booked. Only a resource that was
    // found under this tenant above is stored, never the raw request value.
    if (resource_id && pricingResource?.id === resource_id) {
      insertData.resource_id = resource_id;
    }

    // Wellness: compute end_time = start_time + sum(duration_min) so the
    // slot occupies the correct length on the calendar. Skipped silently
    // when start_time or services are missing (no end_time recorded).
    if (
      reservation_type === "wellness" &&
      start_time &&
      selected_sub_services
    ) {
      const totalMin = selected_sub_services.reduce(
        (acc, s) =>
          acc + (typeof s.duration_min === "number" ? s.duration_min : 0),
        0,
      );
      if (totalMin > 0 && totalMin <= 480) {
        // start_time is "HH:MM" or "HH:MM:SS"; build an end time that wraps
        // safely within a 24h day. Wellness bookings can't exceed 8 hours
        // so a same-day end is always valid for a same-day start <= 16:00.
        const [hh, mm] = start_time.split(":").map((n) => parseInt(n, 10));
        const startMin = hh * 60 + mm;
        const endMin = Math.min(startMin + totalMin, 24 * 60 - 1);
        const eh = Math.floor(endMin / 60)
          .toString()
          .padStart(2, "0");
        const em = (endMin % 60).toString().padStart(2, "0");
        insertData.end_time = `${eh}:${em}:00`;
      }
    }

    const { data: insertedRes, error: insertErr } = await adminClient
      .from("reservations")
      .insert(insertData)
      .select("id")
      .single();
    if (insertErr) {
      const seatGuardFull = Boolean(
        special_occasion_id && /fully booked/i.test(insertErr.message ?? ""),
      );
      reasons.push(
        rejectionTag(
          seatGuardFull
            ? OCCASION_ERROR_CODES.OCCASION_FULL
            : "DB_INSERT_FAILED",
        ),
      );
      reasons.push(
        `[DB_INSERT_FAILED] Reservation row could not be created: ${insertErr.message}. (${idCtx})`,
      );

      await logValidation(adminClient, {
        tenant_id,
        site_id,
        source: "public_booking",
        reservation_type,
        reservation_date: date,
        start_time,
        guest_name,
        guest_email,
        guests_requested: requestedGuests || null,
        current_load,
        capacity_total,
        outcome: "rejected",
        reasons,
      });
      // Release the idempotency claim so the guest can genuinely retry.
      if (idempotencyKey) {
        await adminClient
          .from("booking_idempotency")
          .delete()
          .eq("tenant_id", tenant_id)
          .eq("idempotency_key", idempotencyKey)
          .is("reservation_id", null);
      }
      // The special_occasions seat guard trigger rejects an insert that
      // would oversell an occasion. Surface that as a precise
      // "fully booked" refusal instead of a generic failure.
      if (
        special_occasion_id &&
        /fully booked/i.test(insertErr.message ?? "")
      ) {
        const fullErr = new Error(insertErr.message);
        (fullErr as any).error_code = OCCASION_ERROR_CODES.OCCASION_FULL;
        (fullErr as any).occasion = {
          remaining: 0,
          seating: validatedOccasionSeating
            ? validatedOccasionSeating.slice(0, 5)
            : null,
        } satisfies OccasionErrorContext;
        throw fullErr;
      }
      throw new Error("Failed to create reservation");
    }

    // Bind the idempotency key to the reservation it created, so any repeat of
    // this request returns this reservation instead of booking again.
    if (idempotencyKey) {
      const { error: bindErr } = await adminClient
        .from("booking_idempotency")
        .update({
          reservation_id: insertedRes.id,
          completed_at: new Date().toISOString(),
        })
        .eq("tenant_id", tenant_id)
        .eq("idempotency_key", idempotencyKey);
      if (bindErr) {
        console.warn(
          "[public-booking] idempotency bind failed",
          bindErr.message,
        );
      } else {
        pendingIdempotency = null;
      }
    }

    // Log success/warning
    await logValidation(adminClient, {
      tenant_id,
      site_id,
      source: "public_booking",
      reservation_type,
      reservation_date: date,
      start_time,
      guest_name,
      guest_email,
      guests_requested: requestedGuests || null,
      current_load,
      capacity_total,
      outcome,
      reasons,
      reservation_id: insertedRes.id,
    });

    // ---------- Acknowledgment email (unchanged) ----------
    try {
      const { data: settings } = await adminClient
        .from("tenant_settings")
        .select(
          "business_name, business_email, primary_color, logo_url, default_language",
        )
        .eq("tenant_id", tenant_id)
        .maybeSingle();

      const businessName =
        settings?.business_name || tenant.name || "Mimmobook";
      const lang = body.language || settings?.default_language || "en";
      // Only MimmoBook's own hosts may appear in guest email links.
      const findBookingUrl = `${typeof body.origin === "string" && /^https:\/\/([a-z0-9-]+\.)*mimmobook\.com$/i.test(body.origin) ? body.origin : "https://mimmobook.com"}/find-booking`;
      const logoUrl =
        settings?.logo_url ||
        "https://lsgznskkxadplwnxplhd.supabase.co/storage/v1/object/public/tenant-assets/email-assets%2Flogo-color.png";

      const ackTranslations: Record<
        string,
        {
          subject: string;
          title: string;
          greeting: string;
          body: string;
          footer: string;
          regards: string;
          manage: string;
          manageLink: string;
        }
      > = {
        en: {
          subject: `We received your booking request — ${businessName}`,
          title: "Booking Received",
          greeting: "Dear",
          body: "Thank you for your booking request. We will review it and get back to you shortly.",
          footer:
            "You will receive a confirmation email once your booking is approved.",
          regards: "Best regards,",
          manage: "Need to view, change, or cancel this booking?",
          manageLink: "Find my booking",
        },
        fi: {
          subject: `Olemme vastaanottaneet varauspyyntösi — ${businessName}`,
          title: "Varaus vastaanotettu",
          greeting: "Hyvä",
          body: "Kiitos varauspyynnöstäsi. Käsittelemme sen ja palaamme asiaan pian.",
          footer: "Saat vahvistusviestin, kun varauksesi on hyväksytty.",
          regards: "Ystävällisin terveisin,",
          manage: "Haluatko katsoa, muuttaa tai peruuttaa tämän varauksen?",
          manageLink: "Etsi varaukseni",
        },
        sv: {
          subject: `Vi har mottagit din bokningsförfrågan — ${businessName}`,
          title: "Bokning mottagen",
          greeting: "Kära",
          body: "Tack för din bokningsförfrågan. Vi kommer att granska den och återkomma inom kort.",
          footer:
            "Du får ett bekräftelsemeddelande när din bokning har godkänts.",
          regards: "Med vänliga hälsningar,",
          manage: "Vill du se, ändra eller avboka den här bokningen?",
          manageLink: "Hitta min bokning",
        },
      };

      const tr = ackTranslations[lang] || ackTranslations.en;
      const dlLabels: Record<string, Record<string, string>> = {
        en: { type: "Type", date: "Date", time: "Time", guests: "Guests" },
        fi: {
          type: "Tyyppi",
          date: "Päivämäärä",
          time: "Aika",
          guests: "Vieraat",
        },
        sv: { type: "Typ", date: "Datum", time: "Tid", guests: "Gäster" },
      };
      const dl = dlLabels[lang] || dlLabels.en;

      const rows: string[] = [];
      rows.push(
        `<tr style="background-color:#faf8f5"><td style="padding:10px 16px;font-weight:600;color:#1E1519;border-right:1px solid #e8e0d8;width:40%;font-family:'Inter',Arial,sans-serif;font-size:14px">${dl.type}</td><td style="padding:10px 16px;color:#63516E;font-family:'Inter',Arial,sans-serif;font-size:14px">${reservation_type}</td></tr>`,
      );
      rows.push(
        `<tr style="background-color:#ffffff"><td style="padding:10px 16px;font-weight:600;color:#1E1519;border-right:1px solid #e8e0d8;width:40%;font-family:'Inter',Arial,sans-serif;font-size:14px">${dl.date}</td><td style="padding:10px 16px;color:#63516E;font-family:'Inter',Arial,sans-serif;font-size:14px">${date}${start_time ? ` ${start_time.slice(0, 5)}` : ""}</td></tr>`,
      );
      if (guests_count) {
        rows.push(
          `<tr style="background-color:#faf8f5"><td style="padding:10px 16px;font-weight:600;color:#1E1519;border-right:1px solid #e8e0d8;width:40%;font-family:'Inter',Arial,sans-serif;font-size:14px">${dl.guests}</td><td style="padding:10px 16px;color:#63516E;font-family:'Inter',Arial,sans-serif;font-size:14px">${guests_count}</td></tr>`,
        );
      }

      const ackHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:'Inter',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;padding:32px 0">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0">
        <tr><td style="text-align:center;padding:32px 32px 24px">
          <img src="${logoUrl}" alt="${businessName}" style="height:48px;width:auto;margin-bottom:24px">
        </td></tr>
        <tr><td style="padding:0 32px 32px">
          <div style="text-align:center;margin-bottom:24px">
            <div style="display:inline-block;width:48px;height:48px;line-height:48px;border-radius:50%;background-color:#f5f0fa;font-size:24px;text-align:center">📩</div>
            <h1 style="color:#1E1519;font-size:24px;font-family:'Playfair Display',Georgia,serif;font-weight:700;margin:12px 0 0">${tr.title}</h1>
          </div>
          <p style="color:#63516E;font-size:15px;font-family:'Inter',Arial,sans-serif;line-height:1.6">${tr.greeting} <strong style="color:#1E1519">${escapeHtml(guest_name)}</strong>,</p>
          <p style="color:#63516E;font-size:15px;font-family:'Inter',Arial,sans-serif;line-height:1.6">${tr.body}</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e0d8;border-radius:10px;overflow:hidden;margin:20px 0;font-size:14px">
            ${rows.join("")}
          </table>
          <p style="color:#63516E;font-size:14px;font-family:'Inter',Arial,sans-serif;line-height:1.6">${tr.footer}</p>
          <p style="color:#63516E;font-size:14px;font-family:'Inter',Arial,sans-serif;line-height:1.6">${tr.manage} <a href="${findBookingUrl}" style="color:#3F1F5C;font-weight:600">${tr.manageLink}</a></p>
          <p style="color:#1E1519;font-size:15px;font-family:'Inter',Arial,sans-serif;line-height:1.6;margin-top:24px">${tr.regards}<br><strong>${businessName}</strong></p>
        </td></tr>
        <tr><td style="padding:24px 32px;text-align:center;font-size:12px;color:#999;border-top:1px solid #e8e0d8;font-family:'Inter',Arial,sans-serif">
          <p style="margin:4px 0;font-weight:600;color:#63516E">${businessName}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

      const SENDER_DOMAIN = "notify.mimmobook.com";

      let replyToEmail = settings?.business_email || undefined;
      if (site_id) {
        const { data: siteSettings } = await adminClient
          .from("site_settings")
          .select("business_email")
          .eq("site_id", site_id)
          .eq("tenant_id", tenant_id)
          .maybeSingle();
        if (siteSettings?.business_email) {
          replyToEmail = siteSettings.business_email;
        }
      }

      const ackIdempotencyKey = `ack-${insertedRes.id}`;
      await sendManagedEmail(adminClient, {
        to: guest_email,
        from: `${businessName} <noreply@${SENDER_DOMAIN}>`,
        sender_domain: SENDER_DOMAIN,
        subject: tr.subject,
        html: ackHtml,
        label: "booking_acknowledgment",
        message_id: ackIdempotencyKey,
        idempotency_key: ackIdempotencyKey,
        ...(replyToEmail ? { reply_to: replyToEmail } : {}),
      });

      await adminClient
        .from("reservations")
        .update({ acknowledgment_email_sent_at: new Date().toISOString() })
        .eq("id", insertedRes.id);
    } catch (ackErr) {
      console.error("Failed to enqueue acknowledgment email:", ackErr);
    }

    // Cross-booking siblings: when this reservation is part of a shared
    // `linked_group_id`, fetch every other non-cancelled row in that group
    // (scoped by tenant_id for isolation) so the API caller can render the
    // full bundle without a second round trip. Best-effort, never fatal.
    let linked_siblings: Array<Record<string, unknown>> = [];
    if (linked_group_id) {
      try {
        const { data: siblings, error: sibErr } = await adminClient
          .from("reservations")
          .select(
            "id, linked_group_id, reservation_type, date, start_time, check_out_date, room_type, guests_count, status",
          )
          .eq("tenant_id", tenant_id)
          .eq("linked_group_id", linked_group_id)
          // Only echo siblings booked by the same guest, so a caller who
          // guesses or reuses someone else's group id sees nothing.
          .eq("guest_email", guest_email)
          // "every OTHER sibling": never echo the row we just inserted.
          .neq("id", insertedRes.id)
          .neq("status", "cancelled")
          // Only legs submitted in this same booking session (last 30 min),
          // so a caller who knows another guest's email and group id cannot
          // read that guest's earlier bookings.
          .gte(
            "created_at",
            new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          );
        if (sibErr) {
          console.warn(
            `[CROSS_BOOKING_SIBLINGS_FAILED] ${sibErr.message} (group=${linked_group_id})`,
          );
        } else {
          linked_siblings = siblings ?? [];
        }
      } catch (sibCatch) {
        console.warn("[CROSS_BOOKING_SIBLINGS_THREW]", sibCatch);
      }
    }

    return new Response(
      // `current_load` is never returned to the public caller: existing guest
      // counts reveal a business's activity to strangers.
      JSON.stringify({
        success: true,
        warning,
        reservation: {
          id: insertedRes.id,
          linked_group_id: linked_group_id ?? null,
        },
        linked_group_id: linked_group_id ?? null,
        linked_siblings,
        capacity: {
          current_load: null,
          capacity_total,
          requested: requestedGuests,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[public-booking] unexpected error:", error);
    // A rejected request must not burn the guest's idempotency key.
    if (pendingIdempotency) {
      try {
        await adminClient
          .from("booking_idempotency")
          .delete()
          .eq("tenant_id", pendingIdempotency.tenant_id)
          .eq("idempotency_key", pendingIdempotency.key)
          .is("reservation_id", null);
      } catch (releaseError) {
        console.warn(
          "[public-booking] idempotency release failed",
          releaseError,
        );
      }
    }
    // Forward validator-thrown messages (safe, user-facing copy) so the
    // booking UI can surface a precise reason. Anything that isn't an
    // Error instance is treated as opaque and replaced with a generic
    // message to avoid leaking internal details.
    const message =
      error instanceof Error &&
      typeof error.message === "string" &&
      error.message.length > 0
        ? error.message
        : "Invalid request";
    const errorCode = (error as any)?.error_code;
    const occasionContext = (error as any)?.occasion;
    return new Response(
      JSON.stringify({
        error: message,
        ...(typeof errorCode === "string" ? { error_code: errorCode } : {}),
        ...(occasionContext ? { occasion: occasionContext } : {}),
      }),
      {
        status: [404, 503].includes((error as any)?.http_status)
          ? (error as any).http_status
          : 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
};

Deno.serve(handlePublicBookingRequest);
