#!/usr/bin/env python3
"""Αντιγράφει τα διαδραστικά ενός μαθήματος από το αποθετήριό του στον δημόσιο κατάλογο.

  python3 scripts/eisagogi.py Γ.1 ../g-epal-ilektrotechnia2-2026-27
  python3 scripts/eisagogi.py Γ.1 ../<αποθετήριο> --scorm <φάκελος με scorm-*.zip>
  python3 scripts/eisagogi.py Β.1 --selida <φάκελος με .html>       μία σελίδα από οπουδήποτε

Παίρνει ΜΟΝΟ: interactives/<όνομα>/, τα πακέτα αυτοαξιολόγησης dist/eclass/scorm/*.zip (αν έχει τρέξει το all.sh)
και τους εξωτερικούς συνδέσμους course.yaml → eclass.online. Τίποτε άλλο δεν αντιγράφεται.
Τίτλος, περιγραφή, ενότητα και ώρες που διορθώθηκαν στο efarmoges.yaml δεν ξαναγράφονται.
"""
import argparse, pathlib, re, shutil, tempfile, zipfile
from koina import RIZA, fortose, grapse_yaml, lathi_fakelou, mathima

# Παράγωγα του eClass: χρειάζονται τα Έγγραφα του μαθήματος, δεν έχουν νόημα σε δημόσια σελίδα
PARALEIPSI = {"vivlio", "odigos-oron"}
KEFALIDA = ("# Εφαρμογές του μαθήματος. Το γράφει το scripts/eisagogi.py· τίτλος, περιγραφή, ενότητα και ώρες\n"
            "# διορθώνονται εδώ με το χέρι και διατηρούνται. Μετά: python3 scripts/selides.py\n")


def titlos_selidas(f):
    m = re.search(r"<title>(.*?)</title>", f.read_text(encoding="utf-8"), re.S)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else f.stem


def ores_lista(s):
    out = []
    for meros in str(s).split(","):
        a, _, b = meros.strip().partition("-")
        out += list(range(int(a), int(b or a) + 1))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mathima")
    ap.add_argument("apothetirio", nargs="?", type=pathlib.Path)
    ap.add_argument("--scorm", type=pathlib.Path)
    ap.add_argument("--selida", type=pathlib.Path, action="append", default=[])
    a = ap.parse_args()
    if not a.apothetirio and not a.selida:
        ap.error("δώσε αποθετήριο μαθήματος ή --selida")

    m = mathima(a.mathima)
    stoxos = RIZA / "mathimata" / m["slug"]
    arxeio = stoxos / "efarmoges.yaml"
    data = fortose(arxeio) if arxeio.exists() else {}
    efarmoges = {e["id"]: e for e in data.get("efarmoges") or []}
    exoterikes = data.get("exoterikes") or []

    course = {}
    if a.apothetirio:
        if not (a.apothetirio / "course.yaml").exists():
            ap.error(f"δεν βρέθηκε course.yaml στο {a.apothetirio}")
        course = fortose(a.apothetirio / "course.yaml")
    enotites = {k: v["title"] for k, v in (course.get("units") or {}).items()} or data.get("enotites") or {}
    ores = course.get("hours") or {}

    with tempfile.TemporaryDirectory() as tmp:
        piges = [(p.resolve(), "diadrastiko") for p in a.selida]
        if a.apothetirio:
            piges += [(p, "diadrastiko") for p in sorted((a.apothetirio / "interactives").glob("*/"))
                      if p.is_dir() and p.name not in PARALEIPSI]
            for z in sorted((a.scorm or a.apothetirio / "dist/eclass/scorm").glob("scorm-*.zip")):
                d = pathlib.Path(tmp) / z.stem.removeprefix("scorm-")
                with zipfile.ZipFile(z) as f:
                    f.extractall(d)
                (d / "imsmanifest.xml").unlink(missing_ok=True)
                piges.append((d, "aftoaxiologisi"))

        lathi = [x for p, _ in piges for x in lathi_fakelou(p)]
        if lathi:
            raise SystemExit("Δεν αντιγράφηκε τίποτε:\n  " + "\n  ".join(lathi))

        for p, eidos in piges:
            selides = sorted(p.glob("*.html"))
            if not selides:
                print(f"παράλειψη {p.name}: δεν έχει σελίδα .html")
                continue
            proti = p / "index.html" if (p / "index.html").exists() else selides[0]
            if (stoxos / p.name).exists():
                shutil.rmtree(stoxos / p.name)
            shutil.copytree(p, stoxos / p.name)
            e = efarmoges.setdefault(p.name, {"id": p.name, "titlos": titlos_selidas(proti), "eidos": eidos, "perigrafi": ""})
            e["selida"] = f"{p.name}/{proti.name}"
            ora, enot = re.match(r"h(\d+)", p.name), re.match(r"e(\d+)-", p.name)
            if ora and "ores" not in e:
                e["ores"] = str(int(ora[1]))
                if int(ora[1]) in ores:
                    e.setdefault("enotita", ores[int(ora[1])]["unit"])
            elif enot:
                e.setdefault("enotita", int(enot[1]))
            print(f"{p.name}: {e['titlos']}")

    for s in (course.get("eclass") or {}).get("online") or []:
        neo = {"titlos": s["t"], "url": s["u"], "perigrafi": s.get("d", ""), "ores": str(s.get("h", ""))}
        palio = next((x for x in exoterikes if x["url"] == s["u"]), None)
        if palio:
            palio["ores"] = neo["ores"]
        else:
            exoterikes.append(neo)

    grapse_yaml(arxeio, {"enotites": enotites,
                         "efarmoges": sorted(efarmoges.values(), key=lambda e: (e.get("enotita") or 99, ores_lista(e["ores"])[0] if e.get("ores") else 999, e["id"])),
                         "exoterikes": exoterikes}, KEFALIDA)
    print(f"→ {arxeio.relative_to(RIZA)}\nΕπόμενο: python3 scripts/selides.py")


if __name__ == "__main__":
    main()
