DROP POLICY IF EXISTS "Tenant members can insert kitchen orders" ON public.kitchen_orders;
DROP POLICY IF EXISTS "Tenant members can update kitchen orders" ON public.kitchen_orders;
DROP POLICY IF EXISTS "Tenant members can delete kitchen orders" ON public.kitchen_orders;

CREATE POLICY "Reservation viewers can insert kitchen orders"
  ON public.kitchen_orders FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'reservations.view', tenant_id));

CREATE POLICY "Reservation viewers can update kitchen orders"
  ON public.kitchen_orders FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'reservations.view', tenant_id))
  WITH CHECK (public.has_permission(auth.uid(), 'reservations.view', tenant_id));

CREATE POLICY "Reservation viewers can delete kitchen orders"
  ON public.kitchen_orders FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'reservations.view', tenant_id));

DROP POLICY IF EXISTS "Second factor required when enrolled" ON public.tenant_settings;
CREATE POLICY "Second factor required when enrolled"
  ON public.tenant_settings AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_requirement_met()))
  WITH CHECK ((SELECT public.mfa_requirement_met()));