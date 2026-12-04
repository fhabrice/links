"""Extraction des listes d'élèves et des cotes depuis « LISTES EXAMEN.pdf ».

Le PDF est une exportation Excel : chaque page contient un tableau
(N°, Nom complet, Sexe, Classe, 1ère période, 2ème période, Examen /10, Examen /20).
Pour les classes 2ème B et 2ème C, la colonne « Examen /10 » n'existe pas
(seulement l'examen /20).

On s'appuie sur les traits du tableau (lignes horizontales et verticales) pour
découper les lignes et les colonnes, ce qui est plus fiable que l'extraction de
texte brute (noms coupés sur plusieurs lignes, cellules vides, etc.).

Usage : python3 grilles/extraire_listes.py "LISTES EXAMEN.pdf" grilles/donnees_classes.json
"""
import json
import re
import sys
from collections import Counter, OrderedDict

import pymupdf as fitz


def _merge(values, tol=2.0):
    out = []
    for v in sorted(values):
        if not out or v - out[-1] > tol:
            out.append(v)
    return out


def lignes_tableau(page):
    hs, vs = [], {}
    for dr in page.get_drawings():
        for it in dr["items"]:
            if it[0] == "l":
                a, b = it[1], it[2]
                if abs(a.y - b.y) < 0.5 and abs(a.x - b.x) > 5 and min(a.x, b.x) <= 56:
                    hs.append(a.y)
                elif abs(a.x - b.x) < 0.5 and abs(a.y - b.y) > 5:
                    vs[round(a.x)] = vs.get(round(a.x), 0) + abs(a.y - b.y)
            elif it[0] == "re":
                r = it[1]
                if r.height < 1.5 and r.width > 5 and r.x0 <= 56:
                    hs.append(r.y0)
                elif r.width < 1.5 and r.height > 5:
                    vs[round(r.x0)] = vs.get(round(r.x0), 0) + r.height
    hs = _merge(hs)
    vs = _merge([x for x, l in vs.items() if l > 100])
    return hs, vs


def nom_depuis_caracteres(page, x0, x1, y0, y1):
    """Reconstitue le nom à partir des caractères d'une cellule.

    Une ligne qui se termine par une espace a été coupée entre deux mots ;
    une ligne sans espace finale a été coupée au milieu d'un mot (mot trop
    long pour la colonne) : on recolle alors sans espace.
    """
    lignes = []
    raw = page.get_text("rawdict")
    for bloc in raw["blocks"]:
        for ligne in bloc.get("lines", []):
            txt, ys = "", []
            chars = [ch for span in ligne["spans"] for ch in span["chars"]]
            for k, ch in enumerate(chars):
                bx = ch["bbox"]
                cx, cy = (bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2
                if x0 <= cx <= x1 and y0 <= cy <= y1:
                    txt += ch["c"]
                    ys.append(cy)
                    # espace finale éventuellement placée hors de la colonne
                    if (k + 1 < len(chars) and chars[k + 1]["c"] == " "
                            and not txt.endswith(" ")):
                        nb = chars[k + 1]["bbox"]
                        if (nb[0] + nb[2]) / 2 > x1:
                            txt += " "
            if txt.strip():
                lignes.append((min(ys), txt))
    lignes.sort()
    nom = ""
    for i, (_, t) in enumerate(lignes):
        if i == 0:
            nom = t
        elif nom.endswith(" "):
            nom += t.lstrip()
        else:
            nom += t.lstrip()  # coupure au milieu d'un mot (ou après un tiret)
    return re.sub(r"\s+", " ", nom).strip()


def extraire(chemin_pdf):
    doc = fitz.open(chemin_pdf)
    eleves = []
    for num_page, page in enumerate(doc, 1):
        hs, vs = lignes_tableau(page)
        # Pages 2 et 3 : la ligne verticale entre « 2ème période » et
        # « Examen /10 » n'est pas tracée -> on la reconstitue au milieu.
        if len(vs) == 8 and num_page in (2, 3):
            vs = vs[:6] + [(vs[5] + vs[6]) / 2] + vs[6:]
        ncols = len(vs) - 1
        if ncols not in (7, 8):
            raise RuntimeError(f"Page {num_page}: {ncols} colonnes inattendues")
        mots = page.get_text("words")
        lignes_page = []
        for top, bot in zip(hs, hs[1:]):
            cells = [[] for _ in range(ncols)]
            for w in mots:
                cx, cy = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
                if not (top <= cy <= bot):
                    continue
                for c in range(ncols):
                    if vs[c] <= cx < vs[c + 1]:
                        cells[c].append(w)
                        break
            txt = [" ".join(w[4] for w in sorted(c, key=lambda w: (round(w[1]), w[0])))
                   for c in cells]
            if not re.fullmatch(r"\d+", txt[0].strip()):
                continue  # ligne d'en-tête ou vide
            nom = nom_depuis_caracteres(page, vs[1], vs[2], top, bot)
            if ncols == 8:
                p1, p2, ex10, ex20 = txt[4:8]
            else:
                p1, p2, ex20 = txt[4:7]
                ex10 = None
            lignes_page.append(OrderedDict(
                page=num_page, numero=int(txt[0]), nom=nom, sexe=txt[2].strip(),
                classe=txt[3].strip(), p1=p1.strip(), p2=p2.strip(),
                ex10=None if ex10 is None else ex10.strip(), ex20=ex20.strip()))
        classe_page = Counter(l["classe"] for l in lignes_page if l["classe"]).most_common(1)[0][0]
        for l in lignes_page:
            l["classe_source"] = l["classe"]
            if not l["classe"]:
                l["classe"] = classe_page
        eleves.extend(lignes_page)
    return eleves


if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else "LISTES EXAMEN.pdf"
    dst = sys.argv[2] if len(sys.argv) > 2 else "grilles/donnees_classes.json"
    data = extraire(src)
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"{len(data)} élèves extraits -> {dst}")
