#!/usr/bin/env python3
"""Φτιάχνει τη συνολική σελίδα, τη σελίδα κάθε μαθήματος, το katalogos.json και το llms.txt.

  python3 scripts/selides.py            γράφει τις σελίδες και ελέγχει όλο το αποθετήριο
  python3 scripts/selides.py --elegxos  μόνο έλεγχος, δεν γράφει τίποτε

Πηγές: mathimata.yaml και mathimata/<slug>/efarmoges.yaml. Οι σελίδες δεν διορθώνονται με το χέρι.
"""
import sys
from html import escape as h
from koina import RIZA, fortose, grapse_json, lathi_fakelou, mitroo

EIDI = {"diadrastiko": "Διαδραστικό", "aftoaxiologisi": "Αυτοαξιολόγηση", "exoteriki": "Εξωτερικός σύνδεσμος"}


def selida(titlos, vasi, soma):
    return f"""<!DOCTYPE html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(titlos)}</title>
<link rel="stylesheet" href="{vasi}assets/katalogos.css">
<script defer src="{vasi}assets/katalogos.js"></script>
</head>
<body>
{soma}
</body>
</html>
"""


def ores_keimeno(s):
    if not s:
        return ""
    return ("Ώρες " if "-" in s or "," in s else "Ώρα ") + s.replace("-", "–").replace(",", ", ")


def grammi(e, vasi, enotites, me_mathima=None):
    exo = e["eidos"] == "exoteriki"
    href = e["url"] if exo else vasi + e["selida"]
    stoixeia = [EIDI[e["eidos"]]]
    if me_mathima:
        stoixeia.append(me_mathima)
    if e.get("enotita") in enotites:
        stoixeia.append(f"Ενότητα {e['enotita']}: {enotites[e['enotita']]}")
    if e.get("ores"):
        stoixeia.append(ores_keimeno(e["ores"]))
    nea = ' target="_blank" rel="noopener"' if exo else ""
    per = f'<p>{h(e["perigrafi"])}</p>' if e.get("perigrafi") else ""
    return (f'<li class="efarmogi {e["eidos"]}"><a href="{h(href)}"{nea}>{h(e["titlos"])}</a>{per}'
            f'<p class="stoixeia">{h(" · ".join(stoixeia))}</p></li>')


def plithos(n, enas, polloi):
    return "" if not n else f"{n} {enas if n == 1 else polloi}"


def anazitisi():
    return ('<p class="anazitisi" hidden><label for="q">Αναζήτηση εφαρμογής</label>'
            '<input id="q" type="search" autocomplete="off"></p><p id="kamia" role="status" hidden>Δεν βρέθηκε εφαρμογή.</p>')


def main():
    mono_elegxos = "--elegxos" in sys.argv
    mit, lathi, ola = mitroo(), [], []
    for m in mit["mathimata"]:
        fak = RIZA / "mathimata" / m["slug"]
        d = fortose(fak / "efarmoges.yaml") if (fak / "efarmoges.yaml").exists() else {}
        efarmoges = d.get("efarmoges") or []
        for e in efarmoges:
            if not (fak / e["selida"]).exists():
                lathi.append(f"{m['slug']}: λείπει το {e['selida']}")
        gnosta = {e["id"] for e in efarmoges}
        for p in (x for x in fak.glob("*/") if x.is_dir()):
            lathi += [f"{m['slug']}/{x}" for x in lathi_fakelou(p)]
            if p.name not in gnosta:
                lathi.append(f"{m['slug']}/{p.name}: δεν υπάρχει στο efarmoges.yaml")
        ola.append((m, d.get("enotites") or {}, efarmoges,
                    [dict(x, eidos="exoteriki") for x in d.get("exoterikes") or []]))
    if lathi:
        sys.exit("ΛΑΘΗ\n  " + "\n  ".join(lathi))
    if mono_elegxos:
        return print("Έλεγχος: εντάξει")

    vasi_url = mit["dieftynsi"]
    katalogos, llms = [], []
    for m, enotites, efarmoges, exo in ola:
        fak = RIZA / "mathimata" / m["slug"]
        fak.mkdir(parents=True, exist_ok=True)
        soma = [f'<header><p class="piso"><a href="../../index.html">Όλα τα μαθήματα</a></p>'
                f'<h1>{h(m["titlos"])}</h1><p>{h(m["taxi"])} ΕΠΑΛ, Τομέας Ηλεκτρολογίας, Ηλεκτρονικής και Αυτοματισμού</p></header><main>']
        if not efarmoges and not exo:
            soma.append('<p class="keno">Δεν υπάρχουν ακόμη εφαρμογές για αυτό το μάθημα.</p>')
        else:
            soma.append(anazitisi())
        omades = {}
        for e in efarmoges:
            omades.setdefault(e.get("enotita"), []).append(e)
        for en, lista in omades.items():
            t = f"Ενότητα {en}: {enotites[en]}" if en in enotites else "Γενικές εφαρμογές"
            soma.append(f'<section><h2>{h(t)}</h2><ul class="lista">' + "".join(grammi(dict(e, enotita=None), "", enotites) for e in lista) + "</ul></section>")
        if exo:
            soma.append('<section><h2>Σύνδεσμοι σε άλλους ιστοτόπους</h2><p class="simeiosi">Ανοίγουν σε νέα καρτέλα και χρειάζονται σύνδεση στο διαδίκτυο.</p>'
                        '<ul class="lista">' + "".join(grammi(e, "", enotites) for e in exo) + "</ul></section>")
        soma.append("</main>")
        (fak / "index.html").write_text(selida(f'{m["titlos"]} {m["taxi"]} ΕΠΑΛ: εφαρμογές', "../../", "\n".join(soma)), encoding="utf-8")

        url = f"{vasi_url}mathimata/{m['slug']}/"
        katalogos.append({"id": m["id"], "titlos": m["titlos"], "taxi": f'{m["taxi"]} ΕΠΑΛ', "url": url, "efarmoges": [
            {"titlos": e["titlos"], "eidos": EIDI[e["eidos"]], "url": e.get("url") or url + e["selida"],
             "enotita": enotites.get(e.get("enotita")), "ores": e.get("ores") or None, "perigrafi": e.get("perigrafi") or None}
            for e in efarmoges + exo]})
        llms.append(f'\n## {m["id"]} {m["titlos"]} ({m["taxi"]} ΕΠΑΛ)\n\n- [Σελίδα μαθήματος]({url})')
        llms += [f'- [{e["titlos"]}]({e["url"]}): {e["eidos"]}' + (f'. {e["perigrafi"]}' if e["perigrafi"] else "")
                 for e in katalogos[-1]["efarmoges"]]

    soma = ['<header><h1>Διαδραστικά Ηλεκτρολογίας ΕΠΑΛ</h1><p>Προσομοιώσεις και ασκήσεις αυτοαξιολόγησης για τα μαθήματα του Τομέα '
            'Ηλεκτρολογίας, Ηλεκτρονικής και Αυτοματισμού.</p></header><main>']
    soma.append("<section><h2>Μαθήματα</h2>")
    for taxi in dict.fromkeys(m["taxi"] for m, *_ in ola):
        soma.append(f"<h3>{h(taxi)} ΕΠΑΛ</h3><ul class=\"mathimata\">")
        for m, _, ef, exo in ola:
            if m["taxi"] == taxi:
                n = len(ef) + len(exo)
                arith = ", ".join(t for t in (plithos(len(ef), "εφαρμογή", "εφαρμογές"), plithos(len(exo), "εξωτερικός σύνδεσμος", "εξωτερικοί σύνδεσμοι")) if t) or "χωρίς εφαρμογές ακόμη"
                soma.append(f'<li{"" if n else " class=adeio"}><a href="mathimata/{m["slug"]}/index.html">{h(m["titlos"])}</a> <span>{arith}</span></li>')
        soma.append("</ul>")
    soma.append("</section>")
    grammes = [grammi(e, f'mathimata/{m["slug"]}/', en, f'{m["titlos"]} {m["taxi"]}') for m, en, ef, exo in ola for e in ef + exo]
    soma.append("<section><h2>Όλες οι εφαρμογές</h2>" + anazitisi() + '<ul class="lista">' + "".join(grammes) + "</ul></section></main>")
    (RIZA / "index.html").write_text(selida("Διαδραστικά Ηλεκτρολογίας ΕΠΑΛ", "", "\n".join(soma)), encoding="utf-8")
    grapse_json(RIZA / "katalogos.json", {"titlos": "Διαδραστικά Ηλεκτρολογίας ΕΠΑΛ", "etos": mit["etos"], "url": vasi_url, "mathimata": katalogos})
    (RIZA / "llms.txt").write_text("# Διαδραστικά Ηλεκτρολογίας ΕΠΑΛ\n\n> Κατάλογος προσομοιώσεων και ασκήσεων ανά μάθημα. "
                                   f"Ίδια στοιχεία σε JSON: {vasi_url}katalogos.json\n" + "\n".join(llms) + "\n", encoding="utf-8")
    print(f"{len(ola)} μαθήματα, {len(grammes)} εφαρμογές και σύνδεσμοι. Έλεγχος: εντάξει")


if __name__ == "__main__":
    main()
