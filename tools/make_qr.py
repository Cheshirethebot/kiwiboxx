#!/usr/bin/env python3
"""Make print-ready QR codes for the Date Night Ideas book.

    pip install "qrcode[pil]"
    python3 tools/make_qr.py 1 60              # ideas 1..60
    python3 tools/make_qr.py 1 60 --prefix dn  # same (default prefix)

Codes point to the existing page folders public/<prefix>/<n>-<code>/ (see tools/new_idea.py).
Writes qr-out/<prefix>-<n>.svg (vector, for print) and .png (~1200 px, for previews),
plus qr-out/urls.csv. Error correction M by default (--ecc H for codes under a scratch-off layer), 4-module quiet zone (required by scanners).
The URLs are permanent once printed: see README.md.
"""
import argparse, csv, os, re
import qrcode
import qrcode.image.svg

BASE = "https://thekiwiboxx.com"
GO = "https://go.thekiwiboxx.com"  # printed codes use the short link, see qr/README.md
DN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("first", type=int)
    ap.add_argument("last", type=int)
    ap.add_argument("--prefix", default="dn")
    ap.add_argument("--out", default="qr-out")
    ap.add_argument("--upper", action="store_true",
                    help="encode the URL in capitals (compact QR mode, bigger dots; the short links ignore case)")
    ap.add_argument("--ecc", default="M", choices="LMQH",
                    help="error correction; use H for codes printed under a scratch-off layer")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    rows = []
    folders = {}
    for d in os.listdir(os.path.join(DN, a.prefix)):
        m = re.fullmatch(r"(\d+)-[a-z0-9]+", d)
        if m and os.path.isfile(os.path.join(DN, a.prefix, d, "index.html")):
            folders[int(m.group(1))] = d
    with open(os.path.join(DN, "..", "qr", "redirects.csv"), newline="") as f:
        short = {r["code"].strip().lower() for r in csv.DictReader(f)}
    for n in range(a.first, a.last + 1):
        if n not in folders:
            print(f"skip {n}: no page public/{a.prefix}/{n}-<code>/ yet (make it with tools/new_idea.py {n})")
            continue
        code = folders[n]
        if code.lower() not in short:
            print(f"skip {n}: add  {code},/{a.prefix}/{code}/  to qr/redirects.csv first (printed codes must redirect)")
            continue
        url = f"{GO}/{code}"
        if a.upper: url = url.upper()
        name = f"{a.prefix}-{n}"
        qr = qrcode.QRCode(error_correction=getattr(qrcode.constants, "ERROR_CORRECT_" + a.ecc), border=4, box_size=10)
        qr.add_data(url)
        qr.make(fit=True)
        qr.make_image(image_factory=qrcode.image.svg.SvgPathImage).save(os.path.join(a.out, name + ".svg"))
        # PNG ~1200 px with whole pixels per module (no resampling, so every module stays square and sharp)
        qr.box_size = max(1, 1200 // (qr.modules_count + 2 * qr.border))
        qr.make_image(fill_color="black", back_color="white").save(os.path.join(a.out, name + ".png"))
        rows.append((n, url, name + ".svg"))
    with open(os.path.join(a.out, "urls.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(["idea", "url", "file"]); w.writerows(rows)
    print(f"{len(rows)} QR codes in {a.out}/")

if __name__ == "__main__":
    main()
