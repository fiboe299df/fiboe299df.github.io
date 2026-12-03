/* Public-link recognition tests. No booking or availability request is executed. */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const data = fs.readFileSync('assets/guide-official-data-20261201-r65-guide-r87.js','utf8');
const adapter = fs.readFileSync('assets/guide-booking-adapters-20261201-r65-guide-r87.js','utf8');
const ui = fs.readFileSync('assets/guide-official-reservations-20261202-r79-guide-r87.js','utf8');
let calls = 0;
const ctx = vm.createContext({Date,Intl,URL,fetch:()=>{calls++;throw Error('No network allowed');}});
vm.runInContext(data.replace(/export /g,'')+'\n'+adapter.replace(/^import .*;\n/m,'').replace(/export /g,''),ctx);
function run(code) {return vm.runInContext(code,ctx);}
for (const [url,key] of [
  ['https://www.opentable.de/r/place','opentable'],
  ['https://bookings.zenchef.com/results','zenchef'],
  ['https://widget.formitable.com/place','zenchef'],
  ['https://www.resmio.com/place','resmio'],
  ['https://www.quandoo.de/place','quandoo'],
  ['https://www.thefork.de/restaurant/place','thefork'],
  ['https://booking.resdiary.com/place','resdiary'],
  ['https://reservation.dish.co/place','dish'],
  ['https://mytools.aleno.me/place','aleno'],
  ['https://connect.shore.com/place','shore']
]) {
  ctx.url = url;
  assert.equal(run('detectBookingProviderUrl(url)?.key'),key,url);
}
for (const url of [
  'https://resmio.com.evil.example/place','https://notresmio.com/place',
  'https://example.org/?next=https://resmio.com','https://resmio.com@evil.example/place',
  'https://user:password@resmio.com/place','http://resmio.com/place',
  'javascript:alert(1)','data:text/html,resmio.com','https://resmio.com:8443/place',
  '/resmio.com/place','not a url',''
]) {
  ctx.url = url;
  assert.equal(run('detectBookingProviderUrl(url)'),null,`Reject untrusted recognition: ${url}`);
}
assert.equal(run(`getBookingCapability({id:'100200-kitchen'}).providerKey`),'zenchef');
assert.equal(run(`getBookingCapability({id:'100200-kitchen'}).groupWidget`),true);
for (const id of ['anleger-1870','hennys','haerlin','the-table']) {
  ctx.place = {id};
  assert.equal(run('getBookingCapability(place).providerKey'),'opentable',`${id}: published widget evidence`);
  assert.equal(run('getBookingCapability(place).prefillSupported'),false,`${id}: no untested prefill`);
  assert.equal(run('getBookingCapability(place).sourceUrl'),run('officialBookings[place.id].url'));
}
for (const id of ['cornelia-poletto','matsumi','la-maison-avignon']) {
  ctx.place={id};
  assert.equal(run('getBookingCapability(place).prefillSupported'),true,`${id}: existing prefill retained`);
}
run(`officialBookings.test={provider:'Restaurant',url:'https://www.resmio.com/s/example'};
  testPlace={id:'test',name:'Test',website:'https://example.org'};
  wishes={placeId:'test',date:'2099-06-01',time:'18:30',guests:2};`);
assert.equal(run('getBookingCapability(testPlace).providerKey'),'resmio');
assert.equal(run('prepareBooking(testPlace,wishes).provider'),'resmio');
assert.equal(run('prepareBooking(testPlace,wishes).href'),'https://www.resmio.com/s/example',
  'Unknown provider parameter contracts never alter a link');
assert.equal(run('prepareBooking(testPlace,wishes).prefilled'),false);
assert.equal(run('prepareBooking(testPlace,wishes).apiConnected'),false);
assert.equal(run(`getBookingMethods(testPlace).find(method=>method.key==='widget').enabled`),false,
  'A recognized provider does not allow arbitrary embedding');
run(`officialBookings.test={provider:'resmio',url:'https://example.org/reserve'};`);
assert.equal(run('getBookingCapability(testPlace).providerKey'),null,'Provider name alone is not evidence');
run(`officialBookings.test.providerEvidence={providerKey:'resmio',sourceUrl:'https://unrelated.example',checkedAt:'2026-12-03'};`);
assert.equal(run('getBookingCapability(testPlace).providerKey'),null,'Mismatched evidence is ignored');
assert.equal(run('getBookingCapability(testPlace).availability'),'unknown');
assert.equal(run('getBookingCapability(testPlace).apiConnected'),false);
assert.equal(run('getBookingCapability(null).providerKey'),null);
assert.equal(run('getBookingCapability(null).href'),null);
vm.runInContext(ui.slice(ui.indexOf('const bookingChannels ='),ui.indexOf('const fieldOrder ='))+
  ui.slice(ui.indexOf('function bookingChannel('),ui.indexOf('function ExternalLink(')),ctx);
assert.equal(run(`bookingChannel({id:'100200-kitchen'})`),'zenchef');
assert.equal(run(`bookingChannel({id:'hennys'})`),'opentable');
assert.equal(run(`bookingChannel({id:'echtasien'})`),'business');
assert.equal(run(`bookingChannel({id:'unlisted',website:'https://example.org'})`),'contact');
assert.ok(ui.includes("channelCounts[option.value] > 0"),'Only provider filters with actual matches are offered');
assert.ok(ui.includes('keine Live-API verbunden'),'UI explicitly distinguishes recognition from live inventory');
assert.equal(calls,0,'Recognition never calls private APIs or providers');
console.log('Booking provider recognition: 9 providers, hostname safety, evidence, filters, widgets and no invented availability passed.');
