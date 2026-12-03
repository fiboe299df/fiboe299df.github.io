(() => {
  const handled = new WeakSet();
  const statusSelector = [
    '.atlas-data-status',
    'p[data-loc="client/src/pages/MapPage.tsx:356"]',
    'p[data-loc="client/src/pages/MapPage.tsx:357"]',
    '.map-engine-state:not(.map-engine-fallback)',
  ].join(', ');

  // Hide visually, but keep React-managed nodes in place to avoid reconciliation errors.
  const style = document.createElement('style');
  style.textContent = '#root [data-guide-status-expired="true"] { display: none !important; }';
  document.head?.append(style);

  function hideAfterThreeSeconds(node) {
    if (!(node instanceof Element) || !node.matches(statusSelector) || handled.has(node)) return;
    handled.add(node);
    window.setTimeout(() => {
      if (node.isConnected) node.setAttribute('data-guide-status-expired', 'true');
    }, 3000);
  }

  function inspect(node) {
    if (!(node instanceof Element)) return;
    hideAfterThreeSeconds(node);
    node.querySelectorAll?.(statusSelector).forEach(hideAfterThreeSeconds);
  }

  document.querySelectorAll(statusSelector).forEach(hideAfterThreeSeconds);

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach(inspect);
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
