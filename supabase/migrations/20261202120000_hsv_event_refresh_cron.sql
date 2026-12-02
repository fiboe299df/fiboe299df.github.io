-- Refresh the public HSV event snapshot every 30 minutes.
-- The target Edge Function retains its own 20-minute freshness check, 90-second
-- lease, source validation and atomic snapshot publication, so overlapping calls
-- do not duplicate source work or expose a partial generation.
BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- These are public project identifiers, not service credentials. Keeping them in
-- Vault still gives the scheduled statement one stable configuration boundary.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'hsv_event_refresh_url') THEN
    PERFORM vault.create_secret(
      'https://gtfkvsbtmtboakvuwfpa.supabase.co/functions/v1/hsv-event-feed',
      'hsv_event_refresh_url',
      'Public HSV event feed URL used by pg_cron'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'hsv_event_publishable_key') THEN
    PERFORM vault.create_secret(
      'sb_publishable_u932IPfRqbeILSHTmEE0Cg_F8Vi-16I',
      'hsv_event_publishable_key',
      'Public project key used to authenticate the scheduled feed request'
    );
  END IF;
END;
$$;

DO $$
DECLARE
  existing_job bigint;
BEGIN
  SELECT jobid INTO existing_job FROM cron.job WHERE jobname = 'hsv-event-refresh-30m';
  IF existing_job IS NOT NULL THEN
    PERFORM cron.unschedule(existing_job);
  END IF;

  PERFORM cron.schedule(
    'hsv-event-refresh-30m',
    '*/30 * * * *',
    $cron$
      SELECT net.http_get(
        url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'hsv_event_refresh_url' LIMIT 1),
        headers := jsonb_build_object(
          'apikey', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'hsv_event_publishable_key' LIMIT 1),
          'Accept', 'application/json',
          'Cache-Control', 'no-cache',
          'User-Agent', 'HSV-Guide-Supabase-Cron/1.0'
        ),
        timeout_milliseconds := 45000
      );
    $cron$
  );
END;
$$;

COMMENT ON EXTENSION pg_cron IS 'Schedules the HSV event snapshot refresh every 30 minutes.';
COMMIT;
