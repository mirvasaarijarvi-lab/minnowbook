import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { GuideContentData } from "./staff-guide-types";

// The staff guide is internal operating documentation: only signed-in,
// active accounts with an approved business membership may load it.
export const getStaffGuideContent = createServerFn({ method: "GET" })
  .validator((d) => z.object({ lang: z.enum(["en", "fi", "sv"]) }).parse(d))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }): Promise<GuideContentData> => {
    const { supabase, userId } = context;
    const mfaOk = await supabase.rpc("mfa_requirement_met" as any);
    if (mfaOk.error || mfaOk.data !== true) {
      throw new Error("Unauthorized: verification required");
    }
    const { data: rows, error } = await supabase
      .from("tenant_users")
      .select("tenant_id")
      .eq("user_id", userId)
      .eq("is_approved", true)
      .limit(1);
    if (error || !rows || rows.length === 0) {
      const { data: isAdmin } = await supabase.rpc("is_system_admin", {
        p_user_id: userId,
      });
      if (isAdmin !== true)
        throw new Error("Unauthorized: no approved membership");
    }
    const { guideContent } = await import("./staff-guide-content.server");
    return guideContent[data.lang];
  });
