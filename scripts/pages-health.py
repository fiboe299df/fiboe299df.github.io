#!/usr/bin/env python3
"""Read-only daily live checks and weekly official link checks. No dependencies."""
import argparse
import concurrent.futures
import datetime as dt
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

SITE = "https://hsv-guide.github.io"
EVENT_SOURCE = "https://hamburgwhl.infomaxnet.de/veranstaltungsausgabe.html"
EVENT_FEED = "https://gtfkvsbtmtboakvuwfpa.supabase.co/functions/v1/hsv-event-feed"
EVENT_PUBLISHABLE_KEY = "sb_publishable_u932IPfRqbeILSHTmEE0Cg_F8Vi-16I"
HEADERS = {"User-Agent": "HSV-Guide-Source-Health/1.0 (+https://hsv-guide.github.io/)", "Accept-Encoding": "identity"}


def request(url, method="GET", limit=4_000_000, cors=False, extra_headers=None, timeout=18):
    headers = dict(HEADERS)
    headers.update(extra_headers or {})
    if cors:
        headers["Origin"] = SITE
    req = urllib.request.Request(url, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            return response.status, response.geturl(), dict(response.headers), response.read(limit).decode("utf-8", "replace") if method != "HEAD" else ""
    except urllib.error.HTTPError as error:
        return error.code, error.geturl(), dict(error.headers), ""


def check_link(entry):
    url = entry["url"]
    try:
        status, final, headers, body = request(url, "HEAD")
        if status in (400, 404, 405, 501):
            status, final, headers, body = request(url, "GET", limit=2048)
        if status >= 500:
            time.sleep(0.6)
            status, final, headers, body = request(url, "GET", limit=2048)
        state = "blocked" if status in (401, 403, 429) else "ok" if 200 <= status < 400 else "broken"
        return {**entry, "status": status, "finalUrl": final, "state": state}
    except Exception as error:
        return {**entry, "status": None, "state": "network", "note": str(error)}


def live_health(base):
    results = []
    expected_sw = json.loads(Path("data/release.json").read_text()).get("serviceWorker")
    def verify(url, expected=None, cors=False, validate=None):
        try:
            status, final, headers, body = request(url, cors=cors)
            if status != 200:
                raise ValueError(f"HTTP {status}")
            content_type = next((value for key, value in headers.items() if key.lower() == "content-type"), "")
            if expected and expected not in content_type:
                raise ValueError("Unexpected Content-Type: " + content_type)
            if cors:
                allow = next((v for k, v in headers.items() if k.lower() == "access-control-allow-origin"), "")
                if allow not in ("*", SITE):
                    raise ValueError("CORS missing for live guide origin")
            if validate:
                validate(body)
            results.append({"url": url, "status": status, "state": "ok"})
            return final, body
        except Exception as error:
            results.append({"url": url, "state": "broken", "note": str(error)})
            return None, None

    final, shell = verify(base + "/", "text/html", validate=lambda body: None if 'id="root"' in body else (_ for _ in ()).throw(ValueError("SPA root missing")))
    for route in ("restaurants", "cafes", "events", "reservieren", "karte"):
        verify(base + "/" + route + "/", "text/html")
    verify(base + "/404.html", "text/html")
    def check_routes(body):
        actual = {r["path"] for r in json.loads(body)["routes"]}
        if not {"/", "/restaurants", "/cafes", "/events", "/reservieren", "/karte"}.issubset(actual):
            raise ValueError("Required route missing")
    verify(base + "/manus-routes.json", validate=check_routes)
    def check_districts(body):
        collection = json.loads(body)
        features = collection.get("features", [])
        names = {f.get("properties", {}).get("name") for f in features}
        if collection.get("type") != "FeatureCollection" or len(names) < 100:
            raise ValueError("Official district polygons missing")
        if not {"Sternschanze", "St. Pauli"}.issubset(names):
            raise ValueError("Required named districts missing")
        if any(f.get("geometry", {}).get("type") not in ("Polygon", "MultiPolygon") for f in features):
            raise ValueError("Invalid district geometry")
    verify(base + "/data/hamburg-districts.geojson", validate=check_districts)
    verify(base + "/sw.js", validate=lambda body: None if expected_sw and f"{expected_sw}-shell" in body else (_ for _ in ()).throw(ValueError("Unexpected service worker version")))

    def check_event_feed(body):
        payload = json.loads(body)
        events = payload.get("events")
        updated_at = payload.get("updatedAt")
        coverage = payload.get("coverage") or {}
        if not isinstance(events, list) or not events:
            raise ValueError("Central event feed has no event snapshot")
        if not isinstance(updated_at, str):
            raise ValueError("Central event feed has no update timestamp")
        updated = dt.datetime.fromisoformat(updated_at.replace("Z", "+00:00"))
        age = dt.datetime.now(dt.timezone.utc) - updated.astimezone(dt.timezone.utc)
        if age > dt.timedelta(minutes=90):
            raise ValueError(f"Central event feed is stale by {int(age.total_seconds() // 60)} minutes")
        requested = coverage.get("requestedDates")
        complete = coverage.get("completeDates")
        missing = coverage.get("missingDates")
        if not isinstance(requested, list) or len(requested) != 7:
            raise ValueError("Central event feed does not cover seven requested days")
        if not isinstance(complete, list) or not isinstance(missing, list) or missing:
            raise ValueError("Central event feed coverage is incomplete")
        if payload.get("stale") is True or payload.get("error"):
            raise ValueError("Central event feed reports stale or failed data")

    try:
        status, final, headers, body = request(
            EVENT_FEED,
            cors=True,
            extra_headers={"apikey": EVENT_PUBLISHABLE_KEY, "Cache-Control": "no-cache"},
            timeout=50,
        )
        if status != 200:
            raise ValueError(f"HTTP {status}")
        allow = next((v for k, v in headers.items() if k.lower() == "access-control-allow-origin"), "")
        if allow not in ("*", SITE):
            raise ValueError("CORS missing for central event feed")
        check_event_feed(body)
        feed = json.loads(body)
        results.append({"url": EVENT_FEED, "status": status, "state": "ok", "note": f"{len(feed['events'])} events; updated {feed['updatedAt']}"})
    except Exception as error:
        results.append({"url": EVENT_FEED, "state": "broken", "note": str(error)})
    if shell:
        paths = sorted(set(re.findall(r'(?:src|href)="(/assets/[^" ]+\.(?:js|css))"', shell)))
        if not paths:
            results.append({"url": base + "/", "state": "broken", "note": "No hashed shell assets"})
        for path in paths:
            verify(base + path)
    runtime_assets = sorted({path for pattern in ("MapPage-*.js", "MapPage-*.css", "InteractiveMap-*.css", "maplibre-gl-*.js") for path in Path("assets").glob(pattern)})
    if not any("csp-worker" in path.name for path in runtime_assets):
        results.append({"url": base + "/assets/", "state": "broken", "note": "Local deployment manifest has no MapLibre CSP worker"})
    for path in runtime_assets:
        verify(base + "/" + path.as_posix())
    # Source redirects dynamically to the public widget; never persist an old token.
    widget_url, widget_body = verify(EVENT_SOURCE, "text/html", cors=True)
    if widget_url:
        widget = urllib.parse.urlsplit(widget_url)
        token = urllib.parse.parse_qs(widget.query).get("widgetToken", [None])[0]
        if widget.netloc != "hamburgwhl.infomaxnet.de" or not token:
            results.append({"url": EVENT_SOURCE, "state": "broken", "note": "Widget discovery changed"})
        else:
            widget_base = urllib.parse.urlunsplit((widget.scheme, widget.netloc, widget.path.rstrip("/") + "/", "", ""))
            today = dt.datetime.now(ZoneInfo("Europe/Berlin")).date()
            for delta in range(7):
                date = (today + dt.timedelta(days=delta)).isoformat()
                params = {"widgetToken": token, "form": "search", "searchType": "search", "date": json.dumps({"start": date, "end": date}, separators=(",", ":")), "dateFrom": date, "dateTo": date, "timeFrom": "0"}
                calendar_url = widget_base + "?" + urllib.parse.urlencode(params)
                _, calendar = verify(calendar_url, "text/html", cors=True)
                if not calendar:
                    continue
                id_groups = re.findall(r'data-idents=["\']([^"\']*)', calendar)
                ids = list(dict.fromkeys(x.strip() for group in id_groups for x in html.unescape(group).split(",") if x.strip().startswith("eventdate_")))
                if not id_groups:
                    results.append({"url": calendar_url, "state": "broken", "note": f"Calendar markup changed for {date}"})
                    continue
                if not ids:
                    results.append({"url": calendar_url, "state": "ok", "note": f"Readable source calendar has no event identifiers for {date}"})
                    continue
                item_params = [("widgetToken", token), ("outputType", "itemsPage"), ("layout", "listitem"), ("showDate", "1")] + [("object[]", x) for x in ids[:6]]
                items_url = widget_base + "de/action/items?" + urllib.parse.urlencode(item_params)
                verify(items_url, "text/html", cors=True, validate=lambda body: None if "-IMXEVNT-listElement" in body and "data-ident" in body else (_ for _ in ()).throw(ValueError("Event item markup changed")))
    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("health", "links"), default="health")
    parser.add_argument("--base", default=SITE)
    parser.add_argument("--manifest", default="data/source-links.json")
    parser.add_argument("--output", default="health-results.json")
    args = parser.parse_args()
    if args.mode == "links":
        entries = json.loads(Path(args.manifest).read_text())["links"]
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            results = list(pool.map(check_link, entries))
    else:
        results = live_health(args.base.rstrip("/"))
    failed = [r for r in results if r["state"] in ("broken", "network")]
    blocked = [r for r in results if r["state"] == "blocked"]
    payload = {"checkedAt": dt.datetime.now(dt.timezone.utc).isoformat(), "mode": args.mode, "failed": len(failed), "blocked": len(blocked), "results": results}
    Path(args.output).write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    for result in results:
        print(f"{result['state']}: {result['url']}" + (" — " + result.get("note", "") if result.get("note") else ""), flush=True)
    summary = f"{len(results) - len(failed) - len(blocked)} reachable; {len(blocked)} blocked by access/bot protection; {len(failed)} failures."
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as out:
            out.write("## Guide check\n\n" + summary + "\n\n")
            for result in failed + blocked:
                out.write(f"- {result['state']}: {result['url']} {result.get('note', '')}\n")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
