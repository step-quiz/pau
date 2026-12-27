/* ═══════════════════════════════════════════════════════════════════
   interval.js — Procediment de CCSS: interval de confiança
   ───────────────────────────────────────────────────────────────────
   Tres casos (cas), els de les fórmules que porta l'examen:
     sigma  la mitjana, amb la desviació típica σ coneguda
     s      la mitjana, amb la desviació típica s de la mostra (mostra gran)
     p      una proporció (mostra gran)
   Dades: n mida de la mostra; m mitjana i d desviació típica, o k persones
   a favor; c confiança (0 → 95 %, 1 → 99 %); r (mitjana) o rp (proporció,
   en %) el valor antic, que es compara amb l'interval.
   Adreça: interval.html?cas=sigma&n=36&m=495&d=12&c=95&r=500
           interval.html?cas=p&n=200&k=120&c=95&r=50

   Passos:
     1. les dades, amb què vol dir cada lletra (i la proporció p̂ = k/n);
     2. z_γ, que surt de les probabilitats de l'examen;
     3. quina fórmula és, i per què;
     4. el marge d'error E: el tros que es repeteix;
     5. l'interval, i una frase que diu què vol dir;
     6. el valor antic és dins o fora? La conclusió.

   Arrodoniment: p̂ i E s'escriuen amb 4 decimals com a màxim («≈» si no són
   exactes); E es calcula amb la p̂ escrita, i els extrems, amb la p̂ i la E
   escrites, com es fa a mà: cada «=» és una igualtat certa. Ho comprova ccss/proves/comprova-procediments.js.
   Claus: Dn, Dm, Dd, Dz les dades; Z… la probabilitat; F… la fórmula; M… el
   marge d'error; I… l'interval; R… les frases.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const {Fraccio, ambMilers} = M;
const {clau: K, op: O, rel: R} = F;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX = Object.freeze({n: 2500, m: 999, d: 200, r: 999});
const MINIM_GRAN = 30;                                   // a partir d'aquí, una mostra és gran
/** La confiança: percentatge, probabilitat i z (els valors que dona l'examen). */
const CONFIANCES = Object.freeze([
  {pc: 95, prob: '0{,}95', z: '1{,}96', valor: 1.96},
  {pc: 99, prob: '0{,}99', z: '2{,}58', valor: 2.58},
]);
const CASOS = Object.freeze(['sigma', 's', 'p']);

const PER_DEFECTE = Object.freeze({cas: 'sigma', n: 36, m: 495, d: 12, k: 20, c: 0, r: 500, rp: 50});

const EXEMPLES = Object.freeze([
  PER_DEFECTE,                                                            // √36 = 6: [491,08; 498,92], 500 a fora
  {cas: 's', n: 100, m: 24, d: 8, k: 60, c: 0, r: 26, rp: 50},            // [22,432; 25,568], 26 a fora
  {cas: 's', n: 100, m: 24, d: 8, k: 60, c: 1, r: 26, rp: 50},            // al 99 %, 26 és a dins
  {cas: 'p', n: 200, m: 24, d: 8, k: 120, c: 0, r: 26, rp: 50},           // p̂ = 0,6: 50 % a fora
  {cas: 'p', n: 100, m: 24, d: 8, k: 55, c: 0, r: 26, rp: 50},            // p̂ = 0,55: 50 % a dins
]);

const enter = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  if (!CASOS.includes(v.cas)) return 'Tria quin interval vols: d\'una mitjana o d\'una proporció.';
  if (!CONFIANCES[v.c]) return 'La confiança ha de ser del 95 % o del 99 %.';
  if (!enter(v.n, 2, MAX.n)) return `La mida de la mostra ha d'anar de 2 a ${ambMilers(MAX.n)}.`;
  if (v.cas !== 'sigma' && v.n < MINIM_GRAN) return `Aquesta fórmula només serveix si la mostra és gran: posa una mida n de ${MINIM_GRAN} o més.`;
  if (v.cas === 'p') {
    if (!enter(v.k, 0, v.n)) return `A la mostra només hi ha ${ambMilers(v.n)} persones: k no pot ser més gran.`;
    if (v.k < 5 || v.n - v.k < 5) return 'Amb tan poca gent en un dels dos grups, la fórmula no és fiable: n\'hi ha d\'haver 5 o més a cada grup.';
    if (!enter(v.rp, 0, 100)) return 'El percentatge antic ha d\'anar de 0 a 100.';
    const {baix, dalt} = calcula(v);
    return baix.signe() < 0 || dalt.valor() > 1 ? 'Amb tan poca gent en un dels dos grups, l\'interval sortiria de 0 a 1: posa una mostra més gran.' : null;
  }
  if (!enter(v.m, 0, MAX.m)) return `La mitjana de la mostra ha d'anar de 0 a ${MAX.m}.`;
  if (!enter(v.d, 1, MAX.d)) return `La desviació típica ha d'anar d'1 a ${MAX.d}.`;
  if (!enter(v.r, 0, MAX.r)) return `La mitjana antiga ha d'anar de 0 a ${MAX.r}.`;
  if (calcula(v).baix.signe() < 0) return 'Amb aquestes dades, l\'interval arribaria a nombres negatius, i un pes o un temps no ho poden ser: posa una desviació més petita o una mostra més gran.';
  return null;
}


/** «Un altre exemple», del mateix cas: el valor antic, a prop d'un extrem de l'interval, a fora o a dins. */
function atzar(s, v) {
  const c = s.enter(0, 1);
  let nous;
  if (v.cas === 'p') {
    const n = 100 * s.tria([1, 2, 4, 5, 8, 10]);
    nous = {n, k: n / 20 * s.enter(6, 14), c};
  } else if (v.cas === 's') nous = {n: s.tria([36, 49, 64, 81, 100, 144, 225, 400]), m: s.enter(15, 40), d: s.enter(5, 12), c};
  else nous = {n: s.tria([9, 16, 25, 36, 64, 100]), m: s.tria([250, 500, 750]) + s.enter(-6, 6), d: s.enter(4, 15), c};
  const {baix, dalt} = calcula(Object.assign({}, v, nous)), cent = v.cas === 'p' ? 100 : 1;
  const extrem = Math.round(s.tria([baix, dalt]).valor() * cent) + s.enter(-2, 2);
  return Object.assign(nous, v.cas === 'p' ? {rp: extrem} : {r: extrem});
}


/* ── 2. ADREÇA I TEXTOS ────────────────────────────────────────────── */

function llegeixAdreca(a) {
  const v = Object.assign({}, PER_DEFECTE);
  if (a.cas !== undefined) {
    if (!CASOS.includes(a.cas)) return {error: `L'adreça demana el cas «${a.cas}»: pot ser sigma, s o p.`};
    Object.assign(v, EXEMPLES.find(e => e.cas === a.cas));
  }
  for (const id of ['n', 'm', 'd', 'k', 'r']) {
    if (a[id] === undefined) continue;
    if (!/^\d{1,4}$/.test(a[id])) return {error: `El valor «${id}» de l'adreça ha de ser un nombre enter.`};
    v[id === 'r' && v.cas === 'p' ? 'rp' : id] = Number(a[id]);           // a l'adreça, el valor antic sempre es diu r
  }
  if (a.c !== undefined) {
    v.c = CONFIANCES.findIndex(x => String(x.pc) === a.c);
    if (v.c < 0) return {error: 'La confiança de l\'adreça ha de ser 95 o 99.'};
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}
function escriuAdreca(v) {
  const comu = {cas: v.cas, n: String(v.n)}, final = {c: String(CONFIANCES[v.c].pc), r: String(v.cas === 'p' ? v.rp : v.r)};
  return Object.assign(comu, v.cas === 'p' ? {k: String(v.k)} : {m: String(v.m), d: String(v.d)}, final);
}

/** Els textos de cada cas: l'enunciat, què vol dir cada lletra i les conclusions. */
const TEXTOS = Object.freeze({
  sigma: {
    enunciat: v => `Una màquina omple paquets de sucre. El pes segueix una distribució normal, amb una desviació típica de $${v.d}$ g. En una mostra de $${ambMilers(v.n)}$ paquets, `
      + `la mitjana ha estat de $${v.m}$ g. Construeix un interval de confiança del $${CONFIANCES[v.c].pc}\\,\\%$ per al pes mitjà de tots els paquets. `
      + `Quan es va ajustar la màquina, la mitjana era de $${v.r}$ g: a partir de l'interval, pots afirmar que la màquina s'ha desajustat?`,
    mostra: v => `La mida de la mostra és el nombre de paquets que s'han pesat: $n = ${ambMilers(v.n)}$.`,
    desviacio: 'desviació típica de tots els paquets',
    formula: 'Busques una mitjana, i coneixes la desviació típica $\\sigma$ de tota la població. De les tres fórmules de l\'examen, és aquesta.',
    parametre: 'el pes mitjà de tots els paquets', unitat: ' g',
    fora: 'la màquina s\'ha desajustat', dins: 'la màquina s\'hagi desajustat', antic: v => `$${v.r}$ g`,
  },
  s: {
    enunciat: v => `S'ha preguntat a $${ambMilers(v.n)}$ alumnes quants minuts tarden a arribar a l'institut. La mitjana ha estat de $${v.m}$ minuts, amb una desviació típica de $${v.d}$ minuts. `
      + `Construeix un interval de confiança del $${CONFIANCES[v.c].pc}\\,\\%$ per al temps mitjà de tot l'alumnat. `
      + `Fa uns anys, la mitjana era de $${v.r}$ minuts: a partir de l'interval, pots afirmar que ha canviat?`,
    mostra: v => `La mida de la mostra és el nombre d'alumnes preguntats: $n = ${ambMilers(v.n)}$.`,
    desviacio: 'desviació típica de la mostra',
    formula: 'Busques una mitjana, i la desviació típica $s$ surt de la mostra, que és gran. De les tres fórmules de l\'examen, és aquesta.',
    parametre: 'el temps mitjà de tot l\'alumnat', unitat: ' minuts',
    fora: 'la mitjana ha canviat', dins: 'la mitjana hagi canviat', antic: v => `$${v.r}$ minuts`,
  },
  p: {
    enunciat: v => `En una enquesta a $${ambMilers(v.n)}$ persones, $${ambMilers(v.k)}$ estan a favor d'un carril bici nou. Construeix un interval de confiança del $${CONFIANCES[v.c].pc}\\,\\%$ `
      + `per a la proporció de persones que hi estan a favor a tota la ciutat. Fa uns anys, hi estava a favor el $${v.rp}\\,\\%$: a partir de l'interval, pots afirmar que aquesta proporció ha canviat?`,
    mostra: v => `La mida de la mostra és el nombre de persones preguntades: $n = ${ambMilers(v.n)}$.`,
    formula: 'Busques una proporció, i la mostra és gran. De les tres fórmules de l\'examen, és aquesta.',
    parametre: 'la proporció de persones a favor a tota la ciutat', unitat: '',
    fora: 'la proporció ha canviat', dins: 'la proporció hagi canviat', antic: v => `$${v.rp}\\,\\%$`,
  },
});

const enunciat = v => TEXTOS[v.cas].enunciat(v);
function resum(v) {
  const c = `${CONFIANCES[v.c].pc}\\,\\%`;
  if (v.cas === 'p') return `n = ${ambMilers(v.n)},\\ \\ k = ${ambMilers(v.k)},\\ \\ ${c}`;
  return `n = ${ambMilers(v.n)},\\ \\ \\bar{x} = ${v.m},\\ \\ ${v.cas === 'sigma' ? '\\sigma' : 's'} = ${v.d},\\ \\ ${c}`;
}


/* ── 3. CÀLCULS ────────────────────────────────────────────────────── */

/** x arrodonit a 4 decimals: {x: Fraccio exacta del que s'escriu, tex, aprox}. */
function arrodonit(x, exacte = null) {
  const e4 = Math.round(x * 10000);
  const f = new Fraccio(e4, 10000);
  return {x: f, tex: M.texDecimal(f), aprox: exacte === null ? Math.abs(x * 10000 - e4) > 1e-7 : !exacte};
}
const signeIgual = aprox => (aprox ? '\\approx' : '=');

/** Tot el que calcula el procediment, amb els valors tal com s'escriuen: també E, amb la p̂ arrodonida que es veu a la pissarra,
    perquè qui refaci el càlcul amb la calculadora hi trobi exactament el mateix. */
function calcula(v) {
  const {valor: z} = CONFIANCES[v.c];
  const centre = v.cas === 'p' ? arrodonit(v.k / v.n) : {x: new Fraccio(v.m), tex: String(v.m), aprox: false};
  const p = centre.x.valor();
  const E = arrodonit(v.cas === 'p' ? z * Math.sqrt(p * (1 - p) / v.n) : z * v.d / Math.sqrt(v.n));
  const baix = centre.x.resta(E.x), dalt = centre.x.suma(E.x);
  const antic = v.cas === 'p' ? new Fraccio(v.rp, 100) : new Fraccio(v.r);
  return {centre, E, baix, dalt, antic, dins: antic.resta(baix).signe() >= 0 && dalt.resta(antic).signe() >= 0};
}


/* ── 4. DIBUIX ─────────────────────────────────────────────────────── */

/** La recta amb l'interval (en verd) i el valor antic: es veu si és dins o fora. */
function recta(v, c) {
  const val = q => q.valor();
  const [a, b, r] = [c.baix, c.dalt, c.antic].map(val);
  const min = Math.min(a, r), max = Math.max(b, r), X0 = 62, X1 = 358;
  const pos = x => Math.round(X0 + (X1 - X0) * (x - min) / (max - min));
  const nom = q => M.texDecimal(q).replace('{,}', ',').replace('-', '−');
  const text = (x, y, t, classe = 'petit', ancora = 'middle') => `<text class="${classe}" text-anchor="${ancora}" x="${x}" y="${y}">${t}</text>`;
  const Y = 44, prop = pos(b) - pos(a) < 90;                             // extrems massa junts: un nombre a cada banda
  return `<svg viewBox="0 0 420 104" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="L'interval sobre la recta, i el valor antic ${c.dins ? 'a dins' : 'a fora'}">`
    + `<line class="eix" x1="20" y1="${Y}" x2="400" y2="${Y}"/>`
    + `<g class="conj-dom"><line class="conj" x1="${pos(a)}" y1="${Y}" x2="${pos(b)}" y2="${Y}"/>`
    + `<circle class="pt-tancat" cx="${pos(a)}" cy="${Y}" r="5.5"/><circle class="pt-tancat" cx="${pos(b)}" cy="${Y}" r="5.5"/></g>`
    + text(pos(a), Y - 16, nom(c.baix), 'petit', prop ? 'end' : 'middle') + text(pos(b), Y - 16, nom(c.dalt), 'petit', prop ? 'start' : 'middle')
    + `<line class="discontinua" x1="${pos(r)}" y1="${Y}" x2="${pos(r)}" y2="${Y + 34}"/><circle class="punt" cx="${pos(r)}" cy="${Y}" r="5"/>`
    + text(Math.min(340, Math.max(80, pos(r))), Y + 52, `valor antic: ${nom(c.antic)}`, 'cat') + '</svg>';
}


/* ── 5. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. */
const FILA = Object.freeze({dades: 0, quantil: 1, formula: 2, marge: 3, interval: 4, frase: 5, recta: 6, conclusio: 7});
const N_FILES = 8;

const Z = 'z_{\\gamma}';

function passos(v) {
  const g = F.guio(N_FILES);
  const T = TEXTOS[v.cas], conf = CONFIANCES[v.c], c = calcula(v);
  const prop = v.cas === 'p';
  const lletra = prop ? '\\hat{p}' : '\\bar{x}';                         // el centre de l'interval
  const sigma = v.cas === 'sigma' ? '\\sigma' : 's';

  /* 1. Les dades: una per línia, amb què vol dir cadascuna al costat (en gris). */
  const linies = [];
  const pinta = () => {
    g.files[FILA.dades] = `\\begin{array}{ll} ${linies.map(([tex, que]) => `${tex} & \\quad\\textcolor{#64748b}{\\small\\text{${que}}}`).join(' \\\\[6pt] ')} \\end{array}`;
  };
  linies.push([K('Dn', 'n') + R('Dnq', '=') + K('Dnv', ambMilers(v.n)), 'mida de la mostra']);
  pinta();
  g.afegeix('Escriu les dades, i al costat què vol dir cada lletra. ' + T.mostra(v));
  if (prop) {
    linies.push([K('Dm', lletra) + R('Dmq', '=') + K('Dmf', `\\frac{${ambMilers(v.k)}}{${ambMilers(v.n)}}`), 'proporció de la mostra']);
    pinta();
    g.afegeix(`La proporció de la mostra, $\\hat{p}$, és la part de les persones preguntades que hi està a favor: $${ambMilers(v.k)}$ de $${ambMilers(v.n)}$.`, {cursor: {clic: 'Dnv'}});
    linies[1][0] += R('Dmr', signeIgual(c.centre.aprox)) + K('Dmv', c.centre.tex);
    pinta();
    g.afegeix(`Divideix: $${ambMilers(v.k)} : ${ambMilers(v.n)} ${signeIgual(c.centre.aprox)} ${c.centre.tex}$` + (c.centre.aprox ? ', arrodonit a quatre decimals.' : '.'), {cursor: {clic: 'Dmf'}});
  } else {
    linies.push([K('Dm', lletra) + R('Dmq', '=') + K('Dmv', c.centre.tex), 'mitjana de la mostra']);
    pinta();
    g.afegeix(`La mitjana de la mostra s'escriu $\\bar{x}$: $\\bar{x} = ${v.m}$.`);
    linies.push([K('Dd', sigma) + R('Ddq', '=') + K('Ddv', String(v.d)), T.desviacio]);
    pinta();
    g.afegeix(v.cas === 'sigma'
      ? `L'enunciat ja dona la desviació típica de tota la població. S'escriu $\\sigma$: $\\sigma = ${v.d}$.`
      : `La desviació típica s'ha calculat amb les respostes de la mostra. Per això s'escriu $s$, i no $\\sigma$: $s = ${v.d}$.`);
  }

  /* 2. z: surt de les probabilitats que dona l'examen. */
  const quantil = marca => K('Zp', 'P(') + O('Zm', '-') + K('Za', conf.z, marca) + R('Zl', '\\le') + K('ZZ', 'Z') + R('Zg', '\\le') + K('Zb', conf.z, marca) + K('Zt', ')')
    + R('Zq', '=') + K('Zc', conf.prob);
  g.files[FILA.quantil] = quantil('tria');
  g.afegeix(`La confiança és del $${conf.pc}\\,\\%$. L'examen dona dues probabilitats de la distribució normal: queda't amb la que val $${conf.prob}$.`);
  linies.push([K('Dz', Z) + R('Dzq', '=') + K('Dzv', conf.z), 'depèn de la confiança']);
  pinta();
  g.afegeix(`El nombre de dins, $${conf.z}$, és el que a la fórmula es diu $${Z}$.`, {cursor: {arrossega: 'Zb', fins: 'Dzv'}});

  /* 3. La fórmula. */
  const arrelP = (a, b, n) => `\\sqrt{\\dfrac{${a} \\cdot ${b}}{${n}}}`;
  const tros = prop ? arrelP('\\hat{p}', '(1 - \\hat{p})', 'n') : `\\dfrac{${sigma}}{\\sqrt{n}}`;
  g.files[FILA.quantil] = quantil('');
  const [obre, tanca] = prop ? ['\\Biggl[', '\\Biggr]'] : ['\\biggl[', '\\biggr]'];
  g.files[FILA.formula] = K('Fo', obre) + K('Fa', lletra) + O('Fm', '-') + K('Fz', Z) + O('Fd', '\\cdot') + K('Ft', tros) + K('Fc', '\\ ;\\ \\ ')
    + K('Ga', lletra) + O('Gm', '+') + K('Gz', Z) + O('Gd', '\\cdot') + K('Gt', tros) + K('Ff', tanca);
  g.afegeix(T.formula, {cursor: {clic: 'Dm'}});

  /* 4. El marge d'error: el tros que es repeteix. */
  g.files[FILA.marge] = K('Me', 'E') + R('Mq', '=') + K('Mz', Z) + O('Md', '\\cdot') + K('Mt', tros);
  g.afegeix('Als dos costats hi ha el mateix tros: a l\'esquerra es resta i a la dreta se suma. Calcula\'l a part. És el marge d\'error, $E$.', {cursor: {arrossega: 'Ft', fins: 'Mt'}});
  const trosN = prop ? arrelP(c.centre.tex, `(1 - ${c.centre.tex})`, ambMilers(v.n)) : `\\dfrac{${v.d}}{\\sqrt{${ambMilers(v.n)}}}`;
  g.files[FILA.marge] = K('Me', 'E') + R('Mq', '=') + K('Mz', conf.z) + O('Md', '\\cdot') + K('Mt', trosN);
  g.afegeix(`Substitueix cada lletra pel seu valor: $${Z} = ${conf.z}$, $n = ${ambMilers(v.n)}$ i ${prop ? `$\\hat{p} ${signeIgual(c.centre.aprox)} ${c.centre.tex}$` : `$${sigma} = ${v.d}$`}.`,
    {cursor: {arrossega: 'Dzv', fins: 'Mz'}});
  g.files[FILA.marge] += R('Mr', signeIgual(c.E.aprox)) + K('Mv', c.E.tex);
  g.afegeix(`Fes el càlcul amb la calculadora: $E ${signeIgual(c.E.aprox)} ${c.E.tex}$` + (c.E.aprox ? ', arrodonit a quatre decimals.' : '.'), {cursor: {clic: 'Mt'}});

  /* 5. L'interval. */
  g.files[FILA.interval] = K('Io', '[') + K('Ia', c.centre.tex) + O('Im', '-') + K('Ie', c.E.tex) + K('Ic', '\\ ;\\ \\ ') + K('Ja', c.centre.tex) + O('Jm', '+') + K('Je', c.E.tex) + K('Jo', ']');
  const nomCentre = prop ? 'la proporció' : 'la mitjana';
  g.afegeix(`A l'esquerra, ${nomCentre} de la mostra menys el marge d'error; a la dreta, ${nomCentre} més el marge d'error.`, {cursor: {arrossega: 'Mv', fins: 'Ie'}});
  const B = M.texDecimal(c.baix), A = M.texDecimal(c.dalt);
  g.files[FILA.interval] += R('Iq', '=') + K('Ko', '[') + K('Ka', B) + K('Kc', '\\ ;\\ \\ ') + K('Kb', A) + K('Kd', ']');
  g.afegeix(`Fes les dues operacions: l'interval va de $${B}$ a $${A}$.`);
  const pla = t => t.replace('{,}', ',');
  const pc = q => pla(M.texDecimal(q.producte(100)));
  const resposta = `Amb una confiança del ${conf.pc} %, ${T.parametre} és entre ${prop ? `el ${pc(c.baix)} % i el ${pc(c.dalt)} %` : `${pla(B)} i ${pla(A)}${T.unitat}`}.`;
  g.files[FILA.frase] = F.filaText(F.frase('Rf', resposta));
  g.classes[FILA.frase] = 'resposta-text';
  g.afegeix(`Digues amb una frase què vol dir l'interval${prop ? ', amb els extrems en percentatge' : ''}. ${resposta}`, {cursor: {arrossega: 'Ka', fins: 'Rf'}});

  /* 6. El valor antic: dins o fora. */
  g.files[FILA.recta] = recta(v, c);
  g.afegeix(`Per respondre la pregunta, mira on és el valor antic, ${T.antic(v)}${prop ? `, és a dir, $${M.texDecimal(c.antic)}$` : ''}: és ${c.dins ? 'dins' : 'fora'} de l'interval.`);
  const conclusio = c.dins
    ? `El valor antic és dins de l'interval: és un valor possible. Per tant, no pots afirmar que ${T.dins}.`
    : `El valor antic és fora de l'interval. Per tant, pots afirmar que ${T.fora}, amb una confiança del ${conf.pc} %.`;
  g.files[FILA.conclusio] = F.filaText(F.frase('Rc', conclusio));
  g.classes[FILA.conclusio] = 'resposta-text';
  g.afegeix(`Escriu la conclusió. ${conclusio}`);
  return g.passos;
}


/* ── 6. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

const camp = (id, nom, min, max, sufix = '', mostra) => Object.assign({id, sufix, nom, min, max, signe: 'negatiu', atenua0: false}, mostra ? {mostra} : {});
const MITJANA = ['sigma', 's'];

arrel.Interval = Object.freeze({
  titol: 'Interval de confiança',
  categoria: 'probabilitat',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia les dades',
  notaEditor: 'Prova què passa amb l\'interval si augmentes la mostra, o si passes del 95 % al 99 %.',
  modes: {id: 'cas', nom: 'Què busques?', opcions: [
    {valor: 'sigma', nom: 'Una mitjana (σ coneguda)'},
    {valor: 's', nom: 'Una mitjana (mostra gran)'},
    {valor: 'p', nom: 'Una proporció'},
  ]},
  editor: [
    {etiqueta: 'n =', camps: [camp('n', 'mida de la mostra', 2, MAX.n, '', ambMilers)]},
    {etiqueta: '\\bar{x} =', camps: [camp('m', 'mitjana de la mostra', 0, MAX.m)], modes: MITJANA},
    {etiqueta: '\\sigma =', camps: [camp('d', 'desviació típica', 1, MAX.d)], modes: ['sigma']},
    {etiqueta: 's =', camps: [camp('d', 'desviació típica de la mostra', 1, MAX.d)], modes: ['s']},
    {etiqueta: 'k =', camps: [camp('k', 'persones a favor', 0, MAX.n, '', ambMilers)], modes: ['p']},
    {etiqueta: '\\text{confiança:}', camps: [camp('c', 'nivell de confiança', 0, CONFIANCES.length - 1, '', i => `${CONFIANCES[i].pc} %`)]},
    {etiqueta: '\\text{valor antic:}', camps: [camp('r', 'mitjana antiga', 0, MAX.r)], modes: MITJANA},
    {etiqueta: '\\text{valor antic:}', camps: [camp('rp', 'percentatge antic', 0, 100, '', r => `${r} %`)], modes: ['p']},
  ],
  FILA, CONFIANCES, CASOS, calcula,
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
