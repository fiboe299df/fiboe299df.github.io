#!/usr/bin/env python3
"""Refresh the existing authorised public feed; no new provider or DB writes."""
import datetime
import json
import re
import urllib.request
from pathlib import Path

source = (Path(__file__).resolve().parents[1] / "assets/guide-supabase-events-20261201-r65.js").read_text()
url = re.search(r"SUPABASE_URL = '([^']+)'", source)[1] + "/functions/v1/hsv-event-feed"
key = re.search(r"SUPABASE_PUBLISHABLE_KEY = '([^']+)'", source)[1]
request = urllib.request.Request(url, headers={"apikey": key, "Accept": "application/json"})
with urllib.request.urlopen(request, timeout=90) as response:
    data = json.load(response)
assert isinstance(data.get("events"), list), "Feed has no event array"
assert data.get("updatedAt") and data.get("coverage"), "Feed metadata missing"
print(json.dumps({
    "checkedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "sourceUpdatedAt": data["updatedAt"],
    "events": len(data["events"]),
    "stale": data.get("stale", False),
    "error": data.get("error"),
}, ensure_ascii=False))
if data.get("stale") or data.get("error"):
    raise SystemExit("Feed reports stale/error state; existing client fallback remains.")
