(() => {
  if (window.__hsvDropdownsR90) return;
  window.__hsvDropdownsR90 = true;

  const style = document.createElement('style');
  style.dataset.hsvDropdownStyles = 'r90';
  style.textContent = `
    .hsv-native-select { display:inline-flex; position:relative; min-width:0; width:100%; }
    .hsv-native-select__source { position:absolute!important; width:1px!important; height:1px!important; min-width:0!important; min-height:0!important; padding:0!important; margin:-1px!important; overflow:hidden!important; clip:rect(0,0,0,0)!important; clip-path:inset(50%)!important; white-space:nowrap!important; border:0!important; opacity:0!important; pointer-events:none!important; }
    .hsv-native-select__trigger { display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; min-width:0; min-height:48px; padding:10px 13px; border:1px solid var(--line-strong,#b5c8df); border-radius:13px; background:var(--surface-solid,#fff); color:var(--text,#0b2547); font:650 16px/1.25 Inter,system-ui,sans-serif; text-align:left; cursor:pointer; }
    .hsv-native-select__trigger:hover:not(:disabled) { border-color:var(--blue-bright,#1b76e6); }
    .hsv-native-select__trigger:focus-visible { outline:3px solid var(--blue-bright,#1b76e6); outline-offset:2px; }
    .hsv-native-select__trigger:disabled { opacity:.58; cursor:not-allowed; }
    .hsv-native-select__label { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .hsv-native-select__chevron { flex:none; color:var(--muted,#607995); font-size:18px; transition:transform .16s ease; }
    .hsv-native-select__trigger[aria-expanded="true"] .hsv-native-select__chevron { transform:rotate(180deg); }
    .hsv-native-select__popup { z-index:2147483000; max-height:min(320px,45vh); overflow:auto; overscroll-behavior:contain; }
    .hsv-native-select__option { width:100%; border:0; background:transparent; color:inherit; font:500 15px/1.35 Inter,system-ui,sans-serif; text-align:left; }
    .hsv-native-select__option[aria-selected="true"] { color:var(--blue,#0b4da2); font-weight:750; }
    .hsv-native-select__option[aria-disabled="true"] { opacity:.48; cursor:not-allowed; }
    .hsv-native-select__option[hidden] { display:none!important; }
    .hsv-native-select__mark { margin-left:auto; color:var(--blue,#0b4da2); font-weight:800; }
    html[data-theme="dark"] .hsv-native-select__trigger { background:var(--surface-solid,#172337); color:var(--text,#f4f8ff); border-color:var(--line-strong,#405574); }
    html[data-theme="dark"] .hsv-native-select__chevron { color:#a9bad0; }
    html[data-theme="dark"] .hsv-native-select__option[aria-selected="true"] { color:#8ec2ff; }
    html[data-theme="dark"] .hsv-native-select__mark { color:#8ec2ff; }
    @media (prefers-reduced-motion:reduce) { .hsv-native-select__chevron { transition:none; } }
  `;
  document.head.append(style);

  const enhanced = new WeakMap();
  let serial = 0;
  const enabledOptions = select => [...select.options].filter(option => !option.hidden);

  function cleanup(select) {
    const instance = enhanced.get(select);
    if (!instance) return;
    instance.close();
    instance.observer.disconnect();
    document.removeEventListener('pointerdown', instance.onDocumentPointer, true);
    instance.labelBindings.forEach(([label, handler]) => label.removeEventListener('click', handler));
    instance.host.remove();
    instance.popup.remove();
    instance.select.classList.remove('hsv-native-select__source');
    if (instance.oldAriaHidden === null) instance.select.removeAttribute('aria-hidden');
    else instance.select.setAttribute('aria-hidden', instance.oldAriaHidden);
    if (instance.oldTabIndex === null) instance.select.removeAttribute('tabindex');
    else instance.select.setAttribute('tabindex', instance.oldTabIndex);
    enhanced.delete(select);
  }

  function enhance(select) {
    if (!(select instanceof HTMLSelectElement) || enhanced.has(select) || select.multiple || select.size > 1) return;
    if (select.hidden || select.closest('.hsv-control--select') || select.closest('[data-hsv-native-select="ignore"]')) return;
    if (!select.isConnected) return;

    const triggerId = `${select.id || `hsv-select-${++serial}`}-hsv-trigger`;
    const listId = `${triggerId}-listbox`;
    const host = document.createElement('span');
    host.className = 'hsv-native-select';
    host.dataset.hsvNativeSelect = 'true';
    const button = document.createElement('button');
    button.type = 'button';
    button.id = triggerId;
    button.className = `hsv-control__trigger hsv-native-select__trigger ${select.className || ''}`.trim();
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', listId);
    const labelBindings = [];
    const labelledBy = select.getAttribute('aria-labelledby') || [...document.querySelectorAll('label[for]')]
      .filter(label => label.htmlFor === select.id)
      .map(label => {
        if (!label.id) label.id = `hsv-label-${++serial}`;
        const onLabelClick = event => { event.preventDefault(); button.focus(); button.click(); };
        label.addEventListener('click', onLabelClick);
        labelBindings.push([label, onLabelClick]);
        return label.id;
      }).join(' ');
    if (labelledBy) button.setAttribute('aria-labelledby', labelledBy);
    else if (select.getAttribute('aria-label')) button.setAttribute('aria-label', select.getAttribute('aria-label'));
    const label = document.createElement('span');
    label.className = 'hsv-native-select__label';
    const chevron = document.createElement('span');
    chevron.className = 'hsv-native-select__chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '⌄';
    button.append(label, chevron);
    const popup = document.createElement('div');
    popup.id = listId;
    popup.className = 'hsv-control__popup hsv-native-select__popup';
    popup.setAttribute('role', 'listbox');
    popup.setAttribute('aria-label', select.getAttribute('aria-label') || 'Auswahl');
    popup.hidden = true;
    document.body.append(popup);
    const oldTabIndex = select.getAttribute('tabindex');
    const oldAriaHidden = select.getAttribute('aria-hidden');
    select.classList.add('hsv-native-select__source');
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;
    select.after(host);
    host.append(button);
    let isOpen = false;
    let activeIndex = Math.max(0, select.selectedIndex);
    let typeText = '';
    let typeTimer;

    function sync() {
      const option = select.options[select.selectedIndex];
      label.textContent = option?.textContent?.trim() || 'Bitte auswählen';
      button.disabled = select.disabled;
      button.setAttribute('aria-disabled', String(select.disabled));
      popup.setAttribute('aria-label', select.getAttribute('aria-label') || 'Auswahl');
      const options = enabledOptions(select);
      popup.replaceChildren();
      options.forEach((source, index) => {
        const item = document.createElement('div');
        item.className = 'hsv-control__option hsv-native-select__option';
        item.id = `${listId}-${index}`;
        item.dataset.optionIndex = String(index);
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(source.value === select.value));
        if (source.disabled) item.setAttribute('aria-disabled', 'true');
        if (source.value === select.value) button.setAttribute('aria-activedescendant', item.id);
        item.hidden = source.hidden;
        const text = document.createElement('span');
        text.textContent = source.textContent.trim();
        item.append(text);
        if (source.value === select.value) {
          const mark = document.createElement('span');
          mark.className = 'hsv-native-select__mark';
          mark.setAttribute('aria-hidden', 'true');
          mark.textContent = '✓';
          item.append(mark);
        }
        item.addEventListener('pointermove', () => {
          if (source.disabled) return;
          activeIndex = index;
          button.setAttribute('aria-activedescendant', item.id);
          popup.querySelectorAll('.is-active').forEach(node => node.classList.remove('is-active'));
          item.classList.add('is-active');
        });
        item.addEventListener('click', () => choose(index));
        popup.append(item);
      });
      const active = popup.querySelector(`#${CSS.escape(`${listId}-${activeIndex}`)}`);
      popup.querySelectorAll('.is-active').forEach(node => node.classList.remove('is-active'));
      active?.classList.add('is-active');
      if (isOpen) position();
    }

    function position() {
      const rect = button.getBoundingClientRect();
      const gap = 6;
      const maxHeight = Math.min(320, Math.floor(innerHeight * .45));
      const options = enabledOptions(select);
      const selectedIndex = options.findIndex(option => option.value === select.value);
      const rowsAbove = options.slice(0, Math.max(0, selectedIndex)).filter(option => !option.disabled && !option.hidden).length;
      const rowsBelow = options.slice(Math.max(0, selectedIndex + 1)).filter(option => !option.disabled && !option.hidden).length;
      const rowHeight = 44;
      const belowSpace = innerHeight - rect.bottom - gap - 8;
      const aboveSpace = rect.top - gap - 8;
      const openAbove = belowSpace < Math.min(maxHeight, Math.max(rowHeight, rowsBelow * rowHeight)) && aboveSpace > belowSpace;
      const height = Math.max(120, Math.min(maxHeight, openAbove ? aboveSpace : belowSpace));
      popup.style.position = 'fixed';
      popup.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - rect.width - 8))}px`;
      popup.style.width = `${Math.min(rect.width, innerWidth - 16)}px`;
      popup.style.maxHeight = `${height}px`;
      popup.style.top = openAbove ? 'auto' : `${rect.bottom + gap}px`;
      popup.style.bottom = openAbove ? `${Math.max(8, innerHeight - rect.top + gap)}px` : 'auto';
      if (openAbove && rowsAbove) popup.scrollTop = Math.max(0, rowsAbove * rowHeight);
      else popup.scrollTop = 0;
    }

    function close(restoreFocus = false) {
      if (!isOpen) return;
      isOpen = false;
      popup.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-activedescendant');
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      if (restoreFocus) button.focus();
    }

    function open(direction = 1, edge) {
      if (select.disabled) return;
      sync();
      isOpen = true;
      popup.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      const options = enabledOptions(select);
      const selected = options.findIndex(option => option.value === select.value && !option.disabled);
      activeIndex = edge === 'first' ? options.findIndex(option => !option.disabled && !option.hidden)
        : edge === 'last' ? options.reduce((found, option, index) => !option.disabled && !option.hidden ? index : found, 0)
        : selected >= 0 ? selected : direction > 0 ? options.findIndex(option => !option.disabled && !option.hidden) : options.length - 1;
      sync();
      position();
      window.addEventListener('resize', position);
      window.addEventListener('scroll', position, true);
      const active = popup.querySelector(`#${CSS.escape(`${listId}-${activeIndex}`)}`);
      if (active) {
        button.setAttribute('aria-activedescendant', active.id);
        active.scrollIntoView({ block: 'nearest' });
      }
    }

    function choose(index) {
      const options = enabledOptions(select);
      const option = options[index];
      if (!option || option.disabled || select.disabled) return;
      select.value = option.value;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      close(true);
    }

    function move(direction, boundary) {
      const options = enabledOptions(select);
      let index = boundary === 'first' ? -1 : boundary === 'last' ? options.length : activeIndex;
      for (let attempt = 0; attempt < options.length; attempt++) {
        index += boundary === 'last' ? -1 : direction;
        if (index < 0 || index >= options.length) break;
        if (!options[index].disabled && !options[index].hidden) {
          activeIndex = index;
          const active = popup.querySelector(`#${CSS.escape(`${listId}-${index}`)}`);
          popup.querySelectorAll('.is-active').forEach(node => node.classList.remove('is-active'));
          active?.classList.add('is-active');
          button.setAttribute('aria-activedescendant', `${listId}-${index}`);
          active?.scrollIntoView({ block: 'nearest' });
          return;
        }
      }
    }

    button.addEventListener('click', () => isOpen ? close() : open());
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape') { if (isOpen) { event.preventDefault(); close(true); } return; }
      if (event.key === 'Tab') { close(); return; }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        isOpen ? move(direction) : open(direction);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault(); isOpen ? move(1, event.key === 'Home' ? 'first' : 'last') : open(1, event.key === 'Home' ? 'first' : 'last');
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); isOpen ? choose(activeIndex) : open();
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        clearTimeout(typeTimer); typeText += event.key.toLocaleLowerCase();
        typeTimer = setTimeout(() => { typeText = ''; }, 700);
        const options = enabledOptions(select);
        const found = options.findIndex(option => !option.disabled && !option.hidden && option.textContent.trim().toLocaleLowerCase().startsWith(typeText));
        if (found >= 0) { activeIndex = found; if (!isOpen) open(1); else move(1, 'first'); button.setAttribute('aria-activedescendant', `${listId}-${found}`); }
      }
    });
    const onDocumentPointer = event => {
      if (isOpen && !host.contains(event.target) && !popup.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', onDocumentPointer, true);
    select.addEventListener('change', sync);
    select.addEventListener('input', sync);
    select.addEventListener('focus', () => button.focus());
    const optionObserver = new MutationObserver(sync);
    optionObserver.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'selected', 'label', 'value'] });
    sync();
    enhanced.set(select, { select, host, popup, button, observer: optionObserver, oldTabIndex, oldAriaHidden, labelBindings, close, onDocumentPointer });
  }

  function scan(root) {
    if (root instanceof HTMLSelectElement) enhance(root);
    root.querySelectorAll?.('select').forEach(enhance);
  }

  scan(document);
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const selects = [];
        if (node.matches?.('select')) selects.push(node);
        node.querySelectorAll?.('select').forEach(select => selects.push(select));
        selects.forEach(select => { if (!select.isConnected) cleanup(select); });
      }
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) scan(node);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
