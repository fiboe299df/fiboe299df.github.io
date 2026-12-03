import { r, j } from './core-DAZLcMxk-20261202-r83-guide-r87.js';

// Shared presentation + pure topic predicates. No page imports, data copies or DOM filtering.
const jsx = j.jsx;
const jsxs = j.jsxs;
const normalize = value => String(value || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('de-DE');
const placeTerms = place => normalize([
  place.cuisine, place.focus, ...(place.tags || []), ...(place.categories || [])
].filter(Boolean).join(' | '));

const PLACE_TOPICS = {
  restaurant: [
    { key: 'italian', title: 'Italienisch & Mediterran', icon: 'utensils', test: /italienisch|mediterran/ },
    { key: 'northern', title: 'Fisch & Norddeutsch', icon: 'fish', test: /fisch|seafood|norddeutsch|^deutsch(?: \||$)/ },
    { key: 'japanese', title: 'Sushi & Japanisch', icon: 'sushi', test: /sushi|japanisch/ },
    { key: 'french', title: 'Französisch & Bistro', icon: 'wine', test: /franzosisch|sudfranzosisch|bistro|brasserie/ },
    { key: 'fine-dining', title: 'Fine Dining', icon: 'sparkles', test: /fine dining|hochkuche/ },
    { key: 'steak-tapas', title: 'Steak & Tapas', icon: 'utensils', test: /steakhouse|tapas/ }
  ],
  cafe: [
    { key: 'breakfast', title: 'Frühstück & Brunch', icon: 'sun', test: /fruhstuck|brunch/ },
    { key: 'cake', title: 'Kaffee & Kuchen', icon: 'cake', test: /kaffee & kuchen/ },
    { key: 'alster', title: 'Alster-Pause', icon: 'waves', test: /(?:^| \| )alster(?: \||$)/ },
    { key: 'bar', title: 'Café & Bar', icon: 'coffee', test: /(?:^| \| )bar(?: \||$)|cafe & bar|restaurant & bar/ },
    { key: 'bio-vegan', title: 'Bio & Vegan', icon: 'leaf', test: /\bbio\b|\bvegan\b/ },
    { key: 'wine', title: 'Kaffee & Wein', icon: 'wine', test: /wein/ }
  ]
};

// Existing category images are only symbolic navigation thumbnails, never event evidence.
const EVENT_TOPICS = [
  { key: 'music', title: 'Musik', icon: 'music', image: '/images/events/alster-sound.webp' },
  { key: 'culture', title: 'Kultur', icon: 'culture', image: '/images/events/kunstmeile.webp' },
  { key: 'comedy', title: 'Comedy', icon: 'comedy', image: '/images/events/kleine-buehne.webp' },
  { key: 'markets', title: 'Märkte', icon: 'market', image: '/images/events/designmarkt.webp' },
  { key: 'food', title: 'Food', icon: 'utensils', image: '/images/events/streetfood.webp' },
  { key: 'family', title: 'Familie', icon: 'family', image: '/images/events/deichkino.webp' }
];

export function matchesPlaceTopic(place, kind, key) {
  if (!key) return true;
  const topic = PLACE_TOPICS[kind]?.find(item => item.key === key);
  return !!topic && topic.test.test(placeTerms(place));
}

function placeImage(place) {
  if (!place?.photo) return null;
  return { src: place.photo, credit: [place.name, place.photoCredit].filter(Boolean).join(' · '), symbolic: false };
}

export function createPlaceTopics(kind, items = [], contextItems = items) {
  return (PLACE_TOPICS[kind] || []).map(topic => {
    const source = items.filter(place => matchesPlaceTopic(place, kind, topic.key));
    const matching = contextItems.filter(place => matchesPlaceTopic(place, kind, topic.key));
    return {
      key: topic.key, title: topic.title, icon: topic.icon,
      total: source.length, count: matching.length,
      image: placeImage(matching.find(place => place.photo) || source.find(place => place.photo))
    };
  });
}

export function usePlaceTopics({ kind, items, contextItems }) {
  const [activeKey, setActiveKey] = r.useState('');
  const topics = r.useMemo(() => createPlaceTopics(kind, items, contextItems), [kind, items, contextItems]);
  return {
    topics, activeKey,
    items: activeKey ? contextItems.filter(place => matchesPlaceTopic(place, kind, activeKey)) : contextItems,
    onSelect: key => setActiveKey(previous => previous === key ? '' : key),
    reset: () => setActiveKey('')
  };
}

export function createEventTopics(items = [], contextItems = items) {
  return EVENT_TOPICS.map(topic => {
    const source = items.filter(event => event.categoryKey === topic.key);
    const matching = contextItems.filter(event => event.categoryKey === topic.key);
    const pictured = [...matching, ...source].find(event => event.images?.some(image => image?.src));
    const photo = pictured?.images?.find(image => image?.src);
    return {
      key: topic.key, title: topic.title, icon: topic.icon,
      total: source.length, count: matching.length,
      image: photo ? { src: photo.src, credit: [pictured.title, photo.credit].filter(Boolean).join(' · '), symbolic: false }
        : { src: topic.image, credit: `Symbolbild zur Kategorie ${topic.title}, kein Foto eines konkreten Termins`, symbolic: true }
    };
  });
}

// Same stroke-based icon language as the existing guide; decorative, no extra dependency.
const ICON_PATHS = {
  utensils: 'M4 3v6a2 2 0 0 0 4 0V3M6 3v19M20 22V3c-4 2-5 8 0 10',
  fish: 'M6 12c3-7 10-7 14 0-4 7-11 7-14 0ZM6 12 2 8v8l4-4M16 11h.01M11 6l1-3M11 18l1 3',
  sushi: 'M4 10c0-4 16-4 16 0v7c0 4-16 4-16 0v-7ZM4 10c0 4 16 4 16 0M9 10h6M7 2l10 3M8 5l10-1',
  wine: 'M8 3h8l1 7a5 5 0 0 1-10 0l1-7ZM7 9h10M12 15v6M8 21h8',
  sparkles: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM20 2v4M18 4h4',
  coffee: 'M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8ZM17 8h1a3 3 0 1 1 0 6h-1M7 2v3M11 2v3M15 2v3',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
  cake: 'M3 11h18v10H3V11ZM3 15c3 4 6-3 9 0s6-4 9 0M8 11V7M12 11V7M16 11V7M8 4h.01M12 3h.01M16 4h.01',
  waves: 'M2 6c4-4 6 4 10 0s6 4 10 0M2 12c4-4 6 4 10 0s6 4 10 0M2 18c4-4 6 4 10 0s6 4 10 0',
  leaf: 'M20 3C7 1 2 8 6 15c7 8 17 0 14-12ZM4 21 16 9',
  music: 'M9 18V5l12-2v13M9 5v5l12-2M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM21 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3',
  culture: 'm3 8 9-5 9 5H3ZM4 21h16M6 11v7M10 11v7M14 11v7M18 11v7',
  comedy: 'M4 3h16v8c0 5-8 10-8 10S4 16 4 11V3ZM7 8h2M15 8h2M8 13c2 4 6 4 8 0',
  market: 'M3 10h18L19 3H5l-2 7ZM4 10v11h16V10M9 21v-7h6v7M3 10c0 3 4 3 4 0 0 3 5 3 5 0 0 3 5 3 5 0 0 3 4 3 4 0',
  family: 'M10 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM2 20v-5a5 5 0 0 1 10 0v5M15 20v-5a3 3 0 0 1 6 0v5'
};

function TopicIcon({ name, className = '' }) {
  return jsx('svg', {
    className, width: 40, height: 40, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round', strokeLinejoin: 'round',
    'aria-hidden': true, focusable: 'false', children: jsx('path', { d: ICON_PATHS[name] || ICON_PATHS.utensils })
  });
}

function TopicThumbnail({ image }) {
  const [failedSrc, setFailedSrc] = r.useState('');
  if (!image?.src || failedSrc === image.src) return null;
  return jsx('span', {
    className: 'hsv-topic-dashboard__thumbnail', title: image.credit || undefined,
    children: jsx('img', {
      src: image.src, alt: '', width: 44, height: 44, loading: 'lazy', decoding: 'async',
      referrerPolicy: 'no-referrer', onError: () => setFailedSrc(image.src)
    })
  });
}

function jumpToFirstResult(noun) {
  if (typeof document === 'undefined') return;
  const selector = noun === 'Termine' ? '.hsev-results .hsev-event-list > *' : '.place-grid > *';
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const first = document.querySelector(selector);
    if (!first) return;
    first.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    const focusTarget = first.matches('button,a,[tabindex]')
      ? first : first.querySelector('button,a,[tabindex]');
    focusTarget?.focus({ preventScroll: true });
  }));
}

export function TopicDashboard({
  topics, activeKey = '', onSelect, onReset, title = 'Nach Thema entdecken',
  noun = 'Guide-Orte', help = '', activeLabel = ''
}) {
  const id = `hsv-topics-${r.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const selectedTitle = topics.find(topic => topic.key === activeKey)?.title || activeLabel || 'Kategorie';
  const unit = value => value === 1
    ? ({ 'Guide-Orte': 'Guide-Ort', 'Guide-Cafés': 'Guide-Café', Termine: 'Termin' }[noun] || noun)
    : noun;
  return jsxs('section', {
    className: 'hsv-topic-dashboard', 'data-topic-kind': noun === 'Termine' ? 'events' : 'places',
    'aria-labelledby': `${id}-title`, children: [
      jsxs('div', { className: 'hsv-topic-dashboard__heading', children: [
        jsx('h2', { id: `${id}-title`, className: 'hsv-topic-dashboard__title', children: title }),
        activeKey && jsx('button', {
          type: 'button', className: 'hsv-topic-dashboard__reset', onClick: onReset,
          'aria-label': `Thema ${selectedTitle} zurücksetzen`, children: 'Thema zurücksetzen'
        })
      ] }),
      jsx('div', {
        className: 'hsv-topic-dashboard__grid', role: 'group', 'aria-label': title,
        'aria-describedby': `${id}-help`, children: topics.map((topic, index) => {
          const count = topic.count === topic.total
            ? `${topic.count} ${unit(topic.count)}`
            : `${topic.count} von ${topic.total} ${unit(topic.total)}`;
          return jsxs('button', {
            type: 'button', className: `hsv-topic-dashboard__tile hsv-topic-dashboard__tile--${index + 1}`,
            'aria-pressed': activeKey === topic.key,
            'aria-label': `${topic.title}: ${count}${activeKey === topic.key ? '. Aktiv; erneut wählen zum Zurücksetzen' : '. Thema filtern'}`,
            onClick: () => {
              onSelect(topic.key);
              jumpToFirstResult(noun);
            }, children: [
              jsx(TopicThumbnail, { image: topic.image }),
              jsx('span', { className: 'hsv-topic-dashboard__glass', 'aria-hidden': true,
                children: jsx(TopicIcon, { name: topic.icon }) }),
              jsxs('span', { className: 'hsv-topic-dashboard__copy', children: [
                jsx('span', { className: 'hsv-topic-dashboard__name', children: topic.title }),
                jsx('span', { className: 'hsv-topic-dashboard__count', children: count }),
                topic.image?.symbolic && jsx('span', { className: 'hsv-topic-dashboard__image-note', children: 'Symbolbild' })
              ] })
            ]
          }, topic.key);
        })
      }),
      jsx('p', { id: `${id}-help`, className: 'hsv-topic-dashboard__help', children: help })
    ]
  });
}
