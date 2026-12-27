/* ═══════════════════════════════════════════════════════════════════
   area-corbes.js — Procediment: àrea entre dues corbes
   ───────────────────────────────────────────────────────────────────
   Dades: f(x) i g(x), polinomis de grau 3 com a màxim (coeficients
   enters entre −9 i 9). La regió és la que tanquen les dues corbes:
   del primer punt de tall a l'últim (n'hi ha d'haver dos, almenys, i
   racionals). O un dels problemes fixos (ALTRES), que fan el que els polinomis
   no fan i a la PAU sí que surt: sinus i cosinus, una exponencial i k/(x + 1).
   Adreça: area-corbes.html?f=x^2&g=x+2, o area-corbes.html?p=sinus

   Passos:
     1. h(x) = f(x) − g(x);
     2. els punts de tall: h(x) = 0 (Integrals.passosTalls: l'equació es
        queda a la vista i els càlculs van a la fila de treball);
     3. la gràfica (on hi havia els càlculs de l'equació), amb la
        regió ombrejada;
     4. una primitiva H(x) de h (C = 0);
     5. la integral de h a cada tros, per Barrow;
     6. l'àrea: la suma dels valors absoluts. No es mira quina corba va
        per sobre a cada tros (David): el valor absolut ja ho resol.
   Els problemes fixos van igual, amb un guió escrit a mà (passosFixos): els
   talls es resolen en una sola fila, d'esquerra a dreta i sense esborrar-los; la
   primitiva surt com a «Integrals immediates»; i H(r) i H(l) tenen fila pròpia.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: Ff…, Fg… f i g (prefixos p, q); Dl… la diferència (prefix h);
   Z… els talls; Gl… H(x) (prefixos i, j); Vr…, Vl… H(r) i H(l) (només als
   problemes fixos); J<k> les integrals; A… l'àrea.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Mt = arrel.Matrius;
const Gr = arrel.Grafiques;
const Ig = arrel.Integrals;
const {Fraccio, texNombre, texEntreParentesis, texPolinomi} = M;
const {clau: K, rel: R} = F;

const MAX_COEF = 9;
const PER_DEFECTE = Object.freeze({a3: 0, a2: 1, a1: 0, a0: 0, b3: 0, b2: 0, b1: 1, b0: 2, fixa: ''});

const UNA_PRIMITIVA = 'Una primitiva de $f(x) - g(x)$, per aplicar la regla de Barrow.';
/*
 * Els problemes fixos. f, g, dif: les funcions i la diferència, en TeX, i F1, F2 com a nombres (per al dibuix); equacio, primitiva, Hr, Hl: els
 * trossos de cada fila, d'esquerra a dreta, [TeX, text]; l, r: els extrems de la regió, en TeX; finestra, marques, vertical: el dibuix;
 * integral: el que surt de H(r) − H(l); area: l'àrea, exacta i arrodonida.
 */
const ALTRES = Object.freeze({
  sinus: {
    enunciat: 'Calcula l\'àrea de la regió limitada per l\'eix d\'ordenades i les corbes $y = 4\\cos\\dfrac{x}{2}$ i $y = 4\\sin\\dfrac{x}{2}$, des de $x = 0$ fins al primer punt on es tallen.',
    resum: 'f(x) = 4\\cos\\frac{x}{2},\\ \\ g(x) = 4\\sin\\frac{x}{2}',
    f: '4\\cos\\dfrac{x}{2}', g: '4\\sin\\dfrac{x}{2}', dif: '4\\cos\\dfrac{x}{2} - 4\\sin\\dfrac{x}{2}', F1: x => 4 * Math.cos(x / 2), F2: x => 4 * Math.sin(x / 2),
    equacio: [
      ['4\\cos\\dfrac{x}{2} - 4\\sin\\dfrac{x}{2} = 0', 'La regió comença a l\'eix d\'ordenades, $x = 0$. Per saber on acaba, busca on es tallen les corbes: $f(x) - g(x) = 0$.'],
      ['4\\cos\\dfrac{x}{2} = 4\\sin\\dfrac{x}{2}', 'Passa el sinus a l\'altre costat.'],
      ['1 = \\tan\\dfrac{x}{2}', 'Divideix els dos costats entre $4\\cos\\frac{x}{2}$, que aquí no pot ser $0$. El sinus entre el cosinus és la tangent.'],
      ['\\dfrac{x}{2} = \\dfrac{\\pi}{4}', 'Treballa en radiants: el primer angle positiu que té tangent $1$ és $\\frac{\\pi}{4}$.'],
      ['x = \\dfrac{\\pi}{2}', 'Multiplica els dos costats per $2$. La regió va de $x = 0$ a $x = \\frac{\\pi}{2}$.'],
    ],
    l: '0', r: '\\frac{\\pi}{2}', finestra: [-0.5, 2.3], marques: [{x: Math.PI / 2, text: 'π/2'}],
    primitiva: [
      ['\\displaystyle\\int\\left(4\\cos\\dfrac{x}{2} - 4\\sin\\dfrac{x}{2}\\right)dx', UNA_PRIMITIVA],
      ['8\\displaystyle\\int\\dfrac{1}{2}\\cos\\dfrac{x}{2}\\,dx - 8\\displaystyle\\int\\dfrac{1}{2}\\sin\\dfrac{x}{2}\\,dx', 'A dins hi ha de ser la derivada de l\'interior: $\\left(\\frac{x}{2}\\right)\' = \\frac{1}{2}$. Multiplica a dins per $\\frac{1}{2}$ i a fora per $2$: $4 \\cdot 2 = 8$.'],
      ['8\\sin\\dfrac{x}{2} + 8\\cos\\dfrac{x}{2}', 'Ara són immediates, amb $u = \\frac{x}{2}$: $\\int u\'\\cos u\\,dx = \\sin u + C$ i $\\int u\'\\sin u\\,dx = -\\cos u + C$. Agafa $C = 0$.'],
    ],
    Hr: [['8\\sin\\dfrac{\\pi}{4} + 8\\cos\\dfrac{\\pi}{4}', 'Calcula $H\\left(\\frac{\\pi}{2}\\right)$: la meitat de $\\frac{\\pi}{2}$ és $\\frac{\\pi}{4}$.'],
      ['8 \\cdot \\dfrac{\\sqrt{2}}{2} + 8 \\cdot \\dfrac{\\sqrt{2}}{2}', 'El sinus i el cosinus de $\\frac{\\pi}{4}$ valen $\\frac{\\sqrt{2}}{2}$.'],
      ['8\\sqrt{2}', 'Opera: $4\\sqrt{2} + 4\\sqrt{2} = 8\\sqrt{2}$.']],
    Hl: [['8\\sin 0 + 8\\cos 0', 'Calcula $H(0)$: substitueix $x$ per $0$.'], ['8', 'El sinus de $0$ val $0$, i el cosinus de $0$ val $1$.']],
    integral: ['8\\sqrt{2} - 8'], area: ['8\\sqrt{2} - 8', '3{,}31'],
  },
  exponencial: {
    enunciat: 'Calcula l\'àrea de la regió limitada per la corba $y = 4e^{2x}$ i les rectes $y = 4$ i $x = 1$.',
    resum: 'f(x) = 4e^{2x},\\ \\ g(x) = 4,\\ \\ x = 1',
    f: '4e^{2x}', g: '4', dif: '4e^{2x} - 4', F1: x => 4 * Math.exp(2 * x), F2: () => 4,
    equacio: [
      ['4e^{2x} - 4 = 0', 'La regió acaba a la recta $x = 1$. Per saber on comença, busca on es tallen les gràfiques de $f$ i $g$: $f(x) - g(x) = 0$.'],
      ['e^{2x} = 1', 'Passa el $4$ a l\'altre costat i divideix els dos costats entre $4$.'],
      ['2x = 0', 'Una exponencial només val $1$ si l\'exponent val $0$.'],
      ['x = 0', 'Divideix els dos costats entre $2$. La regió va de $x = 0$ a $x = 1$.'],
    ],
    l: '0', r: '1', finestra: [-0.45, 1.15], marques: [{x: 1, text: '1'}], vertical: 1,
    primitiva: [
      ['\\displaystyle\\int(4e^{2x} - 4)\\,dx', UNA_PRIMITIVA],
      ['2\\displaystyle\\int 2e^{2x}\\,dx - \\displaystyle\\int 4\\,dx', 'A dins hi ha de ser la derivada de l\'exponent: $(2x)\' = 2$. Escriu el primer $4$ com a $2 \\cdot 2$ i treu un $2$ fora.'],
      ['2e^{2x} - 4x', 'Ara són immediates: $\\int u\'\\,e^{u}\\,dx = e^{u} + C$, amb $u = 2x$, i $\\int 4\\,dx = 4x + C$. Agafa $C = 0$.'],
    ],
    Hr: [['2e^{2 \\cdot 1} - 4 \\cdot 1', 'Calcula $H(1)$: substitueix $x$ per $1$.'], ['2e^{2} - 4', 'Opera.']],
    Hl: [['2e^{2 \\cdot 0} - 4 \\cdot 0', 'Calcula $H(0)$: substitueix $x$ per $0$.'], ['2', 'Opera: $e^{0} = 1$.']],
    integral: ['2e^{2} - 4 - 2', '2e^{2} - 6'], area: ['2e^{2} - 6', '8{,}78'],
  },
  racional: {
    enunciat: 'Calcula l\'àrea de la regió tancada per la recta $y = 4 - x$ i la corba $y = \\dfrac{4}{x + 1}$.',
    resum: 'f(x) = 4 - x,\\ \\ g(x) = \\frac{4}{x + 1}',
    f: '4 - x', g: '\\dfrac{4}{x + 1}', dif: '4 - x - \\dfrac{4}{x + 1}', F1: x => 4 - x, F2: x => 4 / (x + 1),
    equacio: [
      ['4 - x - \\dfrac{4}{x + 1} = 0', 'Els punts de tall: $f(x) = g(x)$, és a dir, $f(x) - g(x) = 0$.'],
      ['(4 - x) \\cdot (x + 1) - 4 = 0', 'Multiplica els dos costats per $x + 1$, per treure el denominador.'],
      ['-x^{2} + 3x = 0', 'Fes el producte i agrupa: $4x + 4 - x^{2} - x - 4 = -x^{2} + 3x$.'],
      ['x \\cdot (-x + 3) = 0', 'Treu factor comú $x$.'],
      ['x = 0\\ \\text{ o }\\ x = 3', 'Un producte val $0$ si algun factor val $0$. Cap de les dues solucions anul·la el denominador. La regió va de $x = 0$ a $x = 3$.'],
    ],
    l: '0', r: '3', finestra: [-0.45, 3.6], marques: [{x: 3, text: '3'}],
    primitiva: [
      ['\\displaystyle\\int\\left(4 - x - \\dfrac{4}{x + 1}\\right)dx', UNA_PRIMITIVA],
      ['\\displaystyle\\int(4 - x)\\,dx - 4\\displaystyle\\int\\dfrac{1}{x + 1}\\,dx', 'Separa la fracció i treu el $4$ fora. A dins ja hi ha la derivada del denominador: $(x + 1)\' = 1$.'],
      ['4x - \\dfrac{x^{2}}{2} - 4\\ln|x + 1|', 'Integra el polinomi terme a terme. La fracció és immediata: $\\int \\frac{u\'}{u}\\,dx = \\ln|u| + C$, amb $u = x + 1$. Agafa $C = 0$.'],
    ],
    Hr: [['4 \\cdot 3 - \\dfrac{3^{2}}{2} - 4\\ln|3 + 1|', 'Calcula $H(3)$: substitueix $x$ per $3$.'], ['12 - \\dfrac{9}{2} - 4\\ln 4', 'Calcula cada terme.'], ['\\dfrac{15}{2} - 4\\ln 4', 'Opera: $12 - \\frac{9}{2} = \\frac{15}{2}$.']],
    Hl: [['4 \\cdot 0 - \\dfrac{0^{2}}{2} - 4\\ln|0 + 1|', 'Calcula $H(0)$: substitueix $x$ per $0$.'], ['0', 'Tots els termes valen $0$, perquè $\\ln 1 = 0$.']],
    integral: ['\\dfrac{15}{2} - 4\\ln 4'], area: ['\\dfrac{15}{2} - 4\\ln 4', '1{,}95'],
  },
});
const fix = id => Object.freeze(Object.assign({}, PER_DEFECTE, {fixa: id}));
const EXEMPLES = Object.freeze([
  PER_DEFECTE,                                                                  // paràbola i recta
  {a3: 0, a2: -1, a1: 0, a0: 4, b3: 0, b2: 1, b1: -2, b0: 0, fixa: ''},                   // dues paràboles
  {a3: 1, a2: 0, a1: 0, a0: 0, b3: 0, b2: 0, b1: 1, b0: 0, fixa: ''},                     // cúbica i recta: dos trossos
  {a3: 1, a2: 0, a1: -3, a0: 0, b3: 0, b2: 0, b1: 1, b0: 0, fixa: ''},
  {a3: 0, a2: 2, a1: -3, a0: 0, b3: 0, b2: 1, b1: 1, b0: -3, fixa: ''},
  ...Object.keys(ALTRES).map(fix),
]);
const termesF = v => Dd.termesAmb(v, 'a', 3), termesG = v => Dd.termesAmb(v, 'b', 3);
const COEFS_F = ['a0', 'a1', 'a2', 'a3'], COEFS_G = ['b0', 'b1', 'b2', 'b3'];
/** h = f − g: coeficients de grau 0 cap amunt (sense zeros al final). */
function diferencia(v) {
  const p = [0, 1, 2, 3].map(n => Fraccio.de(v[COEFS_F[n]] - v[COEFS_G[n]]));
  while (p.length > 1 && p[p.length - 1].esZero()) p.pop();
  return p;
}

function valida(v) {
  if (v.fixa) return ALTRES[v.fixa] ? null : 'Aquest problema no existeix.';
  if (!COEFS_F.concat(COEFS_G).every(id => Number.isInteger(v[id]) && Math.abs(v[id]) <= MAX_COEF)) return `Els coeficients han de ser enters entre −${MAX_COEF} i ${MAX_COEF}.`;
  const h = diferencia(v);
  if (h.length < 2) return h[0].esZero() ? 'Les dues funcions són iguals: no tanquen cap regió.' : 'f(x) − g(x) és constant: les corbes no es tallen.';
  const problema = Mt.problemaArrels(h);
  if (problema === 'irracionals' || problema === 'sense arrel entera') return 'Els punts de tall no són nombres racionals: aquest procediment no els pot trobar exactament. Tria unes altres funcions.';
  const talls = Ig.passosTalls(F.guio(5), {p: h, X: 'x', files: {equacio: 0, lliures: [1, 2, 3, 4]}, inici: ''});
  if (talls.length < 2) return 'Les corbes s\'han de tallar almenys en dos punts per tancar una regió.';
  return null;
}

/** «Un altre exemple»: dues corbes que es tallen en punts enters (g més un polinomi amb aquestes arrels). */
function atzar(s) {
  const r = s.enter(-3, 1), k = s.tria([1, -1]);
  const cubica = s.enter(0, 2) === 0;
  const h = Dd.deArrels(cubica ? s.tria([[r - 1, r, r + 1], [r, r + 1, r + 3], [-2, 0, 2]]) : [r, r + s.enter(1, 4)], k, 'h');
  const g = {b3: 0, b2: cubica ? 0 : s.enter(-1, 1), b1: s.enter(-3, 3), b0: s.enter(-4, 4)};
  return Object.assign(g, Object.fromEntries([0, 1, 2, 3].map(n => ['a' + n, g['b' + n] + h['h' + n]])), {fixa: ''});
}

/** Llegeix un polinomi de l'adreça cap als camps prefix0…prefix3. Torna un error o null. */
function llegeixPolinomi(text, v, prefix, nom) {
  const coefs = M.polinomi(M.llegeix(text));
  if (!coefs) return `La funció ${nom} de l'adreça, «${text}», no és un polinomi.`;
  if (coefs.length - 1 > 3) return `La funció ${nom} de l'adreça, «${text}», és de grau ${coefs.length - 1}. El grau màxim és 3.`;
  if (!coefs.every(c => c.esEnter())) return `La funció ${nom} de l'adreça, «${text}», té coeficients que no són enters.`;
  [0, 1, 2, 3].forEach(n => { v[prefix + n] = coefs[n] ? coefs[n].num : 0; });
  return null;
}

function llegeixAdreca(p) {
  if (p.p !== undefined) return ALTRES[p.p] ? {valors: Object.assign({}, fix(p.p))} : {error: `No hi ha cap problema «${p.p}».`};
  const v = Object.assign({}, PER_DEFECTE);
  try {
    for (const [id, prefix] of [['f', 'a'], ['g', 'b']]) {
      if (p[id] === undefined) continue;
      const error = llegeixPolinomi(p[id], v, prefix, id);
      if (error) return {error};
    }
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc l'adreça: ${e.message}`};
    throw e;
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}
const escriuAdreca = v => (v.fixa ? {p: v.fixa} : {f: M.textPolinomi(termesF(v)), g: M.textPolinomi(termesG(v))});
const enunciat = v => (v.fixa ? ALTRES[v.fixa].enunciat : `Calcula l'àrea de la regió tancada per les corbes $y = ${texPolinomi(termesF(v))}$ i $y = ${texPolinomi(termesG(v))}$.`);
const resum = v => (v.fixa ? ALTRES[v.fixa].resum : `f(x) = ${texPolinomi(termesF(v))},\\ \\ g(x) = ${texPolinomi(termesG(v))}`);

/** L'amplada (px) d'una fila de la pissarra, per als problemes fixos: les cadenes fan una altra línia si no hi caben. */
const AMPLE_FILA = 760;
/** Files de la pissarra: les de la resolució de h(x) = 0 es reaprofiten després. */
const FILA = Object.freeze({funcions: 0, diferencia: 1, equacio: 2, lliures: Object.freeze([3, 4, 5, 6]),
  grafica: 3, primitiva: 4, valorDreta: 5, valorEsquerra: 6, integrals: 7, area: 8});
const FILES = 9;

const llista = (linies, espai = '8pt') => (linies.length > 1 ? `\\begin{array}{l} ${linies.join(` \\\\[${espai}] `)} \\end{array}` : linies[0]);
const texInterval = (l, r) => `[${texNombre(l)},\\ ${texNombre(r)}]`;
const entreParentesis = termes => (termes.length > 1 || (termes[0] && Fraccio.de(termes[0].c).signe() < 0) ? `(${texPolinomi(termes)})` : texPolinomi(termes));

/** El guió dels problemes fixos: tot en fila, d'esquerra a dreta, i sense esborrar res. */
function passosFixos(p) {
  const g = F.guio(FILES);
  g.files[FILA.funcions] = llista([F.membreEsquerre('Ff', 'f', 'x') + K('pT', p.f), F.membreEsquerre('Fg', 'g', 'x') + K('qT', p.g)]);
  g.afegeix('L\'àrea entre dues corbes: la integral de la diferència, $f(x) - g(x)$, en valor absolut. Escriu les dues funcions.');
  g.files[FILA.diferencia] = K('Dl', 'f(x) - g(x)') + R('Dq', '=') + K('Dr', p.dif);
  g.afegeix('Resta les dues funcions.');

  /* Els punts de tall, en cadena: a ⇒ b ⇒ x = … */
  const peces = [];
  p.equacio.forEach(([tex, text], i) => {
    peces.push(K('Zp' + i, tex, i === p.equacio.length - 1 ? 'solucio' : ''));
    g.files[FILA.equacio] = llista(Mt.liniesImplicacio(peces, AMPLE_FILA));
    g.afegeix(text);
  });
  g.files[FILA.grafica] = Gr.grafica({corbes: [{termes: p.F1, nom: 'f'}, {termes: p.F2, nom: 'g'}], x: p.finestra, marques: p.marques,
    zones: [{l: 0, r: p.marques[0].x, dalt: 0, baix: 1, classe: 'zona'}], verticals: p.vertical === undefined ? [] : [p.vertical]});
  g.afegeix('La regió que has de mesurar.');

  /* Una cadena d'igualtats: nom = tros = tros… */
  const cadena = (fila, nom, P, trossos) => trossos.forEach(([, text], i) => {
    g.files[fila] = F.enLinies(nom, trossos.slice(0, i + 1).map(([tex], k) => (k ? R(`${P}q${k}`, '=') : '') + K(P + k, tex)), {ample: AMPLE_FILA});
    g.afegeix(text);
  });
  const entre = t => (t.includes('frac') ? `\\left(${t}\\right)` : `(${t})`);
  cadena(FILA.primitiva, F.membreEsquerre('G', 'H', 'x'), 'Gp', p.primitiva);
  cadena(FILA.valorDreta, K('Vrn', `H${entre(p.r.replace('\\frac', '\\dfrac'))}`) + R('Vrq', '='), 'Vr', p.Hr);
  cadena(FILA.valorEsquerra, K('Vln', `H${entre(p.l)}`) + R('Vlq', '='), 'Vl', p.Hl);
  const barrow = `H${entre(p.r)} - H${entre(p.l)}`;
  g.files[FILA.integrals] = K('J0', `\\displaystyle\\int_{${p.l}}^{${p.r.replace(/\\frac\{(.*?)\}\{(.*?)\}/, '$1/$2')}} (f(x) - g(x))\\,dx = ${[barrow.replace(/\\frac/g, '\\dfrac'), ...p.integral].join(' = ')}`);
  g.afegeix(`Regla de Barrow: la integral és $${barrow}$, l'extrem de dalt menys el de baix.`);

  g.files[FILA.area] = K('Al', '\\text{Àrea}') + R('Aq', '=') + K('Aa', `\\left|${p.integral[p.integral.length - 1]}\\right|`) + R('As', '=') + K('Av', p.area[0]) + R('At', '\\approx') + K('Aw', p.area[1]);
  g.classes[FILA.area] = 'final';
  g.afegeix(`L'àrea és el valor absolut de la integral. Resposta: l'àrea és $${p.area[0].replace(/\\dfrac/g, '\\frac')} \\approx ${p.area[1]}$ unitats quadrades.`);
  return g.passos;
}

function passos(v) {
  if (v.fixa) return passosFixos(ALTRES[v.fixa]);
  const f = termesF(v), gt = termesG(v);
  const p = diferencia(v), h = M.termes(p);
  const Hx = M.integraTermes(h);
  const val = x => M.valorTermes(h, x), Hv = x => M.valorTermes(Hx, x);
  const g = F.guio(FILES);
  g.files[FILA.funcions] = llista([F.membreEsquerre('Ff', 'f', 'x') + F.polinomi('p', f), F.membreEsquerre('Fg', 'g', 'x') + (gt.length ? F.polinomi('q', gt) : K('q0', '0'))]);
  g.afegeix('L\'àrea entre dues corbes: la integral de la diferència, $f(x) - g(x)$, entre els punts on es tallen. On $g$ va per sobre de $f$, la diferència és negativa: '
    + 'cal separar els trossos i sumar-ne els valors absoluts.');

  /* La diferència h = f − g. */
  const Dl = K('Dl', 'f(x) - g(x)') + R('Dq', '=');
  g.files[FILA.diferencia] = Dl + K('Dr', `${entreParentesis(f)} - ${entreParentesis(gt.length ? gt : [{n: 0, c: 0}])}`);
  g.afegeix('Resta les dues funcions: compte amb els signes en treure els parèntesis.');
  g.files[FILA.diferencia] = Dl + F.polinomi('h', h);
  g.afegeix(`Agrupa: $f(x) - g(x) = ${texPolinomi(h)}$.`);

  /* Els punts de tall: h(x) = 0. */
  // Primer, l'equació tal com es planteja, f(x) − g(x) = 0 (David); després, amb l'expressió de la diferència.
  const arrels = Ig.passosTalls(g, {p, X: 'x', files: FILA, nom: 'f(x) - g(x)', inici: 'Els punts de tall: $f(x) = g(x)$, és a dir, $f(x) - g(x) = 0$.'});
  const trossos = arrels.slice(1).map((r, k) => [arrels[k], r]);
  FILA.lliures.forEach(i => { g.files[i] = ''; });
  g.files[FILA.equacio] = K('Zf', 'f(x) = g(x)') + ':\\quad ' + K('Zs', arrels.map(r => `x = ${texNombre(r)}`).join(',\\ '));
  g.afegeix(`Les corbes es tallen a $${arrels.map(r => `x = ${texNombre(r)}`).join('$, $')}$: la regió va de $x = ${texNombre(arrels[0])}$ a $x = ${texNombre(arrels[arrels.length - 1])}$`
    + (trossos.length > 1 ? `, en ${trossos.length} trossos.` : '.'));

  /* La gràfica. */
  const signes = trossos.map(([l, r]) => val(l.suma(r).quocient(2)).signe());
  g.files[FILA.grafica] = Gr.grafica({corbes: [{termes: f, nom: 'f'}, {termes: gt, nom: 'g'}], x: Gr.finestra(arrels), marques: arrels,
    zones: trossos.map(([l, r], k) => ({l, r, dalt: signes[k] > 0 ? 0 : 1, baix: signes[k] > 0 ? 1 : 0, classe: signes[k] > 0 ? 'zona' : 'zona2'}))});
  g.afegeix('La regió que tanquen les dues corbes.');

  /* Una primitiva de h, i la integral de cada tros. */
  F.passosIntegral(g, FILA.primitiva, F.membreEsquerre('G', 'H', 'x'), h, {C: false,
    textos: {indicada: 'Una primitiva de $f(x) - g(x)$ (amb $C = 0$), per aplicar la regla de Barrow.', feta: `Simplifica: $H(x) = ${texPolinomi(Hx)}$.`}});
  const integrals = [], linies = [];
  trossos.forEach(([l, r], k) => {
    const I = Hv(r).resta(Hv(l));
    integrals.push(I);
    linies.push(K(`J${k}`, `\\displaystyle\\int_{${texNombre(l)}}^{${texNombre(r)}} (f(x) - g(x))\\,dx = H(${texNombre(r)}) - H(${texNombre(l)}) = `
      + `${texNombre(Hv(r))} - ${texEntreParentesis(Hv(l))} = ${texNombre(I)}`));
    g.files[FILA.integrals] = llista(linies, '12pt');
    g.afegeix(`Barrow al tros $${texInterval(l, r)}$: $H(${texNombre(r)}) = ${texNombre(Hv(r))}$ i $H(${texNombre(l)}) = ${texNombre(Hv(l))}$.`
      + (I.signe() < 0 ? ' Surt negativa: per això l\'àrea suma els valors absoluts.' : ''));
  });

  /* L'àrea. */
  const A = integrals.reduce((s, I) => s.suma(I.abs()), Fraccio.de(0));
  // «Àrea =», no «A =» ni «S =» (David).
  g.files[FILA.area] = K('Al', '\\text{Àrea}') + R('Aq', '=') + K('Aa', integrals.map(I => `\\left|${texNombre(I)}\\right|`).join(' + '))
    + (integrals.length > 1 ? R('Ar', '=') + K('Ab', integrals.map(I => texNombre(I.abs())).join(' + ')) : '') + R('As', '=') + K('Av', texNombre(A));
  g.classes[FILA.area] = 'final';
  g.afegeix(`L'àrea és la suma dels valors absoluts. Resposta: l'àrea és $${texNombre(A)}$ unitats quadrades.`);
  return g.passos;
}

arrel.AreaCorbes = Object.freeze({
  titol: 'Àrea entre dues corbes',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia les funcions',
  notaEditor: `Els coeficients van de −${MAX_COEF} a ${MAX_COEF}. Les corbes s'han de tallar almenys en dos punts, racionals.`,
  editor: [
    Dd.campsPolinomi('f(x) =', 'a', 3, MAX_COEF),
    Dd.campsPolinomi('g(x) =', 'b', 3, MAX_COEF, 'de g'),
  ],
  editorOcult: v => Boolean(v.fixa),
  FILA, ALTRES,
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
