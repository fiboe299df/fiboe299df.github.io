/* Isolate detail failures; preserve current filters and original source access.
 * Inject the existing React/JSX/focus trap rather than adding a second runtime. */
export function createDetailBoundary(React, J, Detail, useFocusTrap) {
  function safeLink(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  }
  function Recovery(props) {
    const ref = React.useRef(null);
    useFocusTrap(props.open, ref, props.onClose);
    if (!props.open) return null;
    const links = (props.menuLinks || []).filter(link => safeLink(link.url));
    return J.jsx('div', {
      className: 'guide-detail-recovery-backdrop', onClick: event => {
        if (event.target === event.currentTarget) props.onClose();
      }, children: J.jsxs('section', {
        ref, role: 'dialog', 'aria-modal': true, tabIndex: -1,
        'aria-labelledby': 'guide-detail-recovery-title', className: 'guide-detail-recovery',
        children: [
          J.jsx('p', { className: 'guide-detail-recovery__kicker', children: 'Infos & Originalkarten' }),
          J.jsx('h2', { id: 'guide-detail-recovery-title', children: props.title || 'Ortsinformationen' }),
          J.jsx('p', { role: 'status', children: 'Die erweiterte Ansicht konnte nicht geladen werden. Die hinterlegten Informationen und Originalquellen bleiben hier erreichbar.' }),
          props.description && J.jsx('p', { children: props.description }),
          props.address && J.jsx('p', { children: props.address }),
          J.jsx('dl', { children: (props.facts || []).map((fact, index) => J.jsxs('div', {
            children: [J.jsx('dt', { children: fact.label }), J.jsx('dd', { children: fact.value })]
          }, index)) }),
          props.menuNote && J.jsx('p', { children: props.menuNote }),
          links.length > 0 && J.jsxs('nav', { 'aria-label': 'Offizielle Karten', children: [
            J.jsx('h3', { children: 'Speise- & Getränkekarten' }),
            ...links.map((link, index) => J.jsx('a', {
              href: safeLink(link.url), target: '_blank', rel: 'noopener noreferrer',
              children: `${link.label || 'Originalkarte'} öffnen ↗`
            }, index))
          ] }),
          !links.length && J.jsx('p', { children: 'Keine offizielle Karte im Guide hinterlegt.' }),
          safeLink(props.sourceUrl || props.primaryHref) && J.jsx('a', {
            href: safeLink(props.sourceUrl || props.primaryHref), target: '_blank',
            rel: 'noopener noreferrer', children: 'Offizielle Quelle öffnen ↗'
          }),
          J.jsx('button', { type: 'button', onClick: props.onClose, children: 'Zurück zur Auswahl' })
        ]
      })
    });
  }
  return class DetailBoundary extends React.Component {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(error) { console.error('Guide detail view failed:', error); }
    componentDidUpdate(previous) {
      if (previous.title !== this.props.title && this.state.failed) this.setState({ failed: false });
    }
    render() { return J.jsx(this.state.failed ? Recovery : Detail, this.props); }
  };
}
