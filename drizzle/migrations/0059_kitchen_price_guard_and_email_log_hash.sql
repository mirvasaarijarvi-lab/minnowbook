DROP POLICY IF EXISTS "Tenant members can insert menu items" ON public.kitchen_menu_items;
DROP POLICY IF EXISTS "Tenant members can update menu items" ON public.kitchen_menu_items;
DROP POLICY IF EXISTS "Tenant members can delete menu items" ON public.kitchen_menu_items;

CREATE POLICY "Settings managers can insert menu items" ON public.kitchen_menu_items
  FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'settings.manage', tenant_id));
CREATE POLICY "Settings managers can update menu items" ON public.kitchen_menu_items
  FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'settings.manage', tenant_id))
  WITH CHECK (public.has_permission(auth.uid(), 'settings.manage', tenant_id));
CREATE POLICY "Settings managers can delete menu items" ON public.kitchen_menu_items
  FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'settings.manage', tenant_id));

CREATE OR REPLACE FUNCTION public.guard_kitchen_order_price()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Server-side writers (no signed-in user) are trusted.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF public.has_permission(auth.uid(), 'settings.manage', NEW.tenant_id) THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE'
     AND NEW.unit_price_eur IS NOT DISTINCT FROM OLD.unit_price_eur
     AND NEW.tenant_id = OLD.tenant_id THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' AND NEW.unit_price_eur IS NULL THEN RETURN NEW; END IF;
  IF NEW.unit_price_eur IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.kitchen_menu_items m
    WHERE m.tenant_id = NEW.tenant_id
      AND m.is_active
      AND m.name = NEW.item_name
      AND m.unit_price_eur = NEW.unit_price_eur
  ) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Only settings managers can set a kitchen order price that differs from the menu'
    USING ERRCODE = '42501';
END;
$$;
REVOKE ALL ON FUNCTION public.guard_kitchen_order_price() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS guard_kitchen_order_price ON public.kitchen_orders;
CREATE TRIGGER guard_kitchen_order_price
  BEFORE INSERT OR UPDATE ON public.kitchen_orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_kitchen_order_price();

ALTER TABLE public.email_send_log ADD COLUMN IF NOT EXISTS recipient_hash text;
UPDATE public.email_send_log
  SET recipient_hash = encode(sha256(convert_to(lower(btrim(recipient_email)), 'UTF8')), 'hex')
  WHERE recipient_hash IS NULL AND recipient_email IS NOT NULL AND position('***@' in recipient_email) = 0;
CREATE INDEX IF NOT EXISTS email_send_log_recipient_hash_idx ON public.email_send_log (recipient_hash);