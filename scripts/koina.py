"""Κοινά για τα scripts: διαδρομές, μητρώο, έλεγχος αρχείων που δεν επιτρέπεται να δημοσιευτούν."""
import json, pathlib, re, sys
import yaml

RIZA = pathlib.Path(__file__).resolve().parent.parent
KATALIXEIS = {".html", ".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp",
              ".mp3", ".ogg", ".wav", ".mp4", ".webm", ".woff", ".woff2", ".txt"}
# Ονόματα υλικού καθηγητή ή αξιολόγησης: ΦΑ, διαγνωστικό, τεστ, διαγώνισμα, προσομοίωση, λύσεις, αρχεία -k-
APAGOREVMENA = re.compile(r"(^|[-_])(k|fa|diag|diagnostiko|test\d*|diagonisma|prosomoioseis|lysi|lyseis|kodikas)([-_.]|$)", re.I)


def fortose(path):
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def mitroo():
    return fortose(RIZA / "mathimata.yaml")


def mathima(kodikos):
    for m in mitroo()["mathimata"]:
        if kodikos in (m["id"], m["slug"]):
            return m
    sys.exit(f"Άγνωστο μάθημα «{kodikos}». Δες το mathimata.yaml.")


def lathi_fakelou(fakelos):
    """Επιστρέφει λίστα προβλημάτων ενός φακέλου εφαρμογής (κενή = μπορεί να δημοσιευτεί)."""
    lathi = []
    for f in sorted(p for p in fakelos.rglob("*") if p.is_file()):
        rel = f.relative_to(fakelos.parent)
        if f.suffix.lower() not in KATALIXEIS:
            lathi.append(f"{rel}: μη επιτρεπτός τύπος αρχείου")
        if any(APAGOREVMENA.search(meros) for meros in rel.parts):
            lathi.append(f"{rel}: όνομα υλικού καθηγητή ή αξιολόγησης")
        if f.suffix.lower() not in {".html", ".js", ".css", ".svg", ".txt"}:
            continue
        s = f.read_text(encoding="utf-8")
        # Οι ερωτήσεις γράφουν την πηγή τους: δημοσιεύονται μόνο όσες είναι από φύλλα τάξης ή σπιτιού
        for src in sorted(set(re.findall(r'"(?:src|source)"\s*:\s*"([A-Z]+)"', s)) - {"FT", "FS"}):
            lathi.append(f"{rel}: ερωτήσεις από {src}, επιτρέπονται μόνο FT και FS")
        if re.search(r"drive\.google\.com|docs\.google\.com", s):
            lathi.append(f"{rel}: σύνδεσμος σε Google Drive")
        if re.search(r"[\w.+-]+@[\w-]+\.[a-z]{2,}", s, re.I):
            lathi.append(f"{rel}: διεύθυνση email")
        if re.search(r"""(?:<script[^>]+src|<link[^>]+href|<img[^>]+src)\s*=\s*["']https?://""", s, re.I):
            lathi.append(f"{rel}: φορτώνει αρχείο από εξωτερική διεύθυνση, δεν δουλεύει offline")
    return lathi


def grapse_yaml(path, data, kefalida):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(kefalida + yaml.safe_dump(data, allow_unicode=True, sort_keys=False, width=1000), encoding="utf-8")


def grapse_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
