import { r, j } from './core-DAZLcMxk-20261202-r83-guide-r87.js';
import { safeEventUrl, formatUpdatedAt } from './guide-events-data-20261201-r65-guide-r87.js';

/* Uses the existing guide rendering primitives, data model and detail dialog. */
export function MinimalEventCard({
  event, saved, today, onOpenEvent, onToggleFavorite, Icon, priceText, displayDate
}) {
  const [failedImage, setFailedImage] = r.useState(null);
  const image = event.images?.find(item => item?.src && safeEventUrl(item.src));
  const showImage = image && image.src !== failedImage;
  const sourceUrl = safeEventUrl(event.sourceUrl);
  const place = [event.venue, event.district].filter(Boolean).join(' · ') || 'Ort nicht angegeben';
  const date = event.dateISO === today ? 'Heute' : displayDate(event.dateISO);
  const price = priceText(event).replace('Preis unbekannt', 'Preis nicht angegeben');
  const priceNeedsCheck = /preis (?:nicht angegeben|beim veranstalter)/i.test(price);
  const priceStatus = priceNeedsCheck
    ? 'Beim Veranstalter prüfen'
    : event.isFree ? 'Offizielle Quellenangabe' : 'Preis aus Originalquelle';
  const status = {
    cancelled: 'Absage gemeldet',
    postponed: 'Verschiebung gemeldet',
    rescheduled: 'Neuer Termin gemeldet'
  }[event.eventStatus];
  return j.jsxs('article', {
    className: 'hsev-card hsev-card-minimal',
    children: [
      j.jsx('div', {
        className: 'hsev-card-image',
        title: showImage && image.credit ? `Bild: ${image.credit}` : undefined,
        children: [
          showImage ? j.jsx('img', {
          src: image.src, alt: image.alt || '', width: 640, height: 360,
          decoding: 'async', referrerPolicy: 'no-referrer',
          onError: () => setFailedImage(image.src)
        }) : j.jsx('div', {
          className: 'hsev-card-placeholder',
          children: j.jsx(Icon, { name: 'calendar', size: 64 })
        }),
          j.jsx('span', {
            className: 'hsev-card-glass', 'aria-hidden': true,
            children: j.jsx(Icon, { name: 'calendar', size: 30 })
          }),
          j.jsx('span', {
            className: 'hsev-card-photo-label',
            children: showImage ? 'VERANSTALTUNGSBILD' : 'KEIN BILD VERFÜGBAR'
          }),
          event.dateISO === today && j.jsx('span', {
            className: 'hsev-card-date-badge', children: 'Heute'
          })
        ]
      }),
      j.jsxs('div', {
        className: 'hsev-card-body',
        children: [
          j.jsx('p', {
            className: 'hsev-card-category',
            children: event.categoryLabel || 'Sonstige Events'
          }),
          j.jsx('h3', {
            className: 'hsev-card-title',
            children: j.jsx('button', {
              type: 'button', className: 'hsev-card-open',
              disabled: typeof onOpenEvent !== 'function',
              onClick: () => onOpenEvent(event),
              children: event.title || 'Veranstaltung ohne Titel'
            })
          }),
          j.jsxs('p', {
            className: 'hsev-card-when',
            children: [
              j.jsx('time', { dateTime: event.dateISO || undefined, children: date }),
              ' · ', event.time || 'Zeit nicht angegeben'
            ]
          }),
          j.jsx('p', { className: 'hsev-card-place', children: place }),
          status && j.jsx('p', {
            className: 'hsev-event-status', children: `${status} · aktuellen Stand in der Quelle prüfen.`
          }),
          j.jsxs('details', {
            className: 'hsev-event-provenance', children: [
              j.jsx('summary', {
                children: `Quellen & Abrufstand${event.sources?.length > 1 ? ` (${event.sources.length})` : ''}`
              }),
              j.jsx('ul', {
                children: (event.sources || [{ label: event.sourceLabel, url: sourceUrl, fetchedAt: event.sourceFetchedAt }])
                  .map((source, index) => j.jsxs('li', {
                    children: [
                      safeEventUrl(source.url) ? j.jsx('a', {
                        href: safeEventUrl(source.url), target: '_blank', rel: 'noopener noreferrer',
                        'aria-label': `${source.label || 'Originalquelle'} (neuer Tab)`,
                        children: source.label || 'Originalquelle'
                      }) : j.jsx('span', { children: source.label || 'Quelle unbekannt' }),
                      j.jsx('span', { children: formatUpdatedAt(source.fetchedAt) })
                    ]
                  }, `${source.url}-${index}`))
              }),
              j.jsx('p', { children: 'Abrufstand ist keine Bestätigung durch den Veranstalter. Ohne Statusmeldung ist die Durchführung nicht bestätigt.' })
            ]
          })
        ]
      }),
      j.jsx('button', {
        type: 'button', className: `hsev-favorite${saved ? ' hsev-is-saved' : ''}`,
        'aria-label': `${event.title || 'Event'} ${saved ? 'aus Favoriten entfernen' : 'merken'}`,
        'aria-pressed': saved, disabled: typeof onToggleFavorite !== 'function',
        onClick: () => onToggleFavorite('event', event.id),
        children: j.jsx(Icon, { name: 'heart', size: 20 })
      }),
      j.jsxs('div', {
        className: 'hsev-card-footer',
        children: [
          j.jsxs('span', {
            className: `hsev-price-block${priceNeedsCheck ? ' hsev-price-needs-check' : ''}`,
            'aria-label': `${price}. ${priceStatus}.`,
            children: [
              j.jsx('span', { className: 'hsev-price', children: price }),
              j.jsx('small', { className: 'hsev-price-status', children: priceStatus })
            ]
          }),
          j.jsx('button', {
            type: 'button', className: 'hsev-card-details',
            disabled: typeof onOpenEvent !== 'function',
            'aria-label': `Details zu ${event.title || 'diesem Event'}`,
            onClick: () => onOpenEvent(event),
            children: j.jsxs(j.Fragment, {
              children: ['Details & Tickets', j.jsx(Icon, { name: 'arrow', size: 16 })]
            })
          }),
          sourceUrl && j.jsxs('a', {
            className: 'hsev-card-credit', href: sourceUrl,
            target: '_blank', rel: 'noopener noreferrer',
            title: event.sourceLabel || 'Originalquelle',
            'aria-label': `Quelle: ${event.sourceLabel || 'Originalquelle'} (neuer Tab)`,
            children: [
              /CC BY/i.test(event.sourceLabel || '') ? event.sourceLabel : 'Originalquelle',
              j.jsx(Icon, { name: 'external', size: 14 })
            ]
          })
        ]
      })
    ]
  });
}
