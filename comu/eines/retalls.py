#!/usr/bin/env python3
"""Retalla l'espai en blanc dels PDF oficials de la PAU (enunciats i pautes). El fan servir les dues webs.

Ús (sobre PDF que ja tenen només les pàgines d'un exercici; els canvia al mateix lloc):
  python3 comu/eines/retalls.py data/*-27j-*-[es].pdf

Per a CCSS, ccss/eines/retalla.py tria a més les pàgines de cada exercici.

EL CONTINGUT NO ES MODIFICA MAI: només canvien les caixes de la pàgina (MediaBox i CropBox).
  · Els marges de la dreta i de l'esquerra es retallen perquè, al mòbil, la lletra es vegi més gran.
  · Enunciats (-e): fora l'espai per respondre (si és al mig d'una pàgina, la pàgina surt en dos retalls),
    el quadre «Espai per a la correcció» i el número de pàgina.
  · Pautes (-s): la pàgina sencera fins a l'última línia escrita.
Es pot executar tantes vegades com calgui: un PDF ja retallat no canvia.
Requereix pypdf, numpy, pdftoppm, pdftotext (poppler) i qpdf.
"""
import functools
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject

AIRE = 14                               # punts en blanc que es deixen a cada costat
FORAT = 90                              # un espai en blanc més alt que això és espai per respondre
A4 = 842
PEU = 800                               # el número de pàgina és per sota d'aquesta altura (punts des de dalt del full A4)


# ── Mesures (punts des de dalt de la pàgina) ───────────────────────────────

@functools.lru_cache(maxsize=None)
def escrit(pdf, pagina):
    """La pàgina a 1 píxel per punt: cert on hi ha alguna cosa escrita."""
    out = subprocess.run(['pdftoppm', '-r', '72', '-gray', '-f', str(pagina), '-l', str(pagina), pdf],
                         capture_output=True, check=True).stdout
    m = re.match(rb'P5\s+(\d+)\s+(\d+)\s+255\s', out)
    w, h = int(m[1]), int(m[2])
    return np.frombuffer(out[m.end():], dtype=np.uint8).reshape(h, w) < 200


@functools.lru_cache(maxsize=None)
def peu(pdf, pagina):
    """On comença el peu, mesurat des de dalt de la pàgina: si ja s'havia retallat per dalt, el peu és més amunt."""
    tallat = max(0, round(A4 - float(PdfReader(pdf).pages[pagina - 1].mediabox.top)))
    return PEU - tallat


def tinta(pdf, pagina):
    """Files amb alguna cosa escrita."""
    return np.where(escrit(pdf, pagina).any(axis=1))[0]


def costats(pdf, pagina):
    """(x0, x1): de la primera a l'última columna amb alguna cosa escrita a la pàgina, sense comptar-hi el
    número de pàgina (és al peu, més enfora que el text)."""
    columnes = np.where(escrit(pdf, pagina)[:int(peu(pdf, pagina))].any(axis=0))[0]
    return float(columnes[0]), float(columnes[-1] + 1)


def paraules(pdf, pagina):
    """[(text, x0, y0, x1, y1), …] de la pàgina."""
    out = subprocess.run(['pdftotext', '-bbox', '-f', str(pagina), '-l', str(pagina), pdf, '-'],
                         capture_output=True, text=True, check=True).stdout
    return [(m[5], float(m[1]), float(m[2]), float(m[3]), float(m[4])) for m in
            re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out)]


def on_comenca(pars, *mots):
    """Altura (dalt) de la primera línia que comença amb aquestes paraules seguides, o None."""
    for i in range(len(pars) - len(mots) + 1):
        if all(pars[i + k][0] == mots[k] for k in range(len(mots))):
            return pars[i][2]
    return None


def retalls(pdf, pagina, des=0.0, fins=None):
    """[(y0, y1), …]: els trossos escrits entre «des» i «fins» (si no es diu, el peu), amb una mica d'aire. Un tros sense paraules
    (la quadrícula per dibuixar-hi la regió factible) és espai per respondre i no surt."""
    fins = peu(pdf, pagina) if fins is None else fins
    pars = paraules(pdf, pagina)
    quadre = on_comenca(pars, 'Espai', 'per')              # «Espai per a la correcció» / «al corrector/a»
    maxim = min(fins, (quadre - 9) if quadre else fins)
    files = tinta(pdf, pagina)
    files = files[(files >= des) & (files < maxim)]
    if not len(files):
        return []
    grups = np.split(files, np.where(np.diff(files) > FORAT)[0] + 1)
    trossos = []
    for g in grups:
        y0, y1 = max(des, g[0] - AIRE), min(maxim, g[-1] + AIRE)
        if any(y0 <= p[2] and p[4] <= y1 + 1 for p in pars):
            trossos.append((float(y0), float(y1)))
    return trossos


# ── Construcció ────────────────────────────────────────────────────────────

def amplada(peces):
    """L'amplada de totes les pàgines: la del tros més ample, amb una mica d'aire."""
    return 2 * AIRE + max(x1 - x0 for x0, x1 in (costats(pdf, pagina) for pdf, pagina, _, _ in peces))


def desa(peces, desti):
    """peces: [(pdf, pàgina, y0, y1), …] → un PDF amb una pàgina per peça, totes de la mateixa amplada."""
    w = PdfWriter()
    lectors = {}
    ample = amplada(peces)
    for pdf, pagina, y0, y1 in peces:
        r = lectors.setdefault(pdf, PdfReader(pdf))
        p = w.add_page(r.pages[pagina - 1])
        x_pag, dalt = float(p.mediabox.left), float(p.mediabox.top)     # no són (0, 842) si la pàgina ja s'havia retallat
        esquerra = x_pag + max(0.0, min(costats(pdf, pagina)[0] - AIRE, float(p.mediabox.width) - ample))
        caixa = RectangleObject([esquerra, dalt - y1, esquerra + ample, dalt - y0])
        for nom in ('mediabox', 'cropbox', 'trimbox', 'bleedbox', 'artbox'):
            setattr(p, nom, caixa)
        if '/Annots' in p:
            del p['/Annots']
    w.add_metadata({'/Title': os.path.basename(desti)[:-4], '/Author': 'Generalitat de Catalunya. Oficina d’Accés a la Universitat'})
    with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as t:
        w.write(t)
    subprocess.run(['qpdf', '--object-streams=generate', '--recompress-flate', '--compression-level=9', '--deterministic-id',
                    t.name, desti], check=True)
    os.unlink(t.name)


def passada(fitxer):
    """Refà un -e.pdf o un -s.pdf sense l'espai en blanc. Torna False si ja ho estava (i no el toca)."""
    escrit.cache_clear()
    peu.cache_clear()
    pagines = PdfReader(fitxer).pages
    if fitxer.endswith('-e.pdf'):
        peces = [(fitxer, k, *r) for k in range(1, len(pagines) + 1) for r in retalls(fitxer, k)]
    elif fitxer.endswith('-s.pdf'):
        peces = [(fitxer, k, 0.0, float(tinta(fitxer, k)[-1] + AIRE)) for k in range(1, len(pagines) + 1)]
    else:
        raise SystemExit(f'{fitxer}: ha d\'acabar en -e.pdf o -s.pdf')
    ample, marge = amplada(peces), 3                        # punts que poden ballar en mesurar una pàgina ja retallada
    if len(peces) == len(pagines) and all(abs(float(p.mediabox.width) - ample) < marge and y0 < marge and float(p.mediabox.height) - y1 < marge
                                          for p, (_, _, y0, y1) in zip(pagines, peces)):
        return False
    desa(peces, fitxer)
    return True


def neteja(fitxer):
    """Passades fins que no canvia res: sense el quadre de la correcció, alguna pàgina encara es pot estrènyer."""
    canvia = False
    while passada(fitxer):
        canvia = True
    return canvia


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    fets = sum(neteja(f) for f in sys.argv[1:])
    print(f'{fets} PDF retallats' + (f'; {len(sys.argv) - 1 - fets} ja ho estaven' if fets < len(sys.argv) - 1 else ''))
