# Guide r87 – approved UI repair

The user approved implementation and direct publication on main.

## Scope
- Six topic tiles in two columns, including mobile; six initial event results.
- Minimal event cards with actual dates, prices, images and attribution retained.
- Categories and additional filters are collapsible; existing filter state is retained.
- Aligned home recommendations and balanced search/map navigation.
- Common digital tokens, light/dark/system preference, manual override.
- Existing Christmas hat and seasonal decorations retained; reduced motion respected.
- One release module graph and React entry; SW v60 invalidates old runtime caches.
- Lower-resolution MapLibre framebuffer, low-power context, responsive resize, attribution restored.
- Existing public Supabase feed verified; an additional manual refresh script is prepared.
  A half-hourly workflow was not published: the connected GitHub App lacks `workflows`
  permission. Existing client refresh and existing monitoring workflows remain unchanged.

## Honest boundaries
This is a migration of the supplied static export: no package.json, source project or build
command exists in this repository. `scripts/release-r87.py` generates new immutable module
addresses from the existing assets with assertion-guarded transformations. Previous releases
are retained for rollback. `scripts/test-release-r87.py` checks the deployed dependency graph,
syntax, routes, UI contracts, theme logic and data preservation.

489 static/runtime checks passed, including parsing 59 JavaScript modules. The live
Supabase feed returned 209 events with a non-stale source timestamp. These are technical
checks, not a screenshot or physical mobile-device acceptance.

No original HSV font files or licence evidence were supplied. Existing public font fallbacks
are retained. Supplementary colours are Guide digital colours, not certified HSV CD values.
No new paid API, invented menu price, live table inventory or booking confirmation was added.
Original menus, external booking links, local favourite keys, Supabase schema and access code
are unchanged. GitHub schedules are best effort, not real-time delivery guarantees.

Physical iPhone/Android testing and original font/brand licensing remain outstanding.
HTTP success and syntax checks alone do not prove mobile WebGL compatibility.
