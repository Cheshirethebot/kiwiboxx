#!/usr/bin/env python3
"""Write api/dates.json: the list of date pages the accounts service accepts (number, address, title, photo, language).
English pages (public/dn, thekiwiboxx.com) and German pages (public/de/dn, served at kiwiboxx.de/dn/) both count.

    python3 tools/make_dates_manifest.py

Run it after adding a date page (tools/new_idea.py), then redeploy the service. The service only saves
dates that are in this list, so nobody can store made-up addresses."""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
out = []
for lang, DN in (("en", os.path.join(ROOT, "public", "dn")), ("de", os.path.join(ROOT, "public", "de", "dn"))):
  if not os.path.isdir(DN):
    continue
  for d in os.listdir(DN):
    m = re.fullmatch(r"(\d+)-([a-z0-9]+)", d)
    if not m:
        continue
    s = open(os.path.join(DN, d, "index.html"), encoding="utf-8").read()
    t = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
    p = re.search(r"/assets/img/dn/(photo-[a-z0-9-]+\.webp)", s)
    out.append({"n": int(m.group(1)), "path": f"/dn/{d}/", "lang": lang,
                "title": html.unescape(re.sub(r"<[^>]+>", "", t.group(1))).strip() if t else f"Date {m.group(1)}",
                "photo": f"/assets/img/dn/{p.group(1)}" if p else None})
assert len({x["path"] for x in out}) == len(out), "two pages share an address"
out.sort(key=lambda x: (x["lang"], x["n"]))
with open(os.path.join(ROOT, "api", "dates.json"), "w", encoding="utf-8") as f:
    json.dump({"total": 52, "dates": out}, f, ensure_ascii=False, indent=1)
print(f"api/dates.json: {len(out)} date pages")
