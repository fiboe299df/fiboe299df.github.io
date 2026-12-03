const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const el = (type, props) => ({ type, props });
const J = { jsx: el, jsxs: el };
const noop = () => {};
const ref = { current: { open: true, querySelector: () => ({ focus: noop }) } };
let stored = 'light', notifications = 0;
const context = vm.createContext({
  URL, console, Event, localStorage: {
    getItem: () => stored, setItem: (_, value) => { stored = value; },
    removeItem: () => { stored = null; }
  },
  window: { matchMedia: () => ({ matches: false }), dispatchEvent: () => { notifications++; } },
  document: { documentElement: { dataset: {}, style: {}, classList: { toggle: noop } } }
});
vm.runInContext(fs.readFileSync('assets/guide-theme-r87.js', 'utf8').replace(/export /g, ''), context);
const nodes = tree => {
  if (!tree) return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return typeof tree === 'object' ? [tree, ...nodes(tree.props?.children)] : [];
};
const picker = context.GuideThemePicker({ react: { useRef: () => ref }, jsx: J });
const radios = nodes(picker).filter(n => n.type === 'input');
assert.deepEqual(radios.map(n => n.props.value), ['light', 'dark', 'system']);
assert.equal(nodes(picker).some(n => n.type === 'select'), false);
assert.equal(radios[0].props.checked, true);
radios[1].props.onChange();
assert.equal(stored, 'dark');
assert.equal(notifications, 1);
assert.equal(ref.current.open, false);
radios[2].props.onChange();
assert.equal(stored, null);
let stopped = false;
picker.props.onKeyDown({ key: 'Escape', preventDefault: noop, stopPropagation: () => { stopped = true; } });
assert.ok(stopped, 'Escape closes appearance disclosure, not the whole settings panel');

vm.runInContext(fs.readFileSync('assets/guide-detail-recovery-r87.js', 'utf8').replace(/export /g, ''), context);
class Component { setState(next) { Object.assign(this.state, next); } }
let trapped = false, closed = false;
const Detail = () => null;
const Boundary = context.createDetailBoundary({ Component, useRef: () => ref }, J, Detail, () => { trapped = true; });
const boundary = new Boundary();
boundary.props = { open: true, title: 'Testbetrieb', facts: [], address: 'Hamburg',
  menuLinks: [{ label: 'Speisekarte', url: 'https://example.org/menu.pdf' },
    { label: 'Unsafe', url: 'javascript:alert(1)' }],
  sourceUrl: 'https://example.org/', onClose: () => { closed = true; } };
assert.equal(boundary.render().type, Detail, 'Normal view is unchanged');
boundary.state = Boundary.getDerivedStateFromError(new Error('Simulated chunk/render failure'));
const recovery = boundary.render();
const tree = recovery.type(recovery.props);
assert.ok(trapped);
assert.equal(nodes(tree).find(n => n.props?.role === 'dialog').props['aria-modal'], true);
const links = nodes(tree).filter(n => n.type === 'a');
assert.equal(links.length, 2);
assert.ok(links.every(n => n.props.href.startsWith('https://')));
nodes(tree).find(n => n.type === 'button').props.onClick();
assert.ok(closed, 'Close returns to existing selection without a page reload');
boundary.props = { ...boundary.props, title: 'Anderer Betrieb' };
boundary.componentDidUpdate({ title: 'Testbetrieb' });
assert.equal(boundary.state.failed, false);
const manifest = JSON.parse(fs.readFileSync('data/release.json', 'utf8'));
const entry = fs.readFileSync(`assets/${manifest.assets['index-DAZLcMxk.js']}`, 'utf8');
assert.ok(entry.includes('const wh=createDetailBoundary(_,o,qt('));
assert.ok(entry.includes('o.jsx(GuideThemePicker,{react:_,jsx:o})'));
assert.ok(!entry.includes('o.jsx("select",{id:"guide-theme-choice"'));
console.log('Branded appearance picker and isolated detail recovery: selection, Escape, focus trap, safe links and venue reset passed.');
