/* ═══════════════════════════════════════════════════════════════════
   asimptotes.js — Procediment: asímptotes d'una funció racional
   ───────────────────────────────────────────────────────────────────
   Dades: f(x) = P(x)/Q(x), amb coeficients enters entre −9 i 9, P de
   grau 3 com a màxim, Q de grau 1 o 2 amb arrels racionals, i sense
   factors comuns. Adreça: asimptotes.html?f=(x^2+3)/(x-1)

   Mètode, en dos blocs, com a classe:
   A) Asímptotes verticals: lligades al domini. Als punts on Q(x) = 0,
      els límits laterals (±∞, directament; el signe del numerador i del
      denominador es raona al text) diuen cap a on van les branques.
   B) Asímptotes horitzontals i obliqües: un càlcul a l'infinit. Primer,
      lim f(x) a +∞ i a −∞ (manen els termes de grau més alt): si és un
      nombre L, y = L és l'asímptota horitzontal; si és infinit, es
      destaca el signe (serveix per a l'esbós) i es busca l'obliqua
      y = mx + n, amb m = lim f(x)/x i n = lim (f(x) − mx).

   C) L'esbós: les asímptotes, i cada branca cap on diuen els límits.
   Des de la web de CCSS («#ccss», web.ccss), sense asímptotes obliqües.

   Les files de la pissarra són a FILA: s'escriu de dalt a baix, amb una
   conclusió destacada a sota de cada càlcul, i no s'hi esborra res.
   Cada límit és una línia «lim … = …» el segon membre de la qual es va
   transformant fins al resultat. Totes les línies que es veuen són
   certes: ho comprova proves/comprova.js.

   Claus: F… f(x); w… Q(x) = 0 (Formules.resolEquacio); V… domini;
   L<i><m|p>{l,q,e} límit lateral a l'arrel i; Ip…, Im… límits a +∞ i
   a −∞; Om…, On… m i n; Sv<i>, Sh, So les conclusions.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Gr = arrel.Grafiques;
const {Fraccio, texNombre, texPolinomi: tp} = M;
const {clau: K, op: O, rel: R} = F;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX_COEF = 9;
const CAMPS = ['p3', 'p2', 'p1', 'p0', 'q2', 'q1', 'q0'];

const PER_DEFECTE = Object.freeze({p3: 0, p2: 1, p1: 0, p0: 3, q2: 0, q1: 1, q0: -1});

const EXEMPLES = Object.freeze([
  PER_DEFECTE,                                              // (x² + 3)/(x − 1): vertical i obliqua
  {p3: 0, p2: 0, p1: 2, p0: 1, q2: 0, q1: 1, q0: -3},       // (2x + 1)/(x − 3): vertical i horitzontal y = 2
  {p3: 0, p2: 0, p1: 3, p0: 0, q2: 1, q1: 0, q0: -4},       // 3x/(x² − 4): dues verticals, horitzontal y = 0
  {p3: 0, p2: 0, p1: 5, p0: 0, q2: 1, q1: 0, q0: 1},        // 5x/(x² + 1), com a la PAU: cap vertical
  {p3: 0, p2: 1, p1: -2, p0: 0, q2: 0, q1: 1, q0: -1},      // (x² − 2x)/(x − 1), com a la PAU: obliqua y = x − 1
  {p3: 0, p2: 0, p1: 0, p0: 1, q2: 1, q1: -2, q0: 1},       // 1/(x − 1)²: les dues branques cap a +∞
  {p3: 1, p2: 0, p1: 0, p0: 0, q2: 0, q1: 1, q0: 1},        // x³/(x + 1): ni horitzontal ni obliqua
]);

/** Només a CCSS, on no n'hi ha cap d'obliqua: el mateix grau a dalt i a baix. */
const EXEMPLES_CCSS = Object.freeze([
  {p3: 0, p2: 2, p1: 0, p0: -2, q2: 1, q1: 0, q0: -4},      // (2x² − 2)/(x² − 4): dues verticals, horitzontal y = 2
  {p3: 0, p2: 0, p1: -3, p0: 6, q2: 0, q1: 1, q0: 2},       // (−3x + 6)/(x + 2): vertical i horitzontal y = −3
]);

const termesP = v => Dd.termesAmb(v, 'p', 3);
const termesQ = v => Dd.termesAmb(v, 'q', 2);
const coefs = M.coeficientsDe;                 // termes → coeficients de grau 0 cap amunt
const grau = termes => Math.max(...termes.map(t => t.n));

/** Residu de la divisió de polinomis A : B (coeficients de grau 0 cap amunt). */
function residu(A, B) {
  const r = A.slice(), gb = B.length - 1;
  for (let i = r.length - 1; i >= gb; i--) {
    const q = r[i].quocient(B[gb]);
    for (let j = 0; j <= gb; j++) r[i - gb + j] = r[i - gb + j].resta(B[j].producte(q));
  }
  return r.slice(0, gb);
}

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  if (!CAMPS.every(id => Number.isInteger(v[id]) && Math.abs(v[id]) <= MAX_COEF)) return `Els coeficients han de ser enters entre −${MAX_COEF} i ${MAX_COEF}.`;
  const P = termesP(v), Q = termesQ(v);
  if (!v.q2 && !v.q1) return 'El denominador ha de dependre de x. Si és un nombre, f és un polinomi, i un polinomi no té asímptotes.';
  if (!P.length) return 'El numerador no pot ser 0.';
  const arrelsQ = M.arrelsRacionals(Q);
  if (arrelsQ.irracionals) {
    return 'Amb aquest denominador, els punts que no són del domini són irracionals (surten arrels no exactes). '
      + 'De moment, tria un denominador amb arrels racionals, com els dels exemples.';
  }
  const comu = arrelsQ.arrels.some(r => M.valorTermes(P, r).esZero())
    || (!arrelsQ.arrels.length && residu(coefs(P), coefs(Q)).every(c => c.esZero()));
  if (comu) return 'El numerador i el denominador tenen un factor comú: simplifica la fracció i torna-ho a provar.';
  return null;
}


/** «Un altre exemple»: un dels tipus de quocient dels exemples (els que tenen un factor comú, valida els descarta); fins al tipus «ultim». */
function atzar(s, ultim = 5) {
  const zeros = Object.fromEntries(CAMPS.map(id => [id, 0])), k = s.tria([1, 2, 3, 4, 5, -1, -2, -3]), c = s.enter(1, 3);
  switch (s.enter(0, ultim)) {
    case 0: return Object.assign(zeros, {p1: k, p0: s.enter(-6, 6), q1: s.tria([1, 1, 2]), q0: s.enter(-4, 4)});                  // vertical i horitzontal
    case 1: return Object.assign(zeros, {p1: k, p0: s.enter(-4, 4), q2: 1, q0: -c * c});                                        // dues verticals i y = 0
    case 2: return Object.assign(zeros, {p2: k, p1: s.enter(-3, 3), p0: s.enter(-5, 5), q2: 1, q0: s.tria([-c * c, c])});        // horitzontal y = k
    case 3: return Object.assign(zeros, {p1: k, q2: 1, q0: c});                                                                // cap vertical
    case 4: return Object.assign(zeros, {p0: k, q2: 1, q1: 2 * c, q0: c * c});                                                  // k/(x + c)²
    default: return Object.assign(zeros, {p2: s.tria([1, 1, -1, 2]), p1: s.enter(-4, 4), p0: s.enter(-6, 6), q1: 1, q0: s.enter(-3, 3)});   // vertical i obliqua
  }
}


/* ── 2. ADREÇA I TEXTOS ────────────────────────────────────────────── */

function llegeixAdreca(p) {
  const v = Object.assign({}, PER_DEFECTE);
  if (p.f !== undefined) {
    const error = Dd.llegeixQuocientA(p.f, v);
    if (error) return {error};
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}
const escriuAdreca = v => ({f: Dd.textQuocient(v)});

const enunciat = v => `Troba les asímptotes de la funció $f(x) = ${Dd.texQuocient(v)}$.`;
const resum = v => `f(x) = ${Dd.texQuocient(v)}`;


/* ── 3. LÍMITS ─────────────────────────────────────────────────────── */

const LIM = cap => `\\lim\\limits_{x \\to ${cap}}`;
const INF = s => (s < 0 ? '-\\infty' : '+\\infty');
/** Un polinomi com a factor d'un producte: entre parèntesis si té més d'un terme o és negatiu. */
const factor = l => (l.length === 1 && Fraccio.de(l[0].c).signe() > 0 ? tp(l) : `(${tp(l)})`);

/**
 * Límit de N/D quan x → +∞ (cap = 1) o −∞ (cap = −1), pels termes de grau
 * més alt: {finit: Fraccio} o {infinit: ±1}.
 */
function limitInfinit(N, D, cap) {
  const k = N[0].n - D[0].n, c = Fraccio.de(N[0].c).quocient(D[0].c);
  if (k < 0) return {finit: Fraccio.de(0)};
  if (k === 0) return {finit: c};
  return {infinit: c.signe() * (cap < 0 && k % 2 ? -1 : 1)};
}
const texLimit = l => (l.finit ? texNombre(l.finit) : INF(l.infinit));

/**
 * Els passos d'un límit de N/D a l'infinit, després de l'expressió inicial:
 * els termes de grau més alt, la simplificació i el resultat. Cada pas és
 * [segon membre TeX, explicació]. «cap»: 1 (+∞), −1 (−∞) o 0 (±∞, quan el
 * límit és finit, que és el mateix a tots dos costats).
 */
function passosInfinit(N, D, cap) {
  const L = LIM(cap > 0 ? '+\\infty' : cap < 0 ? '-\\infty' : '\\pm\\infty');
  const [n0, d0] = [N[0], D[0]];
  const k = n0.n - d0.n, c = Fraccio.de(n0.c).quocient(d0.c);
  const l = limitInfinit(N, D, cap || 1);
  const dominant = `\\dfrac{${tp([n0])}}{${tp([d0])}}`;
  const passos = [[`${L} ${dominant}`, 'Quan $x$ pren valors tan grans com vulguis, en cada polinomi només compta el terme de grau més alt.']];
  if (k > 0) {
    const t = tp([{n: k, c}]);
    passos.push([`${L} ${t}`, `Simplifica: $${dominant} = ${t}$.`]);
    const x = k > 1 ? `$x^{${k}}$` : '$x$';
    const potencia = cap < 0 && k % 2 ? `${x} és negatiu, i el seu valor absolut` : `${x} és positiu i`;
    passos.push([INF(l.infinit), `Quan $x \\to ${cap < 0 ? '-' : '+'}\\infty$, ${potencia} es fa tan gran com vulguis: $${t}$ tendeix a $${INF(l.infinit)}$.`]);
  } else if (k < 0) {
    const t = `\\dfrac{${texNombre(n0.c)}}{${tp([{n: -k, c: d0.c}])}}`;
    passos.push([`${L} ${t}`, `Simplifica: $${dominant} = ${t}$.`]);
    passos.push(['0', 'Un nombre fix dividit per una quantitat cada cop més gran tendeix a $0$.']);
  } else {
    passos.push([texNombre(c), 'Simplifica: a dalt i a baix hi ha el mateix grau, i queda el quocient dels coeficients.']);
  }
  return {passos, limit: l};
}


/* ── 4. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. Una conclusió a sota de cada càlcul: s'escriu de dalt a baix i no s'esborra res (David, 27/12/2026). */
const FILA = Object.freeze({funcio: 0, equacio: 1, treball: 2, domini: 3, laterals: 4, verticals: 5, infinit: 6, horitzontal: 7, obliqua: 8,
  conclusioObliqua: 9, esbos: 10});
const FILES = 11;

/** Una llista de termes com a funció amb nombres decimals (per al dibuix). */
function numerica(termes) {
  const c = [0, 0, 0, 0, 0];
  for (const t of termes) c[t.n] = Fraccio.de(t.c).valor();
  return x => c[0] + x * (c[1] + x * (c[2] + x * (c[3] + x * c[4])));
}

/**
 * La finestra del dibuix, [xmin, xmax] i [ymin, ymax]: que s'hi vegin les asímptotes (av, les verticals; h, l'horitzontal; o, l'obliqua), els
 * talls, els extrems i cap on va cada branca. Els extrems i els talls es busquen aquí amb nombres decimals: només serveixen per enquadrar.
 */
function finestra(P, Q, {av, h, o}) {
  const deriva = l => l.filter(t => t.n).map(t => ({n: t.n - 1, c: Fraccio.de(t.c).producte(t.n)}));
  const [p, q, dp, dq] = [P, Q, deriva(P), deriva(Q)].map(numerica), f = x => p(x) / q(x);
  const zeros = g => {
    const r = [];
    let abans = 0;
    for (let i = -800; i < 800; i++) {
      let [a, b] = [i / 20, (i + 1) / 20];
      const vb = g(b), va = i === -800 ? g(a) : abans;
      abans = vb;
      if (va * vb > 0 || vb === 0) continue;
      for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (g(a) * g(m) > 0) a = m; else b = m; }
      r.push((a + b) / 2);
    }
    return r;
  };
  const extrems = zeros(x => dp(x) * q(x) - p(x) * dq(x)).filter(x => Math.abs(q(x)) > 1e-6);
  const xs = av.concat(extrems, zeros(p), 0), [a, b] = [Math.min(...xs), Math.max(...xs)], w = Math.max(b - a, 3);
  const marge = h === null ? 0.45 * w + 0.5 : 1.2 * w + 1, x = [a - marge, b + marge], d = 0.08 * (x[1] - x[0]);
  const ys = [0].concat(h === null ? [] : h, extrems.map(f), av.flatMap(r => [f(r - d), f(r + d)]), o ? x.map(t => o.m * t + o.n) : [], q(0) ? f(0) : []);
  const [c, e] = [Math.min(...ys), Math.max(...ys)], m = Math.max(0.4 * (e - c), 1);
  return {x, y: [c - m, e + m]};
}

/** «ccss»: sense asímptotes obliqües, que no són al temari de Matemàtiques aplicades a les CCSS (David, 27/12/2026). */
function fesPassos(v, ccss) {
  const P = termesP(v), Q = termesQ(v);
  const valP = x => M.valorTermes(P, x), valQ = x => M.valorTermes(Q, x);
  const g = F.guio(FILES);
  const linies = {laterals: [], verticals: [], infinit: [], horitzontal: [], obliqua: [], conclusioObliqua: []};
  const dibuixa = () => {
    for (const [nom, ls] of Object.entries(linies)) {
      g.files[FILA[nom]] = ls.length ? `\\begin{array}{l} ${ls.join(' \\\\[6pt] ')} \\end{array}` : '';
    }
  };
  const pas = (text, opcions) => { dibuixa(); g.afegeix(text, opcions); };
  /** Una línia «esquerra = dreta», amb claus prefix + l, q, e. */
  const linia = (P_, esquerra, dreta) => K(P_ + 'l', esquerra) + R(P_ + 'q', '=') + K(P_ + 'e', dreta);
  const fracPQ = `\\dfrac{${tp(P)}}{${tp(Q)}}`;

  g.files[FILA.funcio] = F.membreEsquerre('F', 'f', 'x') + K('Fe', fracPQ);
  pas('A) Asímptotes verticals. Estan lligades al domini: només n\'hi pot haver on el denominador val $0$, '
    + 'perquè allà $f$ no existeix. Comença pel domini.');

  /* A. El domini i els límits laterals. */
  // Les solucions, en lila.
  const sol = F.resolEquacio(g, {fila: FILA.equacio, treball: FILA.treball, P: 'w', termes: Q, text: `On s'anul·la el denominador? Resol $${tp(Q)} = 0$.`,
    lila: true, final: s => `El denominador val $0$ per a ${s.map(t => `$x = ${texNombre(t.valor)}$`).join(' i ')}.`});
  const arrels = sol.map(s => s.valor);
  g.files[FILA.domini] = K('Vt', '\\text{Dom}\\,') + K('Vf', 'f') + R('Vq', '=') + K('VR', '\\mathbb{R}') + (sol.length
    ? O('Vm', '-') + K('Va', '\\{') + sol.map((s, j) => K('Vp' + j, texNombre(s.valor))).join(',\\ ') + K('Vb', '\\}')
    : '');
  const llista = arrels.map(r => `$x = ${texNombre(r)}$`).join(' i ');
  pas(sol.length ? `El domini és $\\mathbb{R}$ sense ${llista}. Hi pot haver una asímptota vertical a ${sol.length > 1 ? 'cadascun d\'aquests punts' : 'aquest punt'}: `
    + 'ho diuen els límits laterals.' : 'El denominador no val mai $0$: el domini és tot $\\mathbb{R}$.');

  const branques = [];                 // per a l'esbós
  arrels.forEach((r, i) => {
    const X = texNombre(r), pr = valP(r);
    const resultats = [];
    for (const s of [-1, 1]) {
      const pre = `L${i}${s < 0 ? 'm' : 'p'}`;
      const sq = valQ(r.suma(new Fraccio(s, 1000))).signe();   // signe de Q just al costat (les arrels de Q estan separades més de 1/9)
      const lim = pr.signe() * sq;
      resultats.push(lim);
      const esquerra = `${LIM(`${X}^{${s < 0 ? '-' : '+'}}`)} f(x)`;
      // Un valor de prova, si x = r ∓ 0,1 s'escriu bé en decimal.
      const t = r.suma(new Fraccio(s, 10)), tt = M.texDecimal(t), qt = M.texDecimal(valQ(t));
      const prova = tt !== null && qt !== null && tt.length <= 6 ? ` (per exemple, en $x = ${tt}$ val $${qt}$)` : '';
      const costat = s < 0 ? 'Per l\'esquerra' : 'Per la dreta';
      // Directament el resultat, ±∞; el raonament (numerador → k, denominador → 0 amb un signe) va al text.
      linies.laterals.push(linia(pre, esquerra, INF(lim)));
      pas(`${costat} de $x = ${X}$: el numerador tendeix a $${texNombre(pr)}$, i el denominador tendeix a $0$ `
        + `amb valors ${sq > 0 ? 'positius' : 'negatius'}${prova}. `
        + `${Dd.textEntreZero(pr.signe(), sq)} Per tant, el límit és $${INF(lim)}$.`);
    }
    const branca = l => (l < 0 ? 'cap a $-\\infty$' : 'cap a $+\\infty$');
    branques.push(`prop de $x = ${X}$, per l'esquerra ${branca(resultats[0])} i per la dreta ${branca(resultats[1])}`);
  });
  // La conclusió, a sota dels límits laterals.
  arrels.forEach((r, i) => linies.verticals.push(K('Sv' + i, `\\text{Asímptota vertical d'equació } x = ${texNombre(r)}`)));
  if (!arrels.length) linies.verticals.push(K('Sv0', '\\text{No hi ha asímptotes verticals}'));
  g.classes[FILA.verticals] = 'final';
  pas(!arrels.length ? 'Com que $f$ existeix a tot arreu, no hi ha asímptotes verticals.'
    : arrels.length === 1 ? `Els límits laterals són infinits. Per tant, la recta $x = ${texNombre(arrels[0])}$ és una asímptota vertical.`
      : `Tots els límits laterals són infinits. Per tant, les rectes ${llista} són asímptotes verticals.`);

  /* B. Els límits a l'infinit. */
  const mesInf = passosInfinit(P, Q, 1), l = mesInf.limit;
  const esqMes = `${LIM('+\\infty')} f(x)`, esqMenys = `${LIM('-\\infty')} f(x)`;
  linies.infinit.push(linia('Ip', esqMes, `${LIM('+\\infty')} ${fracPQ}`));
  pas((ccss ? 'B) Asímptotes horitzontals. Surten d\'un càlcul a l\'infinit' : 'B) Asímptotes horitzontals i obliqües. Totes dues surten d\'un càlcul a l\'infinit')
    + ': com és $f(x)$ quan $x$ pren valors tan grans com vulguis? Comença per $x \\to +\\infty$.');
  for (const [dreta, text] of mesInf.passos) { linies.infinit[0] = linia('Ip', esqMes, dreta); pas(text); }
  if (l.finit) {
    linies.infinit.push(linia('Im', esqMenys, texNombre(l.finit)));
    pas(`A $-\\infty$ passa el mateix: els termes de grau més alt donen el mateix quocient, $${texNombre(l.finit)}$.`);
  } else {
    const menysInf = passosInfinit(P, Q, -1);
    const [simplificat, resultat] = menysInf.passos.slice(1);   // lim c·xᵏ, i el resultat
    linies.infinit.push(linia('Im', esqMenys, simplificat[0]));
    pas('Ara $x \\to -\\infty$: manen els mateixos termes de grau més alt, i la mateixa simplificació.');
    linies.infinit[1] = linia('Im', esqMenys, resultat[0]);
    pas(resultat[1]);
  }

  /* L'asímptota horitzontal, i el que diuen els límits infinits per a l'esbós. */
  const limMenys = l.finit ? l : limitInfinit(P, Q, -1);
  g.classes[FILA.horitzontal] = 'final';
  let obliqua = null;
  if (l.finit) {
    linies.horitzontal.push(K('Sh', `\\text{Asímptota horitzontal d'equació } y = ${texNombre(l.finit)}`));
    pas(`El límit a l'infinit és un nombre, $${texNombre(l.finit)}$: la recta $y = ${texNombre(l.finit)}$ és una asímptota horitzontal, a $+\\infty$ i a $-\\infty$.`);
    if (!ccss) {
      linies.conclusioObliqua.push(K('So', '\\text{No hi ha asímptotes obliqües}'));
      g.classes[FILA.conclusioObliqua] = 'final';
      pas('Si hi ha asímptota horitzontal, no n\'hi ha d\'obliqua: totes dues diuen com és $f(x)$ quan $x \\to \\pm\\infty$, i només pot ser d\'una manera.');
    }
    branques.push(`a l'infinit, s'acosta a la recta $y = ${texNombre(l.finit)}$`);
  } else {
    linies.horitzontal.push(K('Sh', '\\text{No hi ha asímptotes horitzontals}'));
    pas(`El límit és infinit: no hi ha asímptota horitzontal. Però el resultat serveix per a l'esbós: quan $x \\to +\\infty$, $f(x) \\to ${INF(l.infinit)}$, `
      + `i quan $x \\to -\\infty$, $f(x) \\to ${INF(limMenys.infinit)}$.`);
    branques.push(`quan $x \\to +\\infty$, $f(x) \\to ${INF(l.infinit)}$, i quan $x \\to -\\infty$, $f(x) \\to ${INF(limMenys.infinit)}$`);
    if (!ccss) obliqua = passosObliqua();
    if (obliqua) branques[branques.length - 1] = `a l'infinit, s'acosta a la recta $y = ${obliqua.recta}$`;
  }

  /** L'asímptota obliqua, y = mx + n, si n'hi ha: {m, n, recta}; si no, null. */
  function passosObliqua() {
    const xQ = M.termes([Fraccio.de(0)].concat(coefs(Q)));
    const k = P[0].n - Q[0].n;
    g.classes[FILA.conclusioObliqua] = 'final';
    if (k === 1) {
      const lm = passosInfinit(P, xQ, 0), m = lm.limit.finit;
      const Lpm = LIM('\\pm\\infty');
      linies.obliqua.push(linia('Om', 'm', `${Lpm} \\dfrac{f(x)}{x}`));
      pas('Potser hi ha una asímptota obliqua, $y = mx + n$. El pendent és $m = \\lim \\frac{f(x)}{x}$ (per a una funció racional, és el mateix a $+\\infty$ i a $-\\infty$).');
      linies.obliqua[0] = linia('Om', 'm', `${Lpm} \\dfrac{${tp(P)}}{${tp(xQ)}}`);
      pas(`Dividir $f(x)$ per $x$ és multiplicar el denominador per $x$: $x \\cdot ${factor(Q)} = ${tp(xQ)}$.`);
      for (const [dreta, text] of lm.passos) { linies.obliqua[0] = linia('Om', 'm', dreta); pas(text); }

      const mx = [{n: 1, c: m}];
      const menysMx = `${m.signe() > 0 ? '-' : '+'} ${tp([{n: 1, c: m.abs()}])}`;
      const N = M.termes(M.sumaPolinomis(coefs(P), M.producteDePolinomis(coefs(Q), [Fraccio.de(0), m.oposada()])));
      const ln = passosInfinit(N, Q, 0), n = ln.limit.finit;
      linies.obliqua.push(linia('On', 'n', `${Lpm} \\left(f(x) ${menysMx}\\right)`));
      pas(`L'ordenada a l'origen és $n = \\lim \\left(f(x) - mx\\right)$, amb $m = ${texNombre(m)}$.`);
      linies.obliqua[1] = linia('On', 'n', `${Lpm} \\left(${fracPQ} ${menysMx}\\right)`);
      pas('Substitueix $f(x)$.');
      const coefM = m.abs().igual(1) ? '' : texNombre(m.abs());
      linies.obliqua[1] = linia('On', 'n', `${Lpm} \\dfrac{${tp(P)} ${m.signe() > 0 ? '-' : '+'} ${coefM}x \\cdot ${factor(Q)}}{${tp(Q)}}`);
      pas(`Fes la resta amb el mateix denominador: $${tp(mx)} = \\frac{${tp(mx)} \\cdot ${factor(Q)}}{${tp(Q)}}$.`);
      linies.obliqua[1] = linia('On', 'n', `${Lpm} \\dfrac{${tp(N)}}{${tp(Q)}}`);
      pas('Opera el numerador. El terme de grau més alt s\'anul·la, perquè $m$ és precisament el pendent de l\'asímptota.');
      for (const [dreta, text] of ln.passos) { linies.obliqua[1] = linia('On', 'n', dreta); pas(text); }
      const recta = tp(M.termes([n, m]));
      linies.conclusioObliqua.push(K('So', `\\text{Asímptota obliqua d'equació } y = ${recta}`));
      pas(`$m = ${texNombre(m)}$ i $n = ${texNombre(n)}$ són nombres: la recta $y = ${recta}$ és una asímptota obliqua. Quan $x$ pren valors tan grans com vulguis, la gràfica s'hi acosta.`);
      return {m: m.valor(), n: n.valor(), recta};
    }
    const lm = passosInfinit(P, xQ, 1);
    const Lp = LIM('+\\infty'), esquerra = `${Lp} \\dfrac{f(x)}{x}`;
    linies.obliqua.push(linia('Om', esquerra, `${Lp} \\dfrac{${tp(P)}}{${tp(xQ)}}`));
    pas('Potser hi ha una asímptota obliqua, $y = mx + n$. El pendent seria el nombre $m = \\lim \\frac{f(x)}{x}$. '
      + `Dividir $f(x)$ per $x$ és multiplicar el denominador per $x$: $x \\cdot ${factor(Q)} = ${tp(xQ)}$.`);
    for (const [dreta, text] of lm.passos) { linies.obliqua[0] = linia('Om', esquerra, dreta); pas(text); }
    linies.conclusioObliqua.push(K('So', '\\text{No hi ha asímptotes obliqües}'));
    pas('El límit és infinit, i $m$ ha de ser un nombre: no hi ha asímptota obliqua (a $-\\infty$ passa el mateix). '
      + 'La gràfica s\'allunya de qualsevol recta: és una branca parabòlica.');
    return null;
  }

  /* L'esbós: primer les asímptotes, i després cada branca, cap on diuen els límits (David, 27/12/2026). */
  const av = arrels.map(r => r.valor()), h = l.finit ? l.finit.valor() : null;
  const asimptotes = av.map(x => ({v: x})).concat(h === null ? [] : {h}, obliqua ? {m: obliqua.m, n: obliqua.n} : []);
  const vores = [-Infinity, ...av.slice().sort((a, b) => a - b), Infinity], trams = vores.slice(1).map((b, i) => ({a: vores[i], b}));
  const [pn, qn] = [P, Q].map(numerica), marc = finestra(P, Q, {av, h, o: obliqua});
  const dibuix = corba => Gr.esbos(Object.assign({f: x => pn(x) / qn(x), trams, corba, nom: corba ? 'f' : '',
    asimptotes: asimptotes.map(a => Object.assign({text: `Equació: ${Gr.textRecta(a)}`}, a))}, marc));
  if (asimptotes.length) {
    g.files[FILA.esbos] = dibuix(false);
    pas(`Per fer l'esbós, dibuixa primer ${asimptotes.length > 1 ? 'les asímptotes, amb línies discontínues' : 'l\'asímptota, amb una línia discontínua'}.`);
  }
  g.files[FILA.esbos] = dibuix(true);
  pas(arrels.length > 1 ? 'Ara, la gràfica. Els límits laterals i els límits a l\'infinit diuen cap on va cada branca.' : `Ara, la gràfica. Cada branca va cap on diuen els límits: ${branques.join('; ')}.`);
  return g.passos;
}


/* ── 5. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Asimptotes = Object.freeze({
  titol: 'Asímptotes d\'una funció racional',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia la funció',
  notaEditor: `Els coeficients van de −${MAX_COEF} a ${MAX_COEF}. El denominador ha de dependre de x.`,
  editor: [
    Dd.campsPolinomi('\\text{Numerador:}', 'p', 3, MAX_COEF, 'del numerador'),
    Dd.campsPolinomi('\\text{Denominador:}', 'q', 2, MAX_COEF, 'del denominador'),
  ],
  FILA,
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum,
  passos: v => fesPassos(v, false),
  // Des de la web de CCSS (el motor posa aquestes propietats en lloc de les de dalt).
  web: Object.freeze({
    ccss: Object.freeze({
      perDefecte: EXEMPLES[1],
      exemples: Object.freeze(EXEMPLES.filter(v => grau(termesP(v)) <= grau(termesQ(v))).concat(EXEMPLES_CCSS)),
      enunciat: v => `Troba les asímptotes verticals i horitzontals de la funció $f(x) = ${Dd.texQuocient(v)}$.`,
      atzar: s => atzar(s, 4),
      passos: v => fesPassos(v, true),
    }),
  }),
});

})(globalThis);
