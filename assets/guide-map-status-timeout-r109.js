(() => {
  const handled = new WeakSet();
  const statusSelector = [
    '.atlas-data-status',
    'p[data-loc="client/src/pages/MapPage.tsx:356"]',
    'p[data-loc="client/src/pages/MapPage.tsx:357"]',
    '.map-engine-state:not(.map-engine-fallback)',
  ].join(', ');

  function removeAfterThreeSeconds(node) {
    if (!(node instanceof Element) || !node.matches(statusSelector) || handled.has(node)) return;
    handled.add(node);
    window.setTimeout(() => node.remove(), 3000);
  }

  function inspect(node) {
    if (!(node instanceof Element)) return;
    removeAfterThreeSeconds(node);
    node.querySelectorAll?.(statusSelector).forEach(removeAfterThreeSeconds);
  }

  document.querySelectorAll(statusSelector).forEach(removeAfterThreeSeconds);

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach(inspect);
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
