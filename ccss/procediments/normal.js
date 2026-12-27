/* ═══════════════════════════════════════════════════════════════════
   normal.js — Procediment de CCSS: probabilitats d'una distribució normal
   ───────────────────────────────────────────────────────────────────
   Problemes fixos amb les preguntes que es poden respondre amb les dues
   probabilitats que porta l'examen: P(−1,96 ≤ Z ≤ 1,96) = 0,95 i
   P(−2,58 ≤ Z ≤ 2,58) = 0,99. Adreça: normal.html?p=bateries
   Els enunciats són inventats: cap no és d'un examen.

   Passos:
     1. la lectura: què demanen (groc), la mitjana i la desviació típica (verd);
        si la variable és binomial, n, p i com es passa a la normal;
     2. la pregunta, amb símbols;
     3. les probabilitats de l'examen, que són d'una altra variable, Z;
     4. tipificar cada extrem;
     5. la mateixa probabilitat amb Z, i la campana amb la zona pintada;
     6. la zona del mig la diu l'examen; una cua és la meitat del que queda;
     7. la resposta, amb una frase.

   Dades d'un problema: mu i sigma (o n i p, si és binomial), els extrems a i b
   (null si la zona no s'acaba per aquell costat) i c, quina de les dues
   probabilitats de l'examen es fa servir. Tot són fraccions exactes, i cada línia
   que es veu és certa: ho comprova ccss/proves/comprova-procediments.js.

   Claus: E… frases de l'enunciat; X… la variable; N…, G… n i p; B… la binomial; M…, S… la
   mitjana i la desviació típica; P… la pregunta; J…, K… les probabilitats de
   l'examen; F… la fórmula; U…, V… els dos extrems tipificats; Q… la mateixa
   probabilitat amb Z; C…, D… els càlculs de les cues; R… la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio} = M;
const {clau: K, op: O, rel: R} = F;

const q = (a, b = 1) => new Fraccio(a, b);
const n = x => M.texDecimal(x);
/** Un puntal invisible: les files amb una fracció, separades de les del costat. */
const AIRE = '\\rule[-0.95em]{0pt}{2.35em}';
/** Per al text: «0,95». */
const pla = x => n(x).replace('{,}', ',');


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */

/** Les dues probabilitats que dona l'examen. */
const EXAMEN = Object.freeze([
  {z: q(196, 100), prob: q(95, 100)},
  {z: q(258, 100), prob: q(99, 100)},
]);

/*
   text         l'enunciat, amb les frases marcables: [o:…] i [q:…] què demanen; [m:…] la mitjana, [s:…] la desviació
                típica (o [n:…] les repeticions i [p:…] la probabilitat, si és binomial)
   variable     què és la X (a la pissarra); anomena, el mateix amb article (al text del pas)
   a, b, c      la zona, de a fins a b (null: sense final per aquell costat), i quina probabilitat de l'examen serveix
   desigual     els signes de la pregunta: '\\le' o '<'
   demanen      la pregunta, amb paraules, per al primer pas
   resposta     el començament de la frase final
*/
const PROBLEMES = Object.freeze([
  {
    id: 'bateries', nom: 'Bateries (entre dos valors)',
    text: 'La durada de les bateries d\'una marca segueix una distribució normal, amb [m:una mitjana de 400 hores] i [s:una desviació típica de 50 hores]. '
      + 'Si n\'agafes una a l\'atzar, [o:quina és la probabilitat] que [q:duri entre 302 i 498 hores]?',
    variable: 'durada d\'una bateria, en hores', anomena: 'la durada d\'una bateria', mu: q(400), sigma: q(50), a: q(302), b: q(498), c: 0, desigual: '\\le',
    demanen: 'La probabilitat que la bateria duri entre $302$ i $498$ hores.', resposta: 'La probabilitat que la bateria duri entre 302 i 498 hores',
  },
  {
    id: 'taronges', nom: 'Taronges (entre dos valors)',
    text: 'El pes de les taronges d\'una finca segueix una distribució normal, amb [m:una mitjana de 200 g] i [s:una desviació típica de 10 g]. '
      + 'Si n\'agafes una a l\'atzar, [o:quina és la probabilitat] que [q:pesi entre 174,2 i 225,8 g]?',
    variable: 'pes d\'una taronja, en grams', anomena: 'el pes d\'una taronja', mu: q(200), sigma: q(10), a: q(1742, 10), b: q(2258, 10), c: 1, desigual: '\\le',
    demanen: 'La probabilitat que la taronja pesi entre $174{,}2$ i $225{,}8$ g.', resposta: 'La probabilitat que la taronja pesi entre 174,2 i 225,8 g',
  },
  {
    id: 'autobus', nom: 'Autobús (més de)',
    text: 'El temps que tarda un autobús a fer el seu recorregut segueix una distribució normal, amb [m:una mitjana de 45 minuts] i [s:una desviació típica de 5 minuts]. '
      + '[o:Quina és la probabilitat] que avui [q:tardi més de 54,8 minuts]?',
    variable: 'temps que tarda l\'autobús, en minuts', anomena: 'el temps que tarda l\'autobús', mu: q(45), sigma: q(5), a: q(548, 10), b: null, c: 0, desigual: '>',
    demanen: 'La probabilitat que l\'autobús tardi més de $54{,}8$ minuts.', resposta: 'La probabilitat que l\'autobús tardi més de 54,8 minuts',
  },
  {
    id: 'arros', nom: 'Paquets d\'arròs (menys de)',
    text: 'Una màquina omple paquets d\'arròs. El pes segueix una distribució normal, amb [m:una mitjana de 1.000 g] i [s:una desviació típica de 10 g]. '
      + 'Si n\'agafes un a l\'atzar, [o:quina és la probabilitat] que [q:pesi menys de 974,2 g]?',
    variable: 'pes d\'un paquet, en grams', anomena: 'el pes d\'un paquet', mu: q(1000), sigma: q(10), a: null, b: q(9742, 10), c: 1, desigual: '<',
    demanen: 'La probabilitat que el paquet pesi menys de $974{,}2$ g.', resposta: 'La probabilitat que el paquet pesi menys de 974,2 g',
  },
  {
    id: 'prova', nom: 'Una prova d\'anglès (com a molt)',
    text: 'La puntuació d\'una prova d\'anglès segueix una distribució normal, amb [m:una mitjana de 500 punts] i [s:una desviació típica de 100 punts]. '
      + 'Si tries un alumne a l\'atzar, [o:quina és la probabilitat] que [q:hagi tret com a molt 696 punts]?',
    variable: 'puntuació d\'un alumne', anomena: 'la puntuació d\'un alumne', mu: q(500), sigma: q(100), a: null, b: q(696), c: 0, desigual: '\\le',
    demanen: 'La probabilitat que l\'alumne hagi tret $696$ punts o menys.', resposta: 'La probabilitat que l\'alumne hagi tret com a molt 696 punts',
  },
  {
    id: 'moneda', nom: 'Moneda (binomial i normal)',
    text: 'Llances [n:10.000 vegades] [p:una moneda equilibrada]. Fes servir l\'aproximació per la distribució normal: '
      + '[o:quina és la probabilitat] que [q:surtin com a molt 5.098 cares]?',
    variable: 'nombre de cares', anomena: 'el nombre de cares', bin: {n: q(10000), p: q(1, 2)}, mu: q(5000), sigma: q(50), a: null, b: q(5098), c: 0, desigual: '\\le',
    demanen: 'La probabilitat que surtin 5.098 cares o menys.', resposta: 'La probabilitat que surtin com a molt 5.098 cares',
    enes: ['nombre de vegades', 'probabilitat de treure cara'],
    binomial: 'Cada vegada surt cara o no, sempre amb la mateixa probabilitat. Per tant, $X$ segueix una distribució binomial.',
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);
const perId = FIXOS.perId;

/** Quina marca té cada frase de l'enunciat quan ja s'ha llegit. */
const MARQUES = Object.freeze({o: 'objectiu', q: 'objectiu', m: 'condicio', s: 'condicio', n: 'condicio', p: 'condicio'});


/* ── 2. CÀLCULS ────────────────────────────────────────────────────── */

const tipifica = (p, x) => x.resta(p.mu).quocient(p.sigma);

/** Les zones de la campana: la del mig (la diu l'examen), una cua, i la que demanen. */
function zones(p) {
  const {z, prob} = EXAMEN[p.c];
  const fora = q(1).resta(prob), cua = fora.quocient(q(2));
  const [za, zb] = [p.a, p.b].map(x => x && tipifica(p, x));
  // L'extrem de la zona, si només en té un, és z o -z: la zona és una cua o tot menys una cua.
  const tipus = za && zb ? 'mig' : (za ? za.signe() > 0 : zb.signe() < 0) ? 'cua' : 'migcua';
  return {z, prob, fora, cua, za, zb, tipus, costat: za ? 'dreta' : 'esquerra',
    resultat: {mig: prob, cua, migcua: prob.suma(cua)}[tipus]};
}


/* ── 3. DIBUIX ─────────────────────────────────────────────────────── */

/** La campana, amb la zona que demanen pintada, els valors de X i de Z a sota, i les probabilitats que ja se saben. */
function campana(p, {mig = false, cues = false} = {}) {
  const c = zones(p), Z = c.z.valor(), BASE = 118, ALT = 98, E = 52;
  const px = t => Math.round((210 + E * t) * 10) / 10, py = t => Math.round((BASE - ALT * Math.exp(-t * t / 2)) * 10) / 10;
  const LIM = 3.6;
  const arc = (a, b) => { const punts = []; for (let k = 0; k <= 48; k++) { const t = a + (b - a) * k / 48; punts.push(`${px(t)},${py(t)}`); } return punts; };
  const [a, b] = [c.za ? c.za.valor() : -LIM, c.zb ? c.zb.valor() : LIM];
  const text = (x, y, t, classe = 'petit', ancora = 'middle') => `<text class="${classe}" text-anchor="${ancora}" x="${x}" y="${y}">${t}</text>`;
  const menys = s => s.replace('-', '−');
  const marques = [-Z, 0, Z], valors = [p.mu.resta(c.z.producte(p.sigma)), p.mu, p.mu.suma(c.z.producte(p.sigma))];
  return `<svg viewBox="0 0 420 176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Campana de la distribució normal, amb la zona que demanen pintada">`
    + `<path class="zona"${c.tipus === 'cua' ? ' style="fill-opacity:.6"' : ''} d="M ${px(a)},${BASE} L ${arc(a, b).join(' L ')} L ${px(b)},${BASE} Z"/>`
    + `<line class="eix" x1="16" y1="${BASE}" x2="404" y2="${BASE}"/>`
    + `<path class="corba" d="M ${arc(-LIM, LIM).join(' L ')}"/>`
    + [-Z, Z].map(t => `<line class="discontinua" x1="${px(t)}" y1="${py(0)}" x2="${px(t)}" y2="${BASE + 4}"/>`).join('')
    + marques.map((t, i) => text(px(t), BASE + 20, menys(pla(valors[i])))).join('')
    + marques.map((t, i) => text(px(t), BASE + 42, menys(pla([c.z.oposada(), q(0), c.z][i])))).join('')
    + text(10, BASE + 20, 'X', 'cat', 'start') + text(10, BASE + 42, 'Z', 'cat', 'start')
    + (mig ? text(210, BASE - 32, pla(c.prob), 'nom') : '')
    + (cues ? [-1, 1].map(s => text(px(s * (Z + 0.85)), BASE - 24, pla(c.cua), c.tipus === 'cua' && s === (c.costat === 'dreta' ? 1 : -1) ? 'nom' : 'petit')).join('') : '')
    + '</svg>';
}


/* ── 4. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. */
const FILA = Object.freeze({enunciat: 0, variable: 1, repeticions: 2, binomial: 3, dades: 4, pregunta: 5, examen: 6, formula: 7, z1: 8, z2: 9, ambZ: 10,
  dibuix: 11, fora: 12, cua: 13, resposta: 14});
const N_FILES = 15;

function passos(v) {
  const p = perId(v.p), c = zones(p);
  const g = F.guio(N_FILES);

  /* 1. La lectura de l'enunciat. */
  const {llegeix, frase} = F.lectura(g, FILA.enunciat, p.text, MARQUES);
  llegeix([], p.bin ? 'Llegeix l\'enunciat i busca dues coses: què et demanen i quines dades tens.'
    : 'Llegeix l\'enunciat i busca tres coses: què et demanen, quina és la mitjana i quina és la desviació típica.');
  llegeix(['o', 'q'], `Què et demanen? ${p.demanen}`);
  llegeix(p.bin ? ['n', 'p'] : ['m', 's'], p.bin ? `Què saps? El nombre de vegades, $${n(p.bin.n)}$, i que la moneda és equilibrada: la probabilitat de treure cara és $${n(p.bin.p)}$.`
    : `Què saps? La mitjana és $${n(p.mu)}$ i la desviació típica, $${n(p.sigma)}$.`);

  /* 2. La variable, i la mitjana i la desviació típica. */
  g.files[FILA.variable] = F.filaText(`${F.frase('Xx', '$X$')}: ${p.variable}`);
  g.afegeix(`Posa nom al que et demanen: anomena $X$ ${p.anomena}.`, {cursor: {arrossega: frase('q'), fins: 'Xx'}});

  /** Dades, una per línia, amb què vol dir cada lletra al costat (en gris). */
  const llegenda = linies => `\\begin{array}{ll} ${linies.map(([tex, que]) => `${tex} & \\quad\\textcolor{#64748b}{\\small\\text{${que}}}`).join(' \\\\[8pt] ')} \\end{array}`;
  const linies = [];
  const pinta = () => { g.files[FILA.dades] = llegenda(linies); };
  if (p.bin) {
    const N = n(p.bin.n), P = n(p.bin.p), C = n(q(1).resta(p.bin.p));
    const enes = [[K('Nl', 'n') + R('Nq', '=') + K('Nv', N), p.enes[0]], [K('Gl', 'p') + R('Gq', '=') + K('Gv', P), p.enes[1]]];
    g.files[FILA.repeticions] = llegenda(enes.slice(0, 1));
    g.afegeix(`El ${p.enes[0]} s'escriu $n$: $n = ${N}$.`, {cursor: {arrossega: frase('n'), fins: 'Nv'}});
    g.files[FILA.repeticions] = llegenda(enes);
    g.afegeix(`La ${p.enes[1]} s'escriu $p$: $p = ${P}$.`, {cursor: {arrossega: frase('p'), fins: 'Gv'}});
    g.files[FILA.binomial] = K('Bx', 'X') + R('Bs', '\\sim') + K('Bb', 'B(') + K('Bn', N) + K('Bc', ';\\ ') + K('Bp', P) + K('Bt', ')');
    g.afegeix(p.binomial, {cursor: {arrossega: 'Nv', fins: 'Bn'}});
    linies.push([K('Ml', '\\mu') + R('Mq', '=') + K('Mf', 'n \\cdot p'), 'mitjana']);
    pinta();
    g.afegeix('Com que $n$ és molt gran, pots canviar la binomial per una normal que tingui la mateixa mitjana i la mateixa desviació típica. La mitjana d\'una binomial és $n \\cdot p$.');
    linies[0][0] += R('Mr', '=') + K('Mn', N) + O('Mm', '\\cdot') + K('Mp', P) + R('Mt', '=') + K('Mv', n(p.mu));
    pinta();
    g.afegeix(`Substitueix: $${N} \\cdot ${P} = ${n(p.mu)}$.`, {cursor: {arrossega: 'Bn', fins: 'Mn'}});
    linies.push([K('Sl', '\\sigma') + R('Sq', '=') + K('Sf', '\\sqrt{n \\cdot p \\cdot (1 - p)}'), 'desviació típica']);
    pinta();
    g.afegeix('La desviació típica d\'una binomial és l\'arrel quadrada de $n \\cdot p \\cdot (1 - p)$.');
    linies[1][0] = K('Sl', '\\sigma') + R('Sq', '=') + K('Sf', `\\sqrt{${N} \\cdot ${P} \\cdot ${C}}`) + R('Sr', '=') + K('Sa', `\\sqrt{${n(p.mu.producte(q(1).resta(p.bin.p)))}}`) + R('St', '=') + K('Sv', n(p.sigma));
    pinta();
    g.afegeix(`Substitueix: $1 - p = ${C}$. La desviació típica és $${n(p.sigma)}$.`);
  } else {
    linies.push([K('Ml', '\\mu') + R('Mq', '=') + K('Mv', n(p.mu)), 'mitjana']);
    pinta();
    g.afegeix(`La mitjana s'escriu $\\mu$: $\\mu = ${n(p.mu)}$.`, {cursor: {arrossega: frase('m'), fins: 'Mv'}});
    linies.push([K('Sl', '\\sigma') + R('Sq', '=') + K('Sv', n(p.sigma)), 'desviació típica']);
    pinta();
    g.afegeix(`La desviació típica s'escriu $\\sigma$: $\\sigma = ${n(p.sigma)}$.`, {cursor: {arrossega: frase('s'), fins: 'Sv'}});
  }

  /* 3. La pregunta amb símbols, i el que dona l'examen. */
  const [A, B] = [p.a, p.b].map(x => x && n(x));
  const prob = (T, lletra, a, b) => K(T + 'o', 'P(')
    + (a && b ? K(T + 'a', a) + R(T + 'l', '\\le') + K(T + 'x', lletra) + R(T + 'm', '\\le') + K(T + 'b', b)
      : K(T + 'x', lletra) + R(T + 'l', p.desigual) + K(T + (a ? 'a' : 'b'), a || b)) + K(T + 't', ')');
  const pregunta = a => ({'\\le': 'més petit o igual que', '<': 'més petit que', '>': 'més gran que'}[p.desigual] + ` $${a}$`);
  g.files[FILA.pregunta] = prob('P', 'X', A, B);
  g.afegeix(A && B ? `Escriu la pregunta amb símbols: la probabilitat que $X$ sigui entre $${A}$ i $${B}$.`
    : `Escriu la pregunta amb símbols: la probabilitat que $X$ sigui ${pregunta(A || B)}.`, {cursor: {arrossega: frase('q'), fins: A ? 'Pa' : 'Pb'}});

  const examen = tria => `\\begin{array}{l} ${EXAMEN.map(({z, prob: pr}, i) => {
    const T = 'JK'[i];
    return K(T + 'z', `P(-${n(z)} \\le Z \\le ${n(z)})`, i === tria ? 'tria' : '') + R(T + 'q', '=') + K(T + 'v', n(pr), i === tria ? 'tria' : '');
  }).join(' \\\\[6pt] ')} \\end{array}`;
  g.files[FILA.examen] = examen(-1);
  g.afegeix('L\'examen dona aquestes dues probabilitats, però són d\'una altra variable: $Z$, que té mitjana $0$ i desviació típica $1$.');

  /* 4. Tipificar. */
  g.files[FILA.formula] = K('Fz', 'Z') + R('Fq', '=') + K('Ff', '\\dfrac{X - \\mu}{\\sigma}') + AIRE;
  g.afegeix('Per passar de $X$ a $Z$, has de tipificar: resta la mitjana i divideix per la desviació típica.');
  const extrems = [p.a, p.b].filter(Boolean);
  extrems.forEach((x, i) => {
    const T = 'UV'[i], fila = [FILA.z1, FILA.z2][i], X = n(x), dif = x.resta(p.mu), z = tipifica(p, x);
    g.files[fila] = AIRE + K(T + 'x', X) + R(T + 'f', '\\to') + K(T + 'n', `\\dfrac{${X} - ${n(p.mu)}}{${n(p.sigma)}}`);
    g.afegeix(extrems.length === 1 ? `Tipifica $${X}$: resta-li $${n(p.mu)}$ i divideix per $${n(p.sigma)}$.`
      : i === 0 ? `Comença per $${X}$: resta-li $${n(p.mu)}$ i divideix per $${n(p.sigma)}$.` : `Ara fes el mateix amb $${X}$.`,
    {cursor: {arrossega: x === p.a ? 'Pa' : 'Pb', fins: T + 'x'}});
    g.files[fila] += R(T + 'q', '=') + K(T + 'd', `\\dfrac{${n(dif)}}{${n(p.sigma)}}`) + R(T + 'r', '=') + K(T + 'v', n(z));
    g.afegeix(`Fes la resta i després la divisió: surt $${n(z)}$.`, {cursor: {clic: T + 'n'}});
  });

  /* 5. La mateixa probabilitat, amb Z, i el dibuix. */
  const [ZA, ZB] = [c.za, c.zb].map(x => x && n(x));
  // Una binomial no és una normal: la probabilitat que surt amb la Z només s'hi acosta, i per això va amb «≈» (com a la pauta oficial).
  const ambZ = prob('Q', 'X', A, B) + R('Qq', p.bin ? '\\approx' : '=') + prob('W', 'Z', ZA, ZB);
  g.files[FILA.ambZ] = ambZ;
  g.afegeix(p.bin ? `Escriu la pregunta amb $Z$: canvia $${A || B}$ per $${ZA || ZB}$. Posa-hi el signe $\\approx$, perquè $X$ és binomial i la normal només és una aproximació.`
    : `Escriu la mateixa probabilitat amb $Z$: canvia ${extrems.length === 1 ? `$${A || B}$ per $${ZA || ZB}$` : 'cada extrem pel seu valor tipificat'}.`,
    {cursor: {arrossega: 'Uv', fins: ZA ? 'Wa' : 'Wb'}});
  const zona = {mig: 'és la del mig', cua: `és la cua de ${c.costat === 'esquerra' ? 'l\'esquerra' : 'la dreta'}`, migcua: `és tota la campana menys la cua de ${c.costat === 'esquerra' ? 'la dreta' : 'l\'esquerra'}`}[c.tipus];
  g.files[FILA.dibuix] = campana(p);
  g.afegeix(`Dibuixa la campana i pinta la zona que et demanen: ${zona}.`);

  /* 6. La probabilitat. */
  g.files[FILA.examen] = examen(p.c);
  g.files[FILA.dibuix] = campana(p, {mig: true});
  const igual = R('Qr', '=');
  if (c.tipus === 'mig') {
    g.files[FILA.ambZ] = ambZ + igual + K('Qv', n(c.prob));
    g.afegeix(`Aquesta probabilitat la dona l'examen: és $${n(c.prob)}$.`, {cursor: {arrossega: 'JK'[p.c] + 'v', fins: 'Qv'}});
  } else {
    g.afegeix(`L'examen no dona aquesta probabilitat, però sí la de la zona del mig: $${n(c.prob)}$.`, {cursor: {clic: 'JK'[p.c] + 'v'}});
    g.files[FILA.fora] = K('Cu', '1') + O('Cm', '-') + K('Cp', n(c.prob)) + R('Cq', '=') + K('Cv', n(c.fora));
    g.afegeix(`L'àrea de tota la campana és $1$. Per tant, a les dues cues juntes hi ha $1 - ${n(c.prob)} = ${n(c.fora)}$.`, {cursor: {arrossega: 'JK'[p.c] + 'v', fins: 'Cp'}});
    g.files[FILA.cua] = AIRE + K('Df', `\\dfrac{${n(c.fora)}}{2}`) + R('Dq', '=') + K('Dv', n(c.cua));
    g.files[FILA.dibuix] = campana(p, {mig: true, cues: true});
    g.afegeix(`La campana és simètrica: les dues cues són iguals, i a cadascuna hi ha la meitat, $${n(c.cua)}$.`, {cursor: {arrossega: 'Cv', fins: 'Df'}});
    if (c.tipus === 'cua') {
      g.files[FILA.ambZ] = ambZ + igual + K('Qv', n(c.cua));
      g.afegeix('La zona pintada és una cua: ja tens la probabilitat.', {cursor: {arrossega: 'Dv', fins: 'Qv'}});
    } else {
      g.files[FILA.ambZ] = ambZ + igual + K('Qp', n(c.prob)) + O('Qm', '+') + K('Qc', n(c.cua)) + R('Qs', '=') + K('Qv', n(c.resultat));
      g.afegeix(`A la zona pintada hi ha la del mig i una cua: suma-les.`, {cursor: {arrossega: 'Dv', fins: 'Qc'}});
    }
  }

  /* 7. La resposta. */
  const resposta = `${p.resposta} és ${p.bin ? 'aproximadament ' : ''}${pla(c.resultat)}, és a dir, del ${pla(c.resultat.producte(q(100)))} %.`;
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', resposta));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon amb una frase. ${resposta}`, {cursor: {arrossega: 'Qv', fins: 'Rf'}});
  return g.passos;
}


/* ── 5. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Normal = Object.freeze({
  titol: 'Distribució normal',
  categoria: 'probabilitat',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Als dos primers, la zona és la del mig. Als altres, has de fer servir que la campana és simètrica. L\'últim comença amb una distribució binomial.',
  editor: [],
  PROBLEMES, FILA, EXAMEN, zones,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
