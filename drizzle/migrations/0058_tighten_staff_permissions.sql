DROP POLICY IF EXISTS "Staff can manage reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can view their tenant reservations" ON public.reservations;
CREATE POLICY "Members with view permission can read reservations" ON public.reservations FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'reservations.view', tenant_id));
CREATE POLICY "Members with create permission can add reservations" ON public.reservations FOR INSERT TO authenticated WITH CHECK (public.has_permission(auth.uid(), 'reservations.create', tenant_id));
CREATE POLICY "Members with edit permission can update reservations" ON public.reservations FOR UPDATE TO authenticated USING (public.has_permission(auth.uid(), 'reservations.edit', tenant_id)) WITH CHECK (public.has_permission(auth.uid(), 'reservations.edit', tenant_id));
CREATE POLICY "Members with delete permission can remove reservations" ON public.reservations FOR DELETE TO authenticated USING (public.has_permission(auth.uid(), 'reservations.delete', tenant_id));

DROP POLICY IF EXISTS "Tenant staff can review reschedule requests" ON public.reschedule_requests;
CREATE POLICY "Reservation editors can review reschedule requests" ON public.reschedule_requests FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'reservations.edit', tenant_id))
  WITH CHECK (public.has_permission(auth.uid(), 'reservations.edit', tenant_id));

CREATE POLICY "Second factor required when enrolled" ON public.tenant_users AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_requirement_met())) WITH CHECK ((SELECT public.mfa_requirement_met()));

DROP POLICY IF EXISTS "Owners/admins can insert guest reviews" ON public.guest_reviews;
REVOKE UPDATE ON public.guest_reviews FROM authenticated;
GRANT UPDATE (is_published) ON public.guest_reviews TO authenticated;

ALTER TABLE public.discount_codes ADD CONSTRAINT discount_percentage_below_100
  CHECK (discount_type IS DISTINCT FROM 'percentage' OR (discount_value >= 0 AND discount_value < 100));