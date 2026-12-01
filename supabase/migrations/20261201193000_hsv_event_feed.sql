-- LOCAL PREPARATION ONLY. Apply only after the parent confirms the existing project.
-- Deliberately no schema grants, auth changes, cron jobs, or access to other tables.
-- Frontend reads the public event payload through the Edge Function, not PostgREST.
BEGIN;

CREATE TABLE public.hsv_events (
  id text PRIMARY KEY,
  event_date date NOT NULL,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  fetched_at timestamptz NOT NULL,
  CONSTRAINT hsv_events_payload_date CHECK (payload ->> 'dateISO' = event_date::text),
  CONSTRAINT hsv_events_payload_source_id CHECK (length(payload ->> 'id') > 0)
);
CREATE INDEX hsv_events_snapshot_date_idx ON public.hsv_events (fetched_at, event_date);

CREATE TABLE public.hsv_event_feed (
  id text PRIMARY KEY CHECK (id = 'hamburg'),
  fetched_at timestamptz,
  coverage jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(coverage) = 'object'),
  refresh_started_at timestamptz,
  error text
);
INSERT INTO public.hsv_event_feed (id) VALUES ('hamburg');

ALTER TABLE public.hsv_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hsv_event_feed ENABLE ROW LEVEL SECURITY;
-- No client policies at all: service_role bypasses RLS; clients use the Edge Function.
REVOKE ALL ON TABLE public.hsv_events, public.hsv_event_feed FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hsv_events, public.hsv_event_feed TO service_role;

-- A single atomic, project-wide claim. The 90-second lease outlives the bounded
-- (<40 seconds) Edge lifecycle. Failed invocations leave only a time-limited lease.
CREATE FUNCTION public.hsv_claim_event_refresh()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  claimed_rows integer;
  berlin_today date := (pg_catalog.clock_timestamp() AT TIME ZONE 'Europe/Berlin')::date;
BEGIN
  INSERT INTO public.hsv_event_feed (id) VALUES ('hamburg') ON CONFLICT (id) DO NOTHING;
  UPDATE public.hsv_event_feed AS feed
  SET refresh_started_at = pg_catalog.clock_timestamp()
  WHERE feed.id = 'hamburg'
    AND (feed.refresh_started_at IS NULL
      OR feed.refresh_started_at < pg_catalog.clock_timestamp() - INTERVAL '90 seconds')
    AND (
      feed.fetched_at IS NULL
      OR feed.fetched_at < pg_catalog.clock_timestamp() - INTERVAL '20 minutes'
      OR (feed.coverage -> 'requestedDates' ->> 0) IS DISTINCT FROM berlin_today::text
      OR NOT EXISTS (
        SELECT 1 FROM public.hsv_events AS event
        WHERE event.fetched_at = feed.fetched_at
          AND event.event_date BETWEEN berlin_today AND berlin_today + 6
      )
    );
  GET DIAGNOSTICS claimed_rows = ROW_COUNT;
  RETURN claimed_rows = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.hsv_claim_event_refresh() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hsv_claim_event_refresh() TO service_role;

-- REST calls cannot make several table writes atomic. This service-only RPC
-- publishes events + coverage in one transaction, preserving the old snapshot
-- on failure. It also prevents mixed generations and keeps one row/occurrence.
CREATE FUNCTION public.hsv_publish_event_refresh(
  p_refresh_started_at timestamptz,
  p_fetched_at timestamptz,
  p_coverage jsonb,
  p_events jsonb,
  p_error text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  feed public.hsv_event_feed%ROWTYPE;
  result jsonb;
  saved_at timestamptz := pg_catalog.clock_timestamp();
  berlin_today date := (saved_at AT TIME ZONE 'Europe/Berlin')::date;
BEGIN
  SELECT * INTO feed FROM public.hsv_event_feed WHERE id = 'hamburg' FOR UPDATE;
  IF NOT FOUND OR p_refresh_started_at IS NULL
    OR feed.refresh_started_at IS DISTINCT FROM p_refresh_started_at
    OR feed.refresh_started_at < saved_at - INTERVAL '90 seconds' THEN
    RAISE EXCEPTION 'HSV refresh lease is no longer owned';
  END IF;
  IF p_fetched_at IS NULL OR p_fetched_at > saved_at + INTERVAL '5 seconds'
    OR p_fetched_at < feed.refresh_started_at - INTERVAL '5 seconds' THEN
    RAISE EXCEPTION 'Invalid HSV source fetch timestamp';
  END IF;
  IF pg_catalog.jsonb_typeof(p_coverage) IS DISTINCT FROM 'object'
    OR pg_catalog.jsonb_typeof(p_coverage -> 'requestedDates') IS DISTINCT FROM 'array'
    OR pg_catalog.jsonb_array_length(p_coverage -> 'requestedDates') <> 7
    OR (p_coverage -> 'requestedDates' ->> 0) IS DISTINCT FROM berlin_today::text
    OR pg_catalog.jsonb_typeof(p_events) IS DISTINCT FROM 'array'
    OR pg_catalog.jsonb_array_length(p_events) NOT BETWEEN 1 AND 336 THEN
    RAISE EXCEPTION 'Invalid HSV snapshot';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements(p_events) AS item(value)
    WHERE (item.value ->> 'event_date')::date NOT BETWEEN berlin_today AND berlin_today + 6
      OR pg_catalog.jsonb_typeof(item.value -> 'payload') IS DISTINCT FROM 'object'
      OR item.value ->> 'id' IS NULL OR length(item.value ->> 'id') = 0
      OR (item.value -> 'payload' ->> 'dateISO') IS DISTINCT FROM (item.value ->> 'event_date')
      OR item.value -> 'payload' ->> 'id' IS NULL
  ) THEN
    RAISE EXCEPTION 'Invalid HSV occurrence';
  END IF;

  INSERT INTO public.hsv_events (id, event_date, payload, fetched_at)
  SELECT item.value ->> 'id', (item.value ->> 'event_date')::date,
    item.value -> 'payload', p_fetched_at
  FROM pg_catalog.jsonb_array_elements(p_events) AS item(value)
  WHERE true
  ON CONFLICT (id) DO UPDATE SET
    event_date = EXCLUDED.event_date,
    payload = EXCLUDED.payload,
    fetched_at = EXCLUDED.fetched_at;
  DELETE FROM public.hsv_events WHERE fetched_at IS DISTINCT FROM p_fetched_at;

  UPDATE public.hsv_event_feed
  SET fetched_at = p_fetched_at,
    coverage = p_coverage || pg_catalog.jsonb_build_object('savedAt', saved_at, 'sampled', true),
    refresh_started_at = NULL,
    error = CASE WHEN p_error IS NULL THEN NULL ELSE pg_catalog.left(p_error, 500) END
  WHERE id = 'hamburg'
  RETURNING pg_catalog.jsonb_build_object(
    'id', id, 'fetched_at', fetched_at, 'coverage', coverage,
    'refresh_started_at', refresh_started_at, 'error', error
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.hsv_publish_event_refresh(timestamptz, timestamptz, jsonb, jsonb, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hsv_publish_event_refresh(timestamptz, timestamptz, jsonb, jsonb, text)
  TO service_role;

COMMENT ON TABLE public.hsv_events IS 'HSV public-source event payloads; Edge/service_role access only.';
COMMENT ON TABLE public.hsv_event_feed IS 'HSV Hamburg snapshot metadata and bounded on-demand refresh lease.';
COMMIT;
