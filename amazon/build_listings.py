"""Writes listings.csv and stops if any text breaks Amazon's length limits."""
import csv
from pathlib import Path

# title <= 75 characters incl. brand; item highlights <= 125 (rule in force since July 2026)
LIMITS = {"title": 75, "item_highlights": 125, "bullet": 250, "search_terms_bytes": 200}
WARRANTY = "Lifetime workmanship warranty: if a solder joint or our assembly fails in normal use, we repair or replace the cable."
BUILD = "Soldered by hand in India and tested for continuity and signal before packing."
rows = [
    dict(sku="FQFX-INS-2524-3M-SR", title="FreqEffects Guitar Cable 3 m, Neutrik Straight to Right Angle, Mogami 2524",
         item_highlights="Low 130 pF/m capacitance keeps treble from passive pickups. Black connectors. Handmade in India.",
         bullets=["Clear treble: Mogami 2524 cable is rated at 130 pF per metre, so passive guitars lose less top end on the way to the amp.", "Quiet underfoot: a conductive layer under the copper shield drains the static that makes cables crackle.", "Neutrik 6.35 mm mono plugs, one straight for the amp and one right angle for the guitar or pedalboard.", BUILD, WARRANTY],
         search_terms="instrument lead electric bass acoustic keyboard jack 6.35mm quarter inch ts mono noiseless low capacitance 10 feet amplifier wire", price=4990, page="mogami-2524-instrument-cable"),
    dict(sku="FQFX-INS-AC110-5M-SS", title="FreqEffects Guitar Cable 5 m, Neutrik Straight Plugs, Klotz AC110",
         item_highlights="Very low 65 pF/m capacitance for long runs. Black and gold connectors. Handmade in India.",
         bullets=["Made for long runs: Klotz AC110 cable is rated at 65 pF per metre, so passive guitars keep more treble over 5 metres.", "Conductive layers and a copper spiral shield keep noise down when the cable moves.", "Neutrik 6.35 mm mono plugs with black shells and gold contacts, straight at both ends.", BUILD, WARRANTY],
         search_terms="instrument lead electric bass acoustic keyboard jack 6.35mm quarter inch ts mono live gig low capacitance 16 feet amplifier wire", price=4590, page="klotz-ac110-instrument-cable"),
    dict(sku="FQFX-INS-SPC-3M-SS", title="FreqEffects Guitar Cable 3 m with Neutrik Straight Plugs, Black",
         item_highlights="Soldered Neutrik connectors at an everyday price. For guitar, bass and keyboards. Handmade in India.",
         bullets=["Good connectors where they count: cables usually fail at the plug, so this one uses Neutrik at both ends.", "Shielded Spectra instrument cable, 3 metres, for home practice and rehearsal.", "Works with electric guitar, bass, electro-acoustic guitar, keyboards and pedals.", BUILD, WARRANTY],
         search_terms="instrument lead electric acoustic jack 6.35mm quarter inch ts mono noiseless 10 feet amplifier wire amp cord beginner", price=1490, page="spectra-instrument-cable"),
    dict(sku="FQFX-PAT-2319-15CM-RR-3", title="FreqEffects Pedal Patch Cables 15 cm, Pack of 3, Neutrik Right Angle",
         item_highlights="Slim 5 mm Mogami 2319 cable for tight pedalboards. Soldered, not moulded. Handmade in India.",
         bullets=["Fits tight boards: slim 5 mm cable and right-angle plugs let pedals sit close together.", "Soldered joints that can be opened and repaired, unlike moulded patch cables.", "Pack of three 15 cm cables, enough to connect four pedals in a simple chain.", BUILD, WARRANTY],
         search_terms="pedalboard guitar effects jumper short lead 6 inch 6.35mm quarter inch ts mono stompbox connector low profile set", price=8240, page="mogami-2319-patch-cables"),
    dict(sku="FQFX-XLR-MY206-5M", title="FreqEffects XLR Microphone Cable 5 m, Klotz MY206, Neutrik",
         item_highlights="Flexible stage cable with a dense copper shield. Female to male. Handmade in India.",
         bullets=["Easy to coil: Klotz MY206 has a rubber-like jacket that stays flexible in the cold.", "Neutrik 3-pin XLR connectors, female to male, in nickel finish.", "Works with dynamic and condenser microphones, including 48 V phantom power.", BUILD, WARRANTY],
         search_terms="mic lead balanced 3 pin vocal studio condenser dynamic audio interface mixer live sound podcast recording 16 feet cord", price=3090, page="klotz-my206-xlr-cable"),
    dict(sku="FQFX-TRS-2549-1.5M-2", title="FreqEffects Balanced TRS Cables 1.5 m, Pair, Neutrik, Mogami 2549",
         item_highlights="Matched pair to connect an audio interface to studio monitors. Balanced 6.35 mm. Handmade in India.",
         bullets=["For studio monitors: connects an audio interface or mixer to speakers with balanced jack inputs.", "Two cables cut to the same length from the same reel.", "Balanced TRS wiring rejects noise when both devices have balanced jacks.", BUILD, WARRANTY],
         search_terms="stereo speaker lead 6.35mm quarter inch jack male to male outboard patch recording home studio line level 5 feet cord", price=8780, page="mogami-2549-trs-cable-pair"),
]
with open(Path(__file__).parent / "listings.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["sku", "brand", "title", "item_highlights", *[f"bullet_{i}" for i in range(1, 6)], "search_terms", "price_inr", "website_page"])
    for r in rows:
        assert len(r["title"]) <= LIMITS["title"], (r["sku"], len(r["title"]))
        assert len(r["item_highlights"]) <= LIMITS["item_highlights"], (r["sku"], len(r["item_highlights"]))
        assert len(r["bullets"]) == 5 and all(len(b) <= LIMITS["bullet"] for b in r["bullets"]), r["sku"]
        assert len(r["search_terms"].encode()) <= LIMITS["search_terms_bytes"], (r["sku"], len(r["search_terms"]))
        w.writerow([r["sku"], "FreqEffects", r["title"], r["item_highlights"], *r["bullets"], r["search_terms"], r["price"], f"/products/{r['page']}"])
        print(r["sku"], len(r["title"]), len(r["item_highlights"]), len(r["search_terms"]))
