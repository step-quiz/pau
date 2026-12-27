/* ═══════════════════════════════════════════════════════════════════
   grafica-funcio.js — Procediment: esbós de la gràfica d'una funció
   ───────────────────────────────────────────────────────────────────
   Problemes fixos (?p=<id>): dotze funcions, tres de cada tipus
   (polinòmiques, racionals, amb radicals, altres). Enunciat, sempre:
   «Elabora un esbós de la gràfica de la funció f(x) = …, justificant-ho tot.»

   Set apartats, l'un darrere l'altre, i res no s'esborra fins al resum final («tot a la vista»,
   David): la pissarra creix cap avall (pissarraCreix) i cada apartat comença
   amb un títol (fila de text de classe «apartat»):
     A. Domini i possibles asímptotes verticals
     B. Límits en l'infinit i possibles asímptotes horitzontals i obliqües
     C. Punts de tall amb els eixos: Q(0, …), P₁(…, 0), P₂(…, 0)…
     D. Creixement, decreixement i extrems relatius (f', taula de signes)
     E. Concavitat i punts d'inflexió (f'', taula de signes)
     F. Taula de valors: els talls, els extrems, les inflexions i dos punts més
     G. La gràfica (Grafiques.esbos): primer les asímptotes i els punts, després la corba
     i, per acabar, el resum (resumFinal): s'esborra la pissarra i queda només la gràfica, amb el
     creixement, la concavitat, els extrems i els talls destacats (quatre passos)
   Els apartats es nomenen amb lletres (A. Domini…, B. Límits…), no amb nombres (David, 24/11/2026).

   Les polinòmiques i les racionals es calculen amb aritmètica exacta (Fraccio, i
   Radical per a ±√3): passosRacional. Les equacions, amb Matrius.passosArrels
   (l'equació es queda a la seva fila, els càlculs baixen; les solucions en lila).
   Les funcions amb radicals tenen un guió escrit a mà per als apartats 1 a 5
   (passosRadical): inequació del domini, límits, regla de l'arrel, equacions
   resoltes a mà (equacioMa: les solucions fora del domini es tatxen).
   Les taules de signes, els valors de prova i les conclusions (estudiSignes) i
   els apartats 6 i 7 (seccionsFinals) són els mateixos per a tots els tipus.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.

   Cada fila escrita porta un tipus (pas.tipus[i]) que diu què és, perquè les proves
   la sàpiguen llegir: f, apartat, domini, inequacio, equacio:Q|f|f1|f2, limits, asimptotes,
   valors, punts, derivada1|2, proves1|2, taula1|2, conclusio1|2, taula-valors, grafica.

   Claus: F f(x); V domini; L límits (L<fila>…); A conclusions d'asímptotes;
   U valors f(a); Z punts de tall; D1…/D2… derivades; S1…/S2… valors de prova;
   T1…/T2… taules de signes; C1…/C2… conclusions; H taula de valors.
   Les equacions (passosArrels i resolEquacio) porten els prefixos a (Q = 0),
   c (f = 0), d (f' = 0) i e (f'' = 0).
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Mt = arrel.Matrius;
const Gr = arrel.Grafiques;
const {Fraccio, Radical} = M;
const {clau: K, op: O, rel: R} = F;
const fr = v => Fraccio.de(v);
const ZERO = fr(0);

/**
 * Un nombre que no és racional ni té arrels quadrades, amb com s'escriu i quant val: «\\dfrac{2}{e}», «\\dfrac{3\\pi}{4}». Amb «aprox», a la
 * taula de valors també surt el valor aproximat. Només s'escriu i es compara: no s'hi opera.
 */
class Simbol {
  constructor(tex, v, {aprox = true} = {}) { this.tex = tex; this.v = v; this.aprox = aprox; Object.freeze(this); }
  valor() { return this.v; }
  signe() { return Math.sign(this.v); }
  esZero() { return this.v === 0; }
}
const texNombre = v => (v instanceof Simbol ? v.tex : M.texNombre(v));
/** Dos valors (Fraccio, Radical o Simbol) són el mateix nombre. */
const mateix = (a, b) => Math.abs(a.valor() - b.valor()) < 1e-12;
const exacte = v => (v instanceof Simbol ? v : fr(v));


/* ── 1. ELS PROBLEMES ──────────────────────────────────────────────── */

/**
 * Polinòmiques i racionals: P i Q, coeficients de grau 0 cap amunt (Q = [1]: un polinomi);
 * extres: els dos punts més de la taula de valors; finestra: la del dibuix (opcional).
 */
const PROBLEMES = [
  {id: 'cubica', tipus: 'polinomica', nom: 'x³ − 6x² + 9x', P: [0, 9, -6, 1], Q: [1], extres: [-1, 4], finestra: {x: [-1.6, 4.8], y: [-18, 8]}},
  {id: 'cubica-arrels', tipus: 'polinomica', nom: 'x³ − 3x', P: [0, -3, 0, 1], Q: [1], extres: [-2, 2], finestra: {x: [-2.8, 2.8], y: [-4, 4]}},
  {id: 'quartica', tipus: 'polinomica', nom: 'x⁴ − 4x³', P: [0, 0, 0, -4, 1], Q: [1], extres: [-1, 1], finestra: {x: [-1.8, 4.8], y: [-32, 12]}},
  {id: 'racional-obliqua', tipus: 'racional', nom: '(x² − 2x)/(x − 1)', P: [0, -2, 1], Q: [-1, 1], extres: [-1, 3], finestra: {x: [-3.5, 5.5], y: [-5, 5]}},
  {id: 'racional-horitzontal', tipus: 'racional', nom: '5x/(x² + 1)', P: [0, 5], Q: [1, 0, 1], extres: [-3, 3], finestra: {x: [-5.5, 5.5], y: [-3.5, 3.5]}},
  {id: 'racional-verticals', tipus: 'racional', nom: 'x²/(x² − 4)', P: [0, 0, 1], Q: [-4, 0, 1], extres: [-3, 3], finestra: {x: [-5.5, 5.5], y: [-4, 5]}},
  // Amb radicals: un guió per funció (apartats 1 a 5) i les dades comunes (vegeu passosGuio).
  {id: 'arrel-cubica', tipus: 'radical', nom: '√(1 + x³)', tex: '\\sqrt{1 + x^{3}}', guio: guioArrelCubica, extres: [1, 2],
    f: x => Math.sqrt(1 + x ** 3), trams: [{a: -1, b: Infinity, tancatA: true}], finestra: {x: [-1.8, 2.8], y: [-0.8, 4.4]}},
  {id: 'producte-arrel', tipus: 'radical', nom: 'x√(x + 3)', tex: 'x\\sqrt{x + 3}', guio: guioProducteArrel, extres: [-1, 1],
    f: x => x * Math.sqrt(x + 3), trams: [{a: -3, b: Infinity, tancatA: true}], finestra: {x: [-3.6, 2.4], y: [-2.8, 4.4]}},
  {id: 'arrel-obliques', tipus: 'radical', nom: '√(x² − 4)', tex: '\\sqrt{x^{2} - 4}', guio: guioArrelObliques, extres: [-3, 3],
    f: x => Math.sqrt(x * x - 4), trams: [{a: -Infinity, b: -2, tancatB: true}, {a: 2, b: Infinity, tancatA: true}], finestra: {x: [-5.5, 5.5], y: [-1.2, 5.2]}},
  // Exponencials, logaritmes i trigonomètriques: també un guió per funció.
  {id: 'producte-exp', tipus: 'altres', nom: 'x·e⁻ˣ', tex: 'x \\cdot e^{-x}', guio: guioProducteExp, extres: [-1, 3],
    f: x => x * Math.exp(-x), trams: [{a: -Infinity, b: Infinity}], finestra: {x: [-1.5, 6], y: [-3, 1]}},
  {id: 'quocient-ln', tipus: 'altres', nom: '2ln(x)/x', tex: '\\dfrac{2\\ln(x)}{x}', guio: guioQuocientLn, extres: [new Fraccio(1, 2), 10],
    f: x => 2 * Math.log(x) / x, trams: [{a: 0, b: Infinity}], finestra: {x: [-1.2, 11], y: [-3.4, 1.6]}},
  {id: 'sinus-cosinus', tipus: 'altres', nom: 'sin(x) + cos(x)', tex: '\\sin(x) + \\cos(x)', condicio: ', per a $0 \\le x \\le 2\\pi$', guio: guioSinusCosinus,
    extres: [new Simbol('\\pi', Math.PI, {aprox: false}), new Simbol('2\\pi', 2 * Math.PI, {aprox: false})],
    f: x => Math.sin(x) + Math.cos(x), trams: [{a: 0, b: 2 * Math.PI, tancatA: true, tancatB: true}], finestra: {x: [-0.6, 7], y: [-2, 2]},
    marquesX: [1, 2, 3, 4].map(k => ({x: k * Math.PI / 2, text: ['π/2', 'π', '3π/2', '2π'][k - 1]}))},
];
const FIXOS = Dd.problemesFixos(PROBLEMES);
const {perId} = FIXOS;
/** A CCSS no hi ha asímptotes obliqües ni trigonometria (David, 27/12/2026). */
const FIXOS_CCSS = Dd.problemesFixos(PROBLEMES.filter(p => !['racional-obliqua', 'arrel-obliques', 'sinus-cosinus'].includes(p.id)));


/* ── 2. POLINOMIS I NOMBRES ────────────────────────────────────────── */
/* Un polinomi és una llista de coeficients Fraccio de grau 0 cap amunt (com a Mates). */

const coefs = l => { const c = l.map(fr); while (c.length > 1 && c[c.length - 1].esZero()) c.pop(); return c; };
const termes = c => M.termes(c);
const tp = c => M.texPolinomi(termes(c));
const prod = (a, b) => M.producteDePolinomis(a, b);
const suma = (a, b) => M.sumaPolinomis(a, b);
const escala = (a, k) => a.map(c => c.producte(k));
const deriva = a => { const d = M.coeficientsDe(M.derivaTermes(termes(a))); return d.length ? d : [ZERO]; };
const grau = a => a.length - 1;
const esZeroP = a => a.every(c => c.esZero());
/** Valor en x (Fraccio o Radical): Horner. */
const valor = (a, x) => a.reduceRight((s, c) => s.producte(x).suma(c), ZERO);
const flotant = (a, x) => a.reduceRight((s, c) => s * x + c.valor(), 0);

/** Un polinomi com a factor d'un producte: entre parèntesis si té més d'un terme o és negatiu. */
function factor(a) {
  const t = termes(a);
  if (!t.length) return '0';
  return t.length === 1 && fr(t[0].c).signe() > 0 ? tp(a) : `(${tp(a)})`;
}
/** Q^k: «x^{4}» si Q = x; si no, «(x - 1)^{4}». */
function potencia(a, k) {
  const t = termes(a);
  if (t.length === 1 && fr(t[0].c).igual(1)) return t[0].n === 1 ? `x^{${k}}` : `x^{${t[0].n * k}}`;
  return `(${tp(a)})^{${k}}`;
}
/** Producte de factors (TeX), sense els «1» (David: mai «· 1»). */
const producteTex = (...fs) => fs.filter(f => f !== '1').join(' \\cdot ') || '1';

const esIrracional = v => (v instanceof Simbol ? v.aprox : v instanceof Radical && !v.b.esZero());
/** «2{,}17»: dues xifres decimals, amb coma. */
function decimal(x) {
  const s = (Math.round(Math.abs(x) * 100) / 100).toFixed(2).replace('.', '{,}');
  return (x < 0 && s !== '0{,}00' ? '-' : '') + s;
}
/** Un valor exacte i, si és irracional, el valor aproximat: «\frac{5\sqrt{3}}{4} \approx 2{,}17». */
const texAprox = v => texNombre(v) + (esIrracional(v) ? ` \\approx ${decimal(v.valor())}` : '');
/** El valor substituït en un polinomi: entre parèntesis si és negatiu, fraccionari o irracional. */
const texArgument = v => (esIrracional(v) ? `(${texNombre(v)})` : M.texEntreParentesis(v));

/** El polinomi amb x substituïda per v, sense calcular: «1^{3} - 6 \cdot 1^{2} + 9 \cdot 1». */
function substitucio(a, v) {
  const t = termes(a);
  if (!t.length) return '0';
  return t.map((u, i) => {
    const c = fr(u.c), ca = c.abs();
    const signe = i === 0 ? (c.signe() < 0 ? '-' : '') : (c.signe() < 0 ? ' - ' : ' + ');
    if (u.n === 0) return signe + texNombre(ca);
    const xv = (u.n === 1 && esIrracional(v) && v.signe() > 0 ? texNombre(v) : texArgument(v)) + (u.n > 1 ? `^{${u.n}}` : '');
    return signe + (ca.igual(1) ? xv : `${texNombre(ca)} \\cdot ${xv}`);
  }).join('');
}
/** Els valors dels termes, «1 - 6 + 9» (si n'hi ha més d'un i no són ja els de la substitució). */
function termesCalculats(a, v) {
  const t = termes(a);
  return t.map((u, i) => {
    const w = fr(u.c).producte(v instanceof Radical ? v.potencia(u.n) : fr(v).potencia(u.n));
    // Un terme que val 0 conserva el signe que tenia: 0⁴ − 4 · 0³ = 0 − 0 (David, 27/12/2026).
    const neg = w.signe() < 0 || (i > 0 && w.signe() === 0 && fr(u.c).signe() < 0);
    return (i === 0 ? (neg ? '-' : '') : (neg ? ' - ' : ' + ')) + texNombre(w.abs());
  }).join('');
}

/** Interval (a, b), amb a i b valors exactes o null (−∞, +∞). */
/** El que hi ha entre els parèntesis de f(…), que creixen si hi ha una fracció. */
const entre = v => (texNombre(v).includes('\\dfrac') ? `\\left(${texNombre(v)}\\right)` : `(${texNombre(v)})`);
const texInterval = (a, b) => {
  const t = `${a === null ? '-\\infty' : texNombre(a)},\\ ${b === null ? '+\\infty' : texNombre(b)}`;
  return t.includes('\\dfrac') ? `\\left(${t}\\right)` : `(${t})`;
};
/** «a», «a i b», «a, b i c». */
const iCatala = t => (t.length > 1 ? t.slice(0, -1).join(', ') + ' i ' + t[t.length - 1] : t.join(''));
/** «$x = 1$», «$x = 1$ i $x = 3$», «$x = -1$, $x = 1$ i $x = 3$». */
const llista = (valors, nom = 'x') => iCatala(valors.map(a => `$${nom} = ${texNombre(a)}$`));
const ordena = l => l.slice().sort((a, b) => a.valor() - b.valor());

/** Un valor de prova dins de (a, b) (a, b exactes o null): el 0 si hi és; si no, un enter tan centrat com es pugui; si no, una fracció. */
function valorDeProva(a, b) {
  const fa = a === null ? -Infinity : a.valor(), fb = b === null ? Infinity : b.valor();
  if (fa < 0 && fb > 0) return ZERO;
  const dins = x => x > fa + 1e-12 && x < fb - 1e-12;
  if (fa === -Infinity) { let k = Math.ceil(fb) - 1; if (!dins(k)) k--; return fr(k); }
  if (fb === Infinity) { let k = Math.floor(fa) + 1; if (!dins(k)) k++; return fr(k); }
  const enters = [];
  for (let k = Math.ceil(fa); k <= Math.floor(fb); k++) if (dins(k)) enters.push(k);
  if (enters.length) { const mig = (fa + fb) / 2; return fr(enters.reduce((m, k) => (Math.abs(k - mig) < Math.abs(m - mig) ? k : m))); }
  for (const d of [2, 4, 10, 100]) {
    for (let k = Math.ceil(fa * d); k <= Math.floor(fb * d); k++) if (dins(k / d)) return new Fraccio(k, d);
  }
  throw new Error('valorDeProva: interval massa estret');
}


/* ── 3. LA PISSARRA ────────────────────────────────────────────────── */

const FILES = 72;
const TITOL_B_CCSS = 'B. Límits en l\'infinit i possibles asímptotes horitzontals';
const TITOLS = [
  'A. Domini i possibles asímptotes verticals',
  'B. Límits en l\'infinit i possibles asímptotes horitzontals i asímptotes obliqües',
  'C. Punts de tall amb els eixos',
  'D. Creixement, decreixement i extrems relatius',
  'E. Concavitat positiva o concavitat negativa i punts d\'inflexió',
  'F. Taula de valors',
  'G. Gràfica de la funció',
];

/**
 * Un guió (Formules.guio) que també dona les files en ordre (g.fila(tipus)) i guarda el tipus de cada fila a
 * cada pas (pas.tipus): les proves saben així com llegir cada fila.
 */
function nouGuio(ccss = false) {
  const g = F.guio(FILES);
  g.ccss = ccss;                                     // des de CCSS: sense asímptotes obliqües
  const tipus = Array(FILES).fill('');
  let seguent = 0;
  const afegeix = g.afegeix;
  g.afegeix = (text, opcions) => {
    const n = g.passos.length;
    // Dins d'una frase, «π/4» com una fracció petita i sense parèntesis alts: la línia no es fa més ampla.
    afegeix(text.replace(/\\dfrac(?=\{\d*\\pi\}\{\d+\})/g, '\\frac').replace(/\$([^$]*\\pi[^$]*)\$/g, m => m.replace(/\\left\(/g, '(').replace(/\\right\)/g, ')')), opcions);
    if (g.passos.length > n) g.passos[n] = Object.freeze(Object.assign({}, g.passos[n], {tipus: tipus.slice()}));
  };
  g.fila = t => {
    if (seguent >= FILES) throw new Error('grafica-funcio: no hi ha prou files');
    tipus[seguent] = t;
    return seguent++;
  };
  /** n files seguides del mateix tipus (les lliures de passosArrels: les que no es facin servir no es veuen). */
  g.filesLliures = (t, n) => Array.from({length: n}, () => g.fila(t));
  /** El títol d'un apartat: una fila de text; el pas el posa el primer càlcul de l'apartat. */
  g.apartat = n => { const i = g.fila('apartat'); g.files[i] = F.filaText(n === 2 && ccss ? TITOL_B_CCSS : TITOLS[n - 1]); g.classes[i] = 'apartat'; };
  /** Una fila ja feta servir, per a un contingut nou (el resum final, quan s'ha esborrat la pissarra). */
  g.reutilitza = (i, t) => { tipus[i] = t; return i; };
  /** El que necessita el resum final: els talls amb els eixos [{x, y, nom}] i, per a cada derivada (1, 2), els intervals. */
  g.resum = {talls: []};
  return g;
}

/** Una fila amb diverses línies (array); cada línia és TeX amb claus. */
const linies = ls => (ls.length > 1 ? `\\begin{array}{l} ${ls.join(' \\\\[10pt] ')} \\end{array}` : ls[0] || '');
/** Igualtats que s'acumulen línia a línia: «f'(x) & = A \\ & = B» (tot a la vista). */
const igualtats = (esquerra, parts) => (parts.length > 1
  ? `\\begin{array}{rl} ${esquerra} & = ${parts.join(' \\\\[10pt] & = ')} \\end{array}`
  : `${esquerra} = ${parts[0]}`);

const LIM = cap => `\\lim\\limits_{x \\to ${cap}}`;
const INF = s => (s < 0 ? '-\\infty' : '+\\infty');


/* ── 4. LÍMITS D'UNA FUNCIÓ RACIONAL A L'INFINIT (com asimptotes.js) ─ */

/** Límit de N/D quan x → +∞ (cap = 1) o −∞ (cap = −1): {finit: Fraccio} o {infinit: ±1}. N i D: coeficients. */
function limitInfinit(N, D, cap) {
  const n = termes(N)[0], d = termes(D)[0];
  const k = n.n - d.n, c = fr(n.c).quocient(d.c);
  if (k < 0) return {finit: ZERO};
  if (k === 0) return {finit: c};
  return {infinit: c.signe() * (cap < 0 && k % 2 ? -1 : 1)};
}

/**
 * Els passos d'un límit de N/D a l'infinit, després de «lim N/D»: [segon membre, text]. cap: 1 (+∞), −1 (−∞),
 * 0 (±∞: un límit finit, igual als dos costats). Si D = 1 (un polinomi), els termes de grau més alt de N.
 */
function passosInfinit(N, D, cap) {
  const TEND = cap > 0 ? '+\\infty' : cap < 0 ? '-\\infty' : '\\pm\\infty';
  const L = LIM(TEND);
  const n0 = termes(N)[0], d0 = termes(D)[0];
  const k = n0.n - d0.n, c = fr(n0.c).quocient(d0.c);
  const l = limitInfinit(N, D, cap || 1);
  const polinomi = grau(D) === 0;
  const passos = [];
  const tx = n => (n === 1 ? 'x' : `x^{${n}}`);
  if (polinomi) {
    if (termes(N).length > 1) passos.push([`${L} ${M.texPolinomi([n0])}`, `Recorda que $${L} f(x) = ${L} ${M.texPolinomi([n0])}$.`]);
  } else {
    const dominant = `\\dfrac{${M.texPolinomi([n0])}}{${M.texPolinomi([d0])}}`;
    if (termes(N).length > 1 || termes(D).length > 1) {
      passos.push([`${L} ${dominant}`, `En un límit quan $x \\to ${TEND}$, d\'un polinomi només has de tenir en compte el terme de grau més alt.`]);
    }
    if (k > 0) passos.push([`${L} ${M.texPolinomi([{n: k, c}])}`, `Simplifica: $${dominant} = ${M.texPolinomi([{n: k, c}])}$.`]);
    else if (k < 0) {
      const t = `\\dfrac{${texNombre(n0.c)}}{${M.texPolinomi([{n: -k, c: d0.c}])}}`;
      passos.push([`${L} ${t}`, `Simplifica: $${dominant} = ${t}$.`]);
    }
  }
  if (k > 0) {
    const pot = cap < 0 && k % 2 ? `$${tx(k)}$ és negatiu, i el seu valor absolut` : `$${tx(k)}$ és positiu i`;
    passos.push([INF(l.infinit), `Quan $x \\to ${cap < 0 ? '-' : '+'}\\infty$, ${pot} es fa tan gran com vulguis: el límit és $${INF(l.infinit)}$.`]);
  } else if (k < 0) {
    passos.push(['0', 'Un nombre fix dividit per una quantitat cada cop més gran tendeix a $0$.']);
  } else {
    passos.push([texNombre(c), 'Simplifica: a dalt i a baix hi ha el mateix grau, i queda el quocient dels coeficients.']);
  }
  return {passos, limit: l};
}


/* ── 5. LES PECES DE LA PISSARRA ───────────────────────────────────── */

/**
 * Una cadena d'igualtats que s'acumulen a la fila «fila»: «esquerra = p₁», després «= p₂»… (cada part, un pas).
 * Les línies d'un límit es parteixen si no hi caben (Formules.enLinies). «linia» (opcional): la fila té altres
 * línies (ls) i aquesta és la línia número «linia». Les claus: P + 'l' (esquerra), P + n (parts).
 */
function cadena(g, {fila, P, esquerra, parts, ls = null, apila = false}) {
  const fetes = [];
  const pinta = () => {
    const tex = apila ? igualtats(K(P + 'l', esquerra), fetes.map((t, i) => K(P + i, t)))
      : F.enLinies(K(P + 'l', esquerra), fetes.map((t, i) => ` = ${K(P + i, t)}`));
    if (ls) { ls.linies[ls.index] = tex; g.files[fila] = linies(ls.linies); } else g.files[fila] = tex;
  };
  for (const [tex, text, opcions] of parts) { fetes.push(tex); pinta(); g.afegeix(text, opcions); }
}

/**
 * Taula de signes (com creixement.js): columnes [{interval: [a, b]} | {punt: v}] (a, b exactes o null = ∞), en ordre;
 * la capçalera i dues files. Claus: P + Hi<j> (interval j), P + Hp<k> (punt k); cel·les P + <nom>i<j> i P + <nom>p<k>.
 * Dos intervals seguits sense cap punt entre mig: el domini (o el de la derivada) té un forat.
 */
function taulaSignes(P, columnes, files) {
  let ni = 0, np = 0;
  const index = columnes.map(c => (c.punt !== undefined ? np++ : ni++));
  const esPunt = c => c.punt !== undefined;
  const cella = (nom, cel) => (cel ? K(`${P}${nom}`, cel) : '');
  const fila = (etiqueta, f) => [etiqueta, ...columnes.map((c, n) => f(c, index[n]))].join(' & ');
  return `\\begin{array}{${Array(columnes.length + 1).fill('c').join('|')}} `
    + [fila(K(P + 'Lx', '\\boldsymbol{x}'), (c, j) => (esPunt(c) ? 'x = ' + K(`${P}Hp${j}`, texNombre(c.punt)) : K(`${P}Hi${j}`, texInterval(...c.interval)))),
      ...files.map(({nom, etiqueta, i, p}) => fila(K(P + 'L' + nom, etiqueta), (c, j) => (esPunt(c) ? cella(`${nom}p${j}`, p[j]) : cella(`${nom}i${j}`, i[j]))))].join(' \\\\ \\hline ')
    + ' \\end{array}';
}

/** «A ⟺ B ⟺ C»: una cadena que creix pas a pas (claus P + n), amb el separador sep. parts: [[tex, text]]. */
function cadenaSep(g, {fila, P, parts, sep}) {
  const fetes = [];
  for (const [tex, text] of parts) {
    fetes.push(tex);
    g.files[fila] = F.enLinies(K(P + '0', fetes[0]), fetes.slice(1).map((t, i) => ` ${sep} ${K(P + (i + 1), t)}`));
    g.afegeix(text);
  }
}

/** Una fila de conclusió (destacada), escrita en un pas. */
function destacat(g, tipus, tex, text) {
  const i = g.fila(tipus);
  g.files[i] = tex;
  g.classes[i] = 'destacat';
  g.afegeix(text);
  return i;
}

const DISJUNCIO = '\\quad\\text{o}\\quad ';        // la de Formules (tatxaSolucio parteix per aquí)

/**
 * Una equació resolta a mà (les funcions amb radicals): la fila de l'equació, «… = 0» (principal: els primers membres,
 * un per pas: f(x), després la seva expressió), una fila de treball que es transforma (treball: [[tex, text]]) i, al
 * final, les solucions: les que serveixen, en lila; les que no (fora del domini), tatxades en un pas més.
 * Claus: pre + E… (l'equació), pre + W… (el treball), pre + s<i> (les solucions). Torna els valors que serveixen.
 */
function equacioMa(g, {pre, tipus, principal, treball, solucions = [], textSolucions = '', textTatxa = ''}) {
  const eq = g.fila(tipus), tr = g.fila(tipus);
  principal.forEach(([tex, text], i) => { g.files[eq] = K(pre + 'E' + i, tex) + R(pre + 'Eq', '=') + K(pre + 'Ez', '0'); g.afegeix(text); });
  treball.forEach(([tex, text], i) => { g.files[tr] = K(pre + 'W' + i, tex); g.afegeix(text); });
  if (!solucions.length) return [];
  g.files[tr] = solucions.map((s, i) => K(pre + 'x' + i, 'x') + R(pre + 'q' + i, '=') + K(pre + 's' + i, s.tex)).join(DISJUNCIO);
  solucions.forEach((s, i) => { if (s.serveix !== false) F.marcaSolucio(g, tr, pre + 's' + i); });
  g.afegeix(textSolucions);
  if (solucions.some(s => s.serveix === false)) {
    solucions.forEach((s, i) => { if (s.serveix === false) F.tatxaSolucio(g, tr, pre + 's' + i); });
    g.afegeix(textTatxa);
  }
  return solucions.filter(s => s.serveix !== false).map(s => s.valor);
}


/* ── 6. POLINÒMIQUES I RACIONALS ───────────────────────────────────── */

function passosRacional(pr, ccss) {
  const P = coefs(pr.P), Q = coefs(pr.Q);
  const pol = grau(Q) === 0;
  const g = nouGuio(ccss);
  const texF = pol ? tp(P) : `\\dfrac{${tp(P)}}{${tp(Q)}}`;
  const fRad = x => valor(P, x).quocient(valor(Q, x));          // f(x) exacta (Fraccio o Radical)
  const taula = [];                                             // els punts de la taula de valors: [{x, y}]
  const posaPunt = (x, y) => { if (!taula.some(p => mateix(p.x, x))) taula.push({x, y}); };

  /* La funció. */
  const f0 = g.fila('f');
  g.files[f0] = F.membreEsquerre('F', 'f', 'x') + K('Fe', texF);
  g.afegeix('Has d\'estudiar set aspectes de la funció, i posteriorment fer l\'esbós de la seva gràfica.');

  /* ── 1. Domini i asímptotes verticals ── */
  g.apartat(1);
  const DOMINI = K('Vt', '\\text{Dom}\\,') + K('Vf', 'f') + R('Vq', '=') + K('VR', '\\mathbb{R}');
  let fora = [];
  const dom = g.fila('domini');
  if (pol) {
    g.files[dom] = DOMINI;
    g.afegeix('A. Domini i possibles asímptotes verticals.\n$f$ és una funció polinòmica. Per tant, el domini és: Dom($f$)= $\\mathbb{R}$.');
  } else {
    const eq = g.fila('equacio:Q'), treball = g.fila('equacio:Q');
    const sol = F.resolEquacio(g, {fila: eq, treball, P: 'aE', termes: termes(Q), irracionals: false, lila: true,
      text: `A. Domini i possibles asímptotes verticals. $f$ no existeix on el denominador val $0$. Resol l'equació $${tp(Q)} = 0$.`,
      final: s => `El denominador val $0$ per a ${llista(s.map(t => t.valor))}.`});
    fora = sol.map(s => s.valor);
    g.files[dom] = DOMINI + (sol.length
      ? O('Vm', '-') + K('Va', '\\{') + sol.map((s, j) => K('Vp' + j, texNombre(s.valor))).join(',\\ ') + K('Vb', '\\}') : '');
    g.afegeix(sol.length ? `El domini és $\\mathbb{R}$ sense ${llista(fora)}.` : 'El denominador no val mai $0$: el domini és tot $\\mathbb{R}$.');
  }
  const av = [];                                                // les asímptotes verticals (per al dibuix)
  if (fora.length) {
    const fl = g.fila('limits'), ls = {linies: [], index: 0};
    fora.forEach((a, i) => {
      const X = texNombre(a), pa = valor(P, a);
      const branca = l => (l < 0 ? 'baixa cap a $-\\infty$' : 'puja cap a $+\\infty$');
      for (const s of [-1, 1]) {
        const sq = valor(Q, a.suma(new Fraccio(s, 1000))).signe();   // el signe de Q just al costat (les arrels de Q són lluny)
        const lim = pa.signe() * sq;
        const cap = `${X}^{${s < 0 ? '-' : '+'}}`;
        ls.index = ls.linies.length;
        ls.linies.push('');
        cadena(g, {fila: fl, P: `L${i}${s < 0 ? 'm' : 'p'}`, esquerra: `${LIM(cap)} f(x)`, ls, parts: [
          [`${LIM(cap)} ${texF}`, `${s < 0 ? 'Per l\'esquerra' : 'Per la dreta'} de $x = ${X}$: substitueix $f(x)$ per la seva expressió.`],
          [INF(lim), `El numerador tendeix a $${texNombre(pa)}$, i el denominador tendeix a $0$ amb valors ${sq < 0 ? 'negatius' : 'positius'}. `
            + `${Dd.textEntreZero(pa.signe(), sq)} Per tant, la gràfica ${branca(lim)}.`],
        ]});
      }
      av.push(a);
    });
  }
  const fav = g.fila('asimptotes');
  g.files[fav] = K('Av', av.length === 0 ? '\\text{No hi ha asímptotes verticals}'
    : av.length === 1 ? `\\text{Asímptota vertical: } x = ${texNombre(av[0])}`
      : `\\text{Asímptotes verticals: } ${av.map(a => `x = ${texNombre(a)}`).join('\\ \\text{ i }\\ ')}`);
  g.classes[fav] = 'destacat';
  g.afegeix(av.length === 0 ? (pol ? 'Una funció polinòmica no té asímptotes verticals.'
    : 'Com que $f$ existeix a tot arreu, no hi ha asímptotes verticals.')
    : `Els límits laterals són infinits: ${av.length > 1 ? 'les rectes' : 'la recta'} ${llista(av)} ${av.length > 1 ? 'són asímptotes verticals' : 'és una asímptota vertical'}.`);

  /* ── 2. Límits en l'infinit, asímptotes horitzontals i obliqües ── */
  g.apartat(2);
  const fl2 = g.fila('limits'), ls2 = {linies: [], index: 0};
  const expr = pol ? `(${tp(P)})` : texF;
  const mes = passosInfinit(P, Q, 1), l = mes.limit;
  ls2.linies.push('');
  cadena(g, {fila: fl2, P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, ls: ls2, parts: [
    [`${LIM('+\\infty')} ${expr}`, 'B. Límits en l\'infinit. Comença per calcular: $\\lim_{x \\to +\\infty} f(x)$.'],
    ...mes.passos,
  ]});
  const limMenys = l.finit ? l : limitInfinit(P, Q, -1);
  ls2.index = 1;
  ls2.linies.push('');
  if (l.finit) {
    cadena(g, {fila: fl2, P: 'Im', esquerra: `${LIM('-\\infty')} f(x)`, ls: ls2, parts: [
      [texNombre(l.finit), `A $-\\infty$ passa el mateix: els termes de grau més alt donen el mateix quocient, $${texNombre(l.finit)}$.`]]});
  } else {
    const menys = passosInfinit(P, Q, -1).passos;
    cadena(g, {fila: fl2, P: 'Im', esquerra: `${LIM('-\\infty')} f(x)`, ls: ls2, parts: [
      [menys[menys.length - 2][0], `Ara $x \\to -\\infty$: ${pol ? 'també mana el terme de grau més alt' : 'manen els mateixos termes de grau més alt, i la mateixa simplificació'}.`],
      menys[menys.length - 1]]});
  }
  const fah = g.fila('asimptotes');
  g.classes[fah] = 'destacat';
  let obliqua = null;
  if (l.finit) {
    g.files[fah] = K('Ah', `\\text{Asímptota horitzontal: } y = ${texNombre(l.finit)}`);
    g.afegeix(`El límit és un nombre, $${texNombre(l.finit)}$: la recta $y = ${texNombre(l.finit)}$ és una asímptota horitzontal, a $+\\infty$ i a $-\\infty$.`);
    if (!ccss) destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'),
      'Si hi ha asímptota horitzontal, no n\'hi ha d\'obliqua: totes dues diuen com és $f(x)$ quan $x \\to \\pm\\infty$, i només pot ser d\'una manera.');
  } else {
    g.files[fah] = K('Ah', '\\text{No hi ha asímptotes horitzontals}');
    g.afegeix('Com que has obtingut uns límits que no són nombres reals, vol dir que no hi ha asímptotes horitzontals. De totes maneres, et serviran per a fer l\'esbós.');
    if (!ccss) buscaObliqua();
  }
  function buscaObliqua() {
    // L'asímptota obliqua, y = mx + n: m = lim f(x)/x.
    const fo = g.fila('limits'), ls3 = {linies: [''], index: 0};
    const xQ = [ZERO].concat(Q);
    const k = grau(P) - grau(Q);
    const Lpm = LIM(k === 1 ? '\\pm\\infty' : '+\\infty');
    const quocientX = pol ? `\\dfrac{${tp(P)}}{x}` : `\\dfrac{${tp(P)}}{${tp(xQ)}}`;
    const pm = passosInfinit(P, xQ, k === 1 ? 0 : 1);
    cadena(g, {fila: fo, P: 'Om', esquerra: k === 1 ? 'm' : `${Lpm} \\dfrac{f(x)}{x}`, ls: ls3, parts: [
      ...(k === 1 ? [[`${Lpm} \\dfrac{f(x)}{x}`, 'Potser hi ha una asímptota obliqua, $y = mx + n$. El pendent és $m = \\lim \\frac{f(x)}{x}$ '
        + '(per a una funció racional, és el mateix a $+\\infty$ i a $-\\infty$).']] : []),
      [`${Lpm} ${quocientX}`, k === 1 ? `Dividir $f(x)$ per $x$ és multiplicar el denominador per $x$: $x \\cdot ${factor(Q)} = ${tp(xQ)}$.`
        : `Si hi hagués una recta asímptota obliqua, el seu pendent seria aquest: $m = \\lim \\frac{f(x)}{x}$. Calcula aquest límit.`],
      ...pm.passos]});
    if (k === 1) {
      const m = pm.limit.finit;
      const menysMx = `${m.signe() > 0 ? '-' : '+'} ${M.texPolinomi([{n: 1, c: m.abs()}])}`;
      const N = suma(P, prod(Q, [ZERO, m.oposada()]));         // P − m·x·Q
      const pn = passosInfinit(coefs(N), Q, 0), n = pn.limit.finit;
      const coefM = m.abs().igual(1) ? '' : texNombre(m.abs());
      ls3.index = 1;
      ls3.linies.push('');
      cadena(g, {fila: fo, P: 'On', esquerra: 'n', ls: ls3, parts: [
        [`${Lpm} \\left(f(x) ${menysMx}\\right)`, `L'ordenada a l'origen és $n = \\lim \\left(f(x) - mx\\right)$, amb $m = ${texNombre(m)}$.`],
        [`${Lpm} \\left(${texF} ${menysMx}\\right)`, 'Substitueix $f(x)$.'],
        [`${Lpm} \\dfrac{${tp(P)} ${m.signe() > 0 ? '-' : '+'} ${coefM}x \\cdot ${factor(Q)}}{${tp(Q)}}`,
          `Fes la resta amb el mateix denominador: $${M.texPolinomi([{n: 1, c: m}])} = \\frac{${M.texPolinomi([{n: 1, c: m}])} \\cdot ${factor(Q)}}{${tp(Q)}}$.`],
        [`${Lpm} \\dfrac{${tp(coefs(N))}}{${tp(Q)}}`, 'Opera el numerador. El terme de grau més alt s\'anul·la, perquè $m$ és precisament el pendent de l\'asímptota.'],
        ...pn.passos]});
      obliqua = {m, n};
      const fao = g.fila('asimptotes');
      g.files[fao] = K('Ao', `\\text{Asímptota obliqua: } y = ${M.texPolinomi(M.termes([n, m]))}`);
      g.classes[fao] = 'destacat';
      g.afegeix(`$m = ${texNombre(m)}$ i $n = ${texNombre(n)}$ són nombres: la recta $y = ${M.texPolinomi(M.termes([n, m]))}$ és una asímptota obliqua. `
        + 'Quan $x$ pren valors tan grans com vulguis, la gràfica s\'hi acosta.');
    } else {
      const fao = g.fila('asimptotes');
      g.files[fao] = K('Ao', '\\text{No hi ha asímptotes obliqües}');
      g.classes[fao] = 'destacat';
      g.afegeix('Com que el límit és infinit, significa que no hi ha asímptota obliqua (observació: per $x \\to -\\infty$ passa el mateix).');
    }
  }

  /* ── 3. Punts de tall amb els eixos ── */
  g.apartat(3);
  const zeroDom = !fora.some(a => a.esZero());
  if (zeroDom) {
    const y0 = fRad(ZERO);
    const fv = g.fila('valors');
    cadena(g, {fila: fv, P: 'U0', esquerra: 'f(0)', parts: [
      [pol ? substitucio(P, ZERO) : `\\dfrac{${substitucio(P, ZERO)}}{${substitucio(Q, ZERO)}}`,
        'C. Punts de tall amb els eixos. Primer, amb l\'eix d\'ordenades: és el punt de la gràfica amb $x = 0$. Calcula $f(0)$.'],
      [texNombre(y0), `Opera: $f(0) = ${texNombre(y0)}$.`],
    ]});
    posaPunt(ZERO, y0);
  }
  const fq = g.fila('punts');
  g.classes[fq] = 'destacat';
  if (zeroDom) {
    g.files[fq] = K('Zq', `Q(0,\\ ${texNombre(fRad(ZERO))})`);
    g.resum.talls.push({x: ZERO, y: fRad(ZERO), nom: 'Q'});
    g.afegeix(`La gràfica talla l'eix d'ordenades en el punt $Q(0,\\ ${texNombre(fRad(ZERO))})$.`);
  } else {
    g.files[fq] = K('Zq', '\\text{No talla l\'eix d\'ordenades}');
    g.afegeix('$x = 0$ no és del domini: la gràfica no talla l\'eix d\'ordenades.');
  }
  // Amb l'eix d'abscisses: f(x) = 0.
  const eqf = g.fila('equacio:f');
  let zeros;
  if (pol) {
    zeros = Mt.passosArrels(g, {p: P, files: {equacio: eqf, lliures: g.filesLliures('equacio:f', 4)}, prefix: 'c', nom: 'f(x)', irracionals: true,
      inici: 'Ara, amb l\'eix d\'abscisses: són els punts de la gràfica amb $y = 0$. Resol l\'equació $f(x) = 0$.'});
  } else {
    g.files[eqf] = K('cEn', 'f(x)') + R('cEq', '=') + K('cEz', '0');
    g.afegeix('Ara, amb l\'eix d\'abscisses: són els punts de la gràfica amb $y = 0$. Resol l\'equació $f(x) = 0$.');
    g.files[eqf] = K('cEf', texF) + R('cEq', '=') + K('cEz', '0');
    g.afegeix('Substitueix $f(x)$ per la seva expressió.');
    zeros = Mt.passosArrels(g, {p: P, files: {equacio: eqf, lliures: g.filesLliures('equacio:f', 4)}, prefix: 'c', irracionals: true,
      inici: 'Una fracció val $0$ quan el numerador val $0$ (i el denominador no): resol aquesta equació.'});
  }
  if (zeros.some(z => fora.some(a => a.igual(z)))) throw new Error('grafica-funcio: un zero fora del domini (cal tatxar-lo)');
  zeros.forEach(z => posaPunt(z, ZERO));
  const fp = g.fila('punts');
  g.classes[fp] = 'destacat';
  const nomP = (i, n) => (n > 1 ? `P_{${i + 1}}` : 'P');
  zeros.forEach((z, i) => g.resum.talls.push({x: z, y: ZERO, nom: nomP(i, zeros.length)}));
  g.files[fp] = K('Zp', zeros.length ? zeros.map((z, i) => `${nomP(i, zeros.length)}(${texNombre(z)},\\ 0)`).join(',\\quad ')
    : '\\text{No talla l\'eix d\'abscisses}');
  g.afegeix(zeros.length ? `La gràfica talla l'eix d'abscisses ${zeros.length > 1 ? 'en els punts' : 'en el punt'} `
    + iCatala(zeros.map((z, i) => `$${nomP(i, zeros.length)}(${texNombre(z)},\\ 0)$`)) + '.'
    : 'L\'equació no té solucions: la gràfica no talla l\'eix d\'abscisses.');

  /* ── 4 i 5. Les derivades, les equacions, les taules de signes ── */
  const d1 = seccioDerivada(g, {ordre: 1, P, Q, pol, fora, texF, fRad, posaPunt});
  seccioDerivada(g, {ordre: 2, P, Q, pol, fora, texF, fRad, posaPunt, d1});

  /* ── 6 i 7. Taula de valors i gràfica ── */
  const vores = [-Infinity, ...ordena(fora).map(a => a.valor()), Infinity];
  const trams = [];
  for (let i = 0; i + 1 < vores.length; i++) trams.push({a: vores[i], b: vores[i + 1]});
  seccionsFinals(g, {extres: pr.extres, valorY: (x, text) => passosValor(P, Q, pol, x, text), yDe: fRad, posaPunt, taula,
    hiHaPunts: d1.hiHaPunts, ff: x => flotant(P, x) / flotant(Q, x), trams, finestra: pr.finestra,
    asimptotes: av.map(a => ({v: a.valor()})).concat(l.finit ? [{h: l.finit.valor()}] : []).concat(obliqua ? [{m: obliqua.m.valor(), n: obliqua.n.valor()}] : [])});
  return g.passos;
}

/** Els passos del valor de f en x: substitució, (valors dels termes), resultat. [tex, text]. */
function passosValor(P, Q, pol, x, text) {
  const v = valor(P, x).quocient(valor(Q, x));
  const parts = [];
  let jaEs = false;                                  // el numerador i el denominador, un cop calculats, ja són el resultat
  if (pol) {
    parts.push([substitucio(P, x), text]);
    if (termes(P).length > 1) parts.push([termesCalculats(P, x), 'Calcula cada terme.']);
  } else {
    parts.push([`\\dfrac{${substitucio(P, x)}}{${substitucio(Q, x)}}`, text]);
    const a = valor(P, x), b = valor(Q, x);
    // «a/b» només si no és ja el resultat (es veuria dues vegades la mateixa fracció, també «5√3/4 = 5√3/4»).
    const ab = `\\dfrac{${texNombre(a)}}{${texNombre(b)}}`;
    const normal = t => t.replace(/\\dfrac/g, '\\frac').replace(/^\\frac\{-/, '-\\frac{');
    jaEs = normal(ab) === normal(texNombre(v));
    if (!b.igual(1) && !jaEs) parts.push([ab, 'Calcula el numerador i el denominador.']);
  }
  parts.push([texAprox(v), esIrracional(v) ? `${jaEs ? 'Calcula el numerador i el denominador' : 'Simplifica'}: $${texNombre(v)}$. Per dibuixar-lo, el valor aproximat.` : `Opera: el valor és $${texNombre(v)}$.`]);
  // Sense passos repetits (p. ex. «f(0) = 0 = 0»).
  return parts.filter((p, i) => i === 0 || p[0] !== parts[i - 1][0]);
}

/**
 * Els apartats 4 (ordre 1: f', creixement i extrems) i 5 (ordre 2: f'', concavitat i inflexions) d'una funció
 * polinòmica o racional. Torna {N, den} de la derivada (per a l'ordre 2) i si hi ha extrems o inflexions.
 */
function seccioDerivada(g, {ordre, P, Q, pol, fora, texF, fRad, posaPunt, d1}) {
  const primera = ordre === 1;
  const prima = primera ? "'" : "''";
  const nomD = `f${prima}(x)`;
  const PX = primera ? '1' : '2';
  g.apartat(primera ? 4 : 5);
  const inici = primera
    ? 'D. Creixement, decreixement i extrems relatius. Calcula la derivada, $f\'(x)$: el seu signe indica on $f(x)$ creix i on decreix.'
    : 'E. Concavitat positiva o negativa i punts d\'inflexió. Calcula la segona derivada, $f\'\'(x)$.';

  /* La derivada: N/den, amb den = Q^(ordre + 1) (un polinomi: den = 1). */
  const fd = g.fila(primera ? 'derivada1' : 'derivada2');
  let N, potDen;                                     // numerador (coeficients) i exponent de Q al denominador
  if (pol) {
    const base = primera ? P : d1.N;
    N = deriva(base);
    potDen = 0;
    // Primer la derivada indicada (amb el títol de l'apartat), després el resultat: si no, el text no hi cabria.
    cadena(g, {fila: fd, P: 'D' + PX, esquerra: nomD, parts: [[`(${tp(base)})'`, inici],
      [tp(N), (primera ? 'Deriva la funció.' : 'Deriva.')]]});
  } else if (primera) {
    const dP = deriva(P), dQ = deriva(Q);
    const A = prod(dP, Q), B = prod(P, dQ);
    N = coefs(suma(A, escala(B, fr(-1))));
    potDen = 2;
    const den = potencia(Q, 2);
    const desplegat = termes(A).concat(termes(B).map(t => ({n: t.n, c: fr(t.c).oposada()})));
    const parts = [
      [`\\left(${texF}\\right)'`, inici],
      [`\\dfrac{${producteTex(factor(dP), factor(Q))} - ${producteTex(factor(P), factor(dQ))}}{${den}}`,
        'Fes servir la regla del quocient: $\\left(\\frac{P}{Q}\\right)\' = \\frac{P\' \\cdot Q - P \\cdot Q\'}{Q^2}$, '
        + `amb $P = ${tp(P)}$, $P' = ${tp(dP)}$, $Q = ${tp(Q)}$ i $Q' = ${tp(dQ)}$.`],
      [`\\dfrac{${tp(A)} - ${factor(B)}}{${den}}`, 'Multiplica cada producte. El denominador, deixa\'l com a potència.'],
      [`\\dfrac{${M.texPolinomi(desplegat)}}{${den}}`, 'Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins.'],
      [`\\dfrac{${tp(N)}}{${den}}`, 'Agrupa els termes semblants.'],
    ];
    cadena(g, {fila: fd, P: 'D1', esquerra: nomD, apila: true, parts: parts.filter((p, i) => i === 0 || p[0] !== parts[i - 1][0])});
  } else {
    // f'' de N₁/Q²: (N₁'·Q² − N₁·2Q·Q')/Q⁴ = Q·(N₁'·Q − 2N₁·Q')/Q⁴ = (N₁'·Q − 2N₁·Q')/Q³.
    const N1 = d1.N, dN = deriva(N1), dQ = deriva(Q);
    const A = prod(dN, Q), B = escala(prod(N1, dQ), fr(2));
    N = coefs(suma(A, escala(B, fr(-1))));
    potDen = 3;
    const desplegat = termes(A).concat(termes(B).map(t => ({n: t.n, c: fr(t.c).oposada()})));
    const qf = factor(Q);
    const dins = `${producteTex(factor(dN), qf)} - ${producteTex('2', factor(N1), factor(dQ))}`;
    const parts = [
      [`\\left(\\dfrac{${tp(N1)}}{${potencia(Q, 2)}}\\right)'`, `${inici} Deriva $f'(x)$.`],
      [`\\dfrac{${producteTex(factor(dN), potencia(Q, 2))} - ${producteTex(factor(N1), '2', qf, factor(dQ))}}{${potencia(Q, 4)}}`,
        `Torna a fer servir la regla del quocient. La derivada de $${potencia(Q, 2)}$ és $2 \\cdot ${qf}${factor(dQ) === '1' ? '' : ' \\cdot ' + factor(dQ)}$.`],
      [`\\dfrac{${qf} \\cdot \\left\\lbrack ${dins} \\right\\rbrack}{${potencia(Q, 4)}}`, `Treu factor comú $${qf}$ al numerador.`],
      [`\\dfrac{${dins}}{${potencia(Q, 3)}}`, `Simplifica $${qf}$: a dalt i a baix.`],
      [`\\dfrac{${tp(A)} - ${factor(B)}}{${potencia(Q, 3)}}`, 'Multiplica cada producte.'],
      [`\\dfrac{${M.texPolinomi(desplegat)}}{${potencia(Q, 3)}}`, 'Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins.'],
      [`\\dfrac{${tp(N)}}{${potencia(Q, 3)}}`, 'Agrupa els termes semblants.'],
    ];
    cadena(g, {fila: fd, P: 'D2', esquerra: nomD, apila: true, parts: parts.filter((p, i) => i === 0 || p[0] !== parts[i - 1][0])});
  }
  const texD = potDen ? `\\dfrac{${tp(N)}}{${potencia(Q, potDen)}}` : tp(N);
  const valorD = t => valor(N, t).quocient(potDen ? valor(Q, t).potencia(potDen) : fr(1));

  /* L'equació f'(x) = 0 o f''(x) = 0. */
  const pre = primera ? 'd' : 'e';
  const eq = g.fila(primera ? 'equacio:f1' : 'equacio:f2');
  const lliures = g.filesLliures(primera ? 'equacio:f1' : 'equacio:f2', 4);
  const textEq = primera ? 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'
    : 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.';
  let arrels;
  if (pol) {
    arrels = Mt.passosArrels(g, {p: N, files: {equacio: eq, lliures}, prefix: pre, nom: nomD, irracionals: true, inici: textEq});
  } else {
    g.files[eq] = K(pre + 'En', nomD) + R(pre + 'Eq', '=') + K(pre + 'Ez', '0');
    g.afegeix(textEq);
    g.files[eq] = K(pre + 'Ef', texD) + R(pre + 'Eq', '=') + K(pre + 'Ez', '0');
    g.afegeix(`Substitueix $${nomD}$ per la seva expressió.`);
    arrels = Mt.passosArrels(g, {p: N, files: {equacio: eq, lliures}, prefix: pre, irracionals: true,
      inici: 'Una fracció val $0$ quan el numerador val $0$: resol aquesta equació.'});
  }
  if (arrels.some(z => fora.some(a => a.igual(z)))) throw new Error('grafica-funcio: una solució fora del domini (cal tatxar-la)');
  if (!arrels.length) g.completa(primera ? ' No hi ha punts crítics.' : ' No hi ha punts on $f\'\'(x) = 0$.');

  const res = estudiSignes(g, {ordre, trossos: [[null, null]], fora, arrels, posaPunt, yDe: fRad,
    valorY: (x, text) => passosValor(P, Q, pol, x, text),
    prova: t => {
      const v = valorD(t);
      const sub = potDen ? `\\dfrac{${substitucio(N, t)}}{(${substitucio(Q, t)})^{${potDen}}}` : substitucio(N, t);
      return {tex: `${sub} = ${texNombre(v)}`, positiu: v.signe() > 0};
    }});
  return {N, hiHaPunts: res.hiHaPunts || Boolean(d1 && d1.hiHaPunts)};
}

/**
 * La taula de signes de f' (ordre 1) o de f'' (ordre 2) i el que se'n treu: els valors de prova, com és f, els punts
 * especials (extrems o inflexions), les seves y i la conclusió. Per a tots els tipus de funció:
 *   trossos: els intervals oberts del domini on hi ha la derivada ([[a, b]], a i b exactes o null = ∞);
 *   fora: punts de dins d'un tros on f no existeix (columnes amb ∄: les racionals);
 *   arrels: on la derivada val 0 (dins del domini);
 *   prova(t, j): el que va després de «f'(t) =» a la fila dels valors de prova: {tex, positiu}; valorsProva: el valor de
 *            cada interval (si no, valorDeProva en tria un);
 *   valorY(x, text): les parts de la cadena «f(x) = …»; yDe(x): la y exacta;
 *   textTaula: el text del primer pas de la taula (si no n'hi ha, el de les racionals).
 * Torna {hiHaPunts}: si hi ha extrems o inflexions.
 */
function estudiSignes(g, {ordre, trossos, fora, arrels, prova, valorsProva = null, valorY, yDe, posaPunt, textTaula = null}) {
  const primera = ordre === 1;
  const prima = primera ? "'" : "''";
  const nomD = `f${prima}(x)`, nomCurt = `f${prima}`;
  const PX = primera ? '1' : '2';
  // Les columnes: a cada tros, els intervals i els punts (fora o arrels) que el parteixen.
  const columnes = [], intervals = [], punts = [];
  trossos.forEach(([a, b], it) => {
    const dins = v => (a === null || v.valor() > a.valor()) && (b === null || v.valor() < b.valor());
    let esq = a;
    for (const v of ordena(fora.concat(arrels).filter(dins))) {
      intervals.push({a: esq, b: v, tros: it});
      columnes.push({interval: [esq, v]});
      punts.push({valor: v, fora: fora.some(w => mateix(w, v)), esq: intervals.length - 1, dre: intervals.length});
      columnes.push({punt: v});
      esq = v;
    }
    intervals.push({a: esq, b, tros: it});
    columnes.push({interval: [esq, b]});
  });
  const nI = intervals.length;
  const cel = {di: Array(nI).fill(''), dp: Array(punts.length).fill(''), fi: Array(nI).fill(''), fp: Array(punts.length).fill('')};
  const T = 'T' + PX;
  const taula = () => taulaSignes(T, columnes, [{nom: 'd', etiqueta: `\\boldsymbol{${nomD}}`, i: cel.di, p: cel.dp}, {nom: 'f', etiqueta: '\\boldsymbol{f(x)}', i: cel.fi, p: cel.fp}]);
  const ft = g.fila(primera ? 'taula1' : 'taula2');
  const fprova = g.fila(primera ? 'proves1' : 'proves2');
  g.files[ft] = taula();
  g.classes[ft] = 'separat desplacable';
  if (textTaula) g.afegeix(textTaula);
  else {
    const quins = arrels.length && fora.length ? `Els ${primera ? 'punts crítics' : 'punts on $f\'\'(x) = 0$'} i els punts que no són del domini`
      : arrels.length ? `Els ${primera ? 'punts crítics' : 'punts on $f\'\'(x) = 0$'}` : 'Els punts que no són del domini';
    g.afegeix(punts.length ? (primera ? `Fes la taula de signes de $${nomD}$. ${quins} (${llista(punts.map(p => p.valor))}) són la frontera dels intervals.`
        : `Fes la taula de signes de $${nomCurt}$. ${quins}${fora.length ? ` (${llista(punts.map(p => p.valor))})` : ''} són frontera dels intervals.`)
      : `Fes la taula de signes de $${nomCurt}$. No hi ha cap punt que separi la recta: només hi ha l'interval $(-\\infty,\\ +\\infty)$.`);
  }
  if (punts.length) {
    punts.forEach((p, k) => { cel.dp[k] = p.fora ? '\\nexists' : '0'; });
    g.files[ft] = taula();
    g.afegeix([arrels.length ? `Escriu els punts on s'anul·la $${nomD}$.` : '', fora.length ? 'On $f$ no existeix, les seves derivades tampoc: hi poses $\\nexists$.' : ''].filter(Boolean).join(' '));
  }
  // El signe a cada interval: un valor de prova.
  const proves = [];
  intervals.forEach(({a, b}, j) => {
    const t = valorsProva ? valorsProva[j] : valorDeProva(a, b), Tt = texNombre(t);
    const {tex, positiu} = prova(t, j);
    proves.push(K(`S${PX}a${j}`, `f${prima}${entre(t)}`) + R(`S${PX}q${j}`, '=') + K(`S${PX}b${j}`, tex)
      + R(`S${PX}w${j}`, positiu ? '>' : '<') + K(`S${PX}z${j}`, '0'));
    g.files[fprova] = linies(proves);
    g.afegeix(`Interval $${texInterval(a, b)}$: tria'n un valor, per exemple $x = ${Tt}$, i calcula $f${prima}(${Tt})$.`, {cursor: {clic: `${T}Hi${j}`}});
    cel.di[j] = positiu ? '+' : '-';
    g.files[ft] = taula();
    g.afegeix(`$${nomD}$ no canvia de signe dins de l'interval. Per tant, serà ${positiu ? 'positiva' : 'negativa'} a tot aquest interval.`,
      {cursor: {arrossega: `S${PX}w${j}`, fins: `${T}di${j}`}});
  });
  // El comportament de f, i els punts especials.
  cel.fi = cel.di.map(s => (primera ? (s === '+' ? '\\nearrow' : '\\searrow') : (s === '+' ? '\\cup' : '\\cap')));
  punts.forEach((p, k) => { if (p.fora) cel.fp[k] = '\\nexists'; });
  g.files[ft] = taula();
  g.afegeix(primera ? '· Si $f\'(a) > 0$, llavors $f(x)$ creix al voltant de $x=a$.\n· Si $f\'(a) < 0$, llavors $f(x)$ decreix al voltant de $x=a$.'
    : '· Si $f\'\'(x) > 0$, la concavitat és positiva ($\\cup$)\n· Si $f\'\'(x) < 0$, la concavitat és negativa ($\\cap$).');
  const especials = [];                              // [{valor, tipus}]
  const sense = [];
  punts.forEach((p, k) => {
    if (p.fora) return;
    const [e, d] = [cel.di[p.esq], cel.di[p.dre]];
    if (e === d) { sense.push(p.valor); return; }
    const tipus = primera ? (e === '+' ? 'màxim' : 'mínim') : 'inflexió';
    cel.fp[k] = `\\text{${tipus}}`;
    especials.push({valor: p.valor, tipus});
  });
  if (arrels.length) {
    const fi = sense.length ? ` En ${llista(sense)} no canvia: ${primera ? 'no hi ha ni màxim ni mínim' : 'no hi ha punt d\'inflexió'}.` : '';
    const abans = g.passos.length;
    g.files[ft] = taula();
    g.afegeix((primera ? 'Estudia els punts crítics: si $f(x)$ passa de créixer a decréixer, hi ha un màxim relatiu; si passa de decréixer a créixer, hi ha un mínim relatiu.'
      : 'Als punts on $f\'\'(x) = 0$: si la concavitat canvia, hi ha un punt d\'inflexió.') + fi);
    if (g.passos.length === abans) g.completa(fi);
  }

  /* Les y dels extrems o de les inflexions. */
  if (especials.length) {
    const fv = g.fila('valors'), ls = {linies: [], index: 0};
    especials.forEach((e, i) => {
      ls.index = ls.linies.length;
      ls.linies.push('');
      cadena(g, {fila: fv, P: `U${PX}${i}`, esquerra: `f${entre(e.valor)}`, ls, parts: valorY(e.valor,
        i === 0 ? (especials.length > 1 ? `Calcula la segona coordenada $y$ de cada ${primera ? 'punt que sigui extrem relatiu' : 'punt d\'inflexió'}.`
          : `Calcula la segona coordenada $y$ ${primera ? 'de l\'extrem' : 'del punt d\'inflexió'}: $f(${texNombre(e.valor)})$.`)
          : `I calcula també $f(${texNombre(e.valor)})$.`)});
      e.y = yDe(e.valor);
      posaPunt(e.valor, e.y);
    });
  }

  /* La conclusió: els intervals seguits del mateix signe s'uneixen si el punt d'entre mig és del domini. */
  const unio = signe => {
    const trossosU = [];                             // [[j inicial, j final]]
    cel.di.forEach((s, j) => {
      if (s !== signe) return;
      const ultim = trossosU[trossosU.length - 1];
      const entre = punts.find(p => p.dre === j);
      if (ultim && ultim[1] === j - 1 && entre && !entre.fora) ultim[1] = j; else trossosU.push([j, j]);
    });
    return Dd.llistaIntervals(trossosU.map(([a, b]) => texInterval(intervals[a].a, intervals[b].b)));      // units amb «i», mai amb ∪
  };
  const [mes, menys] = [unio('+'), unio('-')];
  const fc = g.fila(primera ? 'conclusio1' : 'conclusio2');
  const C = 'C' + PX;
  const punt = e => { const t = `${texNombre(e.valor)},\\ ${texNombre(e.y)}`; return t.includes('\\dfrac') ? `\\left(${t}\\right)` : `(${t})`; };
  const texDe_ = l => (l ? l.tex : '\\text{cap interval}');
  const ls = primera
    ? [K(C + 'a', `\\text{Creixent: } ${texDe_(mes)}`), K(C + 'b', `\\text{Decreixent: } ${texDe_(menys)}`)]
    : [K(C + 'a', `\\text{Concavitat positiva: } ${texDe_(mes)}`), K(C + 'b', `\\text{Concavitat negativa: } ${texDe_(menys)}`)];
  if (primera) {
    const maxs = especials.filter(e => e.tipus === 'màxim'), mins = especials.filter(e => e.tipus === 'mínim');
    if (!especials.length) ls.push(K(C + 'c', '\\text{No hi ha extrems relatius}'));
    maxs.forEach((e, i) => ls.push(K(C + 'x' + i, `\\text{Màxim relatiu en } ${punt(e)}`)));
    mins.forEach((e, i) => ls.push(K(C + 'n' + i, `\\text{Mínim relatiu en } ${punt(e)}`)));
  } else {
    ls.push(K(C + 'c', especials.length === 0 ? '\\text{No hi ha punts d\'inflexió}'
      : `\\text{Punt${especials.length > 1 ? 's' : ''} d'inflexió en } ${especials.map(punt).join(',\\ ')}`));
  }
  g.files[fc] = linies(ls);
  g.classes[fc] = 'destacat';
  g.resum[ordre] = {mes, menys, especials, intervals: intervals.map(({a, b}, j) => ({a: a ? a.valor() : -Infinity, b: b ? b.valor() : Infinity, positiu: cel.di[j] === '+'}))};
  const textP = e => `$${punt(e).replace(/\\dfrac/g, '\\frac')}$`;
  g.afegeix(primera
    ? `Resultat: $f$ ${mes ? `creix ${mes.text}` : 'no creix a cap interval'}, i ${menys ? `decreix ${menys.text}` : 'no decreix a cap interval'}`
      + (especials.length ? '; ' + iCatala(especials.map(e => `${e.tipus === 'màxim' ? 'màxim' : 'mínim'} relatiu en ${textP(e)}`)) : '; no té extrems relatius') + '.'
    : `Resultat: la concavitat ${mes ? `és positiva ${mes.text}` : 'no és positiva a cap interval'}, i ${menys ? `és negativa ${menys.text}` : 'no és negativa a cap interval'}`
      + (especials.length ? `; punt${especials.length > 1 ? 's' : ''} d'inflexió en ${iCatala(especials.map(textP))}` : '; no té punts d\'inflexió') + '.');
  return {hiHaPunts: especials.length > 0};
}

/**
 * Els apartats 6 (la taula de valors: els punts que ja hi ha i dos més, «extres») i 7 (la gràfica) de qualsevol funció.
 * taula: els punts [{x, y}] (exactes); ff: f amb nombres decimals; trams: els trossos del domini per al dibuix
 * ([{a, b, tancatA, tancatB}]); asimptotes: per al dibuix ({v}, {h} o {m, n}).
 */
function seccionsFinals(g, {extres, valorY, yDe, posaPunt, taula, hiHaPunts, ff, trams, asimptotes, finestra, marquesX = null}) {
  g.apartat(6);
  const fx = g.fila('valors'), lsx = {linies: [], index: 0};
  extres.map(exacte).forEach((x, i) => {
    lsx.index = lsx.linies.length;
    lsx.linies.push('');
    cadena(g, {fila: fx, P: 'Ux' + i, esquerra: `f${entre(x)}`, ls: lsx, parts: valorY(x,
      i === 0 ? `F. Taula de valors. Ja tens els talls amb els eixos${hiHaPunts ? ', els extrems i els punts d\'inflexió' : ''}. Afegeix-hi dos punts més, perquè es vegi cap on va la gràfica: calcula $f(${texNombre(x)})$.`
        : `I calcula també $f(${texNombre(x)})$.`)});
    posaPunt(x, yDe(x));
  });
  const ord = taula.slice().sort((a, b) => a.x.valor() - b.x.valor());
  const fT = g.fila('taula-valors');
  g.files[fT] = `\\begin{array}{c|${'c'.repeat(ord.length)}} ${F.PUNTAL}${K('HLx', '\\boldsymbol{x}')} & ${ord.map((p, j) => K('Hx' + j, texAprox(p.x))).join(' & ')} \\\\ \\hline `
    + `${F.PUNTAL}${K('HLy', '\\boldsymbol{f(x)}')} & ${ord.map((p, j) => K('Hy' + j, texAprox(p.y))).join(' & ')} \\end{array}`;
  g.classes[fT] = 'separat';
  g.afegeix('La taula té els valors de la $x$, ordenats, i les seves imatges.');

  g.apartat(7);
  const fG = g.fila('grafica');
  const punts = ord.map(p => ({x: p.x.valor(), y: p.y.valor()}));
  const dibuix = corba => Gr.esbos({f: ff, trams, x: finestra.x, y: finestra.y, asimptotes, punts, corba, marquesX});
  g.files[fG] = dibuix(false);
  g.afegeix(`G. Gràfica de la funció. Dibuixa els eixos${asimptotes.length ? (asimptotes.length > 1 ? ', les asímptotes (discontínues)' : ', l\'asímptota (discontínua)') : ''} i, a continuació, els punts de la taula de valors.`);
  g.files[fG] = dibuix(true);
  g.afegeix(`Uneix els punts seguint el que has estudiat: on creix i on decreix, ${asimptotes.length ? `la concavitat i com s'acosta ${asimptotes.length > 1 ? 'a les asímptotes' : 'a l\'asímptota'}` : 'i la concavitat'}.`);
  resumFinal(g, {ff, trams, finestra, asimptotes, marquesX});
}

/* ── 6b. EL RESUM FINAL (David, 24/11/2026) ────────────────────────── */
/*
 * S'esborra la pissarra (menys la fila f(x) = …) i només queda la gràfica, en quatre passos:
 *   1. la corba (negra) i les asímptotes, discontínues, amb el rètol «Equació: …»;
 *   2. el creixement: la corba verda on f creix i vermella on decreix, i la llegenda amb els intervals;
 *   3. la concavitat: franges blaves (∪) i taronja (∩), i la llegenda amb els intervals;
 *   4. els extrems relatius i els talls amb els eixos: punts negres amb rètol. Ni inflexions ni els punts extra.
 * Les files 1–3 es tornen a fer servir (tipus grafica, llegenda1, llegenda2): la resta queden buides.
 */
const COLORS = Object.freeze({creix: '#15803d', decreix: '#dc2626', cup: '#2563eb', cap: '#b45309'});
/** Un nombre exacte (TeX de texNombre) en text per a un rètol del dibuix: «5√3/4», «−1». */
const textDe = tex => tex.replace(/\\sqrt\{([^{}]*)\}/g, '√$1').replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\pi/g, 'π').replace(/-/g, '−');
/** «P_{2}» → «P₂». */
const textNom = nom => nom.replace(/_\{?(\d+)\}?/, (m, d) => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
const textAsimptota = a => `Equació: ${Gr.textRecta(a)}`;

function resumFinal(g, {ff, trams, finestra, asimptotes, marquesX}) {
  const r1 = g.resum[1], r2 = g.resum[2];
  if (!/k=Fe[,}]/.test(g.files[0])) throw new Error('grafica-funcio: la fila 0 no és f(x)');
  const base = {f: ff, trams, x: finestra.x, y: finestra.y, marquesX, asimptotes: asimptotes.map(a => Object.assign({text: textAsimptota(a)}, a))};
  const dibuix = extra => Gr.esbos(Object.assign({}, base, extra));
  // Els punts: talls i extrems, un rètol per punt (si coincideixen, junts: «mínim P₂(3, 0)», «Q = P₁ = (0, 0)», David).
  const punts = [];
  const punt = (x, y) => { let p = punts.find(q => mateix(q.x, x)); if (!p) punts.push(p = {x, y, noms: [], tipus: null}); return p; };
  for (const t of g.resum.talls) punt(t.x, t.y).noms.push(textNom(t.nom));
  for (const e of r1.especials) punt(e.valor, e.y).tipus = e.tipus;
  const etiquetes = punts.map(p => ({x: p.x.valor(), y: p.y.valor(), lloc: p.tipus === 'mínim' ? 'baix' : 'dalt',
    text: `${p.tipus ? p.tipus + ' ' : ''}${p.noms.length > 1 ? p.noms.join(' = ') + ' = ' : p.noms.join('')}(${textDe(texNombre(p.x))}, ${textDe(texNombre(p.y))})`}));
  const color = (c, text, interval) => `\\textcolor{${c}}{\\text{${text} } ${interval}}`;
  // Les dues línies d'una llegenda, juntes; entre les dues llegendes, més espai (classe «separat» a totes dues files).
  const llegenda = (P, a, b) => { const ls = [a && K(P + 'a', a), b && K(P + 'b', b)].filter(Boolean); return ls.length > 1 ? `\\begin{array}{l} ${ls.join(' \\\\[2pt] ')} \\end{array}` : ls[0]; };

  // 1. S'esborra la pissarra.
  for (let i = 1; i < g.files.length; i++) { g.files[i] = ''; g.classes[i] = ''; }
  const fG = g.reutilitza(1, 'grafica'), fL1 = g.reutilitza(2, 'llegenda1'), fL2 = g.reutilitza(3, 'llegenda2');
  g.files[fG] = dibuix({});
  g.afegeix('Esborra la pissarra: només cal la gràfica.' + (asimptotes.length > 1 ? ' Les asímptotes, discontínues.' : asimptotes.length ? ' L\'asímptota, discontínua.' : ''));
  // 2. El creixement.
  g.files[fG] = dibuix({creixement: r1.intervals});
  g.files[fL1] = llegenda('Yc', r1.mes && color(COLORS.creix, 'Creixent:', r1.mes.tex), r1.menys && color(COLORS.decreix, 'Decreixent:', r1.menys.tex));
  g.classes[fL1] = 'separat';
  g.afegeix(r1.mes && r1.menys ? 'En verd, els intervals on $f$ creix; en vermell, on decreix.'
    : r1.mes ? 'En verd, els intervals on $f$ creix (no decreix a cap interval).' : 'En vermell, els intervals on $f$ decreix (no creix a cap interval).');
  // 3. La concavitat.
  g.files[fG] = dibuix({creixement: r1.intervals, concavitat: r2.intervals});
  g.classes[fL2] = 'separat';
  g.files[fL2] = llegenda('Yv', r2.mes && color(COLORS.cup, 'Concavitat positiva:', r2.mes.tex), r2.menys && color(COLORS.cap, 'Concavitat negativa:', r2.menys.tex));
  g.afegeix(r2.mes && r2.menys ? 'En blau, on la concavitat és positiva ($\\cup$); en taronja, on és negativa ($\\cap$).'
    : r2.mes ? 'En blau, on la concavitat és positiva ($\\cup$) (no és negativa a cap interval).' : 'En taronja, on la concavitat és negativa ($\\cap$) (no és positiva a cap interval).');
  // 4. Els extrems relatius i els talls amb els eixos.
  g.files[fG] = dibuix({creixement: r1.intervals, concavitat: r2.intervals, etiquetes});
  g.afegeix(`Marca-hi ${r1.especials.length ? 'els extrems relatius i ' : ''}els punts de tall amb els eixos. Aquest és l'esbós de la gràfica.`);
}


/* ── 7. FUNCIONS AMB RADICALS ──────────────────────────────────────── */
/*
 * Cada funció té el seu guió, escrit a mà, per als apartats 1 a 5 (les inequacions del domini, els límits, les
 * derivades amb la regla de l'arrel, les equacions), amb les mateixes peces que les racionals: cadena, equacioMa,
 * estudiSignes (taules, valors de prova, conclusions). Els apartats 6 i 7, comuns (seccionsFinals).
 * Les dades de cada guió (H): sub(x) la substitució de x a f (TeX), mig(x) un pas intermedi (o null), exacte(x) el
 * valor exacte (Fraccio o Radical) i valorY, posaPunt.
 */

const DOMINI = K('Vt', '\\text{Dom}\\,') + K('Vf', 'f') + R('Vq', '=');
const INICI4 = 'D. Creixement, decreixement i extrems relatius. Calcula la derivada, $f\'(x)$: el seu signe indica on $f(x)$ creix i on decreix.';
const INICI5 = 'E. Concavitat positiva o negativa i punts d\'inflexió. Calcula la segona derivada, $f\'\'(x)$.';
const ARREL_DOMINI = 'A. Domini i possibles asímptotes verticals. L\'arrel quadrada d\'un nombre negatiu no existeix: el que hi ha dins de l\'arrel no pot ser negatiu. Planteja la inequació.';
const inici2 = g => `B. Límits en l'infinit i possibles asímptotes horitzontals${g.ccss ? '' : ' i obliqües'}.`;
const INICI3 = 'C. Punts de tall amb els eixos. Primer, amb l\'eix d\'ordenades: és el punt de la gràfica amb $x = 0$. Calcula $f(0)$.';
const ABSCISSES = 'Ara, amb l\'eix d\'abscisses: són els punts de la gràfica amb $y = 0$. Resol l\'equació $f(x) = 0$.';
const CAP_VERTICAL = 'No hi ha asímptotes verticals';
const NO_OBLIQUA = 'El límit és infinit, i $m$ ha de ser un nombre: no hi ha asímptota obliqua. La gràfica s\'allunya de qualsevol recta: és una branca parabòlica.';
/** El valor de prova (exacte) dins d'un text TeX: entre parèntesis si és negatiu o fraccionari. */
const arg = t => texArgument(t);
/** prova(t) per a estudiSignes amb nombres decimals: la substitució i el valor aproximat. */
const provaAprox = (sub, fd) => t => { const v = fd(t.valor()); return {tex: `${sub(t)} \\approx ${decimal(v)}`, positiu: v > 0}; };

/** Els passos d'una funció amb un guió propi (radicals, exponencials, logaritmes, trigonomètriques). */
function passosGuio(pr, ccss) {
  const g = nouGuio(ccss);
  const taula = [];
  const posaPunt = (x, y) => { if (!taula.some(p => mateix(p.x, x))) taula.push({x, y}); };
  const dades = pr.guio.dades;
  const valorY = (x, text) => {
    const y = dades.exacte(x);
    const mig = dades.mig ? dades.mig(x) : null;
    const parts = [[dades.sub(x), text]];
    if (mig && mig !== texNombre(y)) parts.push([mig, dades.textMig || 'Opera dins de l\'arrel.']);
    parts.push([texAprox(y), esIrracional(y) ? `Opera: $${texNombre(y).replace(/\\dfrac/g, '\\frac')}$. Per dibuixar-lo, el valor aproximat.` : `Opera: el valor és $${texNombre(y)}$.`]);
    return parts.filter((p, i) => i === 0 || p[0] !== parts[i - 1][0]);
  };
  const H = {posaPunt, valorY, yDe: dades.exacte};
  const f0 = g.fila('f');
  g.files[f0] = F.membreEsquerre('F', 'f', 'x') + K('Fe', pr.tex);
  g.afegeix('Has d\'estudiar set aspectes de la funció, i posteriorment fer l\'esbós de la seva gràfica.');
  const r = pr.guio(g, H);                       // apartats 1–5: {asimptotes, hiHaPunts}
  seccionsFinals(g, {extres: pr.extres, valorY, yDe: dades.exacte, posaPunt, taula, hiHaPunts: r.hiHaPunts, ff: pr.f, trams: pr.trams,
    asimptotes: r.asimptotes, finestra: pr.finestra, marquesX: pr.marquesX});
  return g.passos;
}

/** El tall amb l'eix d'ordenades: f(0) i la fila Q(0, f(0)). */
function tallOrdenades(g, H) {
  cadena(g, {fila: g.fila('valors'), P: 'U0', esquerra: 'f(0)', parts: H.valorY(ZERO, INICI3)});
  const y0 = H.yDe(ZERO);
  H.posaPunt(ZERO, y0);
  g.resum.talls.push({x: ZERO, y: y0, nom: 'Q'});
  destacat(g, 'punts', K('Zq', `Q(0,\\ ${texNombre(y0)})`), `La gràfica talla l'eix d'ordenades en el punt $Q(0,\\ ${texNombre(y0)})$.`);
}
/** La fila dels talls amb l'eix d'abscisses, P₁(…, 0)… */
function tallsAbscisses(g, H, zeros) {
  const z = ordena(zeros);
  z.forEach(x => H.posaPunt(x, ZERO));
  const nomP = i => (z.length > 1 ? `P_{${i + 1}}` : 'P');
  z.forEach((x, i) => g.resum.talls.push({x, y: ZERO, nom: nomP(i)}));
  destacat(g, 'punts', K('Zp', z.map((x, i) => (texNombre(x).includes('\\dfrac') ? `${nomP(i)}\\left(${texNombre(x)},\\ 0\\right)` : `${nomP(i)}(${texNombre(x)},\\ 0)`)).join(',\\quad ')),
    `La gràfica talla l'eix d'abscisses ${z.length > 1 ? 'en els punts' : 'en el punt'} ${iCatala(z.map((x, i) => `$${nomP(i)}(${texNombre(x).replace(/\\dfrac/g, '\\frac')},\\ 0)$`))}.`);
}

/* f(x) = √(1 + x³): Dom [−1, +∞); cap asímptota; x = 0, punt crític sense extrem i punt d'inflexió. */
function guioArrelCubica(g, H) {
  g.apartat(1);
  cadenaSep(g, {fila: g.fila('inequacio'), P: 'N', sep: '\\iff', parts: [
    ['1 + x^{3} \\ge 0', ARREL_DOMINI],
    ['x^{3} \\ge -1', 'Passa l\'$1$ a l\'altre costat, restant.'],
    ['x \\ge -1', 'Fes l\'arrel cúbica als dos costats: la desigualtat no canvia (ni amb nombres negatius), i $\\sqrt[3]{-1} = -1$.'],
  ]});
  destacat(g, 'domini', DOMINI + K('VI', '[-1,\\ +\\infty)'), 'El domini és $[-1,\\ +\\infty)$. El $-1$ hi és: $f(-1) = \\sqrt{0} = 0$.');
  destacat(g, 'asimptotes', K('Av', `\\text{${CAP_VERTICAL}}`), 'Dins del domini, $f$ és l\'arrel d\'un polinomi: no es fa infinita en cap punt. No hi ha asímptotes verticals.');

  g.apartat(2);
  cadena(g, {fila: g.fila('limits'), P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, parts: [
    [`${LIM('+\\infty')} \\sqrt{1 + x^{3}}`, `${inici2(g)} El domini només s'allarga cap a la dreta: només cal estudiar $x \\to +\\infty$.`],
    ['+\\infty', 'Quan $x$ pren valors tan grans com vulguis, $1 + x^3$ i la seva arrel també.'],
  ]});
  destacat(g, 'asimptotes', K('Ah', '\\text{No hi ha asímptotes horitzontals}'), 'El límit és infinit: no hi ha asímptota horitzontal. Però serveix per a l\'esbós: quan $x \\to +\\infty$, $f(x) \\to +\\infty$.');
  if (!g.ccss) {
    cadena(g, {fila: g.fila('limits'), P: 'Om', esquerra: `${LIM('+\\infty')} \\dfrac{f(x)}{x}`, parts: [
      [`${LIM('+\\infty')} \\dfrac{\\sqrt{1 + x^{3}}}{x}`, 'Si hi hagués una recta asímptota obliqua, el seu pendent seria aquest: $m = \\lim \\frac{f(x)}{x}$. Calcula aquest límit.'],
      [`${LIM('+\\infty')} \\sqrt{\\dfrac{1 + x^{3}}{x^{2}}}`, 'Com que $x > 0$, $x = \\sqrt{x^2}$: posa-ho tot dins de l\'arrel.'],
      [`${LIM('+\\infty')} \\sqrt{\\dfrac{1}{x^{2}} + x}`, 'Divideix cada terme per $x^2$.'],
      ['+\\infty', '$\\frac{1}{x^2}$ tendeix a $0$, però $x$ es fa tan gran com vulguis: el límit és $+\\infty$.'],
    ]});
    destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'), NO_OBLIQUA);
  }

  g.apartat(3);
  tallOrdenades(g, H);
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['\\sqrt{1 + x^{3}}', 'Substitueix $f(x)$ per la seva expressió.']],
    treball: [['1 + x^{3} = 0', 'Una arrel val $0$ només quan el que hi ha a dins val $0$.'], ['x^{3} = -1', 'Passa l\'$1$ a l\'altre costat.']],
    solucions: [{tex: '-1', valor: fr(-1)}], textSolucions: 'L\'únic nombre que elevat al cub dona $-1$ és $-1$: la solució és $x = -1$.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", parts: [
    ['\\left(\\sqrt{1 + x^{3}}\\right)\'', INICI4],
    ['\\dfrac{3x^{2}}{2\\sqrt{1 + x^{3}}}', 'Fes servir la regla de l\'arrel, $\\left(\\sqrt{u}\\right)\' = \\frac{u\'}{2\\sqrt{u}}$, amb $u = 1 + x^3$ i $u\' = 3x^2$.'],
  ]});
  const crit = equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['\\dfrac{3x^{2}}{2\\sqrt{1 + x^{3}}}', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [['3x^{2} = 0', 'Una fracció val $0$ quan el numerador val $0$ (i el denominador no).'], ['x^{2} = 0', 'Divideix per $3$.']],
    solucions: [{tex: '0', valor: ZERO}], textSolucions: 'Només el $0$ té quadrat $0$: la solució és $x = 0$, que és del domini.'});
  const d1 = estudiSignes(g, {ordre: 1, trossos: [[fr(-1), null]], fora: [], arrels: crit, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'$. $f\'$ existeix a $(-1,\\ +\\infty)$ (a $x = -1$ el denominador val $0$), i el punt crític $x = 0$ el parteix en dos intervals.',
    prova: provaAprox(t => `\\dfrac{3 \\cdot ${arg(t)}^{2}}{2\\sqrt{1 + ${arg(t)}^{3}}}`, x => 3 * x * x / (2 * Math.sqrt(1 + x ** 3)))});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", apila: true, parts: [
    ['\\left(\\dfrac{3x^{2}}{2\\sqrt{1 + x^{3}}}\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['\\dfrac{6x \\cdot 2\\sqrt{1 + x^{3}} - 3x^{2} \\cdot \\dfrac{3x^{2}}{\\sqrt{1 + x^{3}}}}{4 \\cdot (1 + x^{3})}',
      'Fes servir la regla del quocient amb $P = 3x^2$ i $Q = 2\\sqrt{1 + x^3}$: $P\' = 6x$, $Q\' = \\frac{3x^2}{\\sqrt{1 + x^3}}$ (regla de l\'arrel) i $Q^2 = 4 \\cdot (1 + x^3)$.'],
    ['\\dfrac{12x \\cdot (1 + x^{3}) - 9x^{4}}{4 \\cdot (1 + x^{3}) \\cdot \\sqrt{1 + x^{3}}}', 'Multiplica el numerador i el denominador per $\\sqrt{1 + x^3}$: $\\sqrt{1 + x^3} \\cdot \\sqrt{1 + x^3} = 1 + x^3$.'],
    ['\\dfrac{12x + 12x^{4} - 9x^{4}}{4 \\cdot (1 + x^{3}) \\cdot \\sqrt{1 + x^{3}}}', 'Treu el parèntesi del numerador.'],
    ['\\dfrac{3x^{4} + 12x}{4 \\cdot (1 + x^{3}) \\cdot \\sqrt{1 + x^{3}}}', 'Agrupa els termes semblants.'],
    ['\\dfrac{3x \\cdot (x^{3} + 4)}{4 \\cdot (1 + x^{3}) \\cdot \\sqrt{1 + x^{3}}}', 'Treu factor comú $3x$: així és més fàcil veure on val $0$.'],
  ]});
  const infl = equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'],
      ['\\dfrac{3x \\cdot (x^{3} + 4)}{4 \\cdot (1 + x^{3}) \\cdot \\sqrt{1 + x^{3}}}', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['3x \\cdot (x^{3} + 4) = 0', 'Una fracció val $0$ quan el numerador val $0$.'],
      [`3x = 0${DISJUNCIO}x^{3} + 4 = 0`, 'Un producte val $0$ quan algun dels factors val $0$.'],
      [`x = 0${DISJUNCIO}x^{3} = -4`, 'Resol cada equació: divideix per $3$ i passa el $4$ a l\'altre costat.']],
    solucions: [{tex: '0', valor: ZERO}, {tex: '-\\sqrt[3]{4}', serveix: false}], textSolucions: 'Fes l\'arrel cúbica a la segona: $x = -\\sqrt[3]{4}$.',
    textTatxa: '$-\\sqrt[3]{4} \\approx -1{,}59$ és més petit que $-1$: no és del domini, i la tatxes. Només queda $x = 0$.'});
  const d2 = estudiSignes(g, {ordre: 2, trossos: [[fr(-1), null]], fora: [], arrels: infl, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'\'$. També existeix a $(-1,\\ +\\infty)$, i $x = 0$ el parteix en dos intervals.',
    prova: provaAprox(t => `\\dfrac{3 \\cdot ${arg(t)} \\cdot (${arg(t)}^{3} + 4)}{4 \\cdot (1 + ${arg(t)}^{3}) \\cdot \\sqrt{1 + ${arg(t)}^{3}}}`,
      x => 3 * x * (x ** 3 + 4) / (4 * (1 + x ** 3) * Math.sqrt(1 + x ** 3)))});
  return {asimptotes: [], hiHaPunts: d1.hiHaPunts || d2.hiHaPunts};
}
guioArrelCubica.dades = {
  sub: x => `\\sqrt{1 + ${arg(x)}^{3}}`,
  mig: x => `\\sqrt{${texNombre(fr(1).suma(fr(x).potencia(3)))}}`,
  exacte: x => Radical.arrel(fr(1).suma(fr(x).potencia(3))),
};

/* f(x) = x·√(x + 3): Dom [−3, +∞); cap asímptota; mínim (−2, −2); sempre còncava cap amunt. */
function guioProducteArrel(g, H) {
  g.apartat(1);
  cadenaSep(g, {fila: g.fila('inequacio'), P: 'N', sep: '\\iff', parts: [
    ['x + 3 \\ge 0', ARREL_DOMINI],
    ['x \\ge -3', 'Passa el $3$ a l\'altre costat, restant.'],
  ]});
  destacat(g, 'domini', DOMINI + K('VI', '[-3,\\ +\\infty)'), 'El domini és $[-3,\\ +\\infty)$. El $-3$ hi és: $f(-3) = -3 \\cdot \\sqrt{0} = 0$.');
  destacat(g, 'asimptotes', K('Av', `\\text{${CAP_VERTICAL}}`), 'Dins del domini, $f$ és un polinomi per una arrel: no es fa infinita en cap punt. No hi ha asímptotes verticals.');

  g.apartat(2);
  cadena(g, {fila: g.fila('limits'), P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, parts: [
    [`${LIM('+\\infty')} x\\sqrt{x + 3}`, `${inici2(g)} El domini només s'allarga cap a la dreta: només cal estudiar $x \\to +\\infty$.`],
    ['+\\infty', 'Quan $x$ pren valors tan grans com vulguis, $\\sqrt{x + 3}$ també, i el producte de tots dos també.'],
  ]});
  destacat(g, 'asimptotes', K('Ah', '\\text{No hi ha asímptotes horitzontals}'), 'El límit és infinit: no hi ha asímptota horitzontal. Però serveix per a l\'esbós: quan $x \\to +\\infty$, $f(x) \\to +\\infty$.');
  if (!g.ccss) {
    cadena(g, {fila: g.fila('limits'), P: 'Om', esquerra: `${LIM('+\\infty')} \\dfrac{f(x)}{x}`, parts: [
      [`${LIM('+\\infty')} \\dfrac{x\\sqrt{x + 3}}{x}`, 'Si hi hagués una recta asímptota obliqua, el seu pendent seria aquest: $m = \\lim \\frac{f(x)}{x}$. Calcula aquest límit.'],
      [`${LIM('+\\infty')} \\sqrt{x + 3}`, 'Simplifica la $x$: a dalt i a baix.'],
      ['+\\infty', 'L\'arrel d\'un nombre cada cop més gran es fa tan gran com vulguis.'],
    ]});
    destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'), NO_OBLIQUA);
  }

  g.apartat(3);
  tallOrdenades(g, H);
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['x\\sqrt{x + 3}', 'Substitueix $f(x)$ per la seva expressió.']],
    treball: [[`x = 0${DISJUNCIO}\\sqrt{x + 3} = 0`, 'Un producte val $0$ quan algun dels factors val $0$.'],
      [`x = 0${DISJUNCIO}x + 3 = 0`, 'Una arrel val $0$ només quan el que hi ha a dins val $0$.']],
    solucions: [{tex: '0', valor: ZERO}, {tex: '-3', valor: fr(-3)}], textSolucions: 'Passa el $3$ a l\'altre costat: $x = -3$. Totes dues solucions són del domini.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", apila: true, parts: [
    ['\\left(x\\sqrt{x + 3}\\right)\'', INICI4],
    ['\\sqrt{x + 3} + x \\cdot \\dfrac{1}{2\\sqrt{x + 3}}', 'Fes servir la regla del producte, $(u \\cdot v)\' = u\' \\cdot v + u \\cdot v\'$, amb $u = x$ i $v = \\sqrt{x + 3}$: $u\' = 1$ i $v\' = \\frac{1}{2\\sqrt{x + 3}}$.'],
    ['\\dfrac{2 \\cdot (x + 3) + x}{2\\sqrt{x + 3}}', 'Posa-ho tot amb el denominador $2\\sqrt{x + 3}$: $\\sqrt{x + 3} = \\frac{2 \\cdot (x + 3)}{2\\sqrt{x + 3}}$.'],
    ['\\dfrac{3x + 6}{2\\sqrt{x + 3}}', 'Opera el numerador: $2x + 6 + x = 3x + 6$.'],
  ]});
  const crit = equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['\\dfrac{3x + 6}{2\\sqrt{x + 3}}', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [['3x + 6 = 0', 'Una fracció val $0$ quan el numerador val $0$ (i el denominador no).'], ['3x = -6', 'Passa el $6$ a l\'altre costat.']],
    solucions: [{tex: '-2', valor: fr(-2)}], textSolucions: 'Divideix per $3$: $x = -2$, que és del domini.'});
  const d1 = estudiSignes(g, {ordre: 1, trossos: [[fr(-3), null]], fora: [], arrels: crit, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'$. $f\'$ existeix a $(-3,\\ +\\infty)$ (a $x = -3$ el denominador val $0$), i el punt crític $x = -2$ el parteix en dos intervals.',
    prova: provaAprox(t => `\\dfrac{3 \\cdot ${arg(t)} + 6}{2\\sqrt{${texNombre(t)} + 3}}`, x => (3 * x + 6) / (2 * Math.sqrt(x + 3)))});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", apila: true, parts: [
    ['\\left(\\dfrac{3x + 6}{2\\sqrt{x + 3}}\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['\\dfrac{3 \\cdot 2\\sqrt{x + 3} - (3x + 6) \\cdot \\dfrac{1}{\\sqrt{x + 3}}}{4 \\cdot (x + 3)}',
      'Fes servir la regla del quocient amb $P = 3x + 6$ i $Q = 2\\sqrt{x + 3}$: $P\' = 3$, $Q\' = \\frac{1}{\\sqrt{x + 3}}$ (regla de l\'arrel) i $Q^2 = 4 \\cdot (x + 3)$.'],
    ['\\dfrac{6 \\cdot (x + 3) - (3x + 6)}{4 \\cdot (x + 3) \\cdot \\sqrt{x + 3}}', 'Multiplica el numerador i el denominador per $\\sqrt{x + 3}$: $\\sqrt{x + 3} \\cdot \\sqrt{x + 3} = x + 3$.'],
    ['\\dfrac{6x + 18 - 3x - 6}{4 \\cdot (x + 3) \\cdot \\sqrt{x + 3}}', 'Treu els parèntesis del numerador: el $-$ del davant canvia el signe de cada terme.'],
    ['\\dfrac{3x + 12}{4 \\cdot (x + 3) \\cdot \\sqrt{x + 3}}', 'Agrupa els termes semblants.'],
  ]});
  const infl = equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'],
      ['\\dfrac{3x + 12}{4 \\cdot (x + 3) \\cdot \\sqrt{x + 3}}', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['3x + 12 = 0', 'Una fracció val $0$ quan el numerador val $0$.'], ['3x = -12', 'Passa el $12$ a l\'altre costat.']],
    solucions: [{tex: '-4', serveix: false}], textSolucions: 'Divideix per $3$: $x = -4$.',
    textTatxa: '$-4$ és més petit que $-3$: no és del domini, i la tatxes. Dins del domini, $f\'\'$ no val mai $0$.'});
  const d2 = estudiSignes(g, {ordre: 2, trossos: [[fr(-3), null]], fora: [], arrels: infl, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'\'$. També existeix a $(-3,\\ +\\infty)$, i no hi ha cap punt que el parteixi: només hi ha un interval.',
    prova: provaAprox(t => `\\dfrac{3 \\cdot ${arg(t)} + 12}{4 \\cdot (${texNombre(t)} + 3) \\cdot \\sqrt{${texNombre(t)} + 3}}`, x => (3 * x + 12) / (4 * (x + 3) * Math.sqrt(x + 3)))});
  return {asimptotes: [], hiHaPunts: d1.hiHaPunts || d2.hiHaPunts};
}
guioProducteArrel.dades = {
  sub: x => `${fr(x).igual(1) ? '' : `${arg(x)} \\cdot `}\\sqrt{${texNombre(x)} + 3}`,
  mig: x => (fr(x).igual(1) ? '' : fr(x).igual(-1) ? '-' : `${texNombre(x)} \\cdot `) + `\\sqrt{${texNombre(fr(x).suma(fr(3)))}}`,
  exacte: x => fr(x).producte(Radical.arrel(fr(x).suma(fr(3)))),
};

/* f(x) = √(x² − 4): Dom (−∞, −2] ∪ [2, +∞); asímptotes obliqües y = x (a +∞) i y = −x (a −∞); sempre còncava cap avall. */
function guioArrelObliques(g, H) {
  g.apartat(1);
  cadenaSep(g, {fila: g.fila('inequacio'), P: 'N', sep: '\\iff', parts: [
    ['x^{2} - 4 \\ge 0', ARREL_DOMINI],
    ['x^{2} \\ge 4', 'Passa el $4$ a l\'altre costat, sumant.'],
    [`x \\le -2${DISJUNCIO}x \\ge 2`, 'Els nombres de quadrat $4$ o més gran són els que estan a $2$ o més del $0$: de $-2$ cap a l\'esquerra i de $2$ cap a la dreta.'],
  ]});
  destacat(g, 'domini', DOMINI + K('VI', '(-\\infty,\\ -2] \\cup [2,\\ +\\infty)'), 'El domini és $(-\\infty,\\ -2] \\cup [2,\\ +\\infty)$. El $-2$ i el $2$ hi són: $f(\\pm 2) = \\sqrt{0} = 0$.');
  destacat(g, 'asimptotes', K('Av', `\\text{${CAP_VERTICAL}}`), 'Dins del domini, $f$ és l\'arrel d\'un polinomi: no es fa infinita en cap punt. No hi ha asímptotes verticals.');

  g.apartat(2);
  const fl = g.fila('limits'), ls = {linies: [''], index: 0};
  cadena(g, {fila: fl, P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, ls, parts: [
    [`${LIM('+\\infty')} \\sqrt{x^{2} - 4}`, `${inici2(g)} El domini s'allarga cap als dos costats. Comença per $x \\to +\\infty$.`],
    ['+\\infty', 'Quan $x$ pren valors tan grans com vulguis, $x^2 - 4$ i la seva arrel també.'],
  ]});
  ls.index = 1;
  ls.linies.push('');
  cadena(g, {fila: fl, P: 'Im', esquerra: `${LIM('-\\infty')} f(x)`, ls, parts: [
    [`${LIM('-\\infty')} \\sqrt{x^{2} - 4}`, 'Ara $x \\to -\\infty$.'],
    ['+\\infty', 'Quan $x \\to -\\infty$, $x^2$ és positiu i es fa tan gran com vulguis: el límit també és $+\\infty$.'],
  ]});
  destacat(g, 'asimptotes', K('Ah', '\\text{No hi ha asímptotes horitzontals}'), 'Els límits són infinits: no hi ha asímptotes horitzontals.');
  const conjugat = (s, cap) => [
    [`${LIM(cap)} \\dfrac{(\\sqrt{x^{2} - 4} ${s} x) \\cdot (\\sqrt{x^{2} - 4} ${s === '-' ? '+' : '-'} x)}{\\sqrt{x^{2} - 4} ${s === '-' ? '+' : '-'} x}`,
      `Multiplica i divideix pel conjugat, $\\sqrt{x^2 - 4} ${s === '-' ? '+' : '-'} x$.`],
    [`${LIM(cap)} \\dfrac{x^{2} - 4 - x^{2}}{\\sqrt{x^{2} - 4} ${s === '-' ? '+' : '-'} x}`, 'A dalt hi ha una suma per una diferència: $(a - b) \\cdot (a + b) = a^2 - b^2$.'],
    [`${LIM(cap)} \\dfrac{-4}{\\sqrt{x^{2} - 4} ${s === '-' ? '+' : '-'} x}`, 'Opera el numerador.'],
  ];
  // A +∞: m = 1, n = 0.
  const fo = g.fila('limits'), lo = {linies: [''], index: 0};
  cadena(g, {fila: fo, P: 'Om', esquerra: 'm', ls: lo, parts: [
    [`${LIM('+\\infty')} \\dfrac{f(x)}{x}`, 'Potser hi ha una asímptota obliqua, $y = mx + n$. A $+\\infty$, el pendent és $m = \\lim \\frac{f(x)}{x}$.'],
    [`${LIM('+\\infty')} \\dfrac{\\sqrt{x^{2} - 4}}{x}`, 'Substitueix $f(x)$.'],
    [`${LIM('+\\infty')} \\sqrt{\\dfrac{x^{2} - 4}{x^{2}}}`, 'Com que $x > 0$, $x = \\sqrt{x^2}$: posa-ho tot dins de l\'arrel.'],
    [`${LIM('+\\infty')} \\sqrt{1 - \\dfrac{4}{x^{2}}}`, 'Divideix cada terme per $x^2$.'],
    ['1', '$\\frac{4}{x^2}$ tendeix a $0$: queda $\\sqrt{1} = 1$.'],
  ]});
  lo.index = 1;
  lo.linies.push('');
  cadena(g, {fila: fo, P: 'On', esquerra: 'n', ls: lo, parts: [
    [`${LIM('+\\infty')} \\left(f(x) - x\\right)`, 'L\'ordenada a l\'origen és $n = \\lim \\left(f(x) - mx\\right)$, amb $m = 1$.'],
    [`${LIM('+\\infty')} \\left(\\sqrt{x^{2} - 4} - x\\right)`, 'Substitueix $f(x)$. Surt $\\infty - \\infty$, que pot ser qualsevol cosa: cal operar.'],
    ...conjugat('-', '+\\infty'),
    ['0', 'El denominador es fa tan gran com vulguis: el límit és $0$.'],
  ]});
  destacat(g, 'asimptotes', K('Aop', '\\text{Asímptota obliqua a } +\\infty\\text{: } y = x'), '$m = 1$ i $n = 0$: la recta $y = x$ és una asímptota obliqua a $+\\infty$.');
  // A −∞: m = −1, n = 0.
  const fm = g.fila('limits'), lm = {linies: [''], index: 0};
  cadena(g, {fila: fm, P: 'Qm', esquerra: 'm', ls: lm, parts: [
    [`${LIM('-\\infty')} \\dfrac{f(x)}{x}`, 'Ara a $-\\infty$: el pendent és $m = \\lim \\frac{f(x)}{x}$.'],
    [`${LIM('-\\infty')} \\dfrac{\\sqrt{x^{2} - 4}}{x}`, 'Substitueix $f(x)$.'],
    [`${LIM('-\\infty')} -\\sqrt{\\dfrac{x^{2} - 4}{x^{2}}}`, 'Ara $x < 0$, i $x = -\\sqrt{x^2}$: posa-ho dins de l\'arrel i deixa el signe $-$ a fora.'],
    [`${LIM('-\\infty')} -\\sqrt{1 - \\dfrac{4}{x^{2}}}`, 'Divideix cada terme per $x^2$.'],
    ['-1', 'Queda $-\\sqrt{1} = -1$.'],
  ]});
  lm.index = 1;
  lm.linies.push('');
  cadena(g, {fila: fm, P: 'Qn', esquerra: 'n', ls: lm, parts: [
    [`${LIM('-\\infty')} \\left(f(x) + x\\right)`, 'I $n = \\lim \\left(f(x) - mx\\right)$, amb $m = -1$: $f(x) - (-1) \\cdot x = f(x) + x$.'],
    [`${LIM('-\\infty')} \\left(\\sqrt{x^{2} - 4} + x\\right)`, 'Substitueix $f(x)$. Torna a sortir $\\infty - \\infty$.'],
    ...conjugat('+', '-\\infty'),
    ['0', 'Quan $x \\to -\\infty$, $-x$ és positiu i es fa tan gran com vulguis. El denominador també: el límit és $0$.'],
  ]});
  destacat(g, 'asimptotes', K('Aom', '\\text{Asímptota obliqua a } -\\infty\\text{: } y = -x'), '$m = -1$ i $n = 0$: la recta $y = -x$ és una asímptota obliqua a $-\\infty$.');

  g.apartat(3);
  destacat(g, 'punts', K('Zq', '\\text{No talla l\'eix d\'ordenades}'),
    'C. Punts de tall amb els eixos. Primer, amb l\'eix d\'ordenades: $x = 0$ no és del domini ($0^2 - 4 < 0$), i la gràfica no talla l\'eix d\'ordenades.');
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['\\sqrt{x^{2} - 4}', 'Substitueix $f(x)$ per la seva expressió.']],
    treball: [['x^{2} - 4 = 0', 'Una arrel val $0$ només quan el que hi ha a dins val $0$.'], ['x^{2} = 4', 'Passa el $4$ a l\'altre costat.']],
    solucions: [{tex: '-2', valor: fr(-2)}, {tex: '2', valor: fr(2)}], textSolucions: 'Fes l\'arrel quadrada: $x = -2$ o $x = 2$. Totes dues solucions són del domini.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", parts: [
    ['\\left(\\sqrt{x^{2} - 4}\\right)\'', INICI4],
    ['\\dfrac{2x}{2\\sqrt{x^{2} - 4}}', 'Fes servir la regla de l\'arrel, $\\left(\\sqrt{u}\\right)\' = \\frac{u\'}{2\\sqrt{u}}$, amb $u = x^2 - 4$ i $u\' = 2x$.'],
    ['\\dfrac{x}{\\sqrt{x^{2} - 4}}', 'Simplifica el $2$.'],
  ]});
  equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['\\dfrac{x}{\\sqrt{x^{2} - 4}}', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [], solucions: [{tex: '0', serveix: false}], textSolucions: 'Una fracció val $0$ quan el numerador val $0$: $x = 0$.',
    textTatxa: '$0$ no és del domini: la tatxes. No hi ha punts crítics.'});
  const trossos = [[null, fr(-2)], [fr(2), null]];
  estudiSignes(g, {ordre: 1, trossos, fora: [], arrels: [], posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'$. No hi ha punts crítics, i $f\'$ només existeix a $(-\\infty,\\ -2)$ i a $(2,\\ +\\infty)$ (a $x = \\pm 2$ el denominador val $0$): són els dos intervals.',
    prova: provaAprox(t => `\\dfrac{${texNombre(t)}}{\\sqrt{${arg(t)}^{2} - 4}}`, x => x / Math.sqrt(x * x - 4))});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", apila: true, parts: [
    ['\\left(\\dfrac{x}{\\sqrt{x^{2} - 4}}\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['\\dfrac{\\sqrt{x^{2} - 4} - x \\cdot \\dfrac{x}{\\sqrt{x^{2} - 4}}}{x^{2} - 4}',
      'Fes servir la regla del quocient amb $P = x$ i $Q = \\sqrt{x^2 - 4}$: $P\' = 1$, $Q\' = \\frac{x}{\\sqrt{x^2 - 4}}$ (l\'acabes de calcular) i $Q^2 = x^2 - 4$.'],
    ['\\dfrac{x^{2} - 4 - x^{2}}{(x^{2} - 4) \\cdot \\sqrt{x^{2} - 4}}', 'Multiplica el numerador i el denominador per $\\sqrt{x^2 - 4}$.'],
    ['\\dfrac{-4}{(x^{2} - 4) \\cdot \\sqrt{x^{2} - 4}}', 'Opera el numerador.'],
  ]});
  equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'],
      ['\\dfrac{-4}{(x^{2} - 4) \\cdot \\sqrt{x^{2} - 4}}', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['-4 = 0', 'Una fracció val $0$ quan el numerador val $0$. Però $-4 = 0$ no és cert mai: l\'equació no té solucions.']]});
  estudiSignes(g, {ordre: 2, trossos, fora: [], arrels: [], posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'\'$. Els intervals són els mateixos: $(-\\infty,\\ -2)$ i $(2,\\ +\\infty)$.',
    prova: provaAprox(t => `\\dfrac{-4}{(${arg(t)}^{2} - 4) \\cdot \\sqrt{${arg(t)}^{2} - 4}}`, x => -4 / ((x * x - 4) * Math.sqrt(x * x - 4)))});
  return {asimptotes: [{m: 1, n: 0}, {m: -1, n: 0}], hiHaPunts: false};
}
guioArrelObliques.dades = {
  sub: x => `\\sqrt{${arg(x)}^{2} - 4}`,
  mig: x => `\\sqrt{${texNombre(fr(x).potencia(2).resta(fr(4)))}}`,
  exacte: x => Radical.arrel(fr(x).potencia(2).resta(fr(4))),
};


/* ── 7a. EXPONENCIALS, LOGARITMES I TRIGONOMÈTRIQUES (David, 27/12/2026) ── */
/*
 * Els mateixos apartats, amb un guió per funció. Els valors que no són racionals ni arrels són Simbol («\dfrac{2}{e}»). Els límits com x/eˣ
 * i ln(x)/x, sense la regla de L'Hôpital (David la va descartar a les pistes): qui creix més de pressa.
 */
const E = new Simbol('e', Math.E), PI = Math.PI;
/** a·π/b: «\dfrac{3\pi}{4}», «\pi», «2\pi». El valor aproximat no cal: a l'eix hi ha els múltiples de π. */
const dePi = (a, b = 1) => new Simbol(b === 1 ? `${a === 1 ? '' : a}\\pi` : `\\dfrac{${a === 1 ? '' : a}\\pi}{${b}}`, a * PI / b, {aprox: false});
/** Com es veu un valor dins d'una substitució: «(-1)», «\dfrac{\pi}{4}». */
const dins = x => (x instanceof Simbol ? x.tex : M.texEntreParentesis(fr(x)));

/* f(x) = x·e^(−x): Dom ℝ; y = 0 a +∞; màxim (1, 1/e), inflexió (2, 2/e²). */
function guioProducteExp(g, H) {
  g.apartat(1);
  destacat(g, 'domini', DOMINI + K('VR', '\\mathbb{R}'), 'A. Domini i possibles asímptotes verticals. Tant $x$ com $e^{-x}$ existeixen per a qualsevol valor de $x$. Per tant, el domini és tot $\\mathbb{R}$.');
  destacat(g, 'asimptotes', K('Av', `\\text{${CAP_VERTICAL}}`), 'Com que $f$ existeix i és contínua a tot arreu, no hi ha asímptotes verticals.');

  g.apartat(2);
  const fl = g.fila('limits'), ls = {linies: [''], index: 0};
  cadena(g, {fila: fl, P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, ls, parts: [
    [`${LIM('+\\infty')} x \\cdot e^{-x}`, `${inici2(g)} Comença per $x \\to +\\infty$.`],
    [`${LIM('+\\infty')} \\dfrac{x}{e^{x}}`, 'Escriu $e^{-x}$ com $\\frac{1}{e^x}$: queda un quocient.'],
    ['0', '$x$ i $e^x$ es fan tan grans com vulguis, però $e^x$ creix molt més de pressa que $x$. Per tant, el quocient tendeix a $0$.'],
  ]});
  ls.index = 1;
  ls.linies.push('');
  cadena(g, {fila: fl, P: 'Im', esquerra: `${LIM('-\\infty')} f(x)`, ls, parts: [
    [`${LIM('-\\infty')} x \\cdot e^{-x}`, 'Ara, el límit quan $x \\to -\\infty$.'],
    ['-\\infty', 'L\'exponent $-x$ és positiu i es fa tan gran com vulguis, i $e^{-x}$ també. Com que $x$ és negatiu, el producte tendeix a $-\\infty$.'],
  ]});
  destacat(g, 'asimptotes', K('Ah', '\\text{Asímptota horitzontal a } +\\infty\\text{: } y = 0'), 'Quan $x \\to +\\infty$, el límit és $0$: la recta $y = 0$ és una asímptota horitzontal, però només a $+\\infty$. A $-\\infty$ el límit és infinit.');
  if (!g.ccss) {
    cadena(g, {fila: g.fila('limits'), P: 'Om', esquerra: `${LIM('-\\infty')} \\dfrac{f(x)}{x}`, parts: [
      [`${LIM('-\\infty')} \\dfrac{x \\cdot e^{-x}}{x}`, 'A $-\\infty$ hi podria haver una asímptota obliqua. El seu pendent seria aquest: $m = \\lim \\frac{f(x)}{x}$. Calcula aquest límit.'],
      [`${LIM('-\\infty')} e^{-x}`, 'Simplifica la $x$: a dalt i a baix.'],
      ['+\\infty', 'L\'exponent $-x$ es fa tan gran com vulguis, i $e^{-x}$ també.'],
    ]});
    destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'), 'El límit és infinit, i $m$ ha de ser un nombre: no hi ha asímptota obliqua.');
  }

  g.apartat(3);
  tallOrdenades(g, H);
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['x \\cdot e^{-x}', 'Substitueix $f(x)$ per la seva expressió.']], treball: [],
    solucions: [{tex: '0', valor: ZERO}], textSolucions: 'Un producte val $0$ quan algun dels factors val $0$. Una potència de $e$ sempre és positiva, i no val mai $0$. Per tant, l\'única solució és $x = 0$.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", apila: true, parts: [
    ['\\left(x \\cdot e^{-x}\\right)\'', INICI4],
    ['1 \\cdot e^{-x} + x \\cdot \\left(-e^{-x}\\right)', 'Fes servir la regla del producte, amb $u = x$ i $v = e^{-x}$: $u\' = 1$ i $v\' = -e^{-x}$ (regla de la cadena: la derivada de $-x$ és $-1$).'],
    ['(1 - x) \\cdot e^{-x}', 'Treu factor comú $e^{-x}$: així és més fàcil veure on val $0$.'],
  ]});
  const crit = equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['(1 - x) \\cdot e^{-x}', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [['1 - x = 0', 'El factor $e^{-x}$ no val mai $0$. Per tant, ha de valer $0$ l\'altre factor.']],
    solucions: [{tex: '1', valor: fr(1)}], textSolucions: 'La solució és $x = 1$.'});
  const d1 = estudiSignes(g, {ordre: 1, trossos: [[null, null]], fora: [], arrels: crit, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    prova: t => (t.esZero() ? {tex: '(1 - 0) \\cdot e^{0} = 1', positiu: true} : {tex: '(1 - 2) \\cdot e^{-2} = -\\dfrac{1}{e^{2}}', positiu: false})});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", apila: true, parts: [
    ['\\left((1 - x) \\cdot e^{-x}\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['-1 \\cdot e^{-x} + (1 - x) \\cdot \\left(-e^{-x}\\right)', 'Torna a fer servir la regla del producte, amb $u = 1 - x$ i $v = e^{-x}$: $u\' = -1$ i $v\' = -e^{-x}$.'],
    ['(-1 - 1 + x) \\cdot e^{-x}', 'Treu factor comú $e^{-x}$: del primer terme queda $-1$, i del segon, $-(1 - x) = -1 + x$.'],
    ['(x - 2) \\cdot e^{-x}', 'Agrupa els termes semblants.'],
  ]});
  const infl = equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'], ['(x - 2) \\cdot e^{-x}', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['x - 2 = 0', 'El factor $e^{-x}$ no val mai $0$. Per tant, ha de valer $0$ l\'altre factor.']],
    solucions: [{tex: '2', valor: fr(2)}], textSolucions: 'La solució és $x = 2$.'});
  const d2 = estudiSignes(g, {ordre: 2, trossos: [[null, null]], fora: [], arrels: infl, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    prova: t => (t.esZero() ? {tex: '(0 - 2) \\cdot e^{0} = -2', positiu: false} : {tex: '(3 - 2) \\cdot e^{-3} = \\dfrac{1}{e^{3}}', positiu: true})});
  return {asimptotes: [{h: 0}], hiHaPunts: d1.hiHaPunts || d2.hiHaPunts};
}
guioProducteExp.dades = {
  sub: x => `${dins(x)} \\cdot e^{${texNombre(fr(x).oposada())}}`,
  exacte: x => {
    const k = fr(x).num;                                        // x és enter: x·e^(−x) = x/eˣ
    const pot = n => (n === 1 ? 'e' : `e^{${n}}`);
    return k === 0 ? ZERO : new Simbol(k > 0 ? `\\dfrac{${k}}{${pot(k)}}` : `${k === -1 ? '-' : k}${pot(-k)}`, k * Math.exp(-k));
  },
};

/* f(x) = 2ln(x)/x: Dom (0, +∞); x = 0 i, a +∞, y = 0; màxim (e, 2/e), inflexió (e^(3/2), 3/e^(3/2)). */
function guioQuocientLn(g, H) {
  g.apartat(1);
  destacat(g, 'domini', DOMINI + K('VI', '(0,\\ +\\infty)'), 'A. Domini i possibles asímptotes verticals. El logaritme només existeix per als nombres positius. Amb $x > 0$, el denominador no val $0$. Per tant, el domini és $(0,\\ +\\infty)$.');
  cadena(g, {fila: g.fila('limits'), P: 'L0p', esquerra: `${LIM('0^{+}')} f(x)`, parts: [
    [`${LIM('0^{+}')} \\dfrac{2\\ln(x)}{x}`, 'A l\'esquerra del $0$ la funció no existeix: només cal estudiar el límit per la dreta.'],
    ['-\\infty', 'El numerador tendeix a $-\\infty$, i el denominador tendeix a $0$ amb valors positius. El quocient és negatiu, amb un valor absolut tan gran com vulguis.'],
  ]});
  destacat(g, 'asimptotes', K('Av', '\\text{Asímptota vertical: } x = 0'), 'El límit és infinit: la recta $x = 0$ és una asímptota vertical.');

  g.apartat(2);
  cadena(g, {fila: g.fila('limits'), P: 'Ip', esquerra: `${LIM('+\\infty')} f(x)`, parts: [
    [`${LIM('+\\infty')} \\dfrac{2\\ln(x)}{x}`, `${inici2(g)} El domini només s'allarga cap a la dreta: només cal estudiar $x \\to +\\infty$.`],
    ['0', '$\\ln(x)$ i $x$ es fan tan grans com vulguis, però $x$ creix molt més de pressa que $\\ln(x)$. Per tant, el quocient tendeix a $0$.'],
  ]});
  destacat(g, 'asimptotes', K('Ah', '\\text{Asímptota horitzontal a } +\\infty\\text{: } y = 0'), 'El límit és un nombre, $0$: la recta $y = 0$ és una asímptota horitzontal a $+\\infty$.');
  if (!g.ccss) destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'), 'Si a $+\\infty$ hi ha asímptota horitzontal, no n\'hi ha d\'obliqua: totes dues diuen com és $f(x)$ quan $x \\to +\\infty$, i només pot ser d\'una manera.');

  g.apartat(3);
  destacat(g, 'punts', K('Zq', '\\text{No talla l\'eix d\'ordenades}'), 'C. Punts de tall amb els eixos. Primer, amb l\'eix d\'ordenades: $x = 0$ no és del domini, i la gràfica no talla l\'eix d\'ordenades.');
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['\\dfrac{2\\ln(x)}{x}', 'Substitueix $f(x)$ per la seva expressió.']],
    treball: [['2\\ln(x) = 0', 'Una fracció val $0$ quan el numerador val $0$.'], ['\\ln(x) = 0', 'Divideix per $2$.']],
    solucions: [{tex: '1', valor: fr(1)}], textSolucions: 'El logaritme val $0$ només en $x = 1$, perquè $e^0 = 1$. La solució és $x = 1$.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", apila: true, parts: [
    ['\\left(\\dfrac{2\\ln(x)}{x}\\right)\'', INICI4],
    ['\\dfrac{\\dfrac{2}{x} \\cdot x - 2\\ln(x) \\cdot 1}{x^{2}}', 'Fes servir la regla del quocient amb $P = 2\\ln(x)$ i $Q = x$: $P\' = \\frac{2}{x}$ i $Q\' = 1$.'],
    ['\\dfrac{2 - 2\\ln(x)}{x^{2}}', 'Opera el numerador: $\\frac{2}{x} \\cdot x = 2$.'],
  ]});
  const crit = equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['\\dfrac{2 - 2\\ln(x)}{x^{2}}', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [['2 - 2\\ln(x) = 0', 'Una fracció val $0$ quan el numerador val $0$ (i el denominador no).'], ['\\ln(x) = 1', 'Aïlla el logaritme.']],
    solucions: [{tex: 'e', valor: E}], textSolucions: 'El logaritme val $1$ en $x = e$, perquè $e^1 = e$. La solució és $x = e$, que és aproximadament $2{,}72$.'});
  const trossos = [[ZERO, null]];
  const d1 = estudiSignes(g, {ordre: 1, trossos, fora: [], arrels: crit, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'$. El domini és $(0,\\ +\\infty)$, i el punt crític $x = e$ el parteix en dos intervals.',
    valorsProva: [fr(1), new Simbol('e^{2}', Math.E ** 2)],
    prova: t => (t.valor() === 1 ? {tex: '\\dfrac{2 - 2\\ln(1)}{1^{2}} = 2', positiu: true} : {tex: '\\dfrac{2 - 2\\ln(e^{2})}{(e^{2})^{2}} = -\\dfrac{2}{e^{4}}', positiu: false})});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", apila: true, parts: [
    ['\\left(\\dfrac{2 - 2\\ln(x)}{x^{2}}\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['\\dfrac{-\\dfrac{2}{x} \\cdot x^{2} - (2 - 2\\ln(x)) \\cdot 2x}{x^{4}}', 'Fes servir la regla del quocient amb $P = 2 - 2\\ln(x)$ i $Q = x^2$: $P\' = -\\frac{2}{x}$ i $Q\' = 2x$.'],
    ['\\dfrac{-2x - 4x + 4x \\cdot \\ln(x)}{x^{4}}', 'Opera el numerador.'],
    ['\\dfrac{x \\cdot (4\\ln(x) - 6)}{x^{4}}', 'Agrupa els termes semblants i treu factor comú $x$.'],
    ['\\dfrac{4\\ln(x) - 6}{x^{3}}', 'Simplifica la $x$: a dalt i a baix.'],
  ]});
  const infl = equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'], ['\\dfrac{4\\ln(x) - 6}{x^{3}}', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['4\\ln(x) - 6 = 0', 'Una fracció val $0$ quan el numerador val $0$.'], ['\\ln(x) = \\dfrac{3}{2}', 'Aïlla el logaritme: $\\frac{6}{4} = \\frac{3}{2}$.']],
    solucions: [{tex: 'e^{3/2}', valor: new Simbol('e^{3/2}', Math.E ** 1.5)}], textSolucions: 'La solució és $x = e^{3/2}$, que és aproximadament $4{,}48$.'});
  const d2 = estudiSignes(g, {ordre: 2, trossos, fora: [], arrels: infl, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'\'$. El domini és $(0,\\ +\\infty)$, i $x = e^{3/2}$ el parteix en dos intervals.',
    valorsProva: [fr(1), new Simbol('e^{2}', Math.E ** 2)],
    prova: t => (t.valor() === 1 ? {tex: '\\dfrac{4\\ln(1) - 6}{1^{3}} = -6', positiu: false} : {tex: '\\dfrac{4\\ln(e^{2}) - 6}{(e^{2})^{3}} = \\dfrac{2}{e^{6}}', positiu: true})});
  return {asimptotes: [{v: 0}, {h: 0}], hiHaPunts: d1.hiHaPunts || d2.hiHaPunts};
}
guioQuocientLn.dades = {
  sub: x => `\\dfrac{2\\ln(${x instanceof Simbol ? x.tex : texNombre(x)})}{${x instanceof Simbol ? x.tex : texNombre(x)}}`,
  exacte: x => {
    const v = x.valor();
    if (v === 1) return ZERO;
    if (v === Math.E) return new Simbol('\\dfrac{2}{e}', 2 / Math.E);
    if (x instanceof Simbol) return new Simbol('\\dfrac{3}{e^{3/2}}', 3 / Math.E ** 1.5);                     // l'única altra: e^(3/2)
    return new Simbol(v === 0.5 ? '4\\ln\\left(\\dfrac{1}{2}\\right)' : `\\dfrac{\\ln(${texNombre(x)})}{${texNombre(x.quocient(2))}}`, 2 * Math.log(v) / v);
  },
};

/* f(x) = sin(x) + cos(x), a [0, 2π]: màxim (π/4, √2), mínim (5π/4, −√2); talls i inflexions en 3π/4 i 7π/4. */
function guioSinusCosinus(g, H) {
  g.apartat(1);
  destacat(g, 'domini', DOMINI + K('VI', '[0,\\ 2\\pi]'), 'A. Domini i possibles asímptotes verticals. El sinus i el cosinus existeixen per a qualsevol nombre, però l\'enunciat només demana la gràfica per a $0 \\le x \\le 2\\pi$.');
  destacat(g, 'asimptotes', K('Av', `\\text{${CAP_VERTICAL}}`), 'La funció és contínua a tot l\'interval: no hi ha asímptotes verticals.');

  g.apartat(2);
  const cap = '$x$ només pot valer de $0$ a $2\\pi$. Per tant, no pot tendir a $+\\infty$ ni a $-\\infty$';
  destacat(g, 'asimptotes', K('Ah', '\\text{No hi ha asímptotes horitzontals}'), `${inici2(g)} ${cap}: no hi ha asímptotes horitzontals.`);
  if (!g.ccss) destacat(g, 'asimptotes', K('Ao', '\\text{No hi ha asímptotes obliqües}'), 'Pel mateix motiu, tampoc no hi ha asímptotes obliqües.');

  g.apartat(3);
  tallOrdenades(g, H);
  const tresset = [{tex: '\\dfrac{3\\pi}{4}', valor: dePi(3, 4)}, {tex: '\\dfrac{7\\pi}{4}', valor: dePi(7, 4)}];
  const zeros = equacioMa(g, {pre: 'c', tipus: 'equacio:f',
    principal: [['f(x)', ABSCISSES], ['\\sin(x) + \\cos(x)', 'Substitueix $f(x)$ per la seva expressió.']],
    treball: [['\\sin(x) = -\\cos(x)', 'Porta el cosinus a l\'altre costat.'],
      ['\\tan(x) = -1', 'Divideix els dos costats per $\\cos(x)$. Pots fer-ho perquè, si $\\cos(x)$ valgués $0$, $\\sin(x)$ valdria $1$ o $-1$, i la suma no seria $0$.']],
    solucions: tresset, textSolucions: 'La tangent val $-1$ quan el sinus i el cosinus són oposats: entre $0$ i $2\\pi$, en $x = \\frac{3\\pi}{4}$ i en $x = \\frac{7\\pi}{4}$.'});
  tallsAbscisses(g, H, zeros);

  g.apartat(4);
  cadena(g, {fila: g.fila('derivada1'), P: 'D1', esquerra: "f'(x)", parts: [
    ['\\left(\\sin(x) + \\cos(x)\\right)\'', INICI4],
    ['\\cos(x) - \\sin(x)', 'La derivada de $\\sin(x)$ és $\\cos(x)$, i la de $\\cos(x)$ és $-\\sin(x)$.'],
  ]});
  const crit = equacioMa(g, {pre: 'd', tipus: 'equacio:f1',
    principal: [["f'(x)", 'Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.'], ['\\cos(x) - \\sin(x)', 'Substitueix $f\'(x)$ per la seva expressió.']],
    treball: [['\\sin(x) = \\cos(x)', 'Porta el sinus a l\'altre costat.'], ['\\tan(x) = 1', 'Divideix els dos costats per $\\cos(x)$, que aquí tampoc no pot valer $0$.']],
    solucions: [{tex: '\\dfrac{\\pi}{4}', valor: dePi(1, 4)}, {tex: '\\dfrac{5\\pi}{4}', valor: dePi(5, 4)}],
    textSolucions: 'La tangent val $1$ quan el sinus i el cosinus són iguals: entre $0$ i $2\\pi$, en $x = \\frac{\\pi}{4}$ i en $x = \\frac{5\\pi}{4}$.'});
  const trossos = [[ZERO, dePi(2)]];
  const d1 = estudiSignes(g, {ordre: 1, trossos, fora: [], arrels: crit, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'$ entre $0$ i $2\\pi$. Els dos punts crítics parteixen aquest interval en tres.',
    valorsProva: [dePi(1, 6), dePi(1), dePi(3, 2)],
    prova: (t, j) => [{tex: '\\cos\\left(\\dfrac{\\pi}{6}\\right) - \\sin\\left(\\dfrac{\\pi}{6}\\right) = \\dfrac{\\sqrt{3}}{2} - \\dfrac{1}{2}', positiu: true},
      {tex: '\\cos(\\pi) - \\sin(\\pi) = -1 - 0', positiu: false}, {tex: '\\cos\\left(\\dfrac{3\\pi}{2}\\right) - \\sin\\left(\\dfrac{3\\pi}{2}\\right) = 0 - (-1)', positiu: true}][j]});

  g.apartat(5);
  cadena(g, {fila: g.fila('derivada2'), P: 'D2', esquerra: "f''(x)", parts: [
    ['\\left(\\cos(x) - \\sin(x)\\right)\'', `${INICI5} Deriva $f'(x)$.`],
    ['-\\sin(x) - \\cos(x)', 'La derivada de $\\cos(x)$ és $-\\sin(x)$, i la de $\\sin(x)$ és $\\cos(x)$.'],
  ]});
  const infl = equacioMa(g, {pre: 'e', tipus: 'equacio:f2',
    principal: [["f''(x)", 'Els possibles punts d\'inflexió són les solucions de l\'equació $f\'\'(x) = 0$.'], ['-\\sin(x) - \\cos(x)', 'Substitueix $f\'\'(x)$ per la seva expressió.']],
    treball: [['\\sin(x) + \\cos(x) = 0', 'Canvia el signe dels dos costats: és la mateixa equació que $f(x) = 0$, i ja l\'has resolt.']],
    solucions: tresset, textSolucions: 'Per tant, té les mateixes solucions: $x = \\frac{3\\pi}{4}$ i $x = \\frac{7\\pi}{4}$.'});
  const d2 = estudiSignes(g, {ordre: 2, trossos, fora: [], arrels: infl, posaPunt: H.posaPunt, valorY: H.valorY, yDe: H.yDe,
    textTaula: 'Fes la taula de signes de $f\'\'$ entre $0$ i $2\\pi$. Les dues solucions parteixen aquest interval en tres.',
    valorsProva: [dePi(1, 2), dePi(1), dePi(11, 6)],
    prova: (t, j) => [{tex: '-\\sin\\left(\\dfrac{\\pi}{2}\\right) - \\cos\\left(\\dfrac{\\pi}{2}\\right) = -1 - 0', positiu: false},
      {tex: '-\\sin(\\pi) - \\cos(\\pi) = -0 - (-1)', positiu: true},
      {tex: '-\\sin\\left(\\dfrac{11\\pi}{6}\\right) - \\cos\\left(\\dfrac{11\\pi}{6}\\right) = \\dfrac{1}{2} - \\dfrac{\\sqrt{3}}{2}', positiu: false}][j]});
  return {asimptotes: [], hiHaPunts: d1.hiHaPunts || d2.hiHaPunts};
}
guioSinusCosinus.dades = (() => {
  const MIG = Radical.arrel(new Fraccio(1, 2));                  // √2/2
  // [sin, cos] exactes dels angles que surten, per vuitens de volta
  const EXACTES = [[0, 1], [MIG, MIG], [1, 0], [MIG, MIG.oposada()], [0, -1], [MIG.oposada(), MIG.oposada()], [-1, 0], [MIG.oposada(), MIG]];
  const de = x => EXACTES[Math.round(x.valor() / (PI / 4)) % 8].map(v => Radical.de(v));
  const angle = x => (x instanceof Simbol && x.tex.startsWith('\\dfrac') ? `\\left(${x.tex}\\right)` : `(${texNombre(x)})`);
  return {
    sub: x => `\\sin${angle(x)} + \\cos${angle(x)}`,
    mig: x => { const [s, c] = de(x); return `${texNombre(s)} ${c.signe() < 0 ? '-' : '+'} ${texNombre(c.abs())}`.replace(/\\frac/g, '\\dfrac'); },
    textMig: 'Substitueix el sinus i el cosinus pels seus valors.',
    exacte: x => { const [s, c] = de(x); return s.suma(c); },
  };
})();

/* ── 7b. MENYS PASSOS (David, 21/11/2026) ──────────────────────────── */

/*
 * L'alumnat que fa servir aquesta DEMO ja sap fer moltes coses: els guions de dalt (i els constructors
 * compartits que criden) tenen massa granularitat (67-95 passos). David va revisar les propostes a l'artifact
 * «Simplificar passos — Gràfica d'una funció» i va aprovar aquests grups: els passos seguits d'un mateix grup
 * es fan en un sol pas (la pissarra salta de l'estat d'abans del grup a l'estat del final del grup).
 *   E  (E1 + E2) resoldre una equació de primer o de segon grau (no: treure factor comú, E3; no: fusionar
 *      «Substitueix f(x)…», E4);
 *   L1 límits d'un polinomi a ±∞; L3 límits racionals de graus iguals (no: límits laterals, L2);
 *   V1 calcular f(a): un pas per valor;
 *   S1 un pas per interval de la taula de signes; S2 la capçalera de la taula amb els zeros (no: recordatoris
 *      de teoria, S3);
 *   D2 treure factor comú (x − a) i simplificar-lo (no: simplificar el numerador de la derivada, D1);
 *   I1 el pas inicial «Has d'estudiar set aspectes…» s'elimina.
 * Es fa aquí, i no als constructors compartits, perquè només val per a aquesta pàgina.
 * `inici`: frases que comencen un grup nou encara que l'anterior sigui del mateix grup.
 */
const GRUPS = [
  {id: 'I1', elimina: true, re: [/^Has d'estudiar set aspectes/]},
  {id: 'E', re: [/^Passa (el|l')/, /^Divideix (els dos membres|per)/, /^La solució és \$x = /, /^Resol cada equació/, /^Resol \$.*= 0\$: \$x =/,
    /^Fes l'arrel cúbica/, /^L'únic nombre que elevat al cub/, /^Només el \$0\$ té quadrat/, /^Si \$x\^2 = 0\$/,
    /^Aplica la fórmula/, /^Calcula el discriminant/, /^\$\\sqrt\{\d+\} = \d+\$\.$/, /^Troba les dues solucions/, /^L'equació de segon grau té/,
    /^Fes l'arrel quadrada/, /^Separa les dues solucions/, /^Les solucions són/]},
  {id: 'L', re: [/^Recorda que \$\\lim/, /^En un límit quan/, /^Quan \$x \\to [+-]\\infty\$, \$x(\^\{\d\})?\$ és/, /^Ara \$x \\to -\\infty\$: (també mana|manen)/,
    /^Simplifica: \$\\dfrac\{/, /^Un nombre fix dividit per una quantitat/,
    /^Substitueix \$f\(x\)\$\.$/, /^Divideix cada terme per/, /^Simplifica: a dalt i a baix hi ha el mateix grau/, /^A \$-\\infty\$ passa el mateix: els termes/],
    inici: [/^Ara \$x \\to -\\infty\$/, /^En un límit quan/, /^A \$-\\infty\$ passa el mateix/, /^Substitueix \$f\(x\)\$\.$/]},
  {id: 'V1', re: [/^Calcula cada terme/, /^Substitueix el sinus i el cosinus/, /^Opera: \$-?(\d*\\frac|\d*e\$|\d*\\ln)/, /^Opera: el valor és/, /^Opera: \$f\(0\) =/, /^Calcula el numerador i el denominador/, /^Opera dins de l'arrel/,
    /^Opera: \$-?\\sqrt/, /^Simplifica: \$-?\\frac\{\d*\\sqrt/, /^I calcula també \$f\(/, /^Calcula la segona coordenada/, /calcula \$f\([^)]*\)\$\.$/i],
    inici: [/^I calcula també \$f\(/, /^Calcula la segona coordenada/, /calcula \$f\([^)]*\)\$\.$/i]},
  {id: 'S1', re: [/^Interval \$/, /no canvia de signe dins de l'interval/], inici: [/^Interval \$/]},
  {id: 'S2', re: [/^Fes la taula de signes/, /^Escriu els punts on s'anul·la/, /^On \$f\$ no existeix, les seves derivades tampoc/], inici: [/^Fes la taula de signes/]},
  {id: 'D2', re: [/^Treu factor comú \$\(/, /^Simplifica \$\(/], inici: [/^Treu factor comú \$\(/]},
];
const grupDe = text => GRUPS.find(o => o.re.some(r => r.test(text))) || null;
const clausDe = files => new Set(files.flatMap(t => [...String(t).matchAll(/\\htmlData\{k=([^,}]+)/g)].map(m => m[1])));

/** Les claus de l'estat d'abans d'un grup d'on surt cada clau del final del grup (fusiona/reanomena encadenats). */
function fusionsDelGrup(abans, grup) {
  let origen = new Map([...clausDe(abans.files)].map(k => [k, [k]]));   // clau d'un estat → claus de l'estat inicial
  for (const pas of grup) {
    const nou = new Map(), fus = pas.fusiona || {}, ren = pas.reanomena || {};
    for (const k of clausDe(pas.files)) {
      const velles = fus[k] || (ren[k] ? [ren[k]] : origen.has(k) ? [k] : []);
      nou.set(k, [...new Set(velles.flatMap(v => (v === k && !fus[k] && !ren[k] ? origen.get(k) || [] : origen.get(v) || [])))]);
    }
    origen = nou;
  }
  const fusiona = {}, reanomena = {};
  const inicials = clausDe(abans.files);
  for (const [k, vs] of origen) {
    if (vs.length > 1) fusiona[k] = vs;
    else if (vs.length === 1 && vs[0] !== k) (inicials.has(k) ? fusiona[k] = vs : reanomena[k] = vs[0]);
  }
  return {fusiona, reanomena};
}

const sensePunt = t => t.replace(/\.\s*$/, '');
/** La frase del pas que fa tot un grup. */
function fraseDelGrup(id, textos) {
  const [primer] = textos, ultim = textos[textos.length - 1];
  if (textos.length === 1 && id !== 'E') return primer;
  if (id === 'E' && textos.some(t => /restant\.|sumant\.|desigualtat/.test(t))) return 'Resol la inequació.';
  if (id === 'E') {
    // «Resol l'equació: …» amb el resultat (i el que s'hi hagi afegit: «Totes dues solucions són del domini», «no té solucions»…)
    const sol = textos.map(t => /(La solució és|Les solucions són|solució \(doble\):|la solució és) (.*)$/.exec(t)).filter(Boolean).pop();
    const extra = textos.flatMap(t => (t.match(/(Un quadrat no pot ser negatiu[^.]*\.|L'arrel quadrada d'un nombre negatiu[^.]*\.|Totes dues solucions són del domini\.|[^.]*no és del domini[^.]*\.)/g) || []));
    if (sol) return `Resol l'equació: ${/^Les/.test(sol[1]) ? 'les solucions són' : 'la solució és'} ${sol[2]}`.replace(/\.?$/, '.') + (extra.length ? ' ' + extra.join(' ') : '');
    const resultat = textos.map(t => /: (\$x = [^$]*\$(?:\$[^$]*\$|[^.$])*)\./.exec(t)).filter(Boolean).pop();
    if (!resultat && !extra.length) return textos.every(t => /^Divideix/.test(t)) ? 'Simplifica l\'equació.' : 'Resol l\'equació.';
    return `Resol l'equació${resultat ? ': ' + resultat[1] : ''}.` + (extra.length ? ' ' + extra.join(' ') : '');
  }
  if (id === 'V1') {
    const cap = textos.filter(t => !/^(Calcula cada terme|Opera|Calcula el numerador i el denominador|Simplifica)/.test(t));
    const res = /^(Opera|Simplifica): (.*)$/.exec(ultim);
    const fi = !res ? '' : /^el valor/.test(res[2]) ? res[2][0].toUpperCase() + res[2].slice(1) : /^\$f\(/.test(res[2]) ? res[2]
      : 'El valor és ' + res[2].replace(/\. Per dibuixar-lo, el valor aproximat\.?$/, ' (per dibuixar-lo, el valor aproximat).');
    return [...cap.map(sensePunt).map(t => t + '.'), cap.some(t => /el sinus i el cosinus/.test(t)) ? fi.replace('El valor és', 'El resultat és') : fi].filter(Boolean).join(' ') || ultim;
  }
  if (id === 'L') {     // L1 (polinomis) + L3 (racionals de graus iguals)
    const limit = textos.map(t => /(?:el límit és|tendeix a|quocient, ) ?(\$[^$]*\$)\.?$/.exec(t)).filter(Boolean).pop();
    const ara = /^Ara \$x \\to -\\infty\$/.test(primer) ? 'Ara $x \\to -\\infty$: també ' : '', i = ara ? ', i' : ':';
    if (textos.some(t => /mateix grau/.test(t))) return `${ara ? ara + 'm' : 'M'}ana el terme de grau més alt de dalt i de baix: com que tenen el mateix grau, el límit és el quocient dels seus coeficients.`;
    if (!limit) return textos.join(' ');
    if (textos.some(t => /^Simplifica/.test(t))) return `${ara ? ara + 'm' : 'M'}ana el terme de grau més alt. Simplifica: el límit és ${limit[1]}.`;
    return `${ara ? ara + 'm' : 'M'}ana el terme de grau més alt${i} el límit és ${limit[1]}.`;
  }
  if (id === 'S1') return `${sensePunt(primer)}. ${ultim.replace(/^\$f('+)\(x\)\$ no canvia de signe dins de l'interval\. Per tant, serà /, 'Com que $f$1(x)$ no canvia de signe dins de l\'interval, és ')}`;
  if (id === 'S2') return [primer, ...textos.slice(1).map(t => t.replace(/^Escriu els punts on s'anul·la (\$[^$]*\$)\.?/, 'Escriu-hi els punts on s\'anul·la $1.'))].join(' ');
  if (id === 'D2') return 'Treu factor comú al numerador i simplifica el factor que hi ha a dalt i a baix.'.replace('factor comú', /factor comú (\$[^$]*\$)/.exec(primer) ? 'factor comú ' + /factor comú (\$[^$]*\$)/.exec(primer)[1] : 'factor comú');
  return textos.join(' ');
}

/** Ajunta els passos seguits d'un mateix grup aprovat. */
function simplifica(passos) {
  const out = [];
  let i = 0;
  while (i < passos.length) {
    const g = grupDe(passos[i].text);
    if (g && g.elimina) { i++; continue; }
    if (!g) { out.push(passos[i]); i++; continue; }
    let j = i + 1;
    while (j < passos.length) {
      const h = grupDe(passos[j].text);
      if (!h || h.id !== g.id || (h.inici && h.inici.some(r => r.test(passos[j].text)))) break;
      j++;
    }
    const grup = passos.slice(i, j), ultim = grup[grup.length - 1];
    const abans = out.length ? out[out.length - 1] : {files: [], classes: []};
    const {fusiona, reanomena} = fusionsDelGrup(abans, grup);
    const pas = {files: ultim.files, classes: ultim.classes, text: fraseDelGrup(g.id, grup.map(p => p.text)), tipus: ultim.tipus};
    if (Object.keys(fusiona).length) pas.fusiona = fusiona;
    if (Object.keys(reanomena).length) pas.reanomena = reanomena;
    if (grup.length === 1 && ultim.cursor) pas.cursor = ultim.cursor;
    out.push(Object.freeze(pas));
    i = j;
  }
  return out;
}


/* ── 8. EL PROCEDIMENT ─────────────────────────────────────────────── */

const enunciat = v => `Elabora un esbós de la gràfica de la funció $f(x) = ${texDe(perId(v.p))}$${perId(v.p).condicio || ''}, justificant-ho tot.`;
function texDe(pr) {
  if (pr.tex) return pr.tex;
  const P = coefs(pr.P), Q = coefs(pr.Q);
  return grau(Q) === 0 ? tp(P) : `\\dfrac{${tp(P)}}{${tp(Q)}}`;
}
const fesPassos = (v, ccss) => { const pr = perId(v.p); return simplifica(pr.guio ? passosGuio(pr, ccss) : passosRacional(pr, ccss)); };

arrel.GraficaFuncio = Object.freeze({
  titol: 'Gràfica d\'una funció',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  titolExemples: 'Funcions:',
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  editor: [],
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat, resum: v => `f(x) = ${texDe(perId(v.p))}`, nomExemple: v => `f(x) = ${perId(v.p).nom}`,
  passos: v => fesPassos(v, false),
  PROBLEMES,
  // Des de la web de CCSS (el motor posa aquestes propietats en lloc de les de dalt).
  web: Object.freeze({
    ccss: Object.freeze({exemples: FIXOS_CCSS.exemples, valida: FIXOS_CCSS.valida, llegeixAdreca: FIXOS_CCSS.llegeixAdreca, passos: v => fesPassos(v, true)}),
  }),
});

})(globalThis);
