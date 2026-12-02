import subprocess, shutil, os, tempfile
# Run from anywhere: python3 procediments/proves/mutacions/<this file>
ORIG=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
MUT=[
 ('ruffini.js', "const candidats = q => divisors(q[q.length - 1]).flatMap(d => [d, -d]);", "const candidats = q => divisors(q[q.length - 1]).flatMap(d => [-d, d]);", 'candidats en un altre ordre (−1 abans que 1)'),
 ('ruffini.js', "    mig.push(baix[i - 1] * r);", "    mig.push(baix[i - 1] * -r);", 'multiplica per −r'),
 ('ruffini.js', "    const cs = candidats(q).filter(c => !fallats.has(c));", "    const cs = candidats(q);", 'torna a provar els candidats descartats'),
 ('ruffini.js', "      if (residu !== 0 && fallSencer) {", "      if (residu !== 0 && fallSencer && false) {", 'tots els intents fallits sencers'),
 ('ruffini.js', "          + (grau === 2 ?", "          + (grau === 7 ?", 'no diu que el grau 2 es podria acabar amb la fórmula'),
 ('ruffini.js', "      const quocient = baix.slice(0, -1);", "      const quocient = q.slice(0, -1);", 'quocient llegit de la fila de dalt'),
 ('ruffini.js', "  g.files[FILA.factors] = nomP + (lead === 1 ? '' :", "  g.files[FILA.factors] = nomP + (true ? '' :", 'oblida el coeficient principal a la factorització'),
 ('ruffini.js', "    + (vegades(r) > 1 ? K(`Am${i}`, `\\\\ \\\\text{(${NOM_MULT[vegades(r)]})}`) : '')).join(',\\\\quad ');", "    + '').join(',\\\\quad ');", 'no diu quines arrels són dobles'),
]
det=0
for f,a,b,nom in MUT:
    d=os.path.join(tempfile.gettempdir(), 'pau-mutacio-mru'); shutil.rmtree(d, ignore_errors=True); shutil.copytree(ORIG, d, ignore=shutil.ignore_patterns('mutacions', 'navegador', 'eines'))
    p=os.path.join(d,f); s=open(p).read()
    if s.count(a)!=1: print('NO APLICA', nom, s.count(a)); continue
    open(p,'w').write(s.replace(a,b,1))
    try: r=subprocess.run(['node', os.path.join(d,'proves/comprova.js'), 'Ruffini'], capture_output=True, text=True, timeout=300)
    except subprocess.TimeoutExpired: print('NO DETECTADA (massa temps)', nom); continue
    fa=r.returncode!=0; det+=fa
    l=[x for x in r.stdout.splitlines() if x.strip().startswith('·')][:1]
    print(('DETECTADA ' if fa else 'NO DETECTADA ')+nom, '|', l[0].strip()[:160] if l else '')
print(f'{det}/{len(MUT)}')
