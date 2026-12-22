CREATE OR REPLACE FUNCTION public.guard_reservation_price_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Server-side writers (no signed-in user) are trusted.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF NEW.price_eur IS NOT DISTINCT FROM OLD.price_eur
     AND NEW.original_price_eur IS NOT DISTINCT FROM OLD.original_price_eur
     AND NEW.discount_type IS NOT DISTINCT FROM OLD.discount_type
     AND NEW.discount_value IS NOT DISTINCT FROM OLD.discount_value
     AND NEW.discount_reason IS NOT DISTINCT FROM OLD.discount_reason
     AND NEW.discount_code_id IS NOT DISTINCT FROM OLD.discount_code_id
     AND NEW.stall_fee IS NOT DISTINCT FROM OLD.stall_fee THEN
    RETURN NEW;
  END IF;
  IF public.is_tenant_manager(auth.uid(), OLD.tenant_id) THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'Only owners and admins can change a booking''s price or discount'
    USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION public.guard_reservation_price_change() FROM PUBLIC, anon, authenticated;

-- Named to run before trg_zz_sanitize_reservation_pricing, so the comparison
-- sees exactly what the caller sent.
DROP TRIGGER IF EXISTS trg_guard_reservation_price_change ON public.reservations;
CREATE TRIGGER trg_guard_reservation_price_change
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.guard_reservation_price_change();