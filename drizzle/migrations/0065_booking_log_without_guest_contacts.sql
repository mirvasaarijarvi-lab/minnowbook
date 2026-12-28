CREATE OR REPLACE FUNCTION public.scrub_booking_validation_log_guest()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Guest contact details never go into the diagnostic log.
  NEW.guest_name := NULL;
  NEW.guest_email := NULL;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.scrub_booking_validation_log_guest() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_scrub_booking_validation_log_guest ON public.booking_validation_log;
CREATE TRIGGER trg_scrub_booking_validation_log_guest
  BEFORE INSERT OR UPDATE ON public.booking_validation_log
  FOR EACH ROW EXECUTE FUNCTION public.scrub_booking_validation_log_guest();