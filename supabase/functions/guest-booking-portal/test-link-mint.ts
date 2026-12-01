// Guest booking links are minted only by server code (service role).
// Members have no INSERT on booking_tokens, and they may update only
// is_revoked, so these integration tests store and expire throwaway links
// the same way production does. Never prints link codes or the key.
import { createClient } from "npm:@supabase/supabase-js@2";

export type TestLinkRow = {
  token: string;
  reservation_id: string;
  tenant_id: string;
  expires_at: string;
  is_revoked?: boolean;
};

function mintClient() {
  const url = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("VITE_SUPABASE_URL");
  const key =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SERVICE_ROLE_KEY");
  if (!url || !key) {
    throw new Error(
      "guest test links are minted with the service role; set SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function mintTestLinks(rows: TestLinkRow[]) {
  return mintClient().from("booking_tokens").insert(rows).select("id, token");
}

export function setTestLinkExpiry(id: string, expiresAt: string) {
  return mintClient().from("booking_tokens").update({ expires_at: expiresAt }).eq("id", id);
}
