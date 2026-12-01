import { r as React, j as jsx } from './index-DAZLcMxk-20261201-r53.js';

/* Local UI only. Native controls remain hidden successful form controls, never pickers.
 * ReactDOM is the existing 19.2.1 vendor export (main's c export is an icon factory).
 * No requests, theme/storage changes, observers, or second React instance. */
const h = jsx.jsx, hs = jsx.jsxs;
const createPortal = (children, container, key = null) => ({ $$typeof: Symbol.for('react.portal'), key, children, containerInfo: container, implementation: null });
const pad = n => String(n).padStart(2, '0');
const invalidForms = new WeakSet();
export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

function childText(children) {
  let text = '';
  React.Children.forEach(children, child => {
    if (typeof child === 'string' || typeof child === 'number') text += child;
    else if (React.isValidElement(child)) text += childText(child.props.children);
  });
  return text;
}
export function flattenOptions(children, group = '', inheritedDisabled = false) {
  const result = [];
  React.Children.forEach(children, child => {
    if (!React.isValidElement(child)) return;
    const p = child.props;
    if (child.type === 'option') {
      const text = p.label != null ? String(p.label) : childText(p.children);
      result.push({ value: String(p.value ?? childText(p.children)), text,
        disabled: inheritedDisabled || !!p.disabled, group, selected: !!p.selected, hidden: !!p.hidden });
    } else if (child.type === 'optgroup') {
      result.push(...flattenOptions(p.children, String(p.label || ''), inheritedDisabled || !!p.disabled));
    } else if (child.type === React.Fragment) {
      result.push(...flattenOptions(p.children, group, inheritedDisabled));
    }
  });
  return result;
}
export function nextOption(options, current, direction, boundary) {
  if (!options.length) return -1;
  let index = boundary === 'first' ? -1 : boundary === 'last' ? options.length : current;
  const delta = boundary === 'last' ? -1 : boundary === 'first' ? 1 : direction;
  for (let i = 0; i < options.length; i++) {
    index = (index + delta + options.length) % options.length;
    if (!options[index].disabled && !options[index].hidden) return index;
  }
  return -1;
}
function normalizeText(text) { return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('de-DE'); }
export function findTypeahead(options, text, current = -1) {
  const search = normalizeText(text);
  for (let i = 1; i <= options.length; i++) {
    const n = (current + i + options.length) % options.length;
    if (!options[n].disabled && !options[n].hidden && normalizeText(options[n].text).startsWith(search)) return n;
  }
  return -1;
}
function localDate(year, month, day) {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(12, 0, 0, 0);
  return date;
}
export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = localDate(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}
export function dateISO(date) { return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
export function dateInRange(value, min, max) {
  return !!parseDate(value) && (!parseDate(min) || value >= min) && (!parseDate(max) || value <= max);
}
export function calendarGrid(year, month, min, max) {
  const first = localDate(year, month, 1), offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const date = localDate(year, month, 1 - offset + i), value = dateISO(date);
    return { value, day: date.getDate(), inMonth: date.getMonth() === month, disabled: !dateInRange(value, min, max) };
  });
}
export function parseTime(value) {
  if (!/^\d{2}:\d{2}$/.test(value || '')) return null;
  const [hour, minute] = value.split(':').map(Number);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}
export function timeInRange(value, min, max) {
  if (!parseTime(value)) return false;
  const low = parseTime(min), high = parseTime(max);
  if (low && high && min > max) return value >= min || value <= max;
  return (!low || value >= min) && (!high || value <= max);
}
export function popupPosition(rect, viewport, preferredHeight = 360, preferredWidth = 0) {
  const margin = 8, gap = 6;
  const width = Math.min(Math.max(rect.width, preferredWidth), Math.max(0, viewport.width - margin * 2));
  const below = Math.max(0, viewport.height - rect.bottom - gap - margin);
  const above = Math.max(0, rect.top - gap - margin);
  const down = below >= Math.min(200, preferredHeight) || below >= above;
  const maxHeight = Math.max(0, Math.min(preferredHeight, down ? below : above));
  return { width, left: Math.max(margin, Math.min(rect.left, viewport.width - width - margin)),
    top: down ? rect.bottom + gap : Math.max(margin, rect.top - gap - maxHeight), maxHeight };
}

function assignRef(ref, value) { if (typeof ref === 'function') ref(value); else if (ref) ref.current = value; }
function useValue(props, initial) {
  const [local, setLocal] = React.useState(() => props.defaultValue ?? initial);
  const controlled = props.value !== undefined;
  const value = String((controlled ? props.value : local) ?? '');
  return [value, next => { if (!controlled) setLocal(next); }];
}
function useField(props, forwardedRef, value) {
  const generated = React.useId();
  const id = props.id || `hsv-control-${generated.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const trigger = React.useRef(null), native = React.useRef(null), restore = React.useRef(null);
  const [invalid, setInvalid] = React.useState('');
  const [label, setLabel] = React.useState('');
  // Forward a real native node so value/validity/form/refs keep their original contracts.
  // Existing form.elements.namedItem(name).focus() delegates to the visible trigger.
  const nativeRef = React.useCallback(node => {
    restore.current?.(); restore.current = null;
    native.current = node;
    if (node) {
      const original = node.focus;
      node.focus = options => trigger.current?.focus(options);
      restore.current = () => { node.focus = original; };
    }
    assignRef(forwardedRef, node);
  }, [forwardedRef]);
  React.useEffect(() => () => restore.current?.(), []);
  React.useEffect(() => {
    if (props['aria-label'] || props['aria-labelledby']) return;
    const button = trigger.current;
    // No selector interpolation: ids can contain React colons or other special chars.
    const labels = Array.from(native.current?.labels || []);
    const wrapping = button?.closest('label');
    const explicit = Array.from(button?.ownerDocument?.querySelectorAll('label[for]') || []).filter(n => n.htmlFor === id);
    const source = [...explicit, ...labels, wrapping].find(Boolean);
    if (source) {
      const clone = source.cloneNode(true);
      clone.querySelectorAll('button,select,input,.hsv-control__error').forEach(n => n.remove());
      const text = clone.textContent.replace(/\s+/g, ' ').trim();
      if (text) setLabel(text);
    }
  }, [id, props['aria-label'], props['aria-labelledby']]);
  React.useEffect(() => setInvalid(''), [value, props.disabled]);
  function emit(next, event) {
    if (props.disabled || props.readOnly) return;
    const target = native.current || { name: props.name, id: `${id}-native` };
    target.value = next;
    props.onChange?.({ type: 'change', target, currentTarget: target, nativeEvent: event?.nativeEvent || event,
      preventDefault: () => event?.preventDefault?.(), stopPropagation: () => event?.stopPropagation?.(), persist() {} });
    setInvalid('');
  }
  function onInvalid(event) {
    event.preventDefault();
    props.onInvalid?.(event);
    setInvalid(value ? 'Bitte eine gültige Auswahl treffen.' : 'Bitte dieses Feld ausfüllen.');
    const form = native.current?.form;
    if (!form || !invalidForms.has(form)) {
      if (form) { invalidForms.add(form); queueMicrotask(() => invalidForms.delete(form)); }
      trigger.current?.focus();
    }
  }
  const a11y = Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith('aria-') || key.startsWith('data-')));
  const described = [props['aria-describedby'], invalid ? `${id}-control-error` : ''].filter(Boolean).join(' ') || undefined;
  return { id, trigger, native, nativeRef, emit, invalid,
    nativeProps: { id: `${id}-native`, name: props.name, form: props.form, required: props.required, disabled: props.disabled,
      readOnly: props.readOnly, tabIndex: -1, hidden: true, 'aria-hidden': true, style: { display: 'none' },
      onInvalid, onChange: event => emit(event.target.value, event) },
    buttonProps: { ...a11y, id, ref: trigger, type: 'button', disabled: props.disabled, title: props.title,
      autoFocus: props.autoFocus, tabIndex: props.tabIndex, style: props.style,
      'aria-label': props['aria-label'] || (!props['aria-labelledby'] ? label || props.title || props.placeholder || 'Auswahl' : undefined),
      'aria-required': props.required || undefined, 'aria-readonly': props.readOnly || undefined,
      'aria-invalid': props['aria-invalid'] || (invalid ? 'true' : undefined), 'aria-describedby': described,
      onFocus: props.onFocus, onBlur: props.onBlur },
    errorNode: invalid ? h('span', { id: `${id}-control-error`, className: 'hsv-control__error', role: 'alert', children: invalid }) : null };
}

const THEME_VARIABLES = ['bg', 'bg-2', 'surface', 'surface-solid', 'surface-soft', 'text', 'muted', 'line', 'line-strong',
  'blue', 'blue-bright', 'blue-soft', 'blue-softer', 'on-blue', 'danger', 'shadow', 'shadow-sm', 'radius',
  'hsev-blue', 'hsev-ink', 'hsev-muted', 'hsev-surface', 'hsev-soft', 'hsev-active', 'hsev-border', 'hsev-focus', 'hsev-danger'];
function usePopup(open, trigger, popup, close, preferredHeight = 360, preferredWidth = 0) {
  const [host, setHost] = React.useState(null);
  React.useLayoutEffect(() => {
    if (!open || !trigger.current) { setHost(null); return; }
    const anchor = trigger.current, doc = anchor.ownerDocument, win = doc.defaultView;
    const container = doc.createElement('div');
    container.className = 'hsv-form-portal';
    // In a native modal dialog the portal must remain in the same top layer.
    (anchor.closest('dialog[open]') || doc.body).appendChild(container);
    function position() {
      const node = popup.current;
      const computed = win.getComputedStyle(anchor);
      for (const key of THEME_VARIABLES) container.style.setProperty(`--${key}`, computed.getPropertyValue(`--${key}`));
      container.style.fontFamily = computed.fontFamily;
      container.style.colorScheme = computed.colorScheme;
      container.dir = computed.direction || 'ltr';
      container.dataset.eventTheme = anchor.closest('[data-event-theme]')?.dataset.eventTheme || '';
      if (!node) return;
      const viewport = win.visualViewport;
      const width = viewport?.width || win.innerWidth, height = viewport?.height || win.innerHeight;
      const offsetLeft = viewport?.offsetLeft || 0, offsetTop = viewport?.offsetTop || 0;
      const rect = anchor.getBoundingClientRect();
      const box = popupPosition({ left: rect.left - offsetLeft, top: rect.top - offsetTop, bottom: rect.bottom - offsetTop, width: rect.width },
        { width, height }, preferredHeight, preferredWidth);
      Object.assign(node.style, { width: `${box.width}px`, left: `${box.left + offsetLeft}px`, top: `${box.top + offsetTop}px`, maxHeight: `${box.maxHeight}px` });
    }
    function outside(event) {
      if (!anchor.contains(event.target) && !container.contains(event.target)) close(false);
    }
    function focusOutside(event) {
      if (!anchor.contains(event.target) && !container.contains(event.target)) close(false);
    }
    function scroll(event) { if (!container.contains(event.target)) position(); }
    doc.addEventListener('pointerdown', outside, true);
    doc.addEventListener('focusin', focusOutside, true);
    doc.addEventListener('scroll', scroll, true);
    win.addEventListener('resize', position);
    win.visualViewport?.addEventListener('resize', position);
    win.visualViewport?.addEventListener('scroll', position);
    const frame = win.requestAnimationFrame(position);
    setHost(container);
    position();
    return () => {
      win.cancelAnimationFrame(frame);
      doc.removeEventListener('pointerdown', outside, true);
      doc.removeEventListener('focusin', focusOutside, true);
      doc.removeEventListener('scroll', scroll, true);
      win.removeEventListener('resize', position);
      win.visualViewport?.removeEventListener('resize', position);
      win.visualViewport?.removeEventListener('scroll', position);
      container.remove();
    };
  }, [open, trigger, popup, close, preferredHeight, preferredWidth]);
  return host;
}
function chevron() { return h('span', { className: 'hsv-control__chevron', 'aria-hidden': true, children: '⌄' }); }
function controlClass(props) { return `hsv-control__trigger ${props.className || ''}`.trim(); }

export const HSVSelect = React.forwardRef(function HSVSelect(props, forwardedRef) {
  const options = flattenOptions(props.children);
  const [value, setValue] = useValue(props, options.find(o => o.selected)?.value ?? options[0]?.value ?? '');
  const field = useField(props, forwardedRef, value);
  const [open, setOpen] = React.useState(false), [active, setActive] = React.useState(-1);
  const popup = React.useRef(null), search = React.useRef({ text: '', at: 0 });
  const selected = options.findIndex(o => o.value === value);
  const close = React.useCallback((focus = true) => { setOpen(false); search.current = { text: '', at: 0 }; if (focus) field.trigger.current?.focus(); }, []);
  const host = usePopup(open && !props.disabled, field.trigger, popup, close);
  React.useEffect(() => { if (props.disabled) setOpen(false); }, [props.disabled]);
  React.useEffect(() => {
    if (open) setActive(selected >= 0 && !options[selected].disabled && !options[selected].hidden ? selected : nextOption(options, -1, 1));
  }, [value, props.children]);
  React.useEffect(() => { if (open && active >= 0) popup.current?.querySelector(`[data-option-index="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [open, active, host]);
  function begin(direction = 1, boundary) {
    if (props.disabled || props.readOnly) return;
    setActive(boundary ? nextOption(options, -1, direction, boundary)
      : selected >= 0 && !options[selected].disabled && !options[selected].hidden ? selected : nextOption(options, -1, direction));
    setOpen(true);
  }
  function choose(index, event) {
    const option = options[index];
    if (!option || option.disabled || option.hidden || props.disabled || props.readOnly) return;
    if (option.value !== value) { setValue(option.value); field.emit(option.value, event); }
    close();
  }
  function onKeyDown(event) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || props.disabled || props.readOnly) return;
    const key = event.key;
    if (key === 'Tab') { if (open) close(false); return; }
    if (key === 'Escape') { if (open) { event.preventDefault(); event.stopPropagation(); close(); } return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      const direction = key === 'ArrowUp' ? -1 : 1, boundary = key === 'Home' ? 'first' : key === 'End' ? 'last' : undefined;
      if (!open) begin(direction, boundary); else setActive(nextOption(options, active, direction, boundary));
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(active, event); else begin();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now(), previous = now - search.current.at < 700 ? search.current.text : '';
      const text = previous && [...previous].every(c => normalizeText(c) === normalizeText(key)) ? key : previous + key;
      search.current = { text, at: now };
      const found = findTypeahead(options, text, open ? active : selected);
      if (found >= 0) { setActive(found); setOpen(true); }
    }
  }
  const label = selected >= 0 ? options[selected].text : value || props.placeholder || 'Bitte auswählen';
  const listId = `${field.id}-listbox`;
  const nativeChildren = selected < 0 && value ? [props.children, h('option', { value, hidden: true, children: value })] : props.children;
  return hs('span', { className: 'hsv-control hsv-control--select', children: [
    h('select', { ...field.nativeProps, ref: field.nativeRef, value, children: nativeChildren }),
    hs('button', { ...field.buttonProps, className: controlClass(props), role: 'combobox', 'aria-haspopup': 'listbox',
      'aria-expanded': open && !props.disabled, 'aria-controls': open && host ? listId : undefined,
      'aria-activedescendant': open && host && active >= 0 ? `${listId}-${active}` : undefined,
      onKeyDown, onClick: event => { props.onClick?.(event); if (!event.defaultPrevented) open ? close() : begin(); },
      children: [h('span', { className: 'hsv-control__value', children: label }), chevron()] }),
    field.errorNode,
    open && host && !props.disabled ? createPortal(h('div', { id: listId, ref: popup, role: 'listbox',
      'aria-label': field.buttonProps['aria-label'], 'aria-labelledby': props['aria-labelledby'], className: 'hsv-control__popup hsv-control__list',
      onMouseDown: event => event.preventDefault(), children: options.map((option, index) => hs('div', {
        id: `${listId}-${index}`, role: 'option', 'aria-selected': value === option.value,
        'aria-disabled': option.disabled || undefined, 'data-option-index': index,
        className: `hsv-control__option${index === active ? ' is-active' : ''}${option.disabled ? ' is-disabled' : ''}`,
        hidden: option.hidden, onPointerMove: () => { if (!option.disabled) setActive(index); }, onClick: event => choose(index, event),
        children: [option.group && (index === 0 || options[index - 1].group !== option.group) ? h('small', { className: 'hsv-control__group', children: option.group }) : null,
          h('span', { children: option.text }), value === option.value ? h('span', { className: 'hsv-control__check', 'aria-hidden': true, children: '✓' }) : null]
      }, `${option.value}-${index}`)) }), host) : null
  ] });
});

function displayDate(value) { return parseDate(value) ? value.split('-').reverse().join('.') : value || 'Datum auswählen'; }
function clampDate(value, min, max) {
  if (parseDate(min) && value < min) return min;
  if (parseDate(max) && value > max) return max;
  return value;
}
export const HSVDateInput = React.forwardRef(function HSVDateInput(props, forwardedRef) {
  const [value, setValue] = useValue(props, '');
  const field = useField(props, forwardedRef, value);
  const today = dateISO(new Date());
  const initial = clampDate(parseDate(value) ? value : today, props.min, props.max);
  const [active, setActive] = React.useState(initial), [month, setMonth] = React.useState(initial.slice(0, 7));
  const [open, setOpen] = React.useState(false);
  const popup = React.useRef(null);
  const close = React.useCallback((focus = true) => { setOpen(false); if (focus) field.trigger.current?.focus(); }, []);
  const host = usePopup(open && !props.disabled, field.trigger, popup, close, 440, 312);
  React.useEffect(() => { if (props.disabled) setOpen(false); }, [props.disabled]);
  React.useEffect(() => {
    if (!open || !host) return;
    popup.current?.querySelector(`[data-date="${active}"]`)?.focus({ preventScroll: true });
  }, [active, month, open, host]);
  function begin() {
    if (props.disabled || props.readOnly) return;
    const next = clampDate(parseDate(value) ? value : today, props.min, props.max);
    setActive(next); setMonth(next.slice(0, 7)); setOpen(true);
  }
  function choose(next, event) {
    if (props.disabled || props.readOnly || (next && !dateInRange(next, props.min, props.max))) return;
    if (next !== value) { setValue(next); field.emit(next, event); }
    close();
  }
  const [year, monthNumber] = month.split('-').map(Number);
  const cells = calendarGrid(year, monthNumber - 1, props.min, props.max);
  function moveMonth(delta) {
    const date = parseDate(active) || localDate(year, monthNumber - 1, 1);
    const target = localDate(year, monthNumber - 1 + delta, 1);
    const last = localDate(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(date.getDate(), last));
    const next = clampDate(dateISO(target), props.min, props.max);
    setActive(next); setMonth(next.slice(0, 7));
  }
  function keyDown(event) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || props.disabled || props.readOnly) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    if (event.key === 'Tab') {
      // Return to the original DOM position before the browser's normal Tab traversal.
      field.trigger.current?.focus({ preventScroll: true }); close(false); return;
    }
    if (!open) return;
    let delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const date = parseDate(active);
    if (event.key === 'Home') delta = -((date.getDay() + 6) % 7);
    if (event.key === 'End') delta = 6 - ((date.getDay() + 6) % 7);
    if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); moveMonth(event.key === 'PageUp' ? -1 : 1); return; }
    if (delta !== undefined) {
      event.preventDefault(); date.setDate(date.getDate() + delta);
      const next = clampDate(dateISO(date), props.min, props.max);
      setActive(next); setMonth(next.slice(0, 7));
    }
  }
  const previousLast = dateISO(localDate(year, monthNumber - 1, 0));
  const nextFirst = dateISO(localDate(year, monthNumber, 1));
  const dialogId = `${field.id}-calendar`, titleId = `${dialogId}-title`;
  return hs('span', { className: 'hsv-control hsv-control--date', children: [
    h('input', { ...field.nativeProps, ref: field.nativeRef, type: 'date', value, min: props.min, max: props.max, step: props.step }),
    hs('button', { ...field.buttonProps, className: controlClass(props), 'aria-haspopup': 'dialog', 'aria-expanded': open && !props.disabled,
      'aria-controls': open && host ? dialogId : undefined,
      onClick: () => open ? close() : begin(), onKeyDown: event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); begin(); }
        else if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); }
        else if (event.key === 'Tab' && open) close(false);
        props.onKeyDown?.(event);
      }, children: [h('span', { className: 'hsv-control__value', children: value ? displayDate(value) : props.placeholder || 'Datum auswählen' }), chevron()] }),
    field.errorNode,
    open && host && !props.disabled ? createPortal(hs('div', { id: dialogId, ref: popup, role: 'dialog',
      'aria-labelledby': titleId, className: 'hsv-control__popup hsv-control__calendar', onKeyDown: keyDown,
      children: [
        hs('div', { className: 'hsv-control__calendar-header', children: [
          h('button', { type: 'button', className: 'hsv-control__nav', 'aria-label': 'Vorheriger Monat',
            disabled: !!parseDate(props.min) && previousLast < props.min, onClick: () => moveMonth(-1), children: '‹' }),
          h('span', { id: titleId, 'aria-live': 'polite', children: `${MONTHS[monthNumber - 1]} ${year}` }),
          h('button', { type: 'button', className: 'hsv-control__nav', 'aria-label': 'Nächster Monat',
            disabled: !!parseDate(props.max) && nextFirst > props.max, onClick: () => moveMonth(1), children: '›' })
        ] }),
        hs('div', { role: 'grid', 'aria-labelledby': titleId, className: 'hsv-control__date-grid', children: [
          h('div', { role: 'row', className: 'hsv-control__week', children: WEEKDAYS.map((day, i) => h('span', { role: 'columnheader', 'aria-label': ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][i], children: day }, day)) }),
          ...Array.from({ length: 6 }, (_, row) => h('div', { role: 'row', className: 'hsv-control__week', children: cells.slice(row * 7, row * 7 + 7).map(cell => h('div', {
            role: 'gridcell', 'aria-selected': cell.value === value, children: h('button', { type: 'button', disabled: cell.disabled,
              'data-date': cell.value, tabIndex: cell.value === active ? 0 : -1,
              className: `hsv-control__day${cell.inMonth ? '' : ' is-outside'}${cell.value === value ? ' is-selected' : ''}`,
              'aria-current': cell.value === today ? 'date' : undefined,
              'aria-label': `${displayDate(cell.value)}${cell.value === today ? ', heute' : ''}`, onClick: event => choose(cell.value, event), children: cell.day })
          }, cell.value)) }, row))
        ] }),
        hs('div', { className: 'hsv-control__calendar-footer', children: [
          h('button', { type: 'button', disabled: !dateInRange(today, props.min, props.max), onClick: event => choose(today, event), children: 'Heute' }),
          h('button', { type: 'button', onClick: event => choose('', event), children: 'Leeren' }),
          h('button', { type: 'button', onClick: () => close(), children: 'Schließen' })
        ] })
      ] }), host) : null
  ] });
});

export const HSVTimeInput = React.forwardRef(function HSVTimeInput(props, forwardedRef) {
  const [value, setValue] = useValue(props, '');
  const field = useField(props, forwardedRef, value);
  const parsed = parseTime(value);
  const [hour, setHour] = React.useState(parsed ? pad(parsed.hour) : '');
  const [minute, setMinute] = React.useState(parsed ? pad(parsed.minute) : '');
  const [manualValue, setManualValue] = React.useState(value);
  const [open, setOpen] = React.useState(false);
  const popup = React.useRef(null);
  const close = React.useCallback((focus = true) => { setOpen(false); if (focus) field.trigger.current?.focus(); }, []);
  const host = usePopup(open && !props.disabled, field.trigger, popup, close, 360, 296);
  React.useEffect(() => { if (props.disabled) setOpen(false); }, [props.disabled]);
  React.useEffect(() => {
    const next = parseTime(value);
    setHour(next ? pad(next.hour) : '');
    setMinute(next ? pad(next.minute) : '');
    setManualValue(value);
  }, [value]);
  function begin() {
    if (props.disabled || props.readOnly) return;
    setHour(parsed ? pad(parsed.hour) : ''); setMinute(parsed ? pad(parsed.minute) : ''); setOpen(true);
  }
  function choose(next, event) {
    if (props.disabled || props.readOnly || (next && !timeInRange(next, props.min, props.max))) return;
    if (next !== value) { setValue(next); field.emit(next, event); }
    close();
  }
  const dialogId = `${field.id}-timepicker`, titleId = `${dialogId}-title`;
  function editDraft(event) {
    const raw = String(event.target.value || '').replace(/[^0-9:]/g, '').slice(0, 5);
    const parts = raw.split(':');
    if (parts.length === 1 && raw.length > 2) {
      setHour(raw.slice(0, 2)); setMinute(raw.slice(2, 4)); return;
    }
    setHour((parts[0] || '').slice(0, 2));
    setMinute((parts[1] || '').slice(0, 2));
  }
  function editVisibleTime(event) {
    const next = String(event.target.value || '').replace(/[^0-9:]/g, '').slice(0, 5);
    setManualValue(next);
    if (parseTime(next) && timeInRange(next, props.min, props.max)) {
      setValue(next); field.emit(next, event);
    }
  }
  const draft = hour !== '' && minute !== '' ? `${hour}:${minute}` : '';
  const valid = !!draft && timeInRange(draft, props.min, props.max);
  return hs('span', { className: 'hsv-control hsv-control--time', children: [
    h('input', { ...field.nativeProps, ref: field.nativeRef, type: 'time', value, min: props.min, max: props.max, step: props.step }),
    h('input', { className: 'hsv-control__time-input', type: 'time', step: props.step || 60, value, min: props.min, max: props.max,
      'aria-label': props['aria-label'] || 'Wunschzeit', disabled: props.disabled, readOnly: props.readOnly,
      onChange: event => { const next = event.target.value; if (timeInRange(next, props.min, props.max)) { setManualValue(next); field.emit(next, event); } } }),
    hs('button', { ...field.buttonProps, className: controlClass(props), 'aria-haspopup': 'dialog', 'aria-expanded': open && !props.disabled,
      'aria-controls': open && host ? dialogId : undefined, onClick: () => open ? close() : begin(),
      onKeyDown: event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); begin(); }
        else if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); }
        else if (event.key === 'Tab' && open) close(false);
        props.onKeyDown?.(event);
      }, children: [h('span', { className: 'hsv-control__value', children: value || props.placeholder || 'Zeit auswählen' }), chevron()] }),
    field.errorNode,
    open && host && !props.disabled ? createPortal(hs('div', { id: dialogId, ref: popup, role: 'dialog',
      'aria-labelledby': titleId, className: 'hsv-control__popup hsv-control__time', onKeyDown: event => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
        if (event.key === 'Tab') {
          const buttons = Array.from(popup.current?.querySelectorAll('button:not(:disabled)') || []);
          const first = buttons[0], last = buttons[buttons.length - 1];
          if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
            field.trigger.current?.focus({ preventScroll: true }); close(false);
          }
        }
      }, children: [
        h('div', { id: titleId, className: 'hsv-control__time-title', children: 'Wunschzeit · HH:MM' }),
        h('label', { className: 'hsv-control__time-manual', children: [
          h('span', { children: 'Zeit direkt eingeben' }),
          h('input', { type: 'text', inputMode: 'numeric', autoComplete: 'off', value: draft,
            placeholder: 'HH:MM', maxLength: 5, 'aria-label': 'Wunschzeit im Format HH:MM',
            onChange: editDraft, onKeyDown: event => { if (event.key === 'Enter' && valid) { event.preventDefault(); choose(draft, event); } } })
        ] }),
        hs('div', { className: 'hsv-control__time-fields', children: [
          hs('label', { children: [h('span', { children: 'Stunden' }), h(HSVSelect, { value: hour, 'aria-label': 'Stunden', onChange: event => setHour(event.target.value), children: [
            h('option', { value: '', children: 'HH' }), ...Array.from({ length: 24 }, (_, i) => h('option', { value: pad(i), children: pad(i) }, i))
          ] })] }),
          h('span', { className: 'hsv-control__time-colon', 'aria-hidden': true, children: ':' }),
          hs('label', { children: [h('span', { children: 'Minuten' }), h(HSVSelect, { value: minute, 'aria-label': 'Minuten', onChange: event => setMinute(event.target.value), children: [
            h('option', { value: '', children: 'MM' }), ...Array.from({ length: 60 }, (_, i) => h('option', { value: pad(i), children: pad(i) }, i))
          ] })] })
        ] }),
        h('p', { className: 'hsv-control__time-note', role: 'status', children: draft && !valid ? 'Diese Zeit liegt außerhalb des erlaubten Bereichs.' : draft ? `${draft} Uhr` : 'Stunden und Minuten auswählen.' }),
        hs('div', { className: 'hsv-control__calendar-footer', children: [
          h('button', { type: 'button', disabled: !valid, onClick: event => choose(draft, event), children: 'Übernehmen' }),
          h('button', { type: 'button', onClick: event => choose('', event), children: 'Leeren' }),
          h('button', { type: 'button', onClick: () => close(), children: 'Schließen' })
        ] })
      ] }), host) : null
  ] });
});
