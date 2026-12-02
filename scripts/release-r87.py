#!/usr/bin/env python3
"""Reproducible, assertion-guarded migration of the supplied static React export.

No source build exists in this repository. Original release assets stay immutable.
All reachable JS gets one new address and all React bridges resolve to one entry.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
ENTRY = "index-DAZLcMxk-20261202-r83.js"
NEW_ENTRY = "index-DAZLcMxk-guide-r87.js"
REF = re.compile(r"""(?P<prefix>\./|/assets/|(?<!/)assets/)(?P<name>[^"'`\s<>]+?\.(?:js|css))""")
ALIASES = {
    "index-DAZLcMxk-20261202-r86.js": ENTRY,
    "InteractiveMap-Prb33iW8-20261202-r79.js": "InteractiveMap-Prb33iW8-20261202-r86.js",
    "InteractiveMap-Prb33iW8-20261202-r83.js": "InteractiveMap-Prb33iW8-20261202-r86.js",
    "maplibre-gl-DmjOsv8O-20261202-r79.js": "maplibre-gl-DmjOsv8O-20261202-r83.js",
    "PlaceDetail-DKu90Hmb-20261202-r79.js": "PlaceDetail-DKu90Hmb-20261202-r86.js",
}


def canonical(name):
    if name.startswith("core-DAZLcMxk-") and name.endswith(".js"):
        return "core-DAZLcMxk-20261202-r83.js"
    return ALIASES.get(name, name)


def renamed(name):
    if name == ENTRY:
        return NEW_ENTRY
    if name == "guide-event-card-r87.js":
        return "guide-event-card-built-r87.js"
    if name.endswith("-r87.js") or name.endswith("-r87.css"):
        return name
    return name.removesuffix(".js") + "-guide-r87.js"


def replace_once(text, before, after):
    assert text.count(before) == 1, f"Expected one migration anchor: {before[:90]}"
    return text.replace(before, after, 1)


def transform(name, text):
    if name == ENTRY:
        text = 'import {readGuideTheme,readThemePreference,setGuideThemePreference,subscribeGuideTheme} from "./guide-theme-r87.js";\n' + text
        before = 'function Ow(){try{const saved=localStorage.getItem(n0);if(saved==="light"||saved==="dark")return saved}catch{}return window.matchMedia?.("(prefers-color-scheme: dark)").matches?"dark":"light"}'
        text = replace_once(text, before, 'function Ow(){return readGuideTheme()}')
        text = replace_once(text, 'try{localStorage.setItem(n0,f)}catch{}', '')
        text = replace_once(text, 'defaultTheme:"light",children:o.jsx(Ab,',
                            'defaultTheme:readGuideTheme(),children:o.jsx(Ab,')
        text = replace_once(text, 'function Uw(){const[i,u]=l1(),',
                            'function Uw(){_.useEffect(()=>subscribeGuideTheme(c),[]);const[i,u]=l1(),')
        text = replace_once(text, 'onToggleTheme:()=>c(current=>current==="dark"?"light":"dark")',
                            'onToggleTheme:()=>setGuideThemePreference(f==="dark"?"light":"dark")')
        anchor = 'o.jsxs("div",{"data-loc":"client/src/components/guide/AppShell.tsx:115"'
        theme = '''o.jsxs("div",{className:"settings-section guide-theme-settings",children:[
o.jsx("label",{htmlFor:"guide-theme-choice",children:"Darstellung"}),
o.jsx("select",{id:"guide-theme-choice",value:readThemePreference(),
onChange:event=>{setGuideThemePreference(event.target.value);E(!1)},
children:[["system","Geräteeinstellung"],["light","Hell"],["dark","Dunkel"]].map(([value,label])=>o.jsx("option",{value,children:label},value))})]}),'''
        text = replace_once(text, anchor, theme + anchor)
    if name == "guide-events-page-20261202-r79.js":
        text = 'import {MinimalEventCard} from "./guide-event-card-r87.js";\n' + text
        text = replace_once(text, "const initialLimit = smartphone ? 4 : 6;", "const initialLimit = 6;")
        start = text.index("      hsevJsx('div', {\n        className: 'hsev-categories'")
        end = text.index("      hsevJsxs('div', {\n        className: 'hsev-toolbar'", start)
        text = text[:start] + """      hsevJsx('div', {
        className: 'hsev-categories',
        children: hsevJsxs('details', {
          className: 'hsev-category-details',
          onKeyDown: event => {
            if (event.key === 'Escape') {
              event.currentTarget.open = false;
              event.currentTarget.querySelector('summary')?.focus();
            }
          },
          children: [
            hsevJsx('summary', { children: filters.category
              ? `Kategorie: ${categoryLabel(filters.category)}` : 'Kategorien auswählen' }),
            hsevJsx('div', {
              className: 'hsev-category-panel', role: 'group', 'aria-label': 'Eventkategorie',
              children: EVENT_CATEGORIES.map(category => hsevJsx('button', {
                type: 'button', className: 'hsev-category-chip',
                'aria-pressed': filters.category === category.key,
                onClick: () => updateFilter('category', filters.category === category.key ? '' : category.key),
                children: category.label
              }, category.key))
            })
          ]
        })
      }),
""" + text[end:]
        text = replace_once(text, "'filter', size: 17 }), 'Filter',", "'filter', size: 17 }), 'Weitere Filter',")
        text = replace_once(text, 'in den Kategorie-Chips', 'im Kategorien-Dropdown')
        text = replace_once(text, "hsevJsx(HsevEventCard, {", "hsevJsx(MinimalEventCard, {")
        text = replace_once(text,
                            "event, saved: savedIds.has(String(event.id)), today, onOpenEvent, onToggleFavorite",
                            "event, saved: savedIds.has(String(event.id)), today, onOpenEvent, onToggleFavorite,\n              Icon: HsevIcon, priceText: hsevPriceText, displayDate: hsevDisplayDate")
    if name == "InteractiveMap-Prb33iW8-20261202-r86.js":
        # Avoid allocating oversized retina framebuffers on iOS/Android.
        text = replace_once(text, "container:R.current,style:L,",
                            'container:R.current,style:L,pixelRatio:Math.min(window.devicePixelRatio||1,1.5),maxCanvasSize:[2048,2048],canvasContextAttributes:{antialias:!1,preserveDrawingBuffer:!1,powerPreference:"low-power",failIfMajorPerformanceCaveat:!1},')
        text = replace_once(text, 'ee.forEach((S,K)=>i.addImage',
                            'i.addControl(new E.AttributionControl({compact:!0}),"bottom-right");ee.forEach((S,K)=>i.addImage')
        text = replace_once(text, 's=new ResizeObserver(()=>i.resize())',
                            's=new ResizeObserver(()=>{if(!n&&k.current===i)i.resize()})')
        text = replace_once(text, "i.scrollZoom.disable(),",
                            'i.scrollZoom.disable(),i.touchZoomRotate.enable(),requestAnimationFrame(()=>{if(!n)i.resize()}),')
    if name.startswith("PlaceDetail-"):
        text = text.replace("Nach unten wischen für weitere Gerichte", "Nach unten wischen für weitere Infos")
    return text


def main():
    queue = [ENTRY, "guide-event-card-r87.js", "guide-theme-r87.js"]
    texts = {}
    while queue:
        name = canonical(queue.pop())
        if name in texts or not name.endswith(".js"):
            continue
        path = ASSETS / name
        assert path.is_file(), f"Missing source asset: {name}"
        text = transform(name, path.read_text())
        texts[name] = text
        queue.extend(canonical(m["name"]) for m in REF.finditer(text))
    destinations = {}
    for name in texts:
        target = renamed(name)
        assert target not in destinations or destinations[target] == name, f"Name collision: {target}"
        destinations[target] = name
    mapping = {name: renamed(name) for name in texts}
    for name, text in texts.items():
        def rewrite(match):
            old = canonical(match["name"])
            return match["prefix"] + mapping.get(old, old)
        result = REF.sub(rewrite, text)
        (ASSETS / mapping[name]).write_text(result)
    html_paths = [ROOT / "index.html", ROOT / "404.html"] + [
        ROOT / section / "index.html" for section in
        ("restaurants", "cafes", "events", "reservieren", "karte")
    ]
    for path in html_paths:
        html = path.read_text()
        html = re.sub(r'/assets/index-DAZLcMxk-[^"]+\.js', f"/assets/{NEW_ENTRY}", html)
        html = html.replace("/assets/hsv-corporate-design.css", "/assets/guide-system-r87.css")
        path.write_text(html)
    sw = (ROOT / "sw.js").read_text()
    sw = re.sub(r"v\d+-(shell|images|data)", r"v60-\1", sw)
    (ROOT / "sw.js").write_text(sw)
    manifest = json.loads((ROOT / "data/release.json").read_text())
    manifest.update(release="guide-r87", serviceWorker="v60")
    manifest["assets"] = {
        key: mapping.get(canonical(value), value) for key, value in manifest["assets"].items()
    }
    manifest["assets"].pop("hsv-corporate-design.css", None)
    manifest["assets"]["guide-system.css"] = "guide-system-r87.css"
    manifest["moduleGraph"] = sorted(mapping.values())
    (ROOT / "data/release.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Release r87: {len(texts)} JS modules, one React entry, seven HTML routes, SW v60.")


if __name__ == "__main__":
    main()
