#!/usr/bin/env python3
"""Build the two home pages from one layout: public/index.html (US, thekiwiboxx.com) and
public/de/index.html (Germany, kiwiboxx.de). Edit the copy below, then run: python3 tools/build_home.py"""
import html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / "public"
AMZ_US = "https://www.amazon.com/Date-Night-Scratch-Off-Cards/dp/B0HJ2KBNWK"
AMZ_DE = "https://www.amazon.de/dp/B0HJ2KBNWK"

SUN = ('<svg class="k-sun" viewBox="0 0 100 100" aria-hidden="true"><polygon fill="currentColor" points="'
       + " ".join(f"{50+r*__import__('math').cos(i*3.14159/18):.1f},{50+r*__import__('math').sin(i*3.14159/18):.1f}"
                  for i, r in ((i, 48 if i % 2 == 0 else 34) for i in range(36)))
       + '"/></svg>')

EN = dict(
    lang="en", canonical="https://thekiwiboxx.com/", other_lang="de", other_url="https://kiwiboxx.de/",
    title="Kiwiboxx · Date Night Scratch Cards for Couples",
    desc="Date Night Scratch Cards from Kiwiboxx: 52 scratch-off date ideas for couples, ready to give. Available on Amazon.com.",
    og_img="https://thekiwiboxx.com/assets/img/date-night-scratch-cards-box-en.webp",
    skip="Skip to content", nav_label="Main",
    nav=[("/#products", "Shop"), ("/#dnsc", "Date Night Cards"), ("/#how", "How it works"), ("/#faq", "FAQ"), ("#contact", "Contact")],
    shop_long="Shop on Amazon", amz=AMZ_US, amz_short="Amazon.com",
    t1="Fabulous", t2="ideas", sub_pre="for the ", sub_u="dearest", sub_post=" ones",
    lead_btn="Shop on Amazon.com", how_btn="How it works", hero_note="52 date ideas · ready to give · on Amazon.com",
    box_img="/assets/img/brand/dnsc-us-hero.webp", box_alt="Date Night Ideas scratch-off cards box with a scratch card and the decider coin", hero_img_w=637, hero_img_h=630,
    spot_eyebrow="Our favorite", spot_h="Date Night Scratch Cards",
    spot_p="52 scratch-off date ideas, one for every week of the year. Pick a card, scratch it off and the evening is planned: no searching, no “what do you want to do?”.",
    stats=[("52", "date ideas"), ("3", "types of dates"), ("4", "hints per card")],
    spot_img="/assets/img/date-night-scratch-cards-box-en.webp", spot_img_alt="Date Night Scratch Cards box, US edition",
    how_eyebrow="How it works", how_h="Scratch. Discover. Go.", how_p="Four easy steps from the box to your next date.",
    steps=[("/assets/img/p/dnsc-aplus-en-2.webp", "Pick a random card", "Flip the decider coin to see who chooses the next date."),
           ("/assets/img/p/dnsc-aplus-en-3.webp", "Scratch it off", "Use the coin to reveal the idea under the golden field."),
           ("/assets/img/p/dnsc-aplus-en-4.webp", "Go on the date", "Cozy nights in, little adventures out: just the two of you."),
           ("/assets/img/p/dnsc-en-3.webp", "Keep the memory", "Scan the card's QR code for extra ideas and save your dates in “Our dates”.")],
    ind_eyebrow="Find the right date", ind_h="The right date for tonight",
    ind_p="Every card shows four hints before you scratch, so you can pick a date that fits your evening.",
    chips=[("Time", "how long it takes"), ("Expenses", "how much it costs"), ("Location", "home or out"), ("Intensity", "how close it gets")],
    types_label="Three kinds of dates:", types=["Quick", "Standard", "Wow"],
    ind_img="/assets/img/p/dnsc-en-4.webp", ind_img_alt="Scratching a date card with the decider coin; four hint icons on the card",
    qr_h="Found a QR code under the scratch field?",
    qr_p="Scan it with your phone camera. Every date has its own page with a fuller plan, questions to talk about and a little task to do together.",
    qr_btn="Date night ideas", qr_link="/dn/", ours_btn="Our dates", ours_link="/our-dates/",
    box_eyebrow="What's in the box", box_h="Ready to give", box_p="Comes in a magnetic gift box, so there's nothing left to wrap.",
    box_list=["52 scratch-off date idea cards", "Decider coin for scratching and choosing who picks", "Magnetic gift box"],
    box2_img="/assets/img/p/dnsc-aplus-en-6.webp", box2_alt="Open magnetic gift box with Date Night cards",
    occ_eyebrow="A gift for two", occ_h="For every “us” moment",
    occ_p="For newly in love, engaged or married: a gift that turns into time together.",
    occ=["Anniversary", "Valentine's Day", "Christmas", "Birthday", "Wedding", "Engagement"],
    occ_img="/assets/img/p/dnsc-en-5.webp", occ_img_alt="Couple taking a selfie together on a date",
    more=dict(eyebrow="Shop", h="Our products", p="Sold and shipped by Amazon.com.", btn="Buy on Amazon", details="Details", items=[
        ("/products/date-night-scratch-cards/", "/assets/img/date-night-scratch-cards-box-en.webp", "For couples", "Date Night Scratch Cards",
         "52 scratch-off date ideas, one for every week of the year.", "https://www.amazon.com/Date-Night-Scratch-Off-Cards/dp/B0HJ2KBNWK")]),
    faq_h="Questions", faq=[
        ("How do the date night scratch off cards work?", "Choose a card, scratch off the hidden activity with the coin and enjoy the date together."),
        ("Can we use the cards at home and outside?", "Yes. The set mixes cozy dates at home with dates outside, from quick ones to “wow” evenings."),
        ("Do they suit couples who have been together a long time?", "Yes. They work for new couples and long-term partners alike: a fun way to break the routine."),
        ("What is the QR code under the scratch field for?", "It opens a page for that date only, with more ideas and a small task. It opens only from its own card, so every date stays a surprise."),
        ("Where can I buy them?", "On Amazon.com. Amazon handles shipping, delivery and returns.")],
    end_h="Your next date is one scratch away", end_p="Date Night Scratch Cards on Amazon.com.", end_btn="Shop on Amazon.com",
    foot_tag="Fabulous ideas for the dearest ones.", contact="Contact", legal="Legal",
    legal_links=[("/imprint/", "Imprint"), ("/privacy/", "Privacy")],
    hero_kiwi_alt="", redirect_script="", hero_box=True,
)

DE = dict(EN)
DE.update(
    lang="de", canonical="https://kiwiboxx.de/", other_lang="en", other_url="https://thekiwiboxx.com/",
    title="Kiwiboxx · Date-Ideen für Paare zum Freirubbeln",
    desc="Date-Ideen für Paare: 52 Rubbelkarten von Kiwiboxx, fertig zum Verschenken. Dazu Kamasutra-Rubbelkarten, BierEins und Geschenkbeutel. Bei Amazon.de.",
    og_img="https://kiwiboxx.de/assets/img/date-night-scratch-cards-box-de.webp",
    skip="Zum Inhalt", nav_label="Hauptmenü",
    nav=[("/#dnsc", "Date-Ideen"), ("/#how", "So geht's"), ("/#products", "Produkte"), ("/#faq", "FAQ"), ("#contact", "Kontakt")],
    shop_long="Bei Amazon kaufen", amz=AMZ_DE, amz_short="Amazon.de",
    t1="Mach die", t2="Box auf.", sub_pre="Geschenke, die ", sub_u="Gefühle", sub_post=" auspacken.",
    hero_box=False, unbox=True,
    lead_btn="Bei Amazon.de kaufen", how_btn="", hero_note="", products_btn="Zu den Produkten ↓",
    box_img="/assets/img/date-night-scratch-cards-box-de.webp", box_alt="Rubbelkarten-Box „Date-Ideen für Paare“, deutsche Ausgabe",
    spot_eyebrow="Unser Liebling", spot_h="Date-Ideen für Paare",
    spot_p="52 Date-Ideen zum Freirubbeln – eine für jede Woche des Jahres. Karte ziehen, freirubbeln, und der Abend steht: kein Suchen, kein „Was machen wir heute?“.",
    stats=[("52", "Date-Ideen"), ("3", "Arten von Dates"), ("4", "Hinweise pro Karte")],
    spot_img="/assets/img/date-night-scratch-cards-box-de-cutout-2.webp", spot_iw=735, spot_ih=737, spot_img_alt="Rubbelkarten-Box „Date-Ideen für Paare“ mit Glücksmünze, deutsche Ausgabe",
    how_eyebrow="So geht's", how_h="Rubbeln. Entdecken. Losziehen.", how_p="In vier Schritten von der Box zu eurem nächsten Date.",
    steps=[("/assets/img/p/dnsc-aplus-de-1.webp", "Zieht eine Karte", "Die Glücksmünze entscheidet, wer das nächste Date auswählt."),
           ("/assets/img/p/dnsc-aplus-de-2.webp", "Rubbelt sie frei", "Mit der Münze kommt die Idee unter dem goldenen Feld zum Vorschein."),
           ("/assets/img/p/dnsc-aplus-de-3.webp", "Erlebt euer Date", "Gemütlich zu Hause oder kleine Abenteuer draußen – nur ihr zwei."),
           ("/assets/img/p/dnsc-aplus-de-5.webp", "Haltet es fest", "Scannt den QR-Code der Karte für mehr Ideen und speichert eure Dates in „Unsere Dates“.")],
    ind_eyebrow="Das passende Date", ind_h="Das richtige Date für heute",
    ind_p="Jede Karte zeigt vor dem Rubbeln vier Hinweise – so findet ihr ein Date, das zu eurem Abend passt.",
    chips=[("Dauer", "wie lange es dauert"), ("Budget", "was es kostet"), ("Ort", "zu Hause oder draußen"), ("Nähe-Level", "wie nah es wird")],
    types_label="Drei Arten von Dates:", types=["Quick", "Standard", "Wow"],
    ind_img="/assets/img/p/dnsc-de-4.webp", ind_img_alt="Date-Karte wird mit der Glücksmünze freigerubbelt; vier Hinweis-Symbole auf der Karte",
    qr_h="QR-Code unter dem Rubbelfeld gefunden?",
    qr_p="Scannt ihn mit der Handykamera. Jedes Date hat eine eigene Seite mit ausführlichem Ablauf, Fragen zum Reden und einer kleinen Aufgabe für euch beide.",
    qr_btn="Date-Ideen", qr_link="/dn/", ours_btn="Unsere Dates", ours_link="/unsere-dates/",
    box_eyebrow="Was drin ist", box_h="Fertig zum Verschenken", box_p="Kommt in einer Geschenkbox mit Magnetverschluss – nichts mehr einzupacken.",
    box_list=["52 Date-Ideen-Karten zum Freirubbeln", "Glücksmünze zum Rubbeln und zum Entscheiden, wer wählt", "Geschenkbox mit Magnetverschluss"],
    box2_img="/assets/img/p/dnsc-aplus-de-6.webp", box2_alt="Geöffnete Geschenkbox mit Date-Karten",
    occ_eyebrow="Ein Geschenk für zwei", occ_h="Für jeden Wir-Moment",
    occ_p="Für frisch Verliebte, Verlobte und Ehepaare: ein Geschenk, aus dem gemeinsame Zeit wird.",
    occ=["Jahrestag", "Valentinstag", "Weihnachten", "Geburtstag", "Hochzeit", "Verlobung"],
    occ_img="/assets/img/p/dnsc-de-5.webp", occ_img_alt="Paar bei einer Überraschung auf einem Date",
    showcase=[
        dict(img="/assets/img/brand/card-games.webp", cls="shadow", w=701, h=672, alt="Kartenspiele von Kiwiboxx: Kamasutra-, BierEins- und Date-Karte",
             h1="Kartenspiele", h2="die besondere Momente schaffen",
             p="Für Date Nights, heiße Stunden zu zweit oder lustige Abende mit Freunden: unsere Kartenspiele bringen Menschen zusammen.",
             links=[("/produkte/date-night-scratch-cards/", "Date-Ideen"), ("/produkte/kamasutra-scratch-cards/", "Kamasutra"), ("/produkte/biereins-card-game/", "BierEins")]),
        dict(img="/assets/img/brand/biereins-beers.webp", w=730, h=698, alt="BierEins Kartenspiel zwischen zwei Biergläsern",
             h1="Bierspiel", h2="für Abende mit Freunden",
             p="BierEins ist das lustige Trinkspiel für 2–4 Spieler – und ein Bier-Geschenk, das sofort auf den Tisch kommt.",
             links=[("/produkte/biereins-card-game/", "Zu BierEins"), ("https://www.amazon.de/dp/B0FV9615XW", "Bei Amazon.de")]),
        dict(imgs=[("/assets/img/beer-jerky-gift-bag.webp", "Bier & Jerky Geschenkbeutel"), ("/assets/img/birthday-gift-bag.webp", "Geburtstags-Geschenkbeutel")],
             h1="Geschenke", h2="fertig zum Überreichen",
             p="Bier & Jerky Geschenkbeutel oder Geburtstags-Geschenkbeutel: schon verpackt, du musst sie nur noch überreichen.",
             links=[("/produkte/beer-jerky-gift-bag/", "Bier & Jerky"), ("/produkte/birthday-gift-bag/", "Geburtstagsbeutel")]),
    ],
    more=dict(eyebrow="Shop", h="Unsere Produkte", p="Alle Produkte werden über Amazon.de verkauft und versendet.", btn="Bei Amazon kaufen", details="Details", items=[
        ("/produkte/date-night-scratch-cards/", "/assets/img/date-night-scratch-cards-box-de.webp", "Für Paare", "Date-Ideen für Paare",
         "52 Date-Ideen zum Freirubbeln – eine für jede Woche des Jahres.", "https://www.amazon.de/dp/B0HJ2KBNWK"),
        ("/produkte/kamasutra-scratch-cards/", "/assets/img/kamasutra-scratch-cards-box.webp", "Für Paare · ab 18", "Kamasutra Rubbelkarten",
         "Ein verspieltes Rubbelkarten-Set für erwachsene Paare, die Überraschungen mögen.", "https://www.amazon.de/dp/B0HM5445SF"),
        ("/produkte/beer-jerky-gift-bag/", "/assets/img/beer-jerky-gift-bag.webp", "Geschenkset", "Bier & Jerky Geschenkbeutel",
         "Bier-Geschenkset mit Beef Jerky im Jutebeutel – für Geburtstag, Weihnachten oder Vatertag.", "https://www.amazon.de/dp/B0FSDSF683"),
        ("/produkte/biereins-card-game/", "/assets/img/biereins-card-game-box.webp", "Partyspiel", "BierEins Kartenspiel",
         "Ein Trinkspiel mit Karten für Spieleabende und Partys mit Freunden.", "https://www.amazon.de/dp/B0FV9615XW"),
        ("/produkte/birthday-gift-bag/", "/assets/img/birthday-gift-bag.webp", "Geburtstag", "Geburtstags-Geschenkbeutel",
         "Ein fertig verpackter Geburtstags-Geschenkbeutel für ihn.", "https://www.amazon.de/dp/B0HB5RQFNW")]),
    faq_h="Fragen", faq=[
        ("Wie funktionieren die Date-Rubbelkarten?", "Karte auswählen, die versteckte Idee mit der Münze freirubbeln und das Date gemeinsam erleben."),
        ("Kann man die Karten zu Hause und draußen nutzen?", "Ja. Es gibt gemütliche Dates zu Hause und Dates draußen – von schnellen Ideen bis zu „Wow“-Abenden."),
        ("Passen sie auch für Paare, die schon lange zusammen sind?", "Ja, für frisch Verliebte ebenso wie für langjährige Paare – eine schöne Art, aus der Routine auszubrechen."),
        ("Wofür ist der QR-Code unter dem Rubbelfeld?", "Er öffnet eine Seite nur für dieses Date, mit mehr Ideen und einer kleinen Aufgabe. Sie öffnet sich nur über die eigene Karte, so bleibt jedes Date eine Überraschung."),
        ("Wo kann ich sie kaufen?", "Bei Amazon.de. Versand, Lieferung und Rückgabe laufen über Amazon.")],
    end_h="Euer nächstes Date ist nur ein Rubbeln entfernt", end_p="Date-Ideen für Paare bei Amazon.de.", end_btn="Bei Amazon.de kaufen",
    foot_tag="Genieß den Moment.", contact="Kontakt", legal="Rechtliches",
    legal_links=[("/impressum/", "Impressum"), ("/datenschutz/", "Datenschutz")],
    redirect_script='<script>/* kiwiboxx.de is the German site */if(/(^|\\.)thekiwiboxx\\.com$/.test(location.hostname))location.replace("https://kiwiboxx.de"+location.pathname.replace(/^\\/de(?=\\/|$)/,"")+location.search+location.hash)</script>\n',
)

e = html.escape


def page(c):
    ext = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ext"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
    nav = "\n".join(f'      <a class="nav-link" href="{h}">{e(t)}</a>' for h, t in c["nav"])
    stats = "".join(f'<div class="k-stat"><b>{n}</b><span>{e(t)}</span></div>' for n, t in c["stats"])
    steps = "\n".join(
        f'        <li class="k-step"><img src="{img}" width="970" height="600" alt="" loading="lazy"><div><h3>{e(h)}</h3><p>{e(p)}</p></div></li>'
        for img, h, p in c["steps"])
    chips = "".join(f'<div class="k-chip"><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in c["chips"])
    types = "".join(f"<span>{e(t)}</span>" for t in c["types"])
    box_list = "".join(f"<li>{e(t)}</li>" for t in c["box_list"])
    occ = "".join(f"<span>{e(t)}</span>" for t in c["occ"])
    faq = "\n".join(f"      <details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in c["faq"])
    legal = "<br>".join(f'<a href="{h}">{e(t)}</a>' for h, t in c["legal_links"])
    more = ""
    if c["more"]:
        m = c["more"]
        cards = "\n".join(
            f'        <article class="k-pcard"><a class="k-pcard-img" href="{href}" tabindex="-1" aria-hidden="true"><img src="{img}" width="800" height="800" alt="" loading="lazy"></a>'
            f'<div class="k-pcard-body"><span class="kick">{e(k)}</span><h3><a href="{href}">{e(n)}</a></h3><p>{e(d)}</p>'
            f'<div class="k-pcard-btns"><a class="btn btn-sun" href="{amz}" rel="noopener">{e(m["btn"])} {ext}</a><a class="k-pcard-more" href="{href}">{e(m["details"])}</a></div></div></article>'
            for href, img, k, n, d, amz in m["items"])
        single = " single" if len(m["items"]) == 1 else ""
        hint = "" if single else f'\n      <p class="k-swipe-hint" aria-hidden="true">{"Wischen für mehr →" if c["lang"] == "de" else "Swipe for more →"}</p>'
        more = f"""
  <section class="k-band k-white k-shop" id="products" aria-labelledby="products-h">
    <div class="wrap">
      <div class="k-head k-center" style="text-align:center"><span class="k-eyebrow">{e(m['eyebrow'])}</span><h2 id="products-h">{e(m['h'])}</h2><p>{e(m['p'])}</p></div>
      <div class="k-pcards{single}">
{cards}
      </div>{hint}
    </div>
  </section>
"""
    unbox = """      <div class="k-unbox-static">
        <img src="/assets/img/brand/unbox-boxes-5.webp" width="730" height="749" fetchpriority="high" alt="Kiwi in einer Geschenkbox, aus der Date-Ideen-, Kamasutra- und BierEins-Schachteln und der Bier-&amp;-Jerky-Geschenkbeutel fliegen">
        <a class="k-hot" href="/produkte/date-night-scratch-cards/" style="left:8.1%;top:6.1%;width:27.8%;height:35.8%" aria-label="Date-Ideen für Paare ansehen"></a>
        <a class="k-hot" href="/produkte/kamasutra-scratch-cards/" style="left:67.8%;top:11.7%;width:27.5%;height:32.6%" aria-label="Kamasutra Rubbelkarten ansehen"></a>
        <a class="k-hot" href="/produkte/biereins-card-game/" style="left:18.1%;top:39.4%;width:22.9%;height:26.7%" aria-label="BierEins Kartenspiel ansehen"></a>
        <a class="k-hot" href="/produkte/beer-jerky-gift-bag/" style="left:71.9%;top:45.4%;width:22.6%;height:27.4%" aria-label="Bier &amp; Jerky Geschenkbeutel ansehen"></a>
      </div>
""" if c.get('unbox') else ''
    # kiwiboxx.de: hills with a road and a kiwi courier instead of the two mascots (Kyrylo, 17 Dec 2026);
    # the courier runs on its legs: body + leg rig, see .k-rig in brand.css (Kyrylo, 18 Dec 2026)
    mascots = """    <div class="k-road" aria-hidden="true">
      <div class="k-road-hills"></div>
      <div class="k-courier"><div class="k-courier-bob">
        <span class="k-parcel k-p1"></span><span class="k-parcel k-p2"></span><span class="k-parcel k-p3"></span><span class="k-parcel k-p4"></span>
        <div class="k-rig"><i class="k-leg k-leg-b"><i class="k-shin"><i class="k-foot"></i><i class="k-shank"></i></i><i class="k-thigh"></i></i><i class="k-leg"><i class="k-shin"><i class="k-foot"></i><i class="k-shank"></i></i><i class="k-thigh"></i></i>
          <img class="k-courier-kiwi" src="/assets/img/brand/courier-kiwi-run.webp" width="700" height="704" alt=""></div>
      </div></div>
    </div>
""" if c.get('unbox') else """    <img class="k-kiwi k-kiwi-l" src="/assets/img/brand/kiwi.webp" width="700" height="704" alt="" fetchpriority="high">
    <img class="k-kiwi k-kiwi-r" src="/assets/img/brand/kiwi-flip.webp" width="700" height="704" alt="">
"""
    hero_box = f'      <img class="k-hero-box k-hero-cutout" src="{c["box_img"]}" width="{c.get("hero_img_w",800)}" height="{c.get("hero_img_h",800)}" alt="{e(c["box_alt"])}">\n' if c['hero_box'] else ''
    show = ""
    if c.get("showcase"):
        rows = []
        for i, t in enumerate(c["showcase"]):
            if "imgs" in t:
                vis = '<div class="k-sc-pair">' + "".join(f'<img src="{src}" width="800" height="800" alt="{e(alt)}" loading="lazy">' for src, alt in t["imgs"]) + "</div>"
            else:
                vis = f'<img class="{t.get("cls","")}" src="{t["img"]}" width="{t["w"]}" height="{t["h"]}" alt="{e(t["alt"])}" loading="lazy">'
            btns = "".join(f'<a class="btn {"btn-primary" if j == 0 else "btn-ghost"}" href="{href}"{" rel=\"noopener\"" if href.startswith("http") else ""}>{e(txt)}</a>' for j, (href, txt) in enumerate(t["links"]))
            rows.append(f"""      <article class="k-sc{' rev' if i % 2 else ''}">
        <div class="k-sc-vis">{vis}</div>
        <div class="k-sc-copy"><h2 class="k-sc-h"><span>{e(t['h1'])}</span><small>{e(t['h2'])}</small></h2><p>{e(t['p'])}</p><div class="btns">{btns}</div></div>
      </article>""")
        show = '\n  <section class="k-band k-white k-showcase" aria-label="Kiwiboxx Welt">\n    <div class="wrap">\n' + "\n".join(rows) + '\n    </div>\n  </section>\n'
    if c['lang']=='de':
        heart = ('<svg class="k-types-heart" viewBox="0 0 200 170" aria-hidden="true"><path d="M100 160C55 128 8 98 8 52 8 26 28 8 54 8c20 0 36 11 46 28C110 19 126 8 146 8c26 0 46 18 46 44 0 46-47 76-92 108z" '
                 'fill="#fff" stroke="#e4003a" stroke-width="5" stroke-linejoin="round"/></svg>')
        spot_mid = ('<div class="k-backs-wrap"><img class="k-backs" src="/assets/img/dnsc-de-card-backs.webp" width="1100" height="637" loading="lazy" '
                    'alt="Drei Kartenrückseiten mit LOVE-Motiv: Quick, Standard und Wow, daneben die Glücksmünze">'
                    f'<div class="k-types">{heart}<span><b>3 Arten</b>von Dates</span></div></div>'
                    '<p class="k-inds-h"><b>4 Indikatoren</b> für die perfekte Auswahl</p>'
                    '<img class="k-inds" src="/assets/img/dnsc-de-indicators.webp" width="1000" height="338" loading="lazy" '
                    'alt="Vier Hinweise auf jeder Karte: Dauer, Budget, Ort und Nähe-Level">')
    else:
        spot_mid = f'<p class="lead" style="margin-top:14px">{e(c["spot_p"])}</p>\n        <div class="k-stats">{stats}</div>'
    sub = f'{e(c["sub_pre"])}<u>{e(c["sub_u"])}</u>{e(c["sub_post"])}'
    return f"""<!doctype html>
<html lang="{c['lang']}">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/assets/img/brand/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/brand/apple-touch-icon.png">
{c['redirect_script']}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(c['title'])}</title>
<meta name="description" content="{e(c['desc'])}">
<!-- Remove noindex at launch (owner's decision), together with robots.txt -->
<meta name="robots" content="noindex">
<link rel="canonical" href="{c['canonical']}">
<link rel="alternate" hreflang="{c['lang']}" href="{c['canonical']}">
<link rel="alternate" hreflang="{c['other_lang']}" href="{c['other_url']}">
<meta property="og:type" content="website">
<meta property="og:url" content="{c['canonical']}">
<meta property="og:title" content="{e(c['title'])}">
<meta property="og:description" content="{e(c['desc'])}">
<meta property="og:image" content="{c['og_img']}">
<meta name="theme-color" content="#003c19">
<link rel="preload" href="/assets/fonts/corben-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/brand.css?v=20261209j">
<script type="application/ld+json">
{{"@context":"https://schema.org","@type":"Organization","name":"Kiwiboxx","legalName":"thekiwiboxx OÜ","url":"{c['canonical']}","logo":"{c['canonical']}assets/img/brand/logo.webp","email":"team@kiwiboxx.de"}}
</script>
</head>
<body>
<a class="skip" href="#main">{e(c['skip'])}</a>

<header class="site-header">
  <div class="wrap">
    <a class="logo" href="/"><img src="/assets/img/brand/logo-header.webp" width="200" height="175" alt="Kiwiboxx"></a>
    <nav class="nav" aria-label="{e(c['nav_label'])}">
{nav}
      <a class="btn btn-dark btn-sm" href="{c['amz']}" rel="noopener"><span class="long">{e(c['shop_long'])}</span><span class="short">Amazon</span></a>
    </nav>
  </div>
</header>

<main id="main">
  <section class="k-hero{'' if c['hero_box'] else ' k-hero-nobox'}{' k-hero-unbox' if c.get('unbox') else ''}">
    {SUN}
{mascots}    <div class="wrap">
      <div class="k-hero-copy">
        <img class="k-logo" src="/assets/img/brand/logo-outline.webp" width="496" height="433" alt="">
        <h1><span class="k-title">{e(c['t1'])}<br>{e(c['t2'])}<span class="spark s1" aria-hidden="true">✦</span><span class="spark s2" aria-hidden="true">✦</span><span class="spark s3" aria-hidden="true">✦</span></span>
          {f'<span class="k-sub">{sub}</span>' if c["sub_u"] else ''}</h1>
        <div class="btns">
          {f'<a class="btn btn-sun" href="#products">{e(c["products_btn"])}</a>' if c.get('products_btn') else f'<a class="btn btn-sun" href="{c["amz"]}" rel="noopener">{e(c["lead_btn"])} {ext}</a>'}
          {f'<a class="btn btn-ghost" href="#how">{e(c["how_btn"])}</a>' if c.get('how_btn') else ''}
        </div>
        {f'<p class="k-hero-note">{e(c["hero_note"])}</p>' if c.get('hero_note') else ''}
      </div>
{hero_box}{unbox}    </div>
  </section>

{more}
  <section class="k-band{' k-hearts' if c['lang']=='de' else ''}" id="dnsc" aria-labelledby="dnsc-h">
    <div class="wrap k-spot">
      <div class="k-spot-img"><img src="{c['spot_img']}" width="{c.get("spot_iw",800)}" height="{c.get("spot_ih",800)}" alt="{e(c['spot_img_alt'])}" loading="lazy"></div>
      <div>
        <span class="k-eyebrow">{e(c['spot_eyebrow'])}</span>
        <h2 id="dnsc-h">{e(c['spot_h'])}</h2>
        {spot_mid}
        <div class="btns">
          <a class="btn btn-primary" href="{c['amz']}" rel="noopener">{e(c['lead_btn'])} {ext}</a>
          <a class="btn btn-ghost" href="{'/products/date-night-scratch-cards/' if c['lang']=='en' else '/produkte/date-night-scratch-cards/'}">{'Details' if c['lang']=='de' else 'Product details'}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="k-band k-sky" id="how" aria-labelledby="how-h">
    <div class="wrap">
      <div class="k-head k-center" style="text-align:center"><span class="k-eyebrow">{e(c['how_eyebrow'])}</span><h2 id="how-h">{e(c['how_h'])}</h2><p>{e(c['how_p'])}</p></div>
      <ol class="k-steps" style="list-style:none;padding:0;margin:0">
{steps}
      </ol>
    </div>
  </section>

  <section class="k-band" aria-labelledby="ind-h">
    <div class="wrap k-split">
      <img src="{c['ind_img']}" width="1000" height="1000" alt="{e(c['ind_img_alt'])}" loading="lazy">
      <div>
        <span class="k-eyebrow">{e(c['ind_eyebrow'])}</span>
        <h2 id="ind-h">{e(c['ind_h'])}</h2>
        <p class="lead" style="margin-top:14px">{e(c['ind_p'])}</p>
        <div class="k-chips">{chips}</div>
        <p style="margin-top:20px;font-weight:800">{e(c['types_label'])}</p>
        <div class="k-types">{types}</div>
      </div>
    </div>
  </section>

  <section class="k-band k-white" aria-labelledby="qr-h">
    <div class="wrap">
      <div class="k-qr">
        <div>
          <h2 id="qr-h">{e(c['qr_h'])}</h2>
          <p style="margin-top:12px">{e(c['qr_p'])}</p>
          <div class="btns" style="margin-top:20px">
            <a class="btn btn-sun" href="{c['qr_link']}">{e(c['qr_btn'])}</a>
            <a class="btn btn-ghost" href="{c['ours_link']}">{e(c['ours_btn'])}</a>
          </div>
        </div>
        <img class="k-kiwi-mini" src="/assets/img/brand/kiwi-flip.webp" width="700" height="704" alt="" loading="lazy">
      </div>
    </div>
  </section>

  <section class="k-band k-sunny" aria-labelledby="box-h">
    <div class="wrap k-split rev">
      <img src="{c['box2_img']}" width="970" height="600" alt="{e(c['box2_alt'])}" loading="lazy">
      <div>
        <span class="k-eyebrow">{e(c['box_eyebrow'])}</span>
        <h2 id="box-h">{e(c['box_h'])}</h2>
        <p class="lead" style="margin-top:14px">{e(c['box_p'])}</p>
        <ul class="k-list">{box_list}</ul>
      </div>
    </div>
  </section>

  <section class="k-band" aria-labelledby="occ-h">
    <div class="wrap k-split">
      <img src="{c['occ_img']}" width="1000" height="1000" alt="{e(c['occ_img_alt'])}" loading="lazy">
      <div>
        <span class="k-eyebrow">{e(c['occ_eyebrow'])}</span>
        <h2 id="occ-h">{e(c['occ_h'])}</h2>
        <p class="lead" style="margin-top:14px">{e(c['occ_p'])}</p>
        <div class="k-occ">{occ}</div>
      </div>
    </div>
  </section>
{show}
  <section class="k-band k-sky" id="faq" aria-labelledby="faq-h">
    <div class="wrap">
      <div class="k-head k-center" style="text-align:center"><h2 id="faq-h">{e(c['faq_h'])}</h2></div>
      <div class="k-faq">
{faq}
      </div>
    </div>
  </section>

  <section class="k-end" aria-labelledby="end-h">
    <img class="k-kiwi" src="/assets/img/brand/kiwi.webp" width="700" height="704" alt="" loading="lazy">
    <div class="wrap" style="position:relative;z-index:2">
      <h2 id="end-h">{e(c['end_h'])}</h2>
      <p>{e(c['end_p'])}</p>
      <div class="btns"><a class="btn btn-sun" href="{c['amz']}" rel="noopener">{e(c['end_btn'])} {ext}</a></div>
    </div>
  </section>
</main>

<footer class="site-footer" id="contact">
  <div class="wrap">
    <div>
      <a class="logo" href="/"><img src="/assets/img/brand/logo-header.webp" width="200" height="175" alt="Kiwiboxx"></a>
      <p class="muted" style="margin-top:8px">{e(c['foot_tag'])}</p>
    </div>
    <div class="footer-cols">
      <div><strong>{e(c['contact'])}</strong><a href="mailto:team@kiwiboxx.de">team@kiwiboxx.de</a></div>
      <div><strong>{e(c['legal'])}</strong>{legal}</div>
    </div>
    <p class="legal">© 2026 thekiwiboxx OÜ</p>
  </div>
</footer>
</body>
</html>
"""


(ROOT / "index.html").write_text(page(EN), encoding="utf-8")
(ROOT / "de" / "index.html").write_text(page(DE), encoding="utf-8")
print("built public/index.html and public/de/index.html")
