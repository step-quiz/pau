#!/usr/bin/env python3
"""Retalla els PDF oficials de la PAU de Matemàtiques Aplicades a les CCSS i
genera ccss/data/<id>-e.pdf (enunciat) i ccss/data/<id>-s.pdf (pauta).

Ús:
  python3 ccss/eines/retalla.py <carpeta amb els PDF oficials> [id ...]

Els PDF oficials NO són al repositori (no s'hi han de pujar mai sencers): es
baixen de Canal Universitats → PAU → Models d'exàmens d'anys anteriors →
Matemàtiques Aplicades a les Ciències Socials. La carpeta els ha de tenir amb
els noms de la taula EXAMENS (macs26o.pdf, macs25jl.pdf…).

Què fa: tria les pàgines de cada exercici i en retalla els marges buits (MediaBox
i CropBox). EL CONTINGUT NO ES MODIFICA MAI. Els marges de la dreta i de
l'esquerra també es retallen, perquè al mòbil la lletra es vegi més gran.
  · Enunciats: fora l'espai per respondre (si és al mig d'una pàgina, la pàgina
    surt en dos retalls), el quadre «Espai per a la correcció» i, a la pregunta
    1, les instruccions generals de l'examen.
  · Exercici 4 (des del 2025): l'opció A és la introducció comuna i l'opció A;
    l'opció B, la introducció comuna i, a part, l'opció B.
  · Pautes: la pàgina sencera fins a l'última línia escrita.

Per afegir una convocatòria: una línia a EXAMENS i executar-ho amb els ids nous.
Requereix pypdf, numpy, pdftoppm, pdftotext (poppler) i qpdf.
"""
import os
import sys
from collections import namedtuple

CCSS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(CCSS), 'comu', 'eines'))
from retalls import AIRE, desa, on_comenca, paraules, retalls, tinta  # noqa: E402  (les mides i els retalls, comuns a les dues webs)

DATA = os.path.join(CCSS, 'data')

# ── Els exàmens ────────────────────────────────────────────────────────────
# codi: (PDF de l'enunciat, primera pàgina − 1, PDF de la pauta, {exercici: pàgines de la pauta}, categories)
# Fins al 2024 hi havia sis qüestions (q1…q6), una per doble pàgina (2-3, 4-5…).
# Des del 2025, tres exercicis (q1…q3), també per doble pàgina, i l'exercici 4 a
# la pàgina 8 (i, de vegades, 9), amb les opcions A i B.
Examen = namedtuple('Examen', 'e desp s pauta cats')
EXAMENS = {
    '23j':  Examen('macs23jl', 0, 'macs23jp', {'q1': [1], 'q2': [2], 'q3': [3], 'q4': [4], 'q5': [5, 6], 'q6': [7]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'alg', 'q4': 'alg', 'q5': 'ana', 'q6': 'ana'}),
    '23j2': Examen('macs23jl', 16, 'macs23jp', {'q1': [8], 'q2': [9, 10], 'q3': [11], 'q4': [12], 'q5': [13], 'q6': [14]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'alg', 'q4': 'ana', 'q5': 'alg', 'q6': 'ana'}),
    '23s':  Examen('macs23sl', 0, 'macs23sp', {'q1': [1], 'q2': [2, 3], 'q3': [4, 5], 'q4': [6], 'q5': [7], 'q6': [8, 9]},
                   {'q1': 'alg', 'q2': 'ana', 'q3': 'alg', 'q4': 'ana', 'q5': 'alg', 'q6': 'alg'}),
    '24j':  Examen('macs24jl', 0, 'macs24jp', {'q1': [1, 2], 'q2': [3, 4], 'q3': [5], 'q4': [6], 'q5': [7], 'q6': [8]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'ana', 'q4': 'alg', 'q5': 'pro', 'q6': 'pro'}),
    '24i':  Examen('macs24jl_tei', 0, 'macs24jp_tei', {'q1': [1, 2], 'q2': [3], 'q3': [4], 'q4': [5, 6], 'q5': [7], 'q6': [8, 9]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'ana', 'q4': 'alg', 'q5': 'pro', 'q6': 'pro'}),
    '24s':  Examen('macs24sl', 0, 'macs24sp', {'q1': [1, 2], 'q2': [3], 'q3': [4], 'q4': [5], 'q5': [6], 'q6': [7]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'ana', 'q4': 'alg', 'q5': 'pro', 'q6': 'pro'}),
    '25j':  Examen('macs25jl', 0, 'macs25jp', {'q1': [1], 'q2': [2, 3], 'q3': [4, 5], 'q4a': [6, 7], 'q4b': [8, 9]},
                   {'q1': 'alg', 'q2': 'ana', 'q3': 'pro', 'q4a': 'tra', 'q4b': 'tra'}),
    '25i':  Examen('macs25jl_tei', 0, 'macs25jp_tei', {'q1': [1, 2], 'q2': [3, 4], 'q3': [5, 6], 'q4a': [7, 8], 'q4b': [9, 10]},
                   {'q1': 'alg', 'q2': 'pro', 'q3': 'ana', 'q4a': 'tra', 'q4b': 'tra'}),
    '25s':  Examen('macs25sl', 0, 'macs25sp', {'q1': [1, 2], 'q2': [3], 'q3': [4, 5], 'q4a': [6, 7], 'q4b': [8, 9]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'pro', 'q4a': 'tra', 'q4b': 'tra'}),
    '26j':  Examen('macs26o', 0, 'macs26o', {'q1': [13, 14], 'q2': [15, 16], 'q3': [17, 18, 19], 'q4a': [20, 21, 22], 'q4b': [23, 24]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'pro', 'q4a': 'tra', 'q4b': 'tra'}),
    '26j2': Examen('macs26o_tei', 0, 'macs26o_tei', {'q1': [13, 14], 'q2': [15, 16], 'q3': [17, 18], 'q4a': [19, 20], 'q4b': [21, 22]},
                   {'q1': 'alg', 'q2': 'pro', 'q3': 'ana', 'q4a': 'tra', 'q4b': 'tra'}),
    '26s':  Examen('macs26e', 0, 'macs26e', {'q1': [13, 14], 'q2': [15, 16], 'q3': [17, 18, 19], 'q4a': [20, 21], 'q4b': [22, 23]},
                   {'q1': 'ana', 'q2': 'alg', 'q3': 'pro', 'q4a': 'tra', 'q4b': 'tra'}),
}
OPCIO_B_CONTINUA = {'26j2', '26s'}      # l'opció B segueix a la pàgina 9


def enunciat(ex, q, codi, dir_):
    pdf = os.path.join(dir_, ex.e + '.pdf')
    n = int(q[1])
    if q in ('q4a', 'q4b'):
        pars = paraules(pdf, 8)
        a, b = on_comenca(pars, 'OPCIÓ', 'A'), on_comenca(pars, 'OPCIÓ', 'B')
        if q == 'q4a':
            trossos = [(8, r) for r in retalls(pdf, 8, fins=b - 1)]
        else:
            trossos = [(8, r) for r in retalls(pdf, 8, fins=a - 1) + retalls(pdf, 8, des=b - 1)]
            if codi in OPCIO_B_CONTINUA:
                trossos += [(9, r) for r in retalls(pdf, 9)]
        return [(pdf, pagina, *r) for pagina, r in trossos]
    peces = []
    for i, pagina in enumerate((2 * n + ex.desp, 2 * n + 1 + ex.desp)):
        des = 0.0
        if i == 0 and n == 1:                       # fora les instruccions generals
            pars = paraules(pdf, pagina)
            des = (on_comenca(pars, 'Exercici', '1') or on_comenca(pars, '1.')) - 3
        peces += [(pdf, pagina, *r) for r in retalls(pdf, pagina, des=des)]
    return peces


def pauta(ex, q, dir_):
    pdf = os.path.join(dir_, ex.s + '.pdf')
    return [(pdf, p, 0.0, min(842.0, tinta(pdf, p)[-1] + AIRE)) for p in ex.pauta[q]]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dir_, demanats = sys.argv[1], set(sys.argv[2:])
    os.makedirs(DATA, exist_ok=True)
    total = 0
    for codi, ex in EXAMENS.items():
        for q in ex.pauta:
            id_ = f'{ex.cats[q]}-{codi}-{q}'
            if demanats and id_ not in demanats:
                continue
            desa(enunciat(ex, q, codi, dir_), os.path.join(DATA, id_ + '-e.pdf'))
            desa(pauta(ex, q, dir_), os.path.join(DATA, id_ + '-s.pdf'))
            total += 1
    print(f'{total} exercicis retallats a {DATA}')


if __name__ == '__main__':
    main()
