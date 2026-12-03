CREATE OR REPLACE FUNCTION public.has_permission(p_user_id uuid, p_permission text, p_tenant_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $function$
  SELECT public.is_account_active(p_user_id) AND (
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

DROP POLICY IF EXISTS "Anyone can submit review with valid token" ON public.guest_reviews;
CREATE POLICY "Anyone can submit review with valid token"
  ON public.guest_reviews FOR INSERT TO anon, authenticated
  WITH CHECK (
    review_token IS NOT NULL AND reservation_id IS NOT NULL
    AND is_published = false
    AND public.is_valid_review_token_for_reservation(review_token, reservation_id, tenant_id)
  );

CREATE OR REPLACE FUNCTION public.mfa_requirement_met()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $function$
  SELECT auth.uid() IS NULL
    OR COALESCE(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    OR NOT EXISTS (
      SELECT 1 FROM auth.mfa_factors f
      WHERE f.user_id = auth.uid() AND f.status = 'verified'
    );
$function$;
REVOKE ALL ON FUNCTION public.mfa_requirement_met() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mfa_requirement_met() TO authenticated, service_role;

DROP POLICY IF EXISTS "Second factor required when enrolled" ON public.reservations;
CREATE POLICY "Second factor required when enrolled"
  ON public.reservations AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_requirement_met()))
  WITH CHECK ((SELECT public.mfa_requirement_met()));