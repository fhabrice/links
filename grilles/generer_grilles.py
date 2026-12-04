"""Grilles de cotes — Cours d'Informatique — Complexe Scolaire Un Jour Nouveau.

Lit grilles/donnees_classes.json (produit par extraire_listes.py) et génère :
  - Grilles_de_cotes_Informatique_2026-2027.pdf  (une page par classe)
  - Grilles_de_cotes_Informatique_2026-2027.xlsx (une feuille par classe,
    totaux et pourcentages calculés par formules, modifiables)

Barème : 1ère période /10, 2ème période /10, Examen /20 -> Total /40.
Codes : A = absent, X = non évalué (repris tels quels de la liste source),
        — = cote non communiquée.
"""
import json
import os
from collections import OrderedDict

from fpdf import FPDF
from fpdf.enums import XPos, YPos

ICI = os.path.dirname(os.path.abspath(__file__))
SCHOOL = "COMPLEXE SCOLAIRE UN JOUR NOUVEAU"
COURS = "INFORMATIQUE"
ENSEIGNANT = "FABRICE NZARUBARA"
ANNEE = "2026-2027"
PERIODE = "PREMIER TRIMESTRE"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

NOIR = (0, 0, 0)
GRIS_FONCE = (64, 64, 64)
GRIS = (110, 110, 110)
GRIS_ENTETE = (215, 215, 215)
GRIS_ZEBRE = (244, 244, 244)
MAX_TOTAL = 40


# --------------------------------------------------------------------------
# Normalisation des cotes
# --------------------------------------------------------------------------
def _num(s):
    try:
        return float(str(s).replace(",", "."))
    except (TypeError, ValueError):
        return None


def _code(s):
    """Retourne (valeur numérique ou None, libellé à afficher)."""
    s = (s or "").strip()
    if not s:
        return None, "—"
    n = _num(s)
    if n is not None:
        return n, fmt(n)
    if s.upper() == "A":
        return None, "A"
    if s.upper() == "X":
        return None, "X"
    return None, "—"


def fmt(n):
    if n is None:
        return ""
    return (f"{n:.1f}".rstrip("0").rstrip(".")).replace(".", ",")


def normaliser(e):
    p1, p1_txt = _code(e["p1"])
    p2, p2_txt = _code(e["p2"])
    if e["ex10"] is None:  # classes sans colonne « Examen /10 » (2ème B, 2ème C)
        ex, ex_txt = _code(e["ex20"])
    else:
        ex10_n, ex10_txt = _code(e["ex10"])
        if ex10_n is not None:
            ex, ex_txt = ex10_n * 2, fmt(ex10_n * 2)
        else:
            # Le « 0 » ou « #VALEUR! » de la colonne /20 provient d'une formule
            # appliquée à une cote absente : on garde le code d'origine.
            ex, ex_txt = None, ex10_txt
    cotes = [p1, p2, ex]
    total = sum(c for c in cotes if c is not None)
    complet = all(c is not None for c in cotes)
    pct = total / MAX_TOTAL * 100
    codes = [t for t in (p1_txt, p2_txt, ex_txt) if t in ("A", "X", "—")]
    if complet:
        appr = appreciation(pct)
    elif all(c is None for c in cotes):
        appr = "Non évalué(e)"
    elif ex is None:
        appr = "Absent(e) examen" if ex_txt == "A" else "Examen non coté"
    else:
        appr = "Incomplet"
    return OrderedDict(
        numero=e["numero"], nom=e["nom"], sexe=e["sexe"] or "—",
        p1=p1, p2=p2, ex=ex, p1_txt=p1_txt, p2_txt=p2_txt, ex_txt=ex_txt,
        total=total, pct=pct, complet=complet, appreciation=appr, codes=codes)


def appreciation(pct):
    if pct >= 80:
        return "Excellent"
    if pct >= 70:
        return "Très bien"
    if pct >= 60:
        return "Bien"
    if pct >= 50:
        return "Assez bien"
    return "Insuffisant"


def appliquer_corrections(data):
    """Applique grilles/corrections.json (cotes corrigées par l'enseignant).

    Format : [{"classe": "1ère A", "nom": "NOM COMPLET", "champ": "p1",
               "valeur": "6"}, ...]   champ ∈ p1, p2, ex10, ex20, sexe
    Ce fichier contient des données d'élèves : il n'est pas publié (.gitignore).
    """
    chemin = os.path.join(ICI, "corrections.json")
    if not os.path.exists(chemin):
        return
    with open(chemin, encoding="utf-8") as f:
        corrections = json.load(f)
    for c in corrections:
        cibles = [e for e in data
                  if e["classe"] == c["classe"] and e["nom"] == c["nom"]]
        if len(cibles) != 1:
            raise ValueError(f"Correction introuvable ou ambiguë : {c}")
        e = cibles[0]
        if c["champ"] == "ex10" and e["ex10"] is None:
            raise ValueError(f"Pas de colonne Examen /10 pour {c['classe']} : {c}")
        ancien = e[c["champ"]]
        e[c["champ"]] = c["valeur"]
        if c["champ"] == "ex10":  # garder l'examen /20 cohérent
            n = _num(c["valeur"])
            e["ex20"] = fmt(n * 2) if n is not None else c["valeur"]
        print(f"Correction : {c['classe']} — {c['nom']} — {c['champ']} : "
              f"{ancien or '(vide)'} -> {c['valeur']}")


def charger():
    with open(os.path.join(ICI, "donnees_classes.json"), encoding="utf-8") as f:
        data = json.load(f)
    appliquer_corrections(data)
    classes = OrderedDict()
    for e in data:
        classes.setdefault(e["classe"], []).append(normaliser(e))
    return classes


def statistiques(eleves):
    complets = [e for e in eleves if e["complet"]]
    reussis = [e for e in complets if e["pct"] >= 50]
    totaux = [e["total"] for e in complets]
    return dict(
        effectif=len(eleves),
        garcons=sum(1 for e in eleves if e["sexe"] == "G"),
        filles=sum(1 for e in eleves if e["sexe"] == "F"),
        complets=len(complets),
        incomplets=len(eleves) - len(complets),
        reussis=len(reussis),
        echecs=len(complets) - len(reussis),
        taux=(len(reussis) / len(complets) * 100) if complets else 0,
        moyenne=(sum(totaux) / len(totaux)) if totaux else 0,
        maxi=max(totaux) if totaux else 0,
        mini=min(totaux) if totaux else 0,
    )


# --------------------------------------------------------------------------
# PDF
# --------------------------------------------------------------------------
class GrillePDF(FPDF):
    def footer(self):
        self.set_y(-9)
        self.set_draw_color(*GRIS)
        self.set_line_width(0.2)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.ln(1)
        self.set_font("DejaVu", "", 6.5)
        self.set_text_color(*GRIS)
        self.cell(0, 4, f"{SCHOOL} — Cours d'{COURS.capitalize()} — Grilles de cotes "
                        f"{PERIODE.lower()} {ANNEE}", align="L")
        self.set_x(self.l_margin)
        self.cell(0, 4, f"Page {self.page_no()}/{{nb}}", align="R")
        self.set_text_color(*NOIR)


COLS = [  # (titre, sous-titre, largeur mm, alignement)
    ("N°", "", 9, "C"),
    ("Nom complet de l'élève", "", 82, "L"),
    ("Sexe", "", 12, "C"),
    ("1ère période", "/10", 20, "C"),
    ("2ème période", "/10", 20, "C"),
    ("Examen", "/20", 20, "C"),
    ("Appréciation", "", 27, "C"),
]


def page_classe(pdf, classe, eleves):
    pdf.add_page()
    L, W = pdf.l_margin, pdf.w - pdf.l_margin - pdf.r_margin
    st = statistiques(eleves)

    # --- En-tête -----------------------------------------------------------
    pdf.set_draw_color(*NOIR)
    pdf.set_line_width(0.6)
    pdf.rect(L, 8, W, 22)
    pdf.set_line_width(0.2)
    pdf.rect(L + 1, 9, W - 2, 20)
    pdf.set_y(10)
    pdf.set_font("DejaVu", "B", 14)
    pdf.cell(0, 6.5, SCHOOL, align="C", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font("DejaVu", "B", 11)
    pdf.cell(0, 5.5, f"GRILLE DE COTES — COURS D'{COURS}", align="C",
             new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font("DejaVu", "", 9)
    pdf.cell(0, 5, f"{PERIODE} — ANNÉE SCOLAIRE {ANNEE}", align="C",
             new_x=XPos.LMARGIN, new_y=YPos.NEXT)

    # --- Bandeau d'identification -----------------------------------------
    y = 32
    h = 7
    blocs = [
        ("Classe", classe, 34),
        ("Enseignant", ENSEIGNANT, 70),
        ("Cours", "Informatique", 40),
        ("Effectif", f"{st['effectif']}  (G : {st['garcons']} — F : {st['filles']})",
         W - 144),
    ]
    x = L
    for lib, val, w in blocs:
        pdf.set_xy(x, y)
        pdf.set_fill_color(*GRIS_ENTETE)
        pdf.set_font("DejaVu", "B", 7)
        pdf.cell(w, 3.4, lib.upper(), border="LTR", align="C", fill=True)
        pdf.set_xy(x, y + 3.4)
        pdf.set_font("DejaVu", "B", 9.5 if lib == "Classe" else 8.5)
        pdf.cell(w, h - 3.4 + 1.6, val, border="LBR", align="C")
        x += w
    pdf.set_y(y + h + 3.5)

    # --- Tableau -----------------------------------------------------------
    n = len(eleves)
    dispo = 297 - pdf.get_y() - 10 - 9.5 - 52  # place pour lignes
    rh = max(4.6, min(6.0, dispo / max(n, 1)))
    fs = 7.6 if rh >= 5 else 7.2

    ytab = pdf.get_y()
    pdf.set_fill_color(*GRIS_ENTETE)
    pdf.set_line_width(0.3)
    x = L
    for titre, sous, w, _ in COLS:
        pdf.set_xy(x, ytab)
        pdf.cell(w, 9, "", border=1, fill=True)
        pdf.set_xy(x, ytab + (1.4 if sous else 2.6))
        taille = 7.3
        pdf.set_font("DejaVu", "B", taille)
        while pdf.get_string_width(titre) > w - 2 and taille > 5.5:
            taille -= 0.2
            pdf.set_font("DejaVu", "B", taille)
        pdf.cell(w, 3.6, titre, align="C")
        if sous:
            pdf.set_xy(x, ytab + 5)
            pdf.set_font("DejaVu", "", 6.8)
            pdf.cell(w, 3.2, sous, align="C")
        x += w
    pdf.set_y(ytab + 9)

    pdf.set_line_width(0.15)
    pdf.set_draw_color(*GRIS)
    for i, e in enumerate(eleves):
        y = pdf.get_y()
        zebre = i % 2 == 1
        pdf.set_fill_color(*GRIS_ZEBRE)
        vals = [str(i + 1), e["nom"], e["sexe"], e["p1_txt"], e["p2_txt"], e["ex_txt"],
                e["appreciation"]]
        x = L
        for k, ((_, _, w, al), v) in enumerate(zip(COLS, vals)):
            pdf.set_xy(x, y)
            pdf.set_font("DejaVu", "", fs)
            txt = v
            if k == 1:
                # réduire si le nom est trop long
                size = fs
                while pdf.get_string_width(txt) > w - 2 and size > 5.8:
                    size -= 0.2
                    pdf.set_font("DejaVu", "", size)
                txt = " " + txt
            if k == 6 and not e["complet"]:
                pdf.set_font("DejaVu", "", fs - 0.6)
            pdf.cell(w, rh, txt, border=1, align=al, fill=zebre)
            x += w
        pdf.set_y(y + rh)

    # cadre extérieur épais
    pdf.set_draw_color(*NOIR)
    pdf.set_line_width(0.4)
    pdf.rect(L, ytab, sum(c[2] for c in COLS), pdf.get_y() - ytab)
    pdf.set_line_width(0.2)

    # --- Statistiques ------------------------------------------------------
    pdf.ln(2.5)
    y = pdf.get_y()
    pdf.set_font("DejaVu", "B", 8)
    pdf.cell(0, 4.5, "RÉSUMÉ DE LA CLASSE", new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    stats = [
        ("Effectif", f"{st['effectif']}"),
        ("Garçons", f"{st['garcons']}"),
        ("Filles", f"{st['filles']}"),
        ("Élèves cotés", f"{st['complets']}"),
        ("Réussites", f"{st['reussis']}"),
        ("Échecs", f"{st['echecs']}"),
    ]
    wcell = W / len(stats)
    y = pdf.get_y()
    for k, (lib, val) in enumerate(stats):
        x = L + k * wcell
        pdf.set_xy(x, y)
        pdf.set_fill_color(*GRIS_ENTETE)
        pdf.set_draw_color(*NOIR)
        pdf.set_font("DejaVu", "B", 6.6)
        pdf.cell(wcell, 4, lib, border=1, align="C", fill=True)
        pdf.set_xy(x, y + 4)
        pdf.set_font("DejaVu", "B", 8.5)
        pdf.cell(wcell, 5.5, val, border=1, align="C")
    pdf.set_y(y + 10.5)
    pdf.set_font("DejaVu", "", 6.3)
    pdf.set_text_color(*GRIS_FONCE)
    pdf.multi_cell(0, 3, "Légende : A = absent(e) ; X = non évalué(e) ; — = cote non "
                         "communiquée.",
                   new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_text_color(*NOIR)

    # --- Signature (enseignant uniquement) --------------------------------
    pdf.ln(2)
    y = pdf.get_y()
    pdf.set_font("DejaVu", "", 8)
    pdf.set_xy(L, y)
    pdf.cell(W, 4.5, "Fait à ......................................, "
                     "le ....... / ....... / ...........")
    bloc = 80
    xs = L + W - bloc
    pdf.set_xy(xs, y + 6)
    pdf.set_font("DejaVu", "B", 8.5)
    pdf.cell(bloc, 4.5, "L'enseignant", align="C")
    pdf.set_font("DejaVu", "", 8.5)
    pdf.set_xy(xs, y + 10.5)
    pdf.cell(bloc, 4.5, ENSEIGNANT, align="C")
    pdf.set_xy(xs, y + 15.5)
    pdf.cell(bloc, 4.5, "Signature : ...................................", align="C")


def generer_pdf(classes, chemin):
    pdf = GrillePDF(orientation="P", unit="mm", format="A4")
    pdf.add_font("DejaVu", "", FONT)
    pdf.add_font("DejaVu", "B", FONT_B)
    pdf.set_margins(10, 8, 10)
    pdf.set_auto_page_break(auto=False)
    pdf.alias_nb_pages()
    pdf.set_title(f"Grilles de cotes — Informatique — {ANNEE}")
    pdf.set_author(ENSEIGNANT)
    pdf.set_subject(f"{SCHOOL} — {PERIODE} {ANNEE}")
    for classe, eleves in classes.items():
        page_classe(pdf, classe, eleves)
    pdf.output(chemin)


# --------------------------------------------------------------------------
# Excel
# --------------------------------------------------------------------------
def generer_xlsx(classes, chemin):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.worksheet.page import PageMargins

    wb = Workbook()
    wb.remove(wb.active)
    fin = Side(style="thin", color="808080")
    epais = Side(style="medium", color="000000")
    bord = Border(left=fin, right=fin, top=fin, bottom=fin)
    gris = PatternFill("solid", fgColor="D7D7D7")
    zebre = PatternFill("solid", fgColor="F4F4F4")
    centre = Alignment(horizontal="center", vertical="center", wrap_text=True)
    gauche = Alignment(horizontal="left", vertical="center")

    for classe, eleves in classes.items():
        ws = wb.create_sheet(classe.replace("è", "e"))
        largeurs = [6, 44, 7, 12, 12, 12, 20]
        for i, w in enumerate(largeurs):
            ws.column_dimensions[chr(65 + i)].width = w
        ws.merge_cells("A1:G1")
        ws["A1"] = SCHOOL
        ws["A1"].font = Font(name="Calibri", size=15, bold=True)
        ws.merge_cells("A2:G2")
        ws["A2"] = f"GRILLE DE COTES — COURS D'{COURS}"
        ws["A2"].font = Font(size=12, bold=True)
        ws.merge_cells("A3:G3")
        ws["A3"] = f"{PERIODE} — ANNÉE SCOLAIRE {ANNEE}"
        ws["A3"].font = Font(size=10)
        for r in (1, 2, 3):
            ws.cell(r, 1).alignment = centre
        st = statistiques(eleves)
        ws["A5"], ws["B5"] = "Classe :", classe
        ws["C5"] = "Enseignant :"
        ws.merge_cells("D5:E5")
        ws["D5"] = ENSEIGNANT
        ws["F5"] = "Effectif :"
        ws["G5"] = f"{st['effectif']} (G {st['garcons']} / F {st['filles']})"
        for c in ("A5", "C5", "F5"):
            ws[c].font = Font(bold=True)
        for c in ("B5", "D5", "G5"):
            ws[c].font = Font(bold=True, size=11)

        entetes = ["N°", "Nom complet de l'élève", "Sexe", "1ère P.\n/10", "2ème P.\n/10",
                   "Examen\n/20", "Appréciation"]
        r0 = 7
        for j, t in enumerate(entetes, 1):
            c = ws.cell(r0, j, t)
            c.font = Font(bold=True)
            c.fill = gris
            c.alignment = centre
            c.border = Border(left=fin, right=fin, top=epais, bottom=epais)
        ws.row_dimensions[r0].height = 30

        for i, e in enumerate(eleves):
            r = r0 + 1 + i
            vals = [i + 1, e["nom"], e["sexe"]]
            for v in (e["p1"], e["p2"], e["ex"]):
                vals.append(v)
            for j, v in enumerate(vals, 1):
                ws.cell(r, j, v)
            for j, (v, txt) in enumerate(((e["p1"], e["p1_txt"]), (e["p2"], e["p2_txt"]),
                                          (e["ex"], e["ex_txt"])), 4):
                if v is None:
                    ws.cell(r, j, txt)
                else:
                    ws.cell(r, j).number_format = "0.0#"
            # Appréciation calculée sur la somme des cotes (sur 40), sans l'afficher
            sm = f"SUM(D{r}:F{r})"
            ws.cell(r, 7, (
                f'=IF(COUNT(D{r}:F{r})<3,"{e["appreciation"] if not e["complet"] else "Incomplet"}",'
                f'IF({sm}>=32,"Excellent",IF({sm}>=28,"Très bien",IF({sm}>=24,"Bien",'
                f'IF({sm}>=20,"Assez bien","Insuffisant")))))'))
            for j in range(1, 8):
                c = ws.cell(r, j)
                c.border = bord
                c.alignment = gauche if j == 2 else centre
                if i % 2 == 1:
                    c.fill = zebre
        rl = r0 + len(eleves)
        rs = rl + 2
        ws.cell(rs, 2, "RÉSUMÉ DE LA CLASSE").font = Font(bold=True)
        plage = f"G{r0+1}:G{rl}"
        reussis = "+".join(f'COUNTIF({plage},"{a}")' for a in
                           ("Excellent", "Très bien", "Bien", "Assez bien"))
        resume = [
            ("Effectif", f"=COUNTA(B{r0+1}:B{rl})"),
            ("Garçons", f'=COUNTIF(C{r0+1}:C{rl},"G")'),
            ("Filles", f'=COUNTIF(C{r0+1}:C{rl},"F")'),
            ("Élèves cotés", f"=D{rs+5}+D{rs+6}"),
            ("Réussites", f"={reussis}"),
            ("Échecs", f'=COUNTIF({plage},"Insuffisant")'),
        ]
        for k, (lib, f) in enumerate(resume, 1):
            ws.cell(rs + k, 2, lib).font = Font(bold=True)
            c = ws.cell(rs + k, 4, f)
            c.alignment = centre
            c.font = Font(bold=True)
            for j in (2, 3, 4):
                ws.cell(rs + k, j).border = bord
            ws.cell(rs + k, 2).fill = gris
        rsig = rs + len(resume) + 2
        ws.cell(rsig, 2, "L'enseignant : " + ENSEIGNANT).font = Font(bold=True)
        ws.cell(rsig + 2, 2, "Signature : ............................")
        ws.cell(rsig + 4, 1, "Légende : A = absent(e) ; X = non évalué(e) ; — = cote non "
                             "communiquée.").font = Font(italic=True, size=8)

        ws.print_title_rows = f"{r0}:{r0}"
        ws.page_setup.orientation = "portrait"
        ws.page_setup.paperSize = ws.PAPERSIZE_A4
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 1
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.page_margins = PageMargins(left=0.4, right=0.4, top=0.5, bottom=0.5)
        ws.oddFooter.center.text = f"{SCHOOL} — Informatique — {ANNEE} — &A"
        ws.freeze_panes = f"C{r0+1}"
    wb.save(chemin)


if __name__ == "__main__":
    classes = charger()
    sortie = os.path.join(ICI, "..")
    pdf_path = os.path.join(sortie, f"Grilles_de_cotes_Informatique_{ANNEE}.pdf")
    xlsx_path = os.path.join(sortie, f"Grilles_de_cotes_Informatique_{ANNEE}.xlsx")
    generer_pdf(classes, pdf_path)
    generer_xlsx(classes, xlsx_path)
    for c, el in classes.items():
        s = statistiques(el)
        print(f"{c:7s} effectif {s['effectif']:2d} | cotés {s['complets']:2d} | "
              f"réussite {s['taux']:5.1f}% | moyenne {s['moyenne']:.1f}/40")
    print("Généré :", os.path.abspath(pdf_path))
    print("Généré :", os.path.abspath(xlsx_path))
