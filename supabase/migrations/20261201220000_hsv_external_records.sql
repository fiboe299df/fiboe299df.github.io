-- LOCAL PREPARATION ONLY. This migration is intentionally isolated from hsv_events,
-- hsv_event_feed and all Smart-Home tables. Apply only with explicit deployment approval.
BEGIN;
CREATE TABLE public.hsv_external_records (
  kind text NOT NULL CHECK (kind IN ('restaurant','cafe','event')),
  source text NOT NULL CHECK (source IN ('osm','eventsimple')),
  source_id text NOT NULL CHECK (length(source_id) BETWEEN 1 AND 512),
  record jsonb NOT NULL CHECK (jsonb_typeof(record) = 'object'),
  content_hash text NOT NULL CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  fetched_at timestamptz NOT NULL,
  source_updated_at timestamptz,
  status text NOT NULL CHECK (status IN ('active','partial','failed')),
  coverage jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(coverage) = 'object'),
  PRIMARY KEY (kind, source, source_id)
);
CREATE INDEX hsv_external_records_feed_idx ON public.hsv_external_records (status, kind, source, fetched_at DESC);
ALTER TABLE public.hsv_external_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.hsv_external_records FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hsv_external_records TO service_role;
CREATE OR REPLACE FUNCTION public.hsv_external_publish(p_records jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE item jsonb; saved integer := 0;
BEGIN
  IF pg_catalog.jsonb_typeof(p_records) IS DISTINCT FROM 'array' OR pg_catalog.jsonb_array_length(p_records) > 1000 THEN
    RAISE EXCEPTION 'Invalid external record batch';
  END IF;
  FOR item IN SELECT value FROM pg_catalog.jsonb_array_elements(p_records)
  LOOP
    IF item->>'kind' NOT IN ('restaurant','cafe','event') OR item->>'source' NOT IN ('osm','eventsimple')
      OR item->>'source_id' IS NULL OR pg_catalog.jsonb_typeof(item->'record') IS DISTINCT FROM 'object'
      OR item->>'content_hash' !~ '^[0-9a-f]{64}$' OR item->>'status' NOT IN ('active','partial') THEN
      RAISE EXCEPTION 'Invalid external record';
    END IF;
    INSERT INTO public.hsv_external_records(kind, source, source_id, record, content_hash, fetched_at, source_updated_at, status, coverage)
    VALUES (item->>'kind', item->>'source', item->>'source_id', item->'record', item->>'content_hash',
      (item->>'fetched_at')::timestamptz, NULLIF(item->>'source_updated_at','')::timestamptz,
      item->>'status', COALESCE(item->'coverage','{}'::jsonb))
    ON CONFLICT (kind, source, source_id) DO UPDATE SET record=excluded.record, content_hash=excluded.content_hash,
      fetched_at=excluded.fetched_at, source_updated_at=excluded.source_updated_at, status=excluded.status, coverage=excluded.coverage;
    saved := saved + 1;
  END LOOP;
  RETURN saved;
END; $$;
REVOKE ALL ON FUNCTION public.hsv_external_publish(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hsv_external_publish(jsonb) TO service_role;
COMMENT ON TABLE public.hsv_external_records IS 'Raw/source-faithful external projections for HSV guide; service-role only. OSM records retain ODbL attribution.';
COMMIT;
