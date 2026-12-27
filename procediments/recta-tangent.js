/* ═══════════════════════════════════════════════════════════════════
   recta-tangent.js — Procediment: recta tangent, recta normal, i recta
   tangent amb un pendent donat
   ───────────────────────────────────────────────────────────────────
   Dades: f(x), un polinomi de grau 3 com a màxim amb coeficients enters
   entre −9 i 9, i la variant (mode):
     tangent  la recta tangent en x₀ (un enter entre −5 i 5);
     normal   la recta normal en x₀: la perpendicular a la tangent, amb
              pendent −1/f'(x₀) (vertical, x = x₀, si f'(x₀) = 0);
     pendent  les rectes tangents de pendent m (un enter entre −9 i 9):
              els punts són les solucions de f'(x) = m (cap, una o dues).
   I cinc funcions fixes que no són polinomis (fixa: el seu id a ALTRES), cada
   una en un sol punt: quocients, un logaritme, una exponencial i una arrel.
   Adreça: recta-tangent.html?f=2x^2-3x+1&x0=2
           recta-tangent.html?f=x^2-4x+5&x0=3&recta=normal
           recta-tangent.html?f=x^3-3x&m=9
           recta-tangent.html?f=ln(x)/x

   La pissarra s'escriu de dalt a baix i no s'esborra res (David, 27/12/2026).
   Tangent i normal (FILA):              Amb un pendent donat (FILA_M):
     dades    f(x) i x₀                    dades     f(x) i m
     formula  y − f(2) = f'(2)·(x − 2)     derivada  f'(x)
     valor    f(2) = … = 3                 equacio   f'(x) = m
     derivada f'(x)                        treball   la resolució; les solucions, en lila
     pendent  f'(2) = … = 5                formula   y − f(x₀) = m·(x − x₀)
     normal   −1/f'(2) (només la normal)   punts     per a cada solució: f(x₀), l'equació i la recta
     equacio  y − 3 = 5·(x − 2)            grafica
     recta    y = 5x − 7
     grafica  la corba i la recta
   f(x₀) té un color (marca «pregunta») i f'(x₀), un altre («valor»): els seus valors els conserven.
   Totes les línies que es veuen són igualtats certes: ho comprova proves/comprova.js.

   Claus: D… dades; T… fórmula; G…, ga, gb, gV f(x₀); d…, q… derivada; H…, ha, hb, hV f'(x₀); N… pendent de la
   normal; E<i>… equació i R<i>… recta del punt i; e… l'equació f'(x) = m.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Gr = arrel.Grafiques;
const {Fraccio, texNombre, texEntreParentesis, texPolinomi} = M;
const {clau: K, op: O, rel: R, calcula, trossosValor, texGran} = F;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX_COEF = 9;
const MAX_PUNT = 5;
const MAX_PENDENT = 9;
const MAX_GRAU = 3;
const MODES = Object.freeze(['tangent', 'normal', 'pendent']);

const REGLA_QUOCIENT = (u, v) => `És un quocient, amb $u = ${u}$ i $v = ${v}$. Aplica la regla: $\\left(\\frac{u}{v}\\right)' = \\frac{u' \\cdot v - u \\cdot v'}{v^2}$.`;

/**
 * Les funcions que no són polinomis, dels tipus que surten a les PAU (David, 27/12/2026). Cada una, en un sol punt, on els valors són
 * exactes. Tot és escrit a mà: f (per dibuixar-la), l'adreça, el TeX, els trossos del càlcul de f(x₀) i de f'(x₀) (el primer, la
 * substitució; cada tros, un pas) i els passos de la derivada. x, y: la finestra del dibuix; domini: on existeix.
 */
const ALTRES = Object.freeze({
  inversa: {adreca: '4/x', f: x => 4 / x, tex: '\\dfrac{4}{x}', x0: 2, fx0: [2, 1], m: [-1, 1],
    valor: [['\\dfrac{4}{2}']],
    derivada: [['\\dfrac{0 \\cdot x - 4 \\cdot 1}{x^2}', REGLA_QUOCIENT('4', 'x')], ['-\\dfrac{4}{x^2}', 'Opera al numerador: $0 \\cdot x - 4 \\cdot 1 = -4$.']],
    pendent: [['-\\dfrac{4}{2^2}'], ['-\\dfrac{4}{4}', 'Calcula la potència.']],
    domini: [{a: -Infinity, b: 0}, {a: 0, b: Infinity}], x: [-3.5, 7], y: [-3, 6]},
  logaritme: {adreca: 'ln(x)/x', f: x => Math.log(x) / x, tex: '\\dfrac{\\ln(x)}{x}', x0: 1, fx0: [0, 1], m: [1, 1],
    valor: [['\\dfrac{\\ln(1)}{1}'], ['\\dfrac{0}{1}', 'El logaritme de $1$ és $0$.']],
    derivada: [['\\dfrac{\\frac{1}{x} \\cdot x - \\ln(x) \\cdot 1}{x^2}', REGLA_QUOCIENT('\\ln(x)', 'x')], ['\\dfrac{1 - \\ln(x)}{x^2}', 'Simplifica: $\\frac{1}{x} \\cdot x = 1$.']],
    pendent: [['\\dfrac{1 - \\ln(1)}{1^2}'], ['\\dfrac{1 - 0}{1}', 'Torna a sortir $\\ln(1) = 0$.']],
    domini: [{a: 0, b: Infinity}], x: [-1, 6], y: [-2, 2]},
  exponencial: {adreca: 'e^(-3x)', f: x => Math.exp(-3 * x), tex: 'e^{-3x}', x0: 0, fx0: [1, 1], m: [-3, 1],
    valor: [['e^{-3 \\cdot 0}'], ['e^{0}', 'Multiplica: $-3 \\cdot 0 = 0$.']],
    derivada: [['e^{-3x} \\cdot (-3)', 'És una funció composta: $\\left(e^{u}\\right)\' = e^{u} \\cdot u\'$, amb $u = -3x$ i $u\' = -3$.'], ['-3 \\cdot e^{-3x}', 'Escriu el nombre al davant.']],
    pendent: [['-3 \\cdot e^{-3 \\cdot 0}'], ['-3 \\cdot 1', 'Ja saps que $e^{0} = 1$.']],
    domini: [{a: -Infinity, b: Infinity}], x: [-1.5, 2.5], y: [-1.5, 4]},
  arrel: {adreca: 'sqrt(x^3+8)', f: x => Math.sqrt(x ** 3 + 8), tex: '\\sqrt{x^3 + 8}', x0: 1, fx0: [3, 1], m: [1, 2],
    valor: [['\\sqrt{1^3 + 8}'], ['\\sqrt{9}', 'Opera a dins de l\'arrel: $1^3 + 8 = 9$.']],
    derivada: [['\\dfrac{3x^2}{2\\sqrt{x^3 + 8}}', 'És una arrel: $\\left(\\sqrt{u}\\right)\' = \\frac{u\'}{2\\sqrt{u}}$, amb $u = x^3 + 8$ i $u\' = 3x^2$.']],
    pendent: [['\\dfrac{3 \\cdot 1^2}{2\\sqrt{1^3 + 8}}'], ['\\dfrac{3}{2 \\cdot 3}', 'Calcula el numerador i l\'arrel: $\\sqrt{9} = 3$.']],
    domini: [{a: -2, b: Infinity, tancatA: true}], x: [-3, 5], y: [-1, 7]},
  quocient: {adreca: '6x/(x^2+2)', f: x => 6 * x / (x * x + 2), tex: '\\dfrac{6x}{x^2 + 2}', x0: 2, fx0: [2, 1], m: [-1, 3],
    valor: [['\\dfrac{6 \\cdot 2}{2^2 + 2}'], ['\\dfrac{12}{6}', 'Opera al numerador i al denominador.']],
    derivada: [['\\dfrac{6 \\cdot (x^2 + 2) - 6x \\cdot 2x}{(x^2 + 2)^2}', REGLA_QUOCIENT('6x', 'x^2 + 2')],
      ['\\dfrac{6x^2 + 12 - 12x^2}{(x^2 + 2)^2}', 'Fes els productes del numerador. El denominador no cal desenvolupar-lo.'], ['\\dfrac{12 - 6x^2}{(x^2 + 2)^2}', 'Suma els termes semblants: $6x^2 - 12x^2 = -6x^2$.']],
    pendent: [['\\dfrac{12 - 6 \\cdot 2^2}{(2^2 + 2)^2}'], ['\\dfrac{-12}{36}', 'Opera: $12 - 24 = -12$ i $6^2 = 36$.']],
    domini: [{a: -Infinity, b: Infinity}], x: [-4, 8], y: [-3, 4]},
});

const PER_DEFECTE = Object.freeze({a3: 0, a2: 2, a1: -3, a0: 1, x0: 2, m: 1, mode: 'tangent', fixa: ''});
/** Les dades d'una funció fixa. */
const deFixa = (fixa, mode) => ({a3: 0, a2: 0, a1: 0, a0: 0, x0: ALTRES[fixa].x0, m: 1, mode, fixa});

const EXEMPLES = Object.freeze([
  PER_DEFECTE,
  {a3: 1, a2: 0, a1: -3, a0: 1, x0: -1, m: 1, mode: 'tangent'},       // pendent 0 i x₀ negatiu
  {a3: 0, a2: 1, a1: -4, a0: 5, x0: 2, m: 1, mode: 'tangent'},        // vèrtex d'una paràbola
  {a3: -1, a2: 3, a1: 0, a0: -2, x0: 3, m: 1, mode: 'tangent'},       // f(x₀) negatiu
  deFixa('inversa', 'tangent'), deFixa('logaritme', 'tangent'), deFixa('exponencial', 'tangent'), deFixa('arrel', 'tangent'),
  {a3: 0, a2: -1, a1: 3, a0: 0, x0: 1, m: 1, mode: 'normal'},         // normal de pendent −1
  {a3: 0, a2: 1, a1: -4, a0: 5, x0: 3, m: 1, mode: 'normal'},         // normal de pendent −1/2
  {a3: 0, a2: 1, a1: -4, a0: 5, x0: 2, m: 1, mode: 'normal'},         // tangent horitzontal: normal vertical
  deFixa('quocient', 'normal'),
  {a3: 1, a2: 0, a1: -3, a0: 0, x0: 2, m: 9, mode: 'pendent'},        // dos punts
  {a3: 0, a2: 1, a1: -4, a0: 1, x0: 2, m: -2, mode: 'pendent'},       // paral·lela a y = −2x, com a la PAU
  {a3: 1, a2: 0, a1: 3, a0: 0, x0: 2, m: 1, mode: 'pendent'},         // cap punt
].map(e => Object.freeze(Object.assign({}, PER_DEFECTE, e))));

const {termesDe} = Dd;

/** Termes de f'(x) − m: les solucions de f'(x) = m. */
const equacioPendent = v => M.termes(M.sumaPolinomis(M.coeficientsDe(M.derivaTermes(termesDe(v))), [Fraccio.de(-v.m)]));

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  if (!MODES.includes(v.mode)) return 'Tria quina recta vols: la tangent, la normal o la tangent amb un pendent donat.';
  if (v.fixa) {
    const p = ALTRES[v.fixa];
    if (!p || v.mode === 'pendent') return 'Tria una de les funcions dels exemples.';
    return v.x0 === p.x0 ? null : `La funció $f(x) = ${p.tex}$ només es fa en el punt d'abscissa $x_0 = ${p.x0}$.`;
  }
  const error = Dd.validaFuncio(v, MAX_COEF);
  if (error) return error;
  if (!Number.isInteger(v.x0) || Math.abs(v.x0) > MAX_PUNT) return `El punt x₀ ha de ser un enter entre −${MAX_PUNT} i ${MAX_PUNT}.`;
  if (!Number.isInteger(v.m) || Math.abs(v.m) > MAX_PENDENT) return `El pendent m ha de ser un enter entre −${MAX_PENDENT} i ${MAX_PENDENT}.`;
  if (v.mode === 'pendent') {
    if (!v.a3 && !v.a2) return 'Si f és una recta, el pendent de la tangent és sempre el mateix: posa algun terme de grau 2 o 3.';
    if (M.arrelsRacionals(equacioPendent(v)).irracionals) {
      return 'Amb aquest pendent, els punts de tangència són irracionals (surten arrels no exactes). Prova un altre pendent.';
    }
  }
  return null;
}


/** «Un altre exemple»: coeficients petits. Amb un pendent donat, és el d'un punt enter: així les solucions de f'(x) = m són enteres. */
function atzar(s, v) {
  const grau = s.enter(2, 3), x0 = s.enter(-2, 3);
  const nous = Object.assign(Dd.atzarFuncio(s, grau, 4), {x0, fixa: ''});
  if (v.mode !== 'pendent') return nous;
  if (grau === 3) nous.a2 = s.tria([-3, 0, 3]);
  return Object.assign(nous, {m: M.valorTermes(M.derivaTermes(termesDe(nous)), x0).valor()});
}


/* ── 2. ADREÇA ─────────────────────────────────────────────────────── */

/**
 * Llegeix els paràmetres de l'adreça: {f, x0} (tangent), {f, x0, recta: 'normal'}
 * o {f, m} (tangent amb pendent m). Torna {valors} o {error}. Els que falten
 * prenen el valor per defecte.
 */
function llegeixAdreca(p) {
  const v = Object.assign({}, PER_DEFECTE);
  if (p.recta !== undefined && !['tangent', 'normal'].includes(p.recta)) return {error: `L'adreça demana la recta «${p.recta}»: pot ser «tangent» o «normal».`};
  if (p.m !== undefined && p.recta === 'normal') return {error: 'L\'adreça no pot demanar alhora la recta normal i un pendent m.'};
  v.mode = p.m !== undefined ? 'pendent' : (p.recta || 'tangent');
  const fixa = p.f === undefined ? undefined : Object.keys(ALTRES).find(id => ALTRES[id].adreca === p.f.replace(/\s/g, ''));
  if (fixa) {
    if (p.m !== undefined) return {error: 'L\'adreça demana un pendent donat, i això només es fa amb polinomis.'};
    Object.assign(v, deFixa(fixa, v.mode));
  }
  try {
    if (p.f !== undefined && !fixa) {
      const error = Dd.llegeixFuncio(p.f, v, MAX_GRAU);
      if (error) return {error};
    }
    for (const [id, nom] of [['x0', 'El punt'], ['m', 'El pendent']]) {
      if (p[id] === undefined) continue;
      const x = M.llegeixNombre(p[id]);
      if (!x.esEnter()) return {error: `${nom} de l'adreça, «${p[id]}», no és un nombre enter.`};
      v[id] = x.num;
    }
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc l'adreça: ${e.message}`};
    throw e;
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}

/** Paràmetres de l'adreça per a uns valors. */
function escriuAdreca(v) {
  const f = v.fixa ? ALTRES[v.fixa].adreca : Dd.textFuncio(v);
  if (v.mode === 'pendent') return {f, m: String(v.m)};
  return v.mode === 'normal' ? {f, x0: String(v.x0), recta: 'normal'} : {f, x0: String(v.x0)};
}


/* ── 3. TEXTOS ─────────────────────────────────────────────────────── */

/** El TeX de f(x), sense claus. */
const texF = v => (v.fixa ? ALTRES[v.fixa].tex : texPolinomi(termesDe(v)));

function enunciat(v) {
  const f = `$f(x) = ${texF(v)}$`;
  if (v.mode === 'normal') {
    return `Troba l'equació de la recta normal (la perpendicular a la recta tangent) a la gràfica de ${f} en el punt d'abscissa $x = ${texNombre(v.x0)}$.`;
  }
  if (v.mode === 'pendent') {
    return `Hi ha algun punt de la gràfica de ${f} on la recta tangent tingui pendent $${v.m}$ (és a dir, sigui paral·lela a $y = ${texPolinomi(M.termes([0, v.m]))}$)? `
      + 'Si n\'hi ha, troba\'n les rectes tangents.';
  }
  return `Troba l'equació de la recta tangent a la gràfica de ${f} en el punt d'abscissa $x = ${texNombre(v.x0)}$.`;
}

/** Resum en TeX, per als exemples i per a l'editor. */
function resum(v) {
  const f = `f(x) = ${texF(v)}`;
  if (v.mode === 'pendent') return `${f},\\ \\ m = ${texNombre(v.m)}`;
  return `${v.mode === 'normal' ? '\\text{normal: }' : ''}${f},\\ \\ x_0 = ${texNombre(v.x0)}`;
}


/* ── 4. PASSOS ─────────────────────────────────────────────────────── */

const FILA = Object.freeze({dades: 0, formula: 1, valor: 2, derivada: 3, pendent: 4, normal: 5, equacio: 6, recta: 7, grafica: 8});
/** Amb un pendent donat: punts[i] són les files del punt i (com a màxim, dos). */
const FILA_M = Object.freeze({dades: 0, derivada: 1, equacio: 2, treball: 3, formula: 4,
  punts: Object.freeze([{valor: 5, equacio: 6, recta: 7}, {valor: 8, equacio: 9, recta: 10}].map(Object.freeze)), grafica: 11});
const FILES = 12;

const texPunt = (x, y) => `(${texNombre(x)},\\ ${texNombre(y)})`;

/** Els trossos (Formules.calcula) d'una funció fixa: [[tex, text]…] escrits a mà, i el resultat. */
function trossosFixos(P, llista, valor, {inici, final, marca}) {
  return llista.map(([tex, text], i) => ({tex: K(P + 'f' + i, tex), text: i ? text : inici}))
    .concat({tex: K(P + 'V', texGran(valor), marca), text: `Opera. ${final}`});
}

/**
 * Les peces de «y − f(x₀) = pendent·(x − x₀)», amb claus de prefix P. y0: TeX de f(x₀) o del seu valor; s0: el signe que té al davant
 * (null: «y» sol, perquè f(x₀) = 0); m: TeX del pendent; x0 i sx: el punt i el signe que té al davant.
 */
const recta = (P, {y0, s0 = '-', m, x0, sx = '-'}) => K(P + 'y', 'y') + (s0 === null ? '' : O(P + 's', s0) + y0) + R(P + 'q', '=') + m
  + O(P + 'm', '\\cdot') + K(P + 'l', '(') + K(P + 'x', 'x') + O(P + 't', sx) + K(P + 'c', x0) + K(P + 'r', ')');

const signeDe = w => (w.signe() < 0 ? '-' : '+');

/** «y − 3 = 5·(x − 2)», amb els valors ja calculats, i els signes simplificats. «porta»: la clau del valor que porta el cursor. */
function posaValors(g, fila, P, {x0, y0, m, porta, text}) {
  const [Y, C, neg] = [K(P + 'V', texEntreParentesis(y0).replace('\\frac', '\\dfrac'), 'pregunta'), K(P + 'M', texGran(m), 'valor'), x0.signe() < 0];
  const x = {x0: texGran(x0.abs()), sx: neg ? '+' : '-', m: C};
  g.files[fila] = recta(P, Object.assign({y0: Y}, x));
  g.afegeix(text, {cursor: {arrossega: porta, fins: P + 'V'}});
  if (y0.signe() < 0) {
    g.files[fila] = recta(P, Object.assign({y0: K(P + 'V', texGran(y0.abs()), 'pregunta'), s0: '+'}, x));
    g.afegeix(`Simplifica: $y - ${texEntreParentesis(y0)} = y + ${texNombre(y0.abs())}$.`, {cursor: {clic: P + 's'}});
  } else if (y0.esZero()) {
    g.files[fila] = recta(P, Object.assign({y0: '', s0: null}, x));
    g.afegeix('Simplifica: $y - 0 = y$.', {cursor: {clic: P + 's'}});
  }
}

/** De «y − 3 = 5·(x − 2)» a «y = 5x − 7», en una fila nova. Torna el TeX de la recta. */
function aillaY(g, fila, P, {x0, y0, m, de}) {
  const y = K(P + 'y', 'y'), igual = R(P + 'q', '=');
  const esquerra = y + (y0.esZero() ? '' : O(P + 's', signeDe(y0.oposada())) + K(P + 'V', texGran(y0.abs())));
  const passaCap = `Passa el $${y0.signe() > 0 ? '-' : '+'}${texNombre(y0.abs())}$ a l'altre costat: hi arriba canviat de signe.`;
  const cursor = {clic: de + 'M'};
  if (m.esZero()) {
    g.files[fila] = esquerra + igual + K(P + 'Z', '0');
    g.afegeix('Qualsevol nombre multiplicat per $0$ dona $0$.', {cursor});
    if (!y0.esZero()) {
      g.files[fila] = y + igual + (y0.signe() < 0 ? K(P + 's', '-') : '') + K(P + 'V', texGran(y0.abs()));
      g.afegeix(passaCap, {fusiona: {[P + 'V']: [P + 'Z']}, cursor: {arrossega: P + 'V'}});
    }
    return `y = ${texNombre(y0)}`;
  }
  const k = m.producte(x0).oposada();                       // m·(x − x₀) = m·x + k
  const n = k.suma(y0);                                     // y = m·x + n
  const mx = (m.igual(1) ? '' : K(P + 'M', m.igual(-1) ? '-' : texGran(m))) + K(P + 'x', 'x');
  const constant = k.esZero() ? '' : O(P + 't', signeDe(k)) + K(P + 'K', texGran(k.abs()));
  g.files[fila] = esquerra + igual + mx + constant;
  g.afegeix(`Multiplica ${Dd.article(m)}$${texNombre(m)}$ per cada terme del parèntesi${x0.esZero() ? ': el segon terme dona $0$.' : '.'}`, {cursor});
  if (!y0.esZero()) {
    g.files[fila] = y + igual + mx + constant + O(P + 's', signeDe(y0)) + K(P + 'V', texGran(y0.abs()));
    g.afegeix(passaCap, {cursor: {arrossega: P + 'V'}});
    if (!k.esZero()) {
      g.files[fila] = y + igual + mx + (n.esZero() ? '' : O(P + 't', signeDe(n)) + K(P + 'N', texGran(n.abs())));
      g.afegeix(`Opera: $${texNombre(k)} ${signeDe(y0)} ${texNombre(y0.abs())} = ${texNombre(n)}$.`,
        {fusiona: n.esZero() ? {} : {[P + 'N']: [P + 'K', P + 's', P + 'V']}, cursor: {clic: P + 'K'}});   // si n = 0, s'anul·len
    }
  }
  return `y = ${texPolinomi(M.termes([n, m]))}`;
}

/** f'(x) a la fila «fila»: indicada, i després feta (un polinomi, d'un sol cop; una funció fixa, regla a regla). */
function derivada(g, fila, v, textInici) {
  const derX = F.membreEsquerre('D', 'f', 'x', true);
  if (v.fixa) {
    const p = ALTRES[v.fixa];
    g.files[fila] = derX + `\\left(${p.tex}\\right)^{\\prime}`;
    g.afegeix(textInici);
    for (const [tex, text] of p.derivada) { g.files[fila] = derX + tex; g.afegeix(text); }
    return;
  }
  const f = termesDe(v);
  g.files[fila] = derX + F.derivadaIndicada('d', f);
  g.afegeix(textInici);
  const feta = F.derivadaDirecta('d', 'q', f);              // en una sola animació (David, nov. 2026)
  g.files[fila] = derX + feta.tex;
  g.afegeix(`Deriva terme a terme. ${Dd.reglesDerivada(f)}`, {fusiona: feta.fusiona, reanomena: feta.reanomena, cursor: {clic: 'dQ'}});
}

/* ── 4.1 El dibuix ── */

const nombre = q => q.num / q.den;

/** La funció, com a funció de nombres. */
const numerica = v => (v.fixa ? ALTRES[v.fixa].f : x => ((v.a3 * x + v.a2) * x + v.a1) * x + v.a0);

/** Les abscisses dels extrems relatius d'un polinomi (nombres): perquè la finestra els inclogui, si són a prop. */
function extremsDe(v) {
  const [a, b, c] = [3 * v.a3, 2 * v.a2, v.a1];
  if (!a) return b ? [-c / b] : [];
  const D = b * b - 4 * a * c;
  return D <= 0 ? [] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
}

/** L'alçada del dibuix: amb les files de sobre (n'hi ha una més si es demana la normal, i les fraccions són més altes), tot cap en una finestra de 657 px. */
const alcada = v => (v.mode !== 'normal' ? 236 : v.fixa ? 178 : 196);
/** Finestra del dibuix. Amb «igual», la mateixa escala als dos eixos (una normal ha de fer un angle recte amb la tangent). */
function finestra(v, punts, igual) {
  const f = numerica(v), xs = punts.map(p => nombre(p.x0)), ys = punts.map(p => nombre(p.y0));
  if (igual) {
    const RAO = (420 - 32) / (alcada(v) - 32), [x0, y0] = [xs[0], ys[0]];
    const alt = Math.max(5, Math.min(Math.abs(y0), 9) + 3);  // l'eix OX hi és, si no és massa lluny
    const y = Math.abs(y0) <= 9 ? (Math.min(0, y0) + Math.max(0, y0)) / 2 : y0;
    const ample = alt * RAO, x = Math.abs(x0) < ample / 2 - 1 ? x0 / 2 : x0;
    return {x: [x - ample / 2, x + ample / 2], y: [y - alt / 2, y + alt / 2]};
  }
  if (v.fixa) return {x: ALTRES[v.fixa].x, y: ALTRES[v.fixa].y};
  const crit = extremsDe(v).filter(x => xs.some(a => Math.abs(x - a) <= 3.5));
  const X = [0].concat(xs, crit), Y = [0].concat(ys, crit.map(f));
  const [xa, xb, ya, yb] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  const mx = Math.max(1.2, (5 - (xb - xa)) / 2), L = Math.max(yb - ya, 4);
  return {x: [xa - mx, xb + mx], y: [Math.min(ya - 0.2 * L, Math.min(...ys) - 0.45 * L), Math.max(yb + 0.2 * L, Math.max(...ys) + 0.45 * L)]};
}

/** La corba i les rectes. punts: [{x0, y0, m}] (m: el pendent de la recta que es demana; null si és vertical); tangent: el de la tangent, si es demana la normal. */
function dibuix(v, punts, nom, tangent = null) {
  const recta = (p, m) => ({m: nombre(m), n: nombre(p.y0) - nombre(m) * nombre(p.x0)});
  const p0 = punts[0], normal = nom === 'normal';
  return Gr.esbos(Object.assign({
    f: numerica(v), trams: v.fixa ? ALTRES[v.fixa].domini : [{a: -Infinity, b: Infinity}], alt: alcada(v), nom: 'f',
    punts: punts.map(p => ({x: nombre(p.x0), y: nombre(p.y0)})),
    rectes: punts.map(p => Object.assign({text: nom}, p.m === null ? {v: nombre(p.x0)} : recta(p, p.m)))
      .concat(normal ? [Object.assign({text: 'tangent', auxiliar: true}, recta(p0, tangent))] : []),
    angleRecte: normal ? {x: nombre(p0.x0), y: nombre(p0.y0), m: nombre(tangent)} : null,
  }, finestra(v, punts, normal)));
}

/* ── 4.2 La recta tangent i la recta normal ── */

function passosPunt(g, v) {
  const normal = v.mode === 'normal', p = v.fixa ? ALTRES[v.fixa] : null;
  const f = p ? null : termesDe(v), d = p ? null : M.derivaTermes(f);
  const x0 = Fraccio.de(v.x0), X = texNombre(x0), neg = x0.signe() < 0;
  const y0 = p ? new Fraccio(...p.fx0) : M.valorTermes(f, x0), mt = p ? new Fraccio(...p.m) : M.valorTermes(d, x0);

  /* 1. Les dades i la fórmula. */
  g.files[FILA.dades] = F.membreEsquerre('L', 'f', 'x') + (p ? p.tex : F.polinomi('p', f)) + '\\qquad ' + K('Xn', 'x_0') + R('Xq', '=') + K('X0', X);
  g.afegeix(`Escriu les dades: la funció $f(x)$ i l'abscissa del punt, $x_0 = ${X}$.`);
  const fDe = a => K('Tf', `f(${a})`, 'pregunta'), derDe = a => K('Td', `f^{\\prime}(${a})`, 'valor');
  const formula = (a, extra = {}) => recta('T', Object.assign({y0: fDe(a), m: normal ? K('Tn', '-') + `\\dfrac{${K('Tu', '1')}}{${derDe(a)}}` : derDe(a), x0: a}, extra));
  g.files[FILA.formula] = formula('x_0');
  g.afegeix(normal
    ? 'La recta normal és perpendicular a la recta tangent. Per tant, el seu pendent és $-\\frac{1}{f\'(x_0)}$, i l\'equació és aquesta. Necessites dos nombres: $f(x_0)$ i $f\'(x_0)$.'
    : 'Aquesta és l\'equació de la recta tangent en el punt d\'abscissa $x_0$. Necessites dos nombres: $f(x_0)$ i $f\'(x_0)$.');
  g.files[FILA.formula] = formula(X, {x0: texEntreParentesis(x0)});
  g.afegeix(`Substitueix $x_0 = ${X}$.`, {cursor: {arrossega: 'X0', fins: 'Tc'}});
  if (neg) {
    g.files[FILA.formula] = formula(X, {x0: texNombre(x0.abs()), sx: '+'});
    g.afegeix(`Simplifica: $x - ${texEntreParentesis(x0)} = x + ${texNombre(x0.abs())}$.`, {cursor: {clic: 'Tt'}});
  }

  /* 2. f(x₀). */
  const Y0 = texNombre(y0), MT = texNombre(mt);
  const tF = {marca: 'pregunta', inici: `Calcula $f(${X})$: substitueix la $x$ per $${X}$ a la funció.`, final: `El primer nombre és $f(${X}) = ${Y0}$.`};
  calcula(g, FILA.valor, F.membreEsquerre('G', 'f', X), 'g', p ? trossosFixos('g', p.valor, y0, tF) : trossosValor('g', f, x0, tF));

  /* 3. f'(x) i f'(x₀). */
  derivada(g, FILA.derivada, v, 'Ara, la derivada, $f\'(x)$.');
  const tD = {marca: 'valor', inici: `Calcula $f'(${X})$: substitueix la $x$ per $${X}$ a la derivada, no a la funció.`,
    final: `El segon nombre és $f'(${X}) = ${MT}$: el pendent de la recta tangent.`};
  calcula(g, FILA.pendent, F.membreEsquerre('H', 'f', X, 1), 'h', p ? trossosFixos('h', p.pendent, mt, tD) : trossosValor('h', d, x0, tD));

  const punt = {x0, y0, m: mt}, P = `$${texPunt(x0, y0)}$`;
  /** L'últim pas: la recta, destacada, i el dibuix. */
  const acaba = (eq, text) => {
    g.files[FILA.grafica] = dibuix(v, [punt], normal ? 'normal' : 'tangent', normal ? mt : null);
    g.classes[FILA.recta] = 'final';
    g.afegeix(`Aquesta és la recta ${normal ? 'normal' : 'tangent'}: $${eq}$. ${text}`);
  };

  /* 4. El pendent de la normal. */
  let porta = 'gV';
  if (normal && mt.esZero()) {                               // tangent horizontal: la normal és vertical, i −1/0 no existeix
    punt.m = null;
    g.files[FILA.recta] = K('RX', 'x') + R('Rq', '=') + K('R0', X);
    g.afegeix(`Compte: el pendent de la recta tangent és $0$, i no pots dividir per $0$. La tangent és horitzontal, i per tant la normal és vertical: passa pel punt ${P}, i la seva equació és $x = ${X}$.`,
      {cursor: {arrossega: 'X0', fins: 'R0'}});
    acaba(`x = ${X}`, `A sota, la gràfica: la normal és perpendicular a la recta tangent (discontínua) en el punt ${P}.`);
    return;
  }
  if (normal) {
    const m = Fraccio.de(-1).quocient(mt), inici = K('Nn', '-') + `\\dfrac{${K('Nu', '1')}}{${K('Nd', `f^{\\prime}(${X})`)}}` + R('Nq', '=');
    const sense = K('Nm', '-') + `\\dfrac{${K('Nv', '1')}}{${K('Nw', MT)}}`;
    const directe = mt.esEnter() && mt.signe() > 0 && !mt.igual(1);   // −1/2 ja és el resultat
    g.files[FILA.normal] = inici + (directe ? K('NM', texGran(m), 'valor') : sense);
    g.afegeix(`Calcula el pendent de la normal, $-\\frac{1}{f'(${X})}$: posa-hi $f'(${X}) = ${MT}$.`, {cursor: {arrossega: 'hV', fins: directe ? 'NM' : 'Nw'}});
    if (!directe) {
      g.files[FILA.normal] = inici + sense + R('Nr', '=') + K('NM', texGran(m), 'valor');
      g.afegeix(`Opera: el pendent de la normal és $${texNombre(m)}$.`);
    }
    punt.m = m;
    porta = 'NM';
  }

  /* 5. L'equació, amb els dos nombres, i la recta. */
  posaValors(g, FILA.equacio, 'E', Object.assign({porta, text: normal
    ? `Escriu l'equació de la normal amb els dos nombres: $f(${X}) = ${Y0}$ i el pendent, $${texNombre(punt.m)}$.`
    : `Escriu l'equació de la recta tangent amb els dos nombres: $f(${X}) = ${Y0}$ i $f'(${X}) = ${MT}$.`}, punt));
  const eq = aillaY(g, FILA.recta, 'R', Object.assign({de: 'E'}, punt));
  acaba(eq, normal ? `A sota, la gràfica: la normal és perpendicular a la recta tangent (discontínua) en el punt ${P}.`
    : (mt.esZero() ? 'És horitzontal, perquè el pendent és $0$. ' : '') + `A sota, la gràfica de la funció $f(x)$ i la recta, que es toquen en el punt ${P}.`);
}

/* ── 4.3 Les rectes tangents d'un pendent donat ── */

function passosPendent(g, v) {
  const f = termesDe(v), d = M.derivaTermes(f), m = Fraccio.de(v.m), M_ = texNombre(m);
  g.files[FILA_M.dades] = F.membreEsquerre('L', 'f', 'x') + F.polinomi('p', f) + '\\qquad ' + K('Xn', 'm') + R('Xq', '=') + K('X0', M_);
  g.afegeix(`Escriu les dades: la funció $f(x)$ i el pendent que ha de tenir la recta tangent, $m = ${M_}$.`);
  derivada(g, FILA_M.derivada, v, 'El pendent de la recta tangent en un punt és la derivada en aquest punt. Per tant, comença per la derivada.');

  // L'equació, primer tal com es planteja (David): f'(x) = m. Es queda a la seva fila; els càlculs, a la de sota.
  g.files[FILA_M.equacio] = F.membreEsquerre('e', 'f', 'x', 1) + K(m.esZero() ? 'ez' : 'ek', M_);
  g.afegeix(`Els punts que busques són les solucions de l'equació $f'(x) = ${M_}$.`, {cursor: {arrossega: 'X0', fins: m.esZero() ? 'ez' : 'ek'}});
  const sol = F.resolEquacio(g, {fila: FILA_M.equacio, treball: FILA_M.treball, P: 'e', termes: d, dreta: m, lila: true, text: 'Substitueix $f\'(x)$ per la seva expressió.',
    final: s => (s.length > 1 ? `Hi ha dos punts: ${s.map(t => `$x = ${texNombre(t.valor)}$`).join(' i ')}.` : `Hi ha un sol punt: $x = ${texNombre(s[0].valor)}$.`)});
  if (!sol.length) {
    g.files[FILA_M.formula] = F.filaText(`Cap punt de la gràfica té una recta tangent de pendent $${M_}$.`);
    g.classes[FILA_M.formula] = 'final';
    g.afegeix(`L'equació no té solucions. Per tant, no hi ha cap recta tangent de pendent $${M_}$.`);
    return;
  }

  g.files[FILA_M.formula] = recta('T', {y0: K('Tf', 'f(x_0)', 'pregunta'), m: K('Td', M_, 'valor'), x0: 'x_0'});
  g.afegeix(`La recta tangent en el punt d'abscissa $x_0$ té pendent $${M_}$, i la seva equació és aquesta. Només et falta $f(x_0)$.`, {cursor: {arrossega: 'X0', fins: 'Td'}});
  const punts = sol.map((s, i) => {
    const files = FILA_M.punts[i], x0 = s.valor, X = texNombre(x0), y0 = M.valorTermes(f, x0), P = 'g' + i;
    const quin = sol.length > 1 ? (i ? 'Ara, el segon punt' : 'Comença pel primer punt') + `, $x_0 = ${X}$. Calcula` : 'Calcula';
    calcula(g, files.valor, F.membreEsquerre('G' + i, 'f', X), P, trossosValor(P, f, x0,
      {marca: 'pregunta', inici: `${quin} $f(${X})$: substitueix la $x$ per $${X}$ a la funció.`, final: `El nombre que faltava és $f(${X}) = ${texNombre(y0)}$.`}));
    posaValors(g, files.equacio, 'E' + i, {x0, y0, m, porta: P + 'V', text: `Escriu l'equació, amb $f(${X}) = ${texNombre(y0)}$ i $x_0 = ${X}$.`});
    const eq = aillaY(g, files.recta, 'R' + i, {x0, y0, m, de: 'E' + i});
    g.classes[files.recta] = 'final';
    return {x0, y0, m, eq};
  });
  g.files[FILA_M.grafica] = dibuix(v, punts, 'tangent');
  g.afegeix((punts.length > 1 ? `Aquestes són les dues rectes tangents de pendent $${M_}$: ${punts.map(p => `$${p.eq}$`).join(' i ')}. Són paral·leles, perquè tenen el mateix pendent.`
    : `Aquesta és la recta tangent de pendent $${M_}$: $${punts[0].eq}$.`) + ' A sota, la gràfica.');
}

function passos(v) {
  const g = F.guio(FILES);
  if (v.mode === 'pendent') passosPendent(g, v);
  else passosPunt(g, v);
  return g.passos;
}


/* ── 5. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.RectaTangent = Object.freeze({
  titol: 'Recta tangent',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia la recta, la funció i el punt',
  notaEditor: `Els coeficients van de −${MAX_COEF} a ${MAX_COEF}; el punt, de −${MAX_PUNT} a ${MAX_PUNT}; i el pendent, de −${MAX_PENDENT} a ${MAX_PENDENT}. Les funcions que no són polinomis són fixes.`,
  editorOcult: v => Boolean(v.fixa),                         // una funció fixa no té cap coeficient per canviar
  modes: {id: 'mode', nom: 'Quina recta?', opcions: [
    {valor: 'tangent', nom: 'Recta tangent', dades: 'punt'},
    {valor: 'normal', nom: 'Recta normal', dades: 'punt'},
    {valor: 'pendent', nom: 'Tangent amb un pendent donat'},
  ]},
  editor: [
    Dd.campsFuncio(MAX_COEF),
    {etiqueta: 'x_0 =', camps: [Dd.camp('x0', '', 'punt x zero', MAX_PUNT, 'negatiu', false)], modes: ['tangent', 'normal']},
    {etiqueta: 'm =', camps: [Dd.camp('m', '', 'pendent m', MAX_PENDENT, 'negatiu', false)], modes: ['pendent']},
  ],
  FILA, FILA_M, ALTRES,
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
