/* Publishable key: public browser identifier, never a privileged database key. */
const SUPABASE_URL = 'https://gtfkvsbtmtboakvuwfpa.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_u932IPfRqbeILSHTmEE0Cg_F8Vi-16I';
const ENDPOINT = `${SUPABASE_URL}/functions/v1/hsv-event-feed`;

export async function fetchCentralEventFeed(signal) {
  const response = await fetch(ENDPOINT, {
    method: 'GET', signal, cache: 'no-store', credentials: 'omit',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Accept: 'application/json' },
    referrerPolicy: 'no-referrer',
  });
  let body;
  try { body = await response.json(); }
  catch { throw new Error('Der zentrale Eventfeed liefert derzeit keine lesbaren Daten.'); }
  if (!response.ok) throw new Error(body?.error || 'Der zentrale Eventfeed ist derzeit nicht erreichbar.');
  if (!Array.isArray(body.events) || !body.coverage || !body.updatedAt || !Number.isFinite(Date.parse(body.updatedAt))) {
    throw new Error('Der zentrale Eventfeed ist unvollständig. Bitte später erneut aktualisieren.');
  }
  return {
    events: body.events,
    updatedAt: body.updatedAt,
    coverage: body.coverage,
    stale: body.stale === true,
    error: typeof body.error === 'string' ? body.error : null,
  };
}
