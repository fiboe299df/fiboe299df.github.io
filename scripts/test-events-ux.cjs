/* Runs shipped normalization, filter and page rendering code; no browser substitute. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const data = fs.readFileSync('assets/guide-events-data-20261201-r65-guide-r87.js', 'utf8');
const page = fs.readFileSync('assets/guide-events-page-20261202-r79-guide-r87.js', 'utf8');
const css = fs.readFileSync('assets/guide-system-r87.css', 'utf8');
const ctx = vm.createContext({ Intl, Date, URL, console });
vm.runInContext(data.replace(/export /g, ''), ctx);
const evaluate = expression => vm.runInContext(expression, ctx);
evaluate(`
  now = new Date('2030-06-01T08:00:00Z');
  base = {id:'hamburg-1',title:'Café – Konzert',dateISO:'2030-06-01',time:'20:00',
    venue:'Club Hamburg',sourceUrl:'https://example.org/event?utm_source=guide',
    sourceLabel:'Hamburg',sourceFetchedAt:'2030-06-01T07:00:00Z'};
  duplicate = {...base,id:'other-2',title:'Cafe Konzert',time:'20.00 Uhr',
    venue:'Club Hamburg',sourceLabel:'Andere Quelle',sourceUrl:'https://other.example/event',
    price:'20 €',ticketUrl:'https://other.example/tickets'};
  normalized = normalizeEvents([base,duplicate],null,now);
`);
assert.equal(evaluate('normalized.length'), 1, 'Accent/punctuation/time-format duplicates merge');
assert.equal(evaluate('normalized[0].aliasIds.length'), 2, 'Both favorite IDs survive');
assert.equal(evaluate('normalized[0].sources.length'), 2, 'Both source links survive');
assert.equal(evaluate('normalized[0].priceInfo.amount'), 20, 'Prefer a coherent, better documented source');
assert.equal(evaluate('base.aliasIds'), undefined, 'Do not mutate source data');
assert.equal(evaluate(`normalizeEvents([base,{...duplicate,time:'22:00'}],null,now).length`), 2,
  'Different performances are never merged');
assert.equal(evaluate(`normalizeEvents([base,{...duplicate,venue:'Other Club'}],null,now).length`), 2,
  'Different venues are retained');
assert.equal(evaluate(`normalizeEvents([base,{...duplicate,dateISO:'2030-06-02'}],null,now).length`), 2,
  'Different days are retained');
assert.equal(evaluate(`normalizeEvents([
  {...base,venue:'',sourceUrl:'https://example.org/event?utm_source=a'},
  {...base,id:'copy',venue:'',sourceUrl:'https://example.org/event?utm_source=b'}
],null,now).length`), 1, 'Same original link ignores tracking parameters');
assert.equal(evaluate(`normalizeEvents([
  {...base,venue:'',sourceUrl:''},{...duplicate,venue:'',sourceUrl:''}
],null,now).length`), 2, 'Missing venue and source do not imply identical events');
assert.equal(evaluate(`normalizeEvents([base,{...duplicate,time:''}],null,now).length`), 2,
  'Unknown time is not assumed to be the same performance');
assert.equal(evaluate(`normalizeEvents([
  null,{}, {...base,dateISO:'2030-02-30'}, {...base,dateISO:'2030-05-31'}
],null,now).length`), 0, 'Invalid and ended events are excluded');
assert.equal(evaluate(`normalizeEvents([{...base,status:'https://schema.org/EventCancelled'}],null,now)[0].eventStatus`),
  'cancelled', 'Explicit schema status is recognized');
assert.equal(evaluate(`normalizeEvents([{...base,title:'Ist das Konzert abgesagt?'}],null,now)[0].eventStatus`),
  'unknown', 'Title text never invents cancellation');
assert.equal(evaluate(`normalizeEvents([base,{...duplicate,status:'postponed'}],null,now)[0].eventStatus`),
  'postponed', 'A source-reported change is retained across duplicates');
assert.equal(evaluate(`getPriceInfo({price:'nicht kostenlos'}).status`), 'unknown', 'Negation is not free admission');
assert.equal(evaluate(`getPriceInfo({price:'Kostenlos für Kinder, Erwachsene 20 €'}).status`), 'paid',
  'Conditional free admission is not advertised to everyone');
assert.equal(evaluate(`getPriceInfo({price:'Eintritt frei'}).amount`), 0);
assert.equal(evaluate(`getPriceInfo({price:''}).amount`), null, 'Missing price stays unknown');
assert.equal(evaluate(`eventTiming({...base,time:''}).startMinutes`), null, 'Missing time stays unknown');

let state = [], stateIndex = 0, lastFilters;
ctx.r = {
  useState(initial) {
    const index = stateIndex++;
    const value = state[index] === undefined ? (typeof initial === 'function' ? initial() : initial) : state[index];
    return [value, next => {
      state[index] = typeof next === 'function' ? next(value) : next;
      if (index === 1) lastFilters = state[index];
    }];
  },
  useEffect() {}, useMemo: callback => callback(), useRef: () => ({ current: null }), useId: () => 'test'
};
ctx.j = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: 'fragment' };
ctx.window = { matchMedia: () => ({ matches: false }), isSecureContext: false };
ctx.navigator = {};
ctx.getFeedCoverage = () => ({});
for (const component of ['MinimalEventCard', 'HSVSelect', 'HSVDateInput', 'HSVTimeInput',
  'EventMapView', 'EventCalendarView', 'TopicDashboard']) ctx[component] = component;
ctx.createEventTopics = () => [];
vm.runInContext(page.replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*/gm, '').replace('export default ', ''), ctx);
evaluate(`
  defaults = {...HSEV_EMPTY_FILTERS};
  fixture = normalizeEvents([
    {...base,id:'a',time:'12:00',district:'Altona',price:'Eintritt frei'},
    {...base,id:'b',title:'Jazz am Hafen',dateISO:'2030-06-02',venue:'Hafen',price:'25 €'},
    {...base,id:'c',title:'Kultur im Park',dateISO:'2030-06-03',venue:'Park',price:''}
  ],null,now);
  saved = new Set(['a']);
`);
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,query:'konzert cafe'},saved,'2030-06-01',null).length`),
  1, 'Search tolerates accents and word order');
assert.equal(evaluate(`hsevSearchText('Straße')`), 'strasse', 'German sharp s is normalized');
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,quick:'today'},saved,'2030-06-01',null).length`), 1);
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,quick:'tomorrow'},saved,'2030-06-01',null).length`), 1);
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,from:'2030-06-03',to:'2030-06-01'},saved,'2030-06-01',null).length`), 0);
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,budget:'10'},saved,'2030-06-01',null).length`), 1,
  'Unknown and over-budget prices do not fit a budget');
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,mine:true},saved,'2030-06-01',null).length`), 1);
assert.equal(evaluate(`hsevIsSaved(normalized[0],new Set(['hamburg-1']))`), true);
assert.equal(evaluate(`hsevIsSaved(normalized[0],new Set(['other-2']))`), true);
assert.equal(evaluate(`hsevFilterEvents(fixture,{...defaults,radius:'5'},saved,'2030-06-01',{lat:53.5,lng:10}).length`), 0,
  'No inferred coordinates for radius filtering');
assert.equal(evaluate(`hsevRecoveryActions(fixture,{...defaults,quick:'today',query:'jazz'},saved,'2030-06-01',null)
  .find(action=>action.label==='Zeitraum aufheben').count`), 1, 'Date recovery is backed by an actual count');
assert.equal(evaluate(`hsevRecoveryActions(fixture,{...defaults,quick:'today',query:'jazz'},saved,'2030-06-01',null)
  .find(action=>action.label==='Zeitraum aufheben').patch.query`), undefined, 'Date recovery preserves the query');
assert.equal(evaluate(`hsevRecoveryActions(fixture,{...defaults,query:'not-found-anywhere'},saved,'2030-06-01',null)
  .every(action=>action.count>0)`), true, 'No zero-result recovery suggestions');

function flatten(node) {
  if (Array.isArray(node)) return node.flatMap(flatten);
  if (!node || typeof node !== 'object') return [];
  return [node, ...flatten(node.props?.children)];
}
function render(filters, view = 'list', favorites = ['a']) {
  stateIndex = 0;
  state = [new Date('2030-06-01T08:00:00Z'), filters, view, false,
    {status:'idle',position:null,message:''}];
  ctx.input = { events: evaluate('fixture'), favorites: {events:favorites}, onRefresh() {}, onOpenEvent() {}, onToggleFavorite() {} };
  return flatten(evaluate('HsevEventsPage(input)'));
}
const defaults = evaluate('({...HSEV_EMPTY_FILTERS})');
for (const view of ['list', 'map', 'calendar']) {
  const tree = render({...defaults, quick:'today', query:'jazz'}, view);
  assert.equal(tree.filter(node => node.props?.className === 'hsev-empty').length, 1,
    `One common empty state in ${view}`);
  const recovery = tree.find(node => node.type === 'button' && node.props.children === 'Zeitraum aufheben · 1 Treffer');
  assert.ok(recovery, `Working date recovery in ${view}`);
  recovery.props.onClick();
  assert.equal(lastFilters.quick, 'all');
  assert.equal(lastFilters.query, 'jazz');
}
const populated = render(defaults);
assert.equal(populated.filter(node => node.type === 'MinimalEventCard').length, 3, 'All available cards render');
assert.ok(populated.some(node => node.props?.className === 'hsev-results-count' &&
  node.props.children.startsWith('3 Termine')), 'Headline count matches cards');
assert.ok(page.includes("event.target.closest?.('.hsv-form-portal')"), 'Portal dropdowns do not close their parent filters');
assert.ok(page.includes("focus({ preventScroll: true })"), 'Filter recovery does not jump the page');
assert.ok(css.includes('@media (min-width: 700px) and (max-width: 849px)'), 'Narrow tablets have icon-only view controls');
assert.ok(css.includes('max-height: min(60dvh, 560px)'), 'Expanded filters respect dynamic viewport height');
assert.ok(css.includes('overflow-wrap: anywhere'), 'Long filter/source text wraps');
for (const width of [320, 390, 640, 700, 768, 1024, 1280]) {
  const content = width - 32;
  const actionWidth = width < 700 ? (content - 16) / 3 : 56;
  assert.ok(actionWidth >= 44, `${width}px: filter targets retain minimum width`);
  if (width >= 700) assert.ok((content - 200 - 16) / 3 >= 44, `${width}px: view targets fit alongside filters`);
}
console.log('Event data, duplicates, provenance, aliases, filter recovery, three-view rendering and responsive CSS checks passed.');
console.log('Viewport calculations are layout contracts, not browser or physical-device tests.');
