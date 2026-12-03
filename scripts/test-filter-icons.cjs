/* Exercise the shipped shared filter component without a second React runtime. */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('assets/FilterMenu-DYp1c6bu-20261202-r79-guide-r87.js', 'utf8');
const css = fs.readFileSync('assets/guide-system-r87.css', 'utf8');
let open = false, changed, focused = 0, dispatched;
const jsx = (type, props) => ({type, props});
const ctx = vm.createContext({
  e: {jsx, jsxs: jsx}, w: 'chevron', y: 'check', b: 'menu', F: text => text, M: () => 'de',
  r: {useState: () => [open, value => {open = typeof value === 'function' ? value(open) : value;}],
    useRef: () => ({current:{focus:()=>focused++}}), useId: () => 'filter-test', useEffect() {}},
  window: {dispatchEvent: event => {dispatched = event;}},
  CustomEvent: class {constructor(type,options){this.type=type;this.detail=options.detail;}}
});
vm.runInContext(source.replace(/import.*?from".*?";/g, '').replace(/export\{[^}]+\};/g, '').replace(/export function /g,'function '), ctx);
function evaluate(expression) {return vm.runInContext(expression,ctx);}
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  return node && typeof node === 'object' ? [node,...nodes(node.props?.children)] : [];
}
function render(selected=['Alle'],multiple=true,label='Sterne') {
  ctx.props={label,options:['Alle','4,5+ Sterne','4,0+ Sterne'],selected,multiple,onChange:value=>{changed=[...value];}};
  return nodes(evaluate('$(props)'));
}
for (const [label,kind] of [['Sterne','rating'],['Preis','price'],['Stadtteil','location'],
  ['Küche','food'],['Schwerpunkt','category'],['Auswahl','category'],['Buchungsweg','booking']]) {
  ctx.label=label;
  assert.equal(evaluate('filterKind(label)'),kind,label);
}
let tree=render(),button=tree.find(node=>node.props?.className==='filter-menu-button');
assert.equal(button.props['aria-label'],'Sterne: Alle');
assert.equal(button.props.title,'Sterne: Alle');
assert.equal(button.props['data-active'],false);
assert.equal(button.props['aria-controls'],undefined,'Closed menu references no missing popup');
button.props.onClick();
assert.equal(open,true);
assert.equal(dispatched.type,'guide-filter-open','Only one dropdown opens in the filter group');
tree=render(['4,5+ Sterne']);
assert.equal(tree.find(node=>node.props?.className==='filter-menu-button').props['data-active'],true);
let option=tree.find(node=>node.props?.className==='filter-menu-option');
option.props.onClick();
assert.deepEqual(changed,['Alle'],'All resets the filter');
assert.ok(focused>0,'Closing restores focus');
open=true;tree=render(['4,5+ Sterne']);
option=tree.find(node=>node.props?.className==='filter-menu-option'&&node.props.children[0].props.children==='4,0+ Sterne');
option.props.onClick();
assert.deepEqual(changed,['4,5+ Sterne','4,0+ Sterne'],'Multiple selection retained');
open=true;tree=render(['4,5+ Sterne'],false);
option=tree.find(node=>node.props?.className==='filter-menu-option'&&node.props.children[0].props.children==='4,0+ Sterne');
option.props.onClick();
assert.deepEqual(changed,['4,0+ Sterne'],'Single selection replaces the previous value');
const star=evaluate("FilterIcon({kind:'rating'})");
assert.equal(star.type,'svg');
assert.equal(star.props.fill,'#e4ae32','Rating star is gold');
assert.equal(star.props['aria-hidden'],true);
assert.ok(star.props.children.props.d.includes('m12 3'),'Real star geometry, not a menu glyph');
assert.match(css,/\.filter-menu-value, \.filter-menu-chevron\)[^{]*\{[\s\S]*?display: none;/,
  'Closed filters show icons only');
assert.ok(css.includes('.filter-menu-button[data-active="true"]::after'),'Active filters remain visible');
assert.ok(css.includes('width: 56px;')&&css.includes('outline: 3px solid var(--guide-focus)'),'Touch targets and focus rings retained');
const bookings=fs.readFileSync('assets/guide-official-reservations-20261202-r79-guide-r87.js','utf8');
assert.equal((bookings.match(/jsx\.jsx\(IconFilterMenu/g)||[]).length,2,'Booking list filters use the same icon component');
assert.match(css, /html body \.place-filter-group \{[^}]*repeat\(4, minmax\(44px, 56px\)\)[^}]*justify-content: center;/,
  'Mobile: four compact filter icons are centered');
assert.match(css, /@media \(min-width: 700px\) \{\s*html body \.place-filter-group \{[^}]*repeat\(4, minmax\(0, 1fr\)\)/,
  'Tablet and desktop: four equally wide filter buttons');
assert.match(css, /@media \(max-width: 699px\) \{[^}]*data-topic-kind="places"[^}]*clip-path: inset\(50%\)/,
  'Only mobile place-topic help text is visually hidden');
const topics=fs.readFileSync('assets/guide-topic-dashboard-20261202-r79-guide-r87.js','utf8');
assert.ok(topics.includes("'data-topic-kind': noun === 'Termine' ? 'events' : 'places'"),
  'Event help is not affected by the restaurant/cafe change');
console.log('Icon filters: mappings, gold star, accessible state, open/reset/multi/single selection and booking integration passed.');
