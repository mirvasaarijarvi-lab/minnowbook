-- 1. has_permission: no anonymous callers, and signed-in callers may only ask about themselves.
CREATE OR REPLACE FUNCTION public.has_permission(p_user_id uuid, p_permission text, p_tenant_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (auth.uid() IS NULL OR p_user_id = auth.uid())
    AND public.is_account_active(p_user_id) AND (
    is_system_admin(p_user_id)
    OR EXISTS (
      SELECT 1 FROM public.tenant_users
      WHERE user_id = p_user_id AND tenant_id = p_tenant_id
        AND is_approved = true
        AND (role = 'owner' OR role = 'superadmin')
    )
    OR EXISTS (
      SELECT 1 FROM public.tenant_users tu
      JOIN public.role_permissions rp
        ON rp.tenant_id = tu.tenant_id
       AND rp.role_key = COALESCE(tu.custom_role_key, tu.role::text)
      WHERE tu.user_id = p_user_id AND tu.tenant_id = p_tenant_id
        AND tu.is_approved = true
        AND rp.permission = p_permission
    )
  );
$function$;
REVOKE EXECUTE ON FUNCTION public.has_permission(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_permission(uuid, text, uuid) TO authenticated, service_role;

-- 2. Resources: reading needs the resources.view permission.
DROP POLICY IF EXISTS "Users can view their tenant resources" ON public.resources;
CREATE POLICY "Members with view permission can read resources"
  ON public.resources FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'resources.view', tenant_id));

-- 3. Offers: enrolled second factor must be completed.
CREATE POLICY "Second factor required when enrolled"
  ON public.offers AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_requirement_met()))
  WITH CHECK ((SELECT public.mfa_requirement_met()));

-- 4. Reschedule requests: remember the address the guest asked from.
ALTER TABLE public.reschedule_requests ADD COLUMN notify_email text;
UPDATE public.reschedule_requests rr
   SET notify_email = r.guest_email
  FROM public.reservations r
 WHERE r.id = rr.reservation_id AND rr.notify_email IS NULL;
REVOKE UPDATE ON public.reschedule_requests FROM authenticated;
GRANT UPDATE (status, staff_note, reviewed_by, reviewed_at) ON public.reschedule_requests TO authenticated;