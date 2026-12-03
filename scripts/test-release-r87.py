#!/usr/bin/env python3
"""Dependency-free regression checks for the static release."""
from pathlib import Path
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
manifest = json.loads((ROOT / "data/release.json").read_text())
modules = manifest["moduleGraph"]
checks = 0


def check(condition, message):
    global checks
    assert condition, message
    checks += 1


check(manifest["serviceWorker"] == "v92", "Manifest service worker")
sw = (ROOT / "sw.js").read_text()
check("v92-shell" in sw and "v92-data" in sw, "Cache invalidation")
bar_styles = (ASSETS / "guide-system-r87.css").read_text()
bar_styles = bar_styles[bar_styles.index("/* Bar icons: user's HSV glass reference"):]
check("rgba(20, 190, 245, .96)" in bar_styles and "blur(18px)" in bar_styles,
      "Bar icons use supplied blue glass gradient and blur")
check(all(selector in bar_styles for selector in
          (".topbar-actions .icon-button", ".info-bar .info-bar-icon",
           ".bottom-nav .bottom-link > svg", ".app-footer p > svg")),
      "Glass treatment scoped to top, bottom and info bar icons")
check('html[data-theme="dark"] body' in bar_styles and
      "outline: 3px solid var(--guide-focus)" in bar_styles,
      "Bar glass supports dark theme and visible keyboard focus")
check(re.search(r'\.info-bar \.info-bar-copy p \{[^}]*font-size: 16px !important;', bar_styles),
      "Info strip body text enlarged to 16px including compact strips")
check(re.search(r'\.info-bar \.info-bar-copy strong \{[^}]*font-size: 18px !important;', bar_styles),
      "Info strip heading enlarged to 18px")
check("overflow-wrap: anywhere" in bar_styles and "min-height: 44px" in bar_styles,
      "Bar copy wraps and interactive controls retain touch targets")
map_controls = (ASSETS / "guide-mobile-map-controls-r105.css").read_text()
check('@media (min-width: 761px)' in map_controls and
      'inset: 12px 12px auto auto !important' in map_controls,
      "Desktop/tablet map actions at top right")
check('width: 44px !important' in map_controls and 'height: 44px !important' in map_controls,
      "Compact desktop map actions retain touch targets")
check('html[data-theme="dark"] body .map-engine-controls' in map_controls and
      '--map-control-surface: #18263b' in map_controls and
      'color: var(--map-control-ink) !important' in map_controls,
      "Map action surfaces and icons follow explicit theme")
check('button:focus-visible' in map_controls and 'outline: 3px solid' in map_controls,
      "Map action keyboard focus remains visible")
check('inset: auto 10px 30px auto !important' in map_controls and
      'flex-direction: row !important' in map_controls and
      'width: 38px !important' in map_controls,
      "Mobile map action placement and sizing unchanged")
icon_motion = (ASSETS / "guide-icons-r101.css").read_text()
check("rotate(" not in icon_motion, "Home and topic icons stay straight during interaction")
for route in ('"/restaurants/"', '"/cafes/"', '"/events/"', '"/reservieren/"', '"/karte/"'):
    check(route in sw, f"Offline app shell: {route}")
entries = set()
for route in ("", "restaurants/", "cafes/", "events/", "reservieren/", "karte/", "404.html"):
    path = ROOT / (route if route.endswith(".html") else route + "index.html")
    html = path.read_text()
    check('rel="icon" href="/favicon-r92.png" type="image/png" sizes="64x64"' in html,
          f"Square borderless favicon on {route}")
    entry = re.search(r'<script(?=[^>]*type="module")[^>]+src="/assets/([^"]+)"', html)[1]
    entries.add(entry)
    check("guide-system-r87.css" in html, f"Styles on {route}")
    check("guide-minimal-r103.css" in html, f"Minimal release styles on {route}")
    check("guide-mobile-topics-r104.css" in html, f"Mobile topic repair on {route}")
    check("guide-mobile-map-controls-r105.css" in html, f"Mobile map controls on {route}")
    check("hsv-corporate-design.css" not in html, f"No competing corporate overrides on {route}")
check(entries == {manifest["assets"]["index-DAZLcMxk.js"]}, "One HTML entry")

react_roots = []
for name in modules:
    path = ASSETS / name
    check(path.is_file(), f"Module exists: {name}")
    text = path.read_text()
    subprocess.run(["node", "--check", str(path)], check=True, capture_output=True)
    checks += 1
    for prefix, ref in re.findall(r"""(\./|/assets/|(?<!/)assets/)([^"'`\s<>]+?\.(?:js|css))""", text):
        check((ASSETS / ref).is_file(), f"{name} dependency: {ref}")
        if ref.endswith(".js"):
            check(ref in modules, f"Unversioned module edge: {name} -> {ref}")
    if "createRoot(document.getElementById" in text:
        react_roots.append(name)
check(react_roots == list(entries), "Only one React root in complete runtime graph")
entry_text = (ASSETS / next(iter(entries))).read_text()
check("subscribeGuideTheme(c)" in entry_text, "System-theme subscription")
check("localStorage.setItem(n0,f)" not in entry_text, "No automatic persistence of system preference")
check("GuideThemePicker" in entry_text and
      "guide-theme-choice" in (ASSETS / "guide-theme-r87.js").read_text(),
      "Branded manual system/light/dark selection")
check('setGuideThemePreference(f==="dark"?"light":"dark")' in entry_text, "Manual toggle persistence")

event_name = next(name for name in modules if name.startswith("guide-events-page-"))
events = (ASSETS / event_name).read_text()
check("const initialLimit = 6;" in events, "Six initial events also on mobile")
check("hsev-category-details" in events and "hsev-category-panel" in events, "Category dropdown")
check("'Weitere Filter'" in events and "className: 'hsev-filter-details'" in events, "Additional filters dropdown")
check("hsevJsx(MinimalEventCard" in events, "Shared compact card used")
for contract in ("hsev-feed-mobile", "children: fetchText", "'aria-busy': !!eventsLoading",
                 "'aria-label': `${label} anzeigen`"):
    check(contract in events, f"Compact event controls: {contract}")
card = (ASSETS / "guide-event-card-built-r87.js").read_text()
for contract in ("onOpenEvent(event)", "onToggleFavorite('event', event.id)", "'aria-pressed': saved",
                 "onError: () => setFailedImage", "image.credit", "event.sourceLabel",
                 "safeEventUrl(event.sourceUrl)", "Preis nicht angegeben", "hsev-price-status",
                 "Beim Veranstalter prüfen", "Details & Tickets"):
    check(contract in card, f"Event card contract: {contract}")
check("loading: 'lazy'" not in card, "Visible card images are eager")
map_name = next(name for name in modules if name.startswith("InteractiveMap-"))
engine = (ASSETS / map_name).read_text()
check("powerPreference:\"low-power\"" in engine, "Mobile low-power context")
check("pixelRatio:Math.min" in engine and "maxCanvasSize:[2048,2048]" in engine, "Bounded mobile framebuffer")
check("new E.AttributionControl" in engine, "Map attribution restored")
check("Karte erneut laden" in engine, "Map retry retained")
check("Standortfreigabe" in engine, "Location consent retained")
check("hsv-guide-favorites-v1" in entry_text, "Existing local favourites retained")
check('className:"seasonal-hat"' in entry_text, "Christmas hat retained")
check('Q?"Offline · Basiskarte nicht verfügbar, Ortsliste bleibt nutzbar"' in entry_text,
      "Map-specific offline fallback")
detail = (ASSETS / next(name for name in modules if name.startswith("PlaceDetail-"))).read_text()
check("Nach unten wischen für weitere Infos" in detail, "Menu label")
css = (ASSETS / "guide-system-r87.css").read_text()
event_container = re.search(r"html body \.hsev-page\[data-event-theme\]\s*\{([^}]+)\}", css)
check(event_container is not None, "Scoped transparent event container")
for declaration in ("background: transparent !important", "border: 0 !important",
                    "border-radius: 0 !important", "box-shadow: none !important"):
    check(declaration in event_container[1], f"Unboxed events: {declaration}")
for contract in (".hsev-mode-button > span { display: none; }",
                 "grid-template-columns: minmax(0, 1fr);", "flex: 0 0 56px;"):
    check(contract in css, f"Mobile events: {contract}")
map_controls_css = (ASSETS / "guide-map-compact-20261201-r65.css").read_text()
check(".atlas-chip > :is(span, small)" in map_controls_css and "clip-path: inset(50%)" in map_controls_css,
      "Map icon filters keep accessible labels and counts")
for contract in ("repeat(2, minmax(0, 1fr))", "@media (max-width: 799px)",
                 "prefers-reduced-motion", "--guide-target: 44px", "--guide-muted:",
                 ".hsev-card-minimal", ".home-recommendation"):
    check(contract in css, f"Layout contract: {contract}")
minimal_css = (ASSETS / "guide-minimal-r103.css").read_text()
for contract in (".hsev-price-status", ".hsev-price-needs-check", "nth-child(n + 4)",
                 ".hsev-card-details", "@media (max-width: 640px)"):
    check(contract in minimal_css, f"Minimal layout contract: {contract}")
check('store(SHELL_CACHE, path, response.clone())' in sw, "Navigation cached by route")
check('caches.match(request, { ignoreSearch: true })' in sw, "Offline route fallback")
mobile_topics = (ASSETS / "guide-mobile-topics-r104.css").read_text()
for contract in ("display: flex !important", "padding: 112px 12px 12px !important",
                 "inset: 12px 12px auto auto !important",
                 "z-index: 4 !important", "@media (max-width: 380px)"):
    check(contract in mobile_topics, f"Mobile topic contract: {contract}")
mobile_map = (ASSETS / "guide-mobile-map-controls-r105.css").read_text()
for contract in (".map-engine-controls", "inset: auto 10px 30px auto !important",
                 "flex-direction: row !important", "width: 40px !important",
                 "@media (max-width: 380px)"):
    check(contract in mobile_map, f"Mobile map controls contract: {contract}")

# Execute the actual theme module with blocked and normal storage and media changes.
theme_tests = r"""
const fs = require('fs'), vm = require('vm'), assert = require('assert');
let store = {}, blocked = false, mediaDark = false, mediaSync;
const listeners = new Map();
const context = {
  localStorage: {
    getItem: k => { if(blocked) throw Error('blocked'); return store[k] || null; },
    setItem: (k,v) => { if(blocked) throw Error('blocked'); store[k]=v; },
    removeItem: k => { if(blocked) throw Error('blocked'); delete store[k]; }
  },
  window: {
    matchMedia: () => ({ get matches(){return mediaDark},
      addEventListener: (_,fn) => mediaSync=fn, removeEventListener:()=>{} }),
    addEventListener: (k,fn) => listeners.set(k,fn),
    removeEventListener: k => listeners.delete(k),
    dispatchEvent: e => listeners.get(e.type)?.(e)
  },
  Event: class { constructor(type){this.type=type} },
  document: { documentElement: {dataset:{},style:{},classList:{toggle(){}}} }
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8').replace(/export /g,''),context);
assert.equal(vm.runInContext('readThemePreference()',context),'system');
let current; context.update = v => current=v;
vm.runInContext('subscribeGuideTheme(update)',context);
assert.equal(current,'light');
mediaDark = true; mediaSync(); assert.equal(current,'dark');
vm.runInContext('setGuideThemePreference("light")',context);
assert.equal(current,'light'); mediaSync(); assert.equal(current,'light');
vm.runInContext('setGuideThemePreference("system")',context);
assert.equal(current,'dark'); assert.equal(store['hsv-player-hub-theme'],undefined);
blocked = true; vm.runInContext('setGuideThemePreference("light")',context);
assert.equal(current,'light');
console.log('Theme runtime: system, manual override, reset and blocked storage passed');
"""
subprocess.run(["node", "-e", theme_tests, str(ASSETS / "guide-theme-r87.js")], check=True)
checks += 8
print(f"{checks} static/runtime checks passed; {len(modules)} JavaScript modules parsed.")
print("Not a physical-device or full browser/WebGL acceptance test.")
