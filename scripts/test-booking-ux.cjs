/* Exercise the actual shipped validation/time helpers without a second React app. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const adapter = fs.readFileSync('assets/guide-booking-adapters-20261201-r65-guide-r87.js', 'utf8')
  .replace(/^import .*;\n/m, '').replace(/export /g, '');
const ui = fs.readFileSync('assets/guide-official-reservations-20261202-r79-guide-r87.js', 'utf8');
const helpers = ui.slice(ui.indexOf('function bookingTimes('), ui.indexOf('function PlacePhoto('));
const ctx = vm.createContext({
  Intl, Date, URL, officialBookings: {},
  places: [{id: 'test', name: 'Test', website: 'https://example.org'}],
  fieldOrder: ['placeId', 'date', 'time', 'guests']
});
vm.runInContext(adapter + '\n' + helpers, ctx);
function run(expression) { return vm.runInContext(expression, ctx); }
run(`selection = {placeId:'test', date:'2030-06-01', time:'18:30', guests:2};
     now = new Date('2030-06-01T16:15:00Z')`);
assert.equal(run('bookingTimes(selection, now)[0]'), '18:30');
assert.equal(run('bookingTimes(selection, now).includes("18:15")'), false);
assert.equal(run('bookingTimes({...selection,date:"2030-06-02"}, now).length'), 59);
assert.equal(run('bookingTimes({...selection,date:"2030-05-31"}, now).length'), 0);
assert.equal(run('bookingTimes(selection, new Date("2030-06-01T21:00:00Z")).length'), 0);
assert.equal(run('Object.keys(bookingStepErrors({...selection,time:""}, 1, now)).length'), 0);
assert.equal(run('!!bookingStepErrors({...selection,placeId:""}, 1, now).placeId'), true);
assert.equal(run('!!bookingStepErrors({...selection,time:""}, 2, now).time'), true);
assert.equal(run('!!bookingStepErrors({...selection,time:"17:00"}, 2, now).time'), true);
assert.equal(run('!!bookingStepErrors({...selection,date:"2029-01-01"}, 2, now).date'), true);
assert.equal(run('Object.keys(bookingStepErrors(selection, 2, now)).length'), 0);
assert.equal(run(`bookingTimes({...selection,date:'2030-12-01'},new Date('2030-12-01T17:15:00Z'))[0]`), '18:30');
assert.equal(run('bookingAction({ok:true,method:"opentable"})'), 'Weiter zu OpenTable');
assert.equal(run('bookingAction({ok:true,method:"official",href:"https://example.org"})'), 'Zur Restaurantwebsite');
assert.equal(run('bookingAction({ok:true,href:"tel:+494012345"})'), 'Betrieb anrufen');
for (const contract of ['onStepChange: changeStep', 'onEdit: editField', 'booking-live-summary',
  'booking-place-results', "onError: () => setFailed(true)", 'times.includes(time)',
  "if (step < 3) { changeStep(step + 1); return; }"]) assert.ok(ui.includes(contract), contract);
const css = fs.readFileSync('assets/guide-mobile-topics-r104.css', 'utf8');
assert.ok(css.includes('inset: 12px 12px auto auto !important'));
assert.ok(css.includes('width: 36px !important'));
assert.ok(css.includes('width: 56px !important'));
assert.ok(css.includes('@media (min-width: 700px)'));
assert.ok(css.includes('grid-area: 1 / 2 !important'), 'Tablet and desktop icons are centered');
assert.ok(css.includes('width: 96px !important'), 'Tablet and desktop icons are enlarged');
const events = fs.readFileSync('assets/guide-events-page-20261202-r79-guide-r87.js', 'utf8');
assert.ok(events.includes("className: 'hsev-action-row'"), 'Event actions share one row');
for (const label of ['Meine Events', 'Weitere Filter']) {
  assert.ok(events.includes(`title: '${label}'`), `Icon tooltip: ${label}`);
}
assert.ok(events.includes(": 'Kategorie',"), 'Category icon has a descriptive tooltip');
const eventCSS = fs.readFileSync('assets/guide-system-r87.css', 'utf8');
const desktopControls = eventCSS.slice(eventCSS.indexOf('/* Tablet/desktop: view selection first'));
assert.ok(desktopControls.includes('@media (min-width: 700px)'), 'Inline event controls are tablet/desktop only');
assert.match(desktopControls, /\.hsev-view-switch \{[^}]*grid-column: 1;[^}]*grid-row: 1;/,
  'View controls remain on the left');
assert.match(desktopControls, /\.hsev-action-row \{[^}]*grid-column: 2;[^}]*grid-row: 1;/,
  'Filter icons sit beside Calendar in the same row');
assert.match(eventCSS, /\.hsev-action-row \{[^}]*display: grid;[^}]*repeat\(3, minmax\(0, 1fr\)\)/,
  'Event filter controls occupy equal columns');
assert.match(eventCSS, /\.hsev-action-row :is\(\.hsev-categories[^}]*padding: 0;[^}]*overflow: visible;/,
  'Category wrapper cannot create a clipped horizontal scroller');
assert.equal(events.split('name: `${componentId}-filter-disclosure`').length - 1, 2,
  'Category and additional filters form an exclusive disclosure group');
assert.ok(css.includes('grid-template-columns: repeat(3, minmax(0, 1fr)) !important'));
assert.ok(/\.home-minimal \.home-area-grid\s*\{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\) !important;/.test(css),
  'Dashboard keeps its four tiles in two columns');
run(`rankInput = [
  {id:'low',name:'Low',rating:{score:4.2,count:1000}},
  {id:'high',name:'High',rating:{score:4.9,count:30}},
  {id:'tie',name:'Tie',rating:{score:4.9,count:100}},
  {id:'unknown',name:'Unknown'}
]`);
assert.equal(run('rankBookingPlaces(rankInput)[0].id'), 'tie');
assert.equal(run('rankBookingPlaces(rankInput)[1].id'), 'high');
assert.equal(run('rankBookingPlaces(rankInput)[3].id'), 'unknown');
assert.equal(run('rankInput[0].id'), 'low', 'Ranking does not mutate editorial source');
for (const contract of ['items.slice(0, 6).map(renderCard)', 'items.slice(6).map(renderCard)',
  'official-booking-card__intro', 'official-bookings__more']) assert.ok(ui.includes(contract), contract);
const controls = fs.readFileSync('assets/guide-form-controls-20261202-r79-guide-r87.js', 'utf8');
vm.runInContext(controls.slice(controls.indexOf('function keepOptionVisible('), controls.indexOf('function useValue(')), ctx);
run(`list = {scrollTop:100,getBoundingClientRect:()=>({top:100,bottom:300})};
  option = {getBoundingClientRect:()=>({top:320,bottom:364})};
  keepOptionVisible(list,option)`);
assert.equal(run('list.scrollTop'), 170);
run(`option = {getBoundingClientRect:()=>({top:80,bottom:124})}; keepOptionVisible(list,option)`);
assert.equal(run('list.scrollTop'), 144);
assert.ok(!controls.includes("scrollIntoView({ block: 'nearest' })"), 'Dropdown never scrolls page to hovered item');
assert.ok(controls.includes('rect.bottom <= offsetTop'), 'Detached popup closes when trigger leaves viewport');
console.log('Booking UX, top-six ranking, dropdown scrolling and responsive topic checks passed.');
