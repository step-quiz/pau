/* ═══════════════════════════════════════════════════════════════════
   ruffini.js — Procediment: factoritzar un polinomi amb la regla de
   Ruffini (les arrels enteres, una per una, fins al final)
   ───────────────────────────────────────────────────────────────────
   Disseny del David (02/12/2026, revisió «Pissarra B1 · Regla de
   Ruffini» del repositori step-quiz/operacions, decisió 55 d'allà): la
   pàgina viu aquí, a la PAU, i el portal de «Resolució pas a pas» de
   Step Quiz i l'activitat ruffini.html hi enllacen.
   Dades: p(x), un polinomi de grau 3 o 4 amb coeficients enters (el
   terme independent, de −20 a 20 i diferent de 0; els altres, de −9 a 9)
   i totes les arrels enteres (es pot factoritzar del tot per Ruffini).
   Adreça: ruffini.html?p=x^3-7x+6

   Pissarra (sis files, cap de buida entre dues d'escrites):
     fila 0  p(x) = …   (claus L… el nom, P… el polinomi)
     fila 1  «Candidats: ±1, ±2, …» (els divisors del terme independent
             del polinomi que es divideix ara; clau C)
     fila 2  els candidats descartats: «x = −1:  residu 12 ≠ 0», un per
             línia (claus Dv<i>, Dr<i>)
     fila 3  la taula de Ruffini, apilada com a l'activitat: la fila de
             baix d'una divisió és la de dalt de la següent. Claus: Ta<j>
             els coeficients de p; T<k>x l'arrel de la divisió k; T<k>m<j>
             la fila del mig; T<k>b<j> la de baix (l'última, el residu)
     fila 4  les arrels trobades: «x = 2, x = 1, …» (claus A<k>, en lila)
     fila 5  p(x) = (x − 2) · (…): els factors trobats i el quocient;
             al final, la factorització (classe final)
   Mètode (aprovat pel David): els candidats es proven per ordre (1, −1,
   2, −2, …); el primer que falla es fa sencer a la taula (residu ≠ 0) i
   després s'esborra i s'apunta a la fila 2; els altres que fallen, una
   línia cadascun. Un candidat descartat no es torna a provar en el
   quocient. Ruffini fins al final (també el factor de grau 1); quan el
   quocient és de grau 2, el text diu que també es podria acabar amb la
   fórmula de l'equació de segon grau. Cap detall a demanda (Batxillerat).
   Totes les línies que es veuen són certes: ho comprova
   proves/comprova.js (secció «regla de Ruffini»).
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {clau: K, op: O, rel: R} = F;
const {texNombre, texEntreParentesis} = M;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX_COEF = 9;
const MAX_TERME = 20;
const COEFS = ['a0', 'a1', 'a2', 'a3', 'a4'];          // índex = grau

const PER_DEFECTE = Object.freeze({a4: 0, a3: 1, a2: 0, a1: -7, a0: 6});

// Els tres nivells de l'activitat ruffini.html (grau 3 mònic, grau 4 mònic, no mònic), amb termes que falten i arrels dobles.
const EXEMPLES = Object.freeze([
  PER_DEFECTE,                                   // x³ − 7x + 6 = (x − 1)(x − 2)(x + 3): sense x², 1 és arrel a la primera
  {a4: 0, a3: 1, a2: -2, a1: -5, a0: 6},         // (x − 1)(x + 2)(x − 3)
  {a4: 0, a3: 1, a2: 4, a1: 1, a0: -6},          // (x − 1)(x + 2)(x + 3)
  {a4: 0, a3: 1, a2: 3, a1: -4, a0: -12},        // (x − 2)(x + 2)(x + 3): 1 i −1 fallen
  {a4: 1, a3: 0, a2: -5, a1: 0, a0: 4},          // x⁴ − 5x² + 4 = (x − 1)(x + 1)(x − 2)(x + 2)
  {a4: 1, a3: -1, a2: -7, a1: 1, a0: 6},         // (x + 1)(x − 1)(x + 2)(x − 3)
  {a4: 1, a3: 1, a2: -3, a1: -5, a0: -2},        // (x + 1)³(x − 2): arrel triple
  {a4: 0, a3: 2, a2: 4, a1: -2, a0: -4},         // 2(x − 1)(x + 1)(x + 2): no mònic
  {a4: 0, a3: -2, a2: 2, a1: 8, a0: -8},         // −2(x − 1)(x − 2)(x + 2): coeficient principal negatiu
  {a4: 2, a3: -2, a2: -6, a1: 2, a0: 4},         // 2(x − 1)(x + 1)²(x − 2): no mònic de grau 4, arrel doble
].map(e => Object.freeze(e)));

/** Coeficients de més a menys grau (enters, sense el 0 del davant si és de grau 3). */
function coeficients(v) {
  const c = [v.a4, v.a3, v.a2, v.a1, v.a0];
  while (c.length > 1 && c[0] === 0) c.shift();
  return c;
}
const valor = (q, x) => q.reduce((s, c) => s * x + c, 0);

/** Divisors positius de n (n ≠ 0). */
const divisors = n => Array.from({length: Math.abs(n)}, (_, i) => i + 1).filter(d => n % d === 0);
/** Els candidats a arrel entera de q, per ordre: 1, −1, 2, −2, … */
const candidats = q => divisors(q[q.length - 1]).flatMap(d => [d, -d]);

/** La divisió de Ruffini de q (de més a menys grau) entre (x − r): {mig, baix}; l'últim de baix és el residu. */
function divideix(q, r) {
  const baix = [q[0]], mig = [null];
  for (let i = 1; i < q.length; i++) {
    mig.push(baix[i - 1] * r);
    baix.push(q[i] + mig[i]);
  }
  return {mig, baix};
}

/** Les arrels enteres de q amb multiplicitat (per ordre de trobada), o null si no es pot factoritzar del tot. */
function arrelsEnteres(q) {
  const arrels = [];
  while (q.length > 1) {
    if (q[q.length - 1] === 0) return null;
    const r = candidats(q).find(c => valor(q, c) === 0);
    if (r === undefined) return null;
    arrels.push(r);
    q = divideix(q, r).baix.slice(0, -1);
  }
  return arrels;
}

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  if (!COEFS.every(id => Number.isInteger(v[id]))) return 'Els coeficients han de ser nombres enters.';
  if (Math.abs(v.a0) > MAX_TERME || COEFS.slice(1).some(id => Math.abs(v[id]) > MAX_COEF)) {
    return `El terme independent ha de ser un enter de −${MAX_TERME} a ${MAX_TERME}; els altres coeficients, de −${MAX_COEF} a ${MAX_COEF}.`;
  }
  if (!v.a4 && !v.a3) return 'El polinomi ha de ser de grau 3 o 4: posa un coeficient de $x^3$ o de $x^4$ diferent de 0.';
  if (!v.a0) return 'El terme independent és 0: primer es treu factor comú $x$. Aquí, posa un terme independent diferent de 0.';
  if (!arrelsEnteres(coeficients(v))) return 'Aquest polinomi no té totes les arrels enteres: amb la regla de Ruffini no es pot factoritzar del tot. Prova un altre polinomi.';
  return null;
}


/** «Un altre exemple»: tres o quatre arrels enteres, i el coeficient principal, gairebé sempre, 1. */
function atzar(s) {
  const arrels = Array.from({length: s.enter(3, 4)}, () => s.tria([-3, -2, -1, 1, 2, 3]));
  return Dd.deArrels(arrels, s.tria([1, 1, 1, 2, -1]), 'a', 4);
}


/* ── 2. ADREÇA ─────────────────────────────────────────────────────── */

/** Llegeix {p: '…'} de l'adreça. Torna {valors} o {error}. */
function llegeixAdreca(p) {
  const v = Object.assign({}, PER_DEFECTE);
  if (p.p !== undefined) {
    let coefs;
    try {
      coefs = M.polinomi(M.llegeix(p.p));
    } catch (e) {
      if (e instanceof M.ErrorLectura) return {error: `No entenc l'adreça: ${e.message}`};
      throw e;
    }
    if (!coefs) return {error: `El polinomi de l'adreça, «${p.p}», no és un polinomi en x.`};
    if (coefs.length - 1 > 4) return {error: `El polinomi de l'adreça, «${p.p}», és de grau ${coefs.length - 1}: el grau màxim és 4.`};
    if (!coefs.every(c => c.esEnter())) return {error: `El polinomi de l'adreça, «${p.p}», té coeficients que no són enters.`};
    COEFS.forEach((id, n) => { v[id] = coefs[n] ? coefs[n].num : 0; });
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}

/** Paràmetres de l'adreça per a uns valors. */
const escriuAdreca = v => ({p: M.textPolinomi(M.termes(coeficients(v).slice().reverse()))});


/* ── 3. TEXTOS ─────────────────────────────────────────────────────── */

const termesDe = q => M.termes(q.slice().reverse());
const texP = q => M.texPolinomi(termesDe(q));

const enunciat = v => `Factoritza el polinomi $p(x) = ${texP(coeficients(v))}$ amb la regla de Ruffini.`;
const resum = v => `p(x) = ${texP(coeficients(v))}`;

/** «x − 2», «x + 3». */
const texFactor = r => (r > 0 ? `x - ${r}` : `x + ${-r}`);
const NOMS_GRAU = ['', 'x', 'x^2', 'x^3', 'x^4'];


/* ── 4. PASSOS ─────────────────────────────────────────────────────── */

const FILA = Object.freeze({polinomi: 0, candidats: 1, descartats: 2, taula: 3, arrels: 4, factors: 5});

function passos(v) {
  const p = coeficients(v);
  const n = p.length;                                  // columnes de coeficients
  const g = F.guio(6);

  /* La taula: blocs {r, mig, baix, fins, marca}; el primer porta els coeficients de p a dalt. */
  const blocs = [];
  const cel = (k, x, marca) => K(k, texNombre(x), marca);
  function taula() {
    if (!blocs.length) return '';
    const linies = [`& ${p.map((c, j) => cel(`Ta${j}`, c)).join(' & ')}`];
    blocs.forEach((b, k) => {
      const buits = Array(n).fill('');
      const mig = buits.slice(), baix = buits.slice();
      for (let j = 0; j < b.baix.length; j++) {
        if (j > b.fins) continue;
        if (j > 0) mig[j] = cel(`T${k}m${j}`, b.mig[j]);
        const marca = j === b.baix.length - 1 && b.marcaResidu ? b.marcaResidu : (b.marcaQuocient && j < b.baix.length - 1 ? 'tria' : '');
        baix[j] = cel(`T${k}b${j}`, b.baix[j], marca);
      }
      // El residu d'una divisió anterior es queda a la seva columna, a la fila de baix d'aquella divisió.
      linies.push(`${K(`T${k}x`, texNombre(b.r))} & ${mig.join(' & ')} \\\\ \\hline`);
      linies.push(`& ${baix.join(' & ')}`);
    });
    return `\\begin{array}{r|${'r'.repeat(n)}} ${linies.join(' \\\\ ').replace(/\\\\ \\hline \\\\/g, '\\\\ \\hline')} \\end{array}`;
  }
  const posaTaula = () => { g.files[FILA.taula] = taula(); };

  /* La fila dels descartats. */
  const descartats = [];                               // TeX de cada línia
  const posaDescartats = () => {
    g.files[FILA.descartats] = descartats.length > 1 ? `\\begin{array}{l} ${descartats.join(' \\\\ ')} \\end{array}` : (descartats[0] || '');
  };
  // Claus Dv<k>n<i> i Dr<k>n<i>: la línia i de la divisió k (a cada divisió nova, la fila es buida).
  const liniaDescartat = (k, c, residu) => K(`Dv${k}n${descartats.length}`, `x = ${texNombre(c)}`) + ':\\quad \\text{residu } '
    + K(`Dr${k}n${descartats.length}`, texNombre(residu)) + ' \\neq 0';

  /* Les arrels i els factors. */
  const arrels = [];
  const posaArrels = () => {
    g.files[FILA.arrels] = arrels.map((r, k) => K(`A${k}`, `x = ${texNombre(r)}`, 'solucio')).join(',\\quad ');
  };
  const nomP = F.membreEsquerre('F', 'p', 'x');
  const posaFactors = quocient => {
    const factors = arrels.map((r, k) => `(${K(`Fx${k}`, texFactor(r))})`);
    if (quocient.length > 1) factors.push(`(${K('Fk', texP(quocient))})`);
    else factors.push(K('Fk', texNombre(quocient[0])));
    g.files[FILA.factors] = nomP + factors.join(' \\cdot ');
  };

  /* 1. El polinomi. */
  g.files[FILA.polinomi] = F.membreEsquerre('L', 'p', 'x') + F.polinomi('P', termesDe(p));
  g.afegeix('Per factoritzar el polinomi amb la regla de Ruffini, busca\'n les arrels enteres una per una: cada arrel $a$ dona un factor $(x - a)$.');

  let q = p.slice();                                   // el polinomi que es divideix ara
  const fallats = new Set();
  let fallSencer = false;                              // ja s'ha fet sencer un intent fallit
  let k = 0;                                           // divisió (bloc) actual
  const llistaCandidats = cs => `\\text{Candidats: }\\ ${[...new Set(cs.map(Math.abs))].map(d => {
    const signes = [d, -d].filter(c => cs.includes(c));
    return signes.length === 2 ? `\\pm ${d}` : texNombre(signes[0]);
  }).join(',\\ ')}`;

  while (q.length > 1) {
    const trobades = arrels.length;
    const terme = q[q.length - 1];
    const cs = candidats(q).filter(c => !fallats.has(c));
    const exclosos = candidats(q).filter(c => fallats.has(c));
    g.files[FILA.candidats] = K('C', llistaCandidats(cs));
    descartats.length = 0;                             // els descartats eren d'un altre polinomi: el text els recorda
    posaDescartats();
    const divs = divisors(terme).map(d => `$\\pm ${d}$`).join(', ');
    if (k === 0) {
      g.afegeix(`Les arrels enteres són divisors del terme independent, $${texNombre(terme)}$: ${divs}.`);
    } else {
      g.afegeix(`Ara busca les arrels del quocient, $${texP(q)}$: són divisors del seu terme independent, $${texNombre(terme)}$ (${divs}).`
        + (!exclosos.length ? '' : exclosos.length > 1
          ? ` Els candidats ${exclosos.slice(0, -1).map(c => `$${texNombre(c)}$`).join(', ')} i $${texNombre(exclosos[exclosos.length - 1])}$ ja els has descartats: si no eren arrels del polinomi anterior, tampoc no ho són del quocient.`
          : ` El candidat $${texNombre(exclosos[0])}$ ja l'has descartat: si no era arrel del polinomi anterior, tampoc no ho és del quocient.`));
    }

    for (const c of cs) {
      const {mig, baix} = divideix(q, c);
      const residu = baix[baix.length - 1];
      if (residu !== 0 && fallSencer) {
        /* Un altre candidat que falla: una línia. */
        descartats.push(liniaDescartat(k, c, residu));
        posaDescartats();
        fallats.add(c);
        g.afegeix(`Prova $x = ${texNombre(c)}$: el residu és $${texNombre(residu)}$, i per tant no és una arrel.`);
        continue;
      }
      /* La divisió sencera a la taula, columna per columna. */
      const b = {r: c, mig, baix, fins: -1, marcaResidu: '', marcaQuocient: false};
      blocs.push(b);
      posaTaula();
      const falta = q.map((x, j) => (x === 0 ? NOMS_GRAU[q.length - 1 - j] : null)).filter(Boolean);
      if (k === 0 && blocs.length === 1) {
        g.afegeix(`Prova $x = ${texNombre(c)}$ amb la regla de Ruffini: a dalt, els coeficients`
          + (falta.length ? ` (${falta.length > 1 ? 'els termes' : 'el terme'} en ${falta.map(t => `$${t}$`).join(' i ')} no hi ${falta.length > 1 ? 'són' : 'és'}: hi va un $0$)` : '')
          + `; a l'esquerra, $${texNombre(c)}$.`);
      } else {
        g.afegeix(`Prova $x = ${texNombre(c)}$: divideix ${k === 0 ? 'el polinomi' : 'el quocient'} per $(${texFactor(c)})$ amb la regla de Ruffini.`);
      }
      b.fins = 0;
      posaTaula();
      g.afegeix('Baixa el primer coeficient.');
      for (let j = 1; j < q.length; j++) {
        b.fins = j;
        const ultim = j === q.length - 1;
        if (ultim) b.marcaResidu = residu === 0 ? 'mes' : 'menys';
        posaTaula();
        g.afegeix(`Multiplica per $${texNombre(c)}$ i suma: $${texNombre(baix[j - 1])} \\cdot ${texEntreParentesis(c)} = ${texNombre(mig[j])}$, `
          + `$${texNombre(q[j])} + ${texEntreParentesis(mig[j])} = ${texNombre(baix[j])}$.`
          + (!ultim ? '' : residu === 0 ? ` El residu és $0$: $x = ${texNombre(c)}$ és una arrel, i $(${texFactor(c)})$ és un factor.`
            : ` El residu és $${texNombre(residu)}$, no $0$: $x = ${texNombre(c)}$ no és una arrel.`));
      }
      if (residu !== 0) {
        /* El primer intent fallit: s'esborra de la taula i s'apunta (el residu hi vola). */
        blocs.pop();
        posaTaula();
        const i = descartats.length;
        descartats.push(liniaDescartat(k, c, residu));
        posaDescartats();
        fallats.add(c);
        fallSencer = true;
        // El residu i l'arrel volen de la taula a la línia (les claus de la taula queden lliures per a la divisió següent).
        g.afegeix('Esborra aquesta divisió i apunta el resultat: prova el candidat següent.',
          {reanomena: {[`Dr${k}n${i}`]: `T${k}b${q.length - 1}`, [`Dv${k}n${i}`]: `T${k}x`}});
        continue;
      }
      /* Una arrel: el quocient, amb els nombres de baix. */
      b.marcaResidu = '';
      b.marcaQuocient = true;
      arrels.push(c);
      posaTaula();
      posaArrels();
      const quocient = baix.slice(0, -1);
      posaFactors(quocient);
      const grau = quocient.length - 1;
      g.afegeix(grau >= 1
        ? `Els nombres de baix (menys el residu) són els coeficients del quocient: $${texP(q)} = (${texFactor(c)}) \\cdot (${texP(quocient)})$.`
          + (grau === 2 ? ' El quocient és de segon grau: també el podries acabar amb la fórmula de l\'equació de segon grau. Aquí continua amb Ruffini fins al final.' : '')
        : `El quocient és el nombre $${texNombre(quocient[0])}$: ja no queda cap arrel per buscar.`);
      b.marcaQuocient = false;
      posaTaula();
      q = quocient;
      k++;
      break;
    }
    if (arrels.length === trobades) throw new Error('Ruffini.passos: cap candidat no és arrel (valida ho havia d\'evitar)');
  }

  /* Les arrels, amb la multiplicitat, i la factorització. */
  const diferents = [...new Set(arrels)];
  const vegades = r => arrels.filter(s => s === r).length;
  const NOM_MULT = ['', '', 'doble', 'triple', 'quàdruple'];
  g.files[FILA.arrels] = diferents.map((r, i) => K(`A${arrels.indexOf(r)}`, `x = ${texNombre(r)}`, 'solucio')
    + (vegades(r) > 1 ? K(`Am${i}`, `\\ \\text{(${NOM_MULT[vegades(r)]})}`) : '')).join(',\\quad ');
  const llista = diferents.map(r => `$x = ${texNombre(r)}$` + (vegades(r) > 1 ? ` (${NOM_MULT[vegades(r)]})` : ''));
  g.afegeix(`Les arrels de $p(x)$ són ${llista.length > 1 ? llista.slice(0, -1).join(', ') + ' i ' + llista[llista.length - 1] : llista[0]}.`);
  const lead = p[0];
  const factors = diferents.map((r, i) => `(${K(`Fx${arrels.indexOf(r)}`, texFactor(r))})` + (vegades(r) > 1 ? `^{${K(`Fe${i}`, vegades(r))}}` : ''));
  g.files[FILA.factors] = nomP + (lead === 1 ? '' : lead === -1 ? K('Fk', '-') : K('Fk', texNombre(lead)) + O('Fd', '\\cdot')) + factors.join(' \\cdot ');
  g.classes[FILA.factors] = 'final';
  g.afegeix(`Per tant, la factorització és aquesta: el coeficient principal${lead === 1 ? ' (aquí, $1$)' : `, $${texNombre(lead)}$,`} davant, i un factor per cada arrel`
    + (diferents.length < arrels.length ? ' (les arrels repetides, amb un exponent).' : '.'));
  return g.passos;
}


/* ── 5. DEFINICIÓ ──────────────────────────────────────────────────── */

arrel.Ruffini = Object.freeze({
  titol: 'Regla de Ruffini',
  categoria: 'algebra',
  files: 6,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia el polinomi',
  notaEditor: `El terme independent va de −${MAX_TERME} a ${MAX_TERME}, i els altres coeficients, de −${MAX_COEF} a ${MAX_COEF}. Totes les arrels han de ser enteres.`,
  editor: [{etiqueta: 'p(x) =', camps: [
    Dd.camp('a4', 'x^4', 'coeficient de x a la quarta', MAX_COEF, 'negatiu', true),
    Dd.camp('a3', 'x^3', 'coeficient de x al cub', MAX_COEF, 'sempre', true),
    Dd.camp('a2', 'x^2', 'coeficient de x al quadrat', MAX_COEF, 'sempre', true),
    Dd.camp('a1', 'x', 'coeficient de x', MAX_COEF, 'sempre', true),
    Dd.camp('a0', '', 'terme independent', MAX_TERME, 'sempre', true),
  ]}],
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos, FILA,
  // per a les proves
  divideix, arrelsEnteres,
});

})(globalThis);
