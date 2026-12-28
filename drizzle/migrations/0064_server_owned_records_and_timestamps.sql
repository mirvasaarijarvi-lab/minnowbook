-- 1. Notifications are written by triggers and server code only.
DROP POLICY IF EXISTS "Tenant members can insert notifications" ON public.notifications;

CREATE OR REPLACE FUNCTION public.guard_notification_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Server-side writers (no signed-in user) and platform admins are trusted.
  IF auth.uid() IS NULL OR public.is_system_admin(auth.uid()) THEN RETURN NEW; END IF;
  IF to_jsonb(NEW) - 'is_read' IS DISTINCT FROM to_jsonb(OLD) - 'is_read' THEN
    RAISE EXCEPTION 'Notifications can only be marked as read'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_notification_update() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_notification_update ON public.notifications;
CREATE TRIGGER trg_guard_notification_update
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.guard_notification_update();

-- 2. Reschedule requests are reviewed only through the reschedule-review
--    function, which pins the reviewer and the review time.
DROP POLICY IF EXISTS "Reservation editors can review reschedule requests" ON public.reschedule_requests;

-- 3. Export history is recorded only by the export function.
DROP POLICY IF EXISTS "users insert their own export requests" ON public.data_export_requests;

-- 4. Visitors cannot choose a booking's creation time.
CREATE OR REPLACE FUNCTION public.pin_public_reservation_timestamps()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_role text;
BEGIN
  IF auth.uid() IS NOT NULL THEN RETURN NEW; END IF;
  BEGIN
    v_role := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), auth.role());
  EXCEPTION WHEN others THEN
    v_role := NULL;
  END;
  IF v_role = 'service_role'
     OR current_user IN ('service_role', 'supabase_admin', 'postgres') THEN
    RETURN NEW;
  END IF;
  NEW.created_at := now();
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.pin_public_reservation_timestamps() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_pin_public_reservation_timestamps ON public.reservations;
CREATE TRIGGER trg_pin_public_reservation_timestamps
  BEFORE INSERT ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.pin_public_reservation_timestamps();