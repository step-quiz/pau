/* ═══════════════════════════════════════════════════════════════════
   dades.js — Dades comunes dels procediments d'Anàlisi
   ───────────────────────────────────────────────────────────────────
   Mòdul pur: no toca la pàgina (DOM). Depèn de mates.js. Exporta
   «Dades»: la funció f(x) = a3·x³ + a2·x² + a1·x + a0 amb coeficients
   enters, tal com la fan servir els procediments:
     termesDe(v)                 termes no nuls de f, de més a menys grau
     termesAmb(v, prefix, grau)  el mateix per a uns altres camps (p. ex. p3…p0)
     campsFuncio(max)            fila «f(x) =» de l'editor de fletxes
     campsPolinomi(…)            una fila de coeficients qualsevol
     llegeixQuocient(text)       «(x^2+3)/(x-1)» → {P, Q} (coeficients), o null
     llegeixQuocientA(text, v, …) el mateix, cap als camps p3…p0 i q2…q0 (adreça)
     textQuocient(v), texQuocient(v)  P/Q per a l'adreça i en TeX
     validaFuncio(v, max)        error (text per a l'alumne) o null
     llegeixFuncio(text, v, g)   llegeix «f» de l'adreça dins de v
     textFuncio(v)               «f» per a l'adreça: «x^3-3x^2+1»
     reglesDerivada(llista)      com es deriva cada tipus de terme (text)
     llistaIntervals(l)          els intervals de creixement o de concavitat, units amb «i» (mai amb ∪)
     textEntreZero(n, d)         per què un límit lateral és infinit (els signes del numerador i del denominador)
     article(v)                  «l'» o «el» davant d'un nombre
     deArrels(arrels, k, prefix) els coeficients de k·(x − r₁)·(x − r₂)…, per a «Un altre exemple»
     atzarFuncio(s, grau, max)   els coeficients d'un polinomi a l'atzar, amb el sorteig «s» de motor.js
     atzarExtrems(s, prefix)     els d'un polinomi de grau 2 o 3 amb extrems relatius en punts enters
   Els valors són {a3, a2, a1, a0, …}.
   I, per als procediments de problemes fixos (sense editor):
     problemesFixos(llista)      adreça «?p=<id>», exemples i textos comuns
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;

const COEFS = ['a0', 'a1', 'a2', 'a3'];        // índex = grau

/** Termes no nuls del polinomi de coeficients v[prefix + n], n = grau…0, de més a menys grau. */
const termesAmb = (v, prefix, grau) => M.termes(Array.from({length: grau + 1}, (_, n) => v[prefix + n]));
/** Termes no nuls de f, de més a menys grau. */
const termesDe = v => termesAmb(v, 'a', 3);

/** Camp de l'editor de fletxes (vegeu README.md). */
const camp = (id, sufix, nom, max, signe, atenua0) => ({id, sufix, nom, min: -max, max, signe, atenua0});

const NOMS = ['terme independent', 'coeficient de x', 'coeficient de x al quadrat', 'coeficient de x al cub'];
const SUFIXOS = ['', 'x', 'x^2', 'x^3'];

/**
 * Fila de l'editor amb els coeficients v[prefix + n], n = grau…0.
 * «de» s'afegeix al nom de cada camp (p. ex. «del numerador»).
 */
function campsPolinomi(etiqueta, prefix, grau, max, de = '') {
  const camps = [];
  for (let n = grau; n >= 0; n--) {
    camps.push(camp(prefix + n, SUFIXOS[n], NOMS[n] + (de ? ' ' + de : ''), max, n === grau ? 'negatiu' : 'sempre', true));
  }
  return {etiqueta, camps};
}

/** Fila «f(x) = □x³ □x² □x □» de l'editor. */
const campsFuncio = max => campsPolinomi('f(x) =', 'a', 3, max);

/* ── «Un altre exemple» (motor.js): dades a l'atzar ──
   s és el sorteig: s.enter(a, b), un enter de a a b; s.tria(llista), un element de la llista. */

/** Els camps prefix + n (n = 0…grau) del polinomi k·(x − r₁)·(x − r₂)… */
function deArrels(arrels, k = 1, prefix = 'a', grau = 3) {
  const p = arrels.reduce((q, r) => [...q, 0].map((_, n) => (n ? q[n - 1] : 0) - r * (n < q.length ? q[n] : 0)), [k]);
  return Object.fromEntries(Array.from({length: grau + 1}, (_, n) => [prefix + n, p[n] || 0]));
}

/** Els camps a3…a0 d'un polinomi de grau «grau»: el primer coeficient és 1 o −1, i els altres, de −max a max. */
function atzarFuncio(s, grau, max = 5) {
  const v = {a3: 0, a2: 0, a1: 0, a0: 0};
  for (let n = 0; n < grau; n++) v['a' + n] = s.enter(-max, max);
  v['a' + grau] = s.tria([1, 1, -1]);
  return v;
}

/** Els camps d'un polinomi de grau 3 o 2 amb els extrems relatius en punts enters: la derivada té les arrels que toca. */
function atzarExtrems(s, prefix = 'a') {
  const k = s.tria([1, 1, -1]), independent = s.enter(-5, 5);
  if (s.enter(0, 3) === 0) return {[prefix + 3]: 0, [prefix + 2]: k, [prefix + 1]: -2 * k * s.tria([-3, -2, -1, 1, 2, 3]), [prefix + 0]: independent};
  const [p, q] = s.tria([[-3, 1], [-2, 0], [-1, 1], [0, 2], [-1, 3]]);            // 3k·(x − p)·(x − q) = f'(x)
  return {[prefix + 3]: k, [prefix + 2]: -3 * k * (p + q) / 2 || 0, [prefix + 1]: 3 * k * p * q || 0, [prefix + 0]: independent};
}

/** Text d'error si els coeficients no són vàlids; si ho són, null. */
function validaFuncio(v, max) {
  if (!COEFS.every(id => Number.isInteger(v[id]) && Math.abs(v[id]) <= max)) return `Els coeficients han de ser enters entre −${max} i ${max}.`;
  if (!v.a3 && !v.a2 && !v.a1) return 'La funció ha de dependre de x: posa algun coeficient de x diferent de 0.';
  return null;
}

/**
 * Llegeix la funció de l'adreça («2x^2-3x+1», «x(x-5)»…) i en posa els
 * coeficients a v. Torna un text d'error o null. Pot llançar
 * Mates.ErrorLectura si el text no és una expressió.
 */
function llegeixFuncio(text, v, maxGrau) {
  const coefs = M.polinomi(M.llegeix(text));
  if (!coefs) return `La funció de l'adreça, «${text}», no és un polinomi. De moment, aquest procediment només treballa amb polinomis.`;
  if (coefs.length - 1 > maxGrau) return `La funció de l'adreça, «${text}», és de grau ${coefs.length - 1}. De moment, el grau màxim és ${maxGrau}.`;
  if (!coefs.every(c => c.esEnter())) return `La funció de l'adreça, «${text}», té coeficients que no són enters.`;
  COEFS.forEach((id, n) => { v[id] = coefs[n] ? coefs[n].num : 0; });
  return null;
}

/**
 * Llegeix un polinomi o un quocient de polinomis: «x^3-1», «1/x»,
 * «(x^2+3)/(x-1)». Torna {P, Q}, coeficients Fraccio de grau 0 cap amunt
 * (Q = [1] si és un polinomi), o null. Pot llançar Mates.ErrorLectura.
 */
function llegeixQuocient(text) {
  const arbre = M.llegeix(text);
  const p = M.polinomi(arbre);
  if (p) return {P: p, Q: [M.Fraccio.de(1)]};
  if (arbre.tipus !== 'quocient') return null;
  const P = M.polinomi(arbre.a), Q = M.polinomi(arbre.b);
  return P && Q && Q.length ? {P, Q} : null;
}

/**
 * Llegeix la funció P/Q de l'adreça cap als camps p0…p<maxP> i q0…q<maxQ>
 * de v. Torna un text d'error o null.
 */
function llegeixQuocientA(text, v, maxP = 3, maxQ = 2) {
  let q;
  try {
    q = llegeixQuocient(text);
  } catch (e) {
    if (e instanceof M.ErrorLectura) return `No entenc l'adreça: ${e.message}`;
    throw e;
  }
  if (!q) {
    return `La funció de l'adreça, «${text}», no és un polinomi ni un quocient de polinomis. `
      + 'Escriu el numerador i el denominador entre parèntesis, per exemple (x^2+3)/(x-1).';
  }
  if (!q.P.concat(q.Q).every(c => c.esEnter())) return `La funció de l'adreça, «${text}», té coeficients que no són enters.`;
  if (q.P.length > maxP + 1 || q.Q.length > maxQ + 1) {
    return `La funció de l'adreça, «${text}», té un grau massa alt: el numerador pot ser de grau ${maxP} com a màxim, i el denominador, de grau ${maxQ}.`;
  }
  for (let n = 0; n <= maxP; n++) v['p' + n] = q.P[n] ? q.P[n].num : 0;
  for (let n = 0; n <= maxQ; n++) v['q' + n] = q.Q[n] ? q.Q[n].num : 0;
  return null;
}

/** Termes del numerador i del denominador (camps p3…p0 i q2…q0). */
const termesNumerador = v => termesAmb(v, 'p', 3);
const termesDenominador = v => termesAmb(v, 'q', 2);
const esPolinomiQ = v => !v.q2 && !v.q1 && v.q0 === 1;

/** «x^3-1», «1/x», «2x/(x+1)», «(x^2+3)/(x-1)»: els parèntesis, només si calen. */
function textQuocient(v) {
  const P = termesNumerador(v), Q = termesDenominador(v);
  if (esPolinomiQ(v)) return M.textPolinomi(P);
  const num = P.length > 1 ? `(${M.textPolinomi(P)})` : M.textPolinomi(P);
  const den = Q.length > 1 || !M.Fraccio.de(Q[0].c).igual(1) ? `(${M.textPolinomi(Q)})` : M.textPolinomi(Q);
  return `${num}/${den}`;
}
/** P/Q en TeX: \dfrac{P}{Q}, o el polinomi P si Q = 1. */
const texQuocient = v => (esPolinomiQ(v) ? M.texPolinomi(termesNumerador(v)) : `\\dfrac{${M.texPolinomi(termesNumerador(v))}}{${M.texPolinomi(termesDenominador(v))}}`);

/** La funció per a l'adreça. */
const textFuncio = v => M.textPolinomi(termesDe(v));

/** Com es deriva cada tipus de terme de la llista. */
function reglesDerivada(llista) {
  const r = [];
  if (llista.some(t => t.n >= 2)) r.push('L\'exponent baixa multiplicant i es redueix en $1$.');
  const lineal = llista.find(t => t.n === 1);
  if (lineal) r.push(`$${M.texPolinomi([lineal])}$ passa a $${M.texNombre(lineal.c)}$.`);
  if (llista.some(t => t.n === 0)) r.push('La constant desapareix.');
  return r.join(' ');
}

/**
 * Els intervals on una funció creix (o decreix, o té la mateixa concavitat), a partir de la llista de TeX, «(a,\\ b)». Mai amb ∪
 * (David, 27/12/2026): la funció pot créixer a cada interval i no a la unió. Per exemple, 1/x decreix a (−∞, 0) i a (0, +∞), però
 * f(−1) < f(1). Torna null si no n'hi ha cap; si no:
 *   tex    per a la pissarra: «(−∞, 0) i (0, +∞)»
 *   text   per a les frases, darrere d'un verb: «a $(−∞, 0)$ i a $(0, +∞)$»
 */
function llistaIntervals(l) {
  if (!l.length) return null;
  const junta = (t, coma, i) => (t.length > 1 ? t.slice(0, -1).join(coma) + i + t[t.length - 1] : t[0]);
  return Object.freeze({tex: junta(l, ',\\ \\ ', '\\text{ i }'), text: junta(l.map(t => `a $${t}$`), ', ', ' i ')});
}

/**
 * Per què un límit lateral és infinit (asímptotes i gràfica): els signes (1 o −1) del numerador i del denominador, que tendeix a 0.
 * Mai «un nombre molt petit i negatiu» (David, 27/12/2026): per a molts alumnes és −1.000.000.
 */
function textEntreZero(signeNum, signeDen) {
  const paraula = s => (s < 0 ? 'negatiu' : 'positiu'), lim = signeNum * signeDen;
  return `Un nombre ${paraula(signeNum)} dividit per un nombre ${paraula(signeDen)} molt proper a $0$ dona un nombre ${paraula(lim)}`
    + `${lim < 0 ? ', amb un valor absolut' : ''} tan gran com vulguis.`;
}

/** Article davant d'un nombre: «l'1», «l'11», «el 3», «el −2». */
const article = v => (M.Fraccio.de(v).igual(1) || M.Fraccio.de(v).igual(11) ? "l'" : 'el ');

/**
 * Peces comunes d'un procediment de problemes fixos, sense editor: cada
 * problema té un id (per a l'adreça, «?p=<id>») i un nom (per al botó).
 * L'enunciat no va a sobre de la pissarra: hi va a dins, com a fila de text.
 * Torna {perId, perDefecte, exemples, valida, llegeixAdreca, escriuAdreca,
 * enunciat, resum, nomExemple}.
 */
function problemesFixos(llista) {
  const perId = id => llista.find(p => p.id === id);
  const perDefecte = Object.freeze({p: llista[0].id});
  return Object.freeze({
    perId,
    perDefecte,
    exemples: Object.freeze(llista.map(p => Object.freeze({p: p.id}))),
    valida: v => (perId(v.p) ? null : 'Aquest problema no existeix.'),
    llegeixAdreca: a => {
      if (a.p === undefined) return {valors: Object.assign({}, perDefecte)};
      return perId(a.p) ? {valors: {p: a.p}}
        : {error: `L'adreça demana el problema «${a.p}», que no existeix. Els problemes són: ${llista.map(q => q.id).join(', ')}.`};
    },
    escriuAdreca: v => ({p: v.p}),
    enunciat: () => '',
    resum: v => `\\text{${perId(v.p).nom.replace(/·/g, '}\\mathord{\\cdotp}\\text{')}}`,   // «paral·lel»: KaTeX no té «·» dins de \text{}
    nomExemple: v => perId(v.p).nom,
  });
}

arrel.Dades = Object.freeze({
  COEFS, termesDe, termesAmb, camp, campsFuncio, campsPolinomi, validaFuncio, llegeixFuncio, llegeixQuocient,
  llegeixQuocientA, textQuocient, texQuocient,
  textFuncio, reglesDerivada, llistaIntervals, textEntreZero, article, problemesFixos,
  deArrels, atzarFuncio, atzarExtrems,
});

})(globalThis);
