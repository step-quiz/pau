#!/usr/bin/env python3
"""Compila les pistes de CCSS (ccss/pistes/src/<id>.tex) i genera ccss/data/<id>-p.pdf.

És pistes/build.py (el de la web de Matemàtiques) amb altres carpetes: les mateixes
opcions, els mateixos avisos i el mateix resultat reproduïble.

Ús:
  python3 ccss/pistes/build.py                      # compila totes les pistes
  python3 ccss/pistes/build.py pro-25j-q3 ...       # compila només aquestes
  python3 ccss/pistes/build.py --png DIR pro-...    # a més, desa una imatge PNG de cada pista a DIR
"""
import importlib.util
import os
import sys

PISTES = os.path.dirname(os.path.abspath(__file__))
CCSS = os.path.dirname(PISTES)
COMU = os.path.join(os.path.dirname(CCSS), 'pistes')      # pistes/ de la web de Matemàtiques

spec = importlib.util.spec_from_file_location('build_comu', os.path.join(COMU, 'build.py'))
comu = importlib.util.module_from_spec(spec)
spec.loader.exec_module(comu)

comu.SRC = os.path.join(PISTES, 'src')
comu.DATA = os.path.join(CCSS, 'data')
# pistaccss.sty carrega pista.sty, que és a pistes/src/ (els «:» finals: i on LaTeX busca sempre).
comu.ENTORN['TEXINPUTS'] = os.pathsep.join(['.', os.path.join(COMU, 'src'), ''])

if __name__ == '__main__':
    if '--zip' in sys.argv:
        sys.exit('--zip només existeix per a les pistes de Matemàtiques.')
    comu.__doc__ = __doc__
    comu.main()
