DROP POLICY IF EXISTS "Tenant members can view kitchen orders" ON public.kitchen_orders;
CREATE POLICY "Reservation viewers can view kitchen orders" ON public.kitchen_orders FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'reservations.view', tenant_id));
DROP POLICY IF EXISTS "Tenant members can view menu items" ON public.kitchen_menu_items;
CREATE POLICY "Reservation viewers can view menu items" ON public.kitchen_menu_items FOR SELECT TO authenticated USING (public.has_permission(auth.uid(), 'reservations.view', tenant_id));