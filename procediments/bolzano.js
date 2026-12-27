/* ═══════════════════════════════════════════════════════════════════
   bolzano.js — Procediment: teorema de Bolzano
   ───────────────────────────────────────────────────────────────────
   Dades: f(x), un polinomi de grau 3 com a màxim amb coeficients enters
   entre −9 i 9, i l'interval [a, b], amb a < b enters entre −5 i 5; o un
   dels problemes fixos (ALTRES), que fan el que els polinomis no fan i a la
   PAU sí que surt: f(x) = k, un logaritme, i quantes arrels hi ha exactament.
   Adreça: bolzano.html?f=x^3+x-1&a=0&b=1, o bolzano.html?p=logaritme

   Passos:
     0. si l'equació és f(x) = k, la funció auxiliar g(x) = f(x) − k;
     1. la funció és contínua en [a, b];
     2. f(a) i f(b), amb el seu signe;
     3. si tenen signes contraris, pel teorema de Bolzano hi ha c ∈ (a, b)
        amb f(c) = 0; si no, Bolzano no diu res i el procediment acaba;
     4. acotar l'arrel com a les pistes (David, 27/12/2026; abans, bisecció):
        primer amb valors enters i després amb salts d'una dècima, fins que
        dues imatges seguides tenen signes contraris;
     5. la resposta: c ∈ (l; r), un interval d'una dècima (o l'arrel, si hi surt);
     6. si demanen quantes arrels té: f' > 0, f és creixent, i n'hi ha una.

   La pissarra (FILA) s'escriu de dalt a baix i no s'hi esborra res. Els
   decimals s'escriuen amb coma, i els extrems dels intervals se separen amb
   «;». Un valor amb massa decimals s'escriu arrodonit, amb «≈».
   Claus: A…/a… f(a), B…/b… f(b) (vegeu Formules), Zi l'interval de Bolzano;
   N<j>x N<j>v les columnes dels enters, D<j>x D<j>v les de les dècimes; Rc la
   resposta; U… la derivada i la conclusió.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio, texNombre, texEntreParentesis, texPolinomi} = M;
const {clau: K, rel: R, PUNTAL} = F;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX_COEF = 9;
const MAX_PUNT = 5;
const MAX_GRAU = 3;

const PER_DEFECTE = Object.freeze({a3: 1, a2: 0, a1: 1, a0: -1, a: 0, b: 1, fixa: ''});

/*
 * Els problemes fixos. nom: el de la funció que ha de valer 0; tex: com s'escriu; f: la funció; sub: la substitució (x: el nombre, en TeX);
 * continua: per què ho és; k i original: si l'equació és original(x) = k; unica: si també demanen quantes arrels té (les dades, d'un polinomi).
 */
const ALTRES = Object.freeze({
  igualada: {
    nom: 'g', tex: 'e^{x} + x - 5', f: x => Math.exp(x) + x - 5, sub: x => `e^{${x}} + ${x} - 5`, a: 0, b: 3, k: 5, original: 'e^{x} + x',
    continua: 'és la suma d\'una funció exponencial i d\'una de polinòmica, totes dues contínues',
    enunciat: 'Justifica que l\'equació $f(x) = 5$, amb $f(x) = e^{x} + x$, té una solució a l\'interval $[0, 3]$. Després, troba un interval d\'una dècima de longitud que la contingui.',
    resum: 'e^{x} + x = 5,\\ \\ [0, 3]',
  },
  logaritme: {
    nom: 'f', tex: '\\ln(x) + x - 3', f: x => Math.log(x) + x - 3, sub: x => `\\ln(${x}) + ${x} - 3`, a: 1, b: 4,
    continua: 'és la suma d\'un logaritme i d\'una funció polinòmica, tots dos continus per a $x > 0$',
    enunciat: 'Justifica que $f(x) = \\ln(x) + x - 3$ té una arrel a l\'interval $[1, 4]$, i troba un interval d\'una dècima de longitud que la contingui.',
    resum: 'f(x) = \\ln(x) + x - 3,\\ \\ [1, 4]',
  },
  unica: {
    dades: {a3: 1, a2: 0, a1: 3, a0: 7, a: -2, b: 0}, unica: true,
    enunciat: 'Justifica que $f(x) = x^{3} + 3x + 7$ té una arrel a l\'interval $[-2, 0]$, i troba un interval d\'una dècima de longitud que la contingui. Quantes arrels té exactament?',
    resum: 'f(x) = x^{3} + 3x + 7,\\ \\ [-2, 0],\\ \\ \\text{nombre d\'arrels}',
  },
});
const fix = id => Object.freeze(Object.assign({}, PER_DEFECTE, ALTRES[id].dades || {a: ALTRES[id].a, b: ALTRES[id].b}, {fixa: id}));

const EXEMPLES = Object.freeze([
  PER_DEFECTE,
  {a3: 1, a2: 0, a1: -2, a0: -5, a: 0, b: 3, fixa: ''},      // primer, els enters; després, les dècimes
  {a3: 0, a2: 4, a1: 0, a0: -1, a: 0, b: 1, fixa: ''},       // l'arrel surt exacta: x = 0,5
  {a3: 0, a2: 1, a1: 0, a0: -1, a: -2, b: 2, fixa: ''},      // mateix signe: Bolzano no s'hi pot aplicar
  ...Object.keys(ALTRES).map(fix),
]);

const {termesDe} = Dd;

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  if (v.fixa) return ALTRES[v.fixa] ? null : 'Aquest problema no existeix.';
  const error = Dd.validaFuncio(v, MAX_COEF);
  if (error) return error;
  if (![v.a, v.b].every(x => Number.isInteger(x) && Math.abs(x) <= MAX_PUNT)) return `Els extrems de l'interval han de ser enters entre −${MAX_PUNT} i ${MAX_PUNT}.`;
  if (v.a >= v.b) return 'L\'interval ha de tenir a < b.';
  const f = termesDe(v);
  for (const x of [v.a, v.b]) {
    if (M.valorTermes(f, x).esZero()) return `f(${x}) = 0: x = ${x} ja és una arrel. Tria un altre interval.`;
  }
  return null;
}

/** «Un altre exemple»: un polinomi que canvia de signe a l'interval (de 1 a 3 unitats). */
function atzar(s) {
  for (;;) {
    const cubic = s.enter(0, 2) > 0, a = s.enter(-3, 2);
    const v = {a3: cubic ? s.tria([1, 1, 1, -1, 2]) : 0, a2: cubic ? s.enter(-2, 2) : s.tria([1, 1, 2, -1]), a1: s.enter(-4, 4), a0: s.enter(-9, 9), a, b: a + s.enter(1, 3), fixa: ''};
    const f = termesDe(v);
    if (M.valorTermes(f, v.a).signe() * M.valorTermes(f, v.b).signe() < 0) return v;
  }
}


/* ── 2. ADREÇA ─────────────────────────────────────────────────────── */

/**
 * Llegeix els paràmetres de l'adreça: {f: 'x^3+x-1', a: '0', b: '1'} o {p: 'logaritme'}. Torna {valors} o {error}. Els que falten
 * prenen el valor per defecte (l'antic «n», el nombre de bisseccions, ja no hi és).
 */
function llegeixAdreca(p) {
  if (p.p !== undefined) return ALTRES[p.p] ? {valors: Object.assign({}, fix(p.p))} : {error: `No hi ha cap problema «${p.p}».`};
  const v = Object.assign({}, PER_DEFECTE);
  try {
    if (p.f !== undefined) {
      const error = Dd.llegeixFuncio(p.f, v, MAX_GRAU);
      if (error) return {error};
    }
    for (const id of ['a', 'b']) {
      if (p[id] === undefined) continue;
      const x = M.llegeixNombre(p[id]);
      if (!x.esEnter()) return {error: `El valor «${id}» de l'adreça, «${p[id]}», no és un nombre enter.`};
      v[id] = x.num;
    }
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc l'adreça: ${e.message}`};
    throw e;
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}

const escriuAdreca = v => (v.fixa ? {p: v.fixa} : {f: Dd.textFuncio(v), a: String(v.a), b: String(v.b)});


/* ── 3. NOMBRES DECIMALS ───────────────────────────────────────────── */

/* Mates.formaDecimal: f(x), exacte fins a 4 decimals i, si no, arrodonit amb «≈».
   Mates.texDecimal: un punt de la recta, sempre exacte. */
const {formaDecimal: decimal, texDecimal} = M;
/** Interval obert: amb una coma si els extrems són enters, com a l'enunciat, i amb «;» si porten decimals. */
const interval = (l, r) => `(${texDecimal(l)}${l.esEnter() && r.esEnter() ? ', ' : ';\\ '}${texDecimal(r)})`;
const paraulaSigne = s => (s < 0 ? 'negatiu' : 'positiu');
/** Un nombre decimal (exponencials i logaritmes): dues xifres, i més si amb dues sortiria 0. */
function arrodonit(x) {
  let d = 2;
  while (Math.abs(x) * 10 ** d < 0.5) d++;
  return x.toFixed(d).replace('.', '{,}');
}


/* ── 4. TEXTOS ─────────────────────────────────────────────────────── */

const enunciat = v => (v.fixa ? ALTRES[v.fixa].enunciat
  : `Estudia amb el teorema de Bolzano si $f(x) = ${texPolinomi(termesDe(v))}$ té alguna arrel a l'interval $[${v.a}, ${v.b}]$ i, `
    + 'si és així, troba un interval d\'una dècima de longitud que la contingui.');

/** Resum en TeX, per als exemples i per a l'editor. */
const resum = v => (v.fixa ? ALTRES[v.fixa].resum : `f(x) = ${texPolinomi(termesDe(v))},\\ \\ [${v.a}, ${v.b}]`);


/* ── 5. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. */
const FILA = Object.freeze({funcio: 0, auxiliar: 1, continuitat: 2, fa: 3, fb: 4, bolzano: 5, enters: 6, decimes: 7, resposta: 8, derivada: 9, unica: 10});
const FILES = 11;

function passos(v) {
  const p = v.fixa ? ALTRES[v.fixa] : null, pol = !p || Boolean(p.dades);        // pol: un polinomi, amb fraccions exactes
  const f = pol ? termesDe(v) : null, nom = p && p.nom || 'f';
  const g = F.guio(FILES);
  const [a, b] = [Fraccio.de(v.a), Fraccio.de(v.b)], ab = `(${v.a}, ${v.b})`;
  /** El valor de la funció en x (Fraccio): {signe, tex, aprox, zero}. */
  const val = x => {
    if (pol) { const y = M.valorTermes(f, x), d = decimal(y); return {signe: y.signe(), tex: d.tex, aprox: d.aprox, zero: y.esZero()}; }
    const y = p.f(x.valor()), exacte = Math.abs(y - Math.round(y)) < 1e-12;
    return {signe: Math.sign(y), tex: exacte ? texNombre(Fraccio.de(Math.round(y))) : arrodonit(y), aprox: !exacte, zero: y === 0};
  };
  const igual = y => (y.aprox ? '\\approx' : '=');

  /* 1. La funció; si l'equació és f(x) = k, la funció auxiliar; i la continuïtat. */
  const TEOREMA = `El teorema de Bolzano diu: si $${nom}$ és contínua en $[a, b]$ i $${nom}(a)$ i $${nom}(b)$ tenen signes contraris, `
    + `llavors hi ha almenys un $c \\in (a, b)$ amb $${nom}(c) = 0$.`;
  if (p && p.k !== undefined) {
    g.files[FILA.funcio] = F.membreEsquerre('F', 'f', 'x') + K('P', p.original);
    g.afegeix(`El teorema de Bolzano serveix per saber si una funció val $0$ en algun punt. En canvi, aquí l'equació és $f(x) = ${p.k}$. Has de reformular la pregunta.`);
    g.files[FILA.auxiliar] = F.membreEsquerre('H', 'g', 'x') + K('Hf', `f(x) - ${p.k}`) + R('Hr', '=') + K('He', p.tex);
    g.afegeix(`Defineix la funció auxiliar $g(x) = f(x) - ${p.k}$. Així, $f(x) = ${p.k}$ és el mateix que $g(x) = 0$.`);
  } else {
    g.files[FILA.funcio] = F.membreEsquerre('F', 'f', 'x') + (pol ? F.polinomi('P', f) : K('P', p.tex));
    g.afegeix(`${TEOREMA} Comprova les dues condicions.`);
  }
  g.files[FILA.continuitat] = F.filaText(`$${nom}$ és contínua en $[${v.a}, ${v.b}]$, perquè ${pol ? 'és una funció polinòmica' : p.continua}.`);
  g.afegeix(p && p.k !== undefined ? `${TEOREMA} Primera condició: la continuïtat.` : 'Primera condició: la continuïtat.');

  /* 2. f(a) i f(b), en una sola fila, amb el signe. */
  function calcula(fila, L, P, x, primer) {
    const X = texNombre(x), y = val(x), membre = F.membreEsquerre(L, nom, X);
    const signe = R(L + 'w', y.signe < 0 ? '<' : '>') + K(L + 'z', '0');
    const inici = `${primer ? 'Segona condició: els signes als extrems. ' : ''}Calcula $${nom}(${X})$: substitueix $x$ per $${texEntreParentesis(x)}$.`;
    const trossos = pol ? F.trossosValor(P, f, x, {inici, cursor: {clic: 'Pv' + f[0].n}}) : [{tex: K(P + 'S', p.sub(X)), text: inici}];
    if (!pol) trossos.push({tex: K(P + 'V', y.tex), text: 'Opera.'});
    // El resultat, amb el signe: l'últim tros.
    const ultim = trossos[trossos.length - 1];
    ultim.tex += signe;
    ultim.text = `${ultim.text} $${nom}(${X}) ${igual(y)} ${pol ? texNombre(M.valorTermes(f, x)) : y.tex}$, que és ${paraulaSigne(y.signe)}.`;
    let tex = membre;
    trossos.forEach((t, i) => { tex += (i ? R(`${P}q${i}`, !pol && y.aprox ? '\\approx' : '=') : '') + t.tex; g.files[fila] = tex; g.afegeix(t.text, t.opcions); });
    return y.signe;
  }
  const sa = calcula(FILA.fa, 'A', 'a', a, true);
  const sb = calcula(FILA.fb, 'B', 'b', b, false);

  /* 3. La conclusió del teorema. */
  if (sa === sb) {
    g.files[FILA.bolzano] = `\\text{${K('Zt', 'mateix signe: Bolzano no s\'hi pot aplicar')}}`;
    g.classes[FILA.bolzano] = 'final';
    g.afegeix(`$f(${v.a})$ i $f(${v.b})$ són tots dos ${sa < 0 ? 'negatius' : 'positius'}: no es compleix la segona condició, `
      + 'i el teorema de Bolzano no diu res. Compte: això no vol dir que no hi hagi cap arrel a l\'interval. Pot ser que n\'hi hagi, i pot ser que no.');
    return g.passos;
  }
  g.files[FILA.bolzano] = `\\exists\\, ${K('Zc', 'c')} \\in ${K('Zi', ab)} \\,:\\, ${nom}(c) = 0`;
  g.afegeix(`Les dues condicions es compleixen. Pel teorema de Bolzano, $${nom}$ té almenys una arrel $c$ a l'interval $${ab}$`
    + (p && p.k !== undefined ? `, i aquest $c$ compleix $f(c) = ${p.k}$.` : '.'));

  /* 4. Acotar l'arrel: valors enters i, després, dècimes. */
  /**
   * Una taula amb x i la imatge, d'esquerra a dreta amb salts «salt», des de l fins que la imatge canvia de signe (o val 0). Torna l'interval
   * [l, r] on canvia, o {arrel}.
   */
  function prova(fila, P, l, r, salt, inici) {
    const columnes = [], sl = val(l).signe;
    const pinta = (marcades = 0) => {
      const m = j => (j >= columnes.length - marcades ? 'tria' : '');
      g.files[fila] = `\\begin{array}{c|${'c'.repeat(columnes.length)}} ${PUNTAL}${K(P + 'Lx', '\\boldsymbol{x}')} & ${columnes.map(({x}, j) => K(`${P}${j}x`, texDecimal(x), m(j))).join(' & ')} \\\\ \\hline `
        + `${PUNTAL}${K(P + 'Lv', `\\boldsymbol{${nom}(x)}`)} & ${columnes.map(({y}, j) => K(`${P}${j}v`, (y.aprox ? '\\approx ' : '') + y.tex, m(j))).join(' & ')} \\end{array}`;
      g.classes[fila] = 'separat desplacable';
    };
    const imatge = ({x, y}) => `$${nom}(${texDecimal(x)}) ${igual(y)} ${y.tex}$`;
    columnes.push({x: l, y: val(l)});
    pinta();
    g.afegeix(inici);
    const iguals = [];
    let x = l.suma(salt), y = val(x);
    while (y.signe === sl && x.resta(r).signe() < 0) { iguals.push({x, y}); x = x.suma(salt); y = val(x); }
    if (iguals.length) {
      columnes.push(...iguals);
      pinta();
      const adj = sl < 0 ? ['negatiu', 'negatives'] : ['positiu', 'positives'];
      g.afegeix(iguals.length === 1 ? `${imatge(iguals[0])}: encara és ${adj[0]}.`
        : iguals.length === 2 ? `Prova $x = ${texDecimal(iguals[0].x)}$ i $x = ${texDecimal(iguals[1].x)}$. Les dues imatges encara són ${adj[1]}.`
          : `Prova $x = ${texDecimal(iguals[0].x)}$, $x = ${texDecimal(iguals[1].x)}$… fins a $x = ${texDecimal(iguals[iguals.length - 1].x)}$. Totes aquestes imatges encara són ${adj[1]}.`);
    }
    columnes.push({x, y});
    if (y.zero) {
      pinta(1);
      g.afegeix(`$${nom}(${texDecimal(x)}) = 0$: has trobat l'arrel exacta.`);
      return {arrel: x};
    }
    pinta(2);
    const abans = columnes[columnes.length - 2];
    g.afegeix(`${iguals.length ? 'En canvi, ' : ''}${imatge({x, y})} és ${paraulaSigne(y.signe)}. El signe canvia entre $${texDecimal(abans.x)}$ i $${texDecimal(x)}$. Per tant, hi ha una arrel a l'interval $${interval(abans.x, x)}$.`);
    return {l: abans.x, r: x};
  }
  let on = {l: a, r: b};
  if (v.b - v.a > 1) on = prova(FILA.enters, 'N', a, b, Fraccio.de(1), `Però on? Per acotar l'arrel, prova primer els valors enters de l'interval, en ordre, fins que el signe canviï.`);
  if (!on.arrel) {
    on = prova(FILA.decimes, 'D', on.l, on.r, new Fraccio(1, 10), v.b - v.a > 1 ? `Ara, fes el mateix entre $${texDecimal(on.l)}$ i $${texDecimal(on.r)}$, amb salts d'una dècima.`
      : `Però on? Per acotar l'arrel, prova valors entre $${texDecimal(on.l)}$ i $${texDecimal(on.r)}$ amb salts d'una dècima, fins que el signe canviï.`);
  }

  /* 5. La resposta. */
  const [quina, on_] = on.arrel ? [`c = ${texDecimal(on.arrel)}`, ''] : [`c \\in ${interval(on.l, on.r)}`, interval(on.l, on.r)];
  g.files[FILA.resposta] = K('Rc', quina);
  g.classes[FILA.resposta] = 'final';
  g.afegeix(on.arrel ? `Resposta: $c = ${texDecimal(on.arrel)}$ és una arrel de $${nom}$. No cal continuar.`
    : p && p.k !== undefined ? `Resposta: l'equació $f(x) = ${p.k}$ té una solució a l'interval $${on_}$, que fa una dècima de longitud.`
      : `Resposta: hi ha una arrel a l'interval $${on_}$, que fa una dècima de longitud.`);

  /* 6. Quantes arrels té exactament? */
  if (p && p.unica) {
    const df = M.derivaTermes(f), D = F.membreEsquerre('U', 'f', 'x', 1);
    g.files[FILA.derivada] = D + F.polinomi('Ud', df);
    g.afegeix('Quantes arrels té exactament? Bolzano només diu que n\'hi ha almenys una. Per saber si n\'hi pot haver més, mira si $f$ creix o decreix: calcula la derivada.');
    g.files[FILA.derivada] = D + F.polinomi('Ud', df) + R('Uw', '>') + K('Uz', '0');
    g.afegeix(`Un quadrat no pot ser negatiu. Per tant, $f'(x) = ${texPolinomi(df)}$ sempre és positiva, i $f$ és creixent a tot $\\mathbb{R}$.`);
    g.files[FILA.unica] = K('Uu', '\\text{Té exactament una arrel}');
    g.classes[FILA.unica] = 'final';
    g.afegeix('Una funció que sempre creix no pot tallar l\'eix d\'abscisses més d\'una vegada. Per tant, $f$ té exactament una arrel, i és la que has acotat.');
  }
  return g.passos;
}


/* ── 6. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Bolzano = Object.freeze({
  titol: 'Teorema de Bolzano',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia la funció i l\'interval',
  notaEditor: `Els coeficients van de −${MAX_COEF} a ${MAX_COEF}; a i b, de −${MAX_PUNT} a ${MAX_PUNT}.`,
  editor: [
    Dd.campsFuncio(MAX_COEF),
    {etiqueta: 'a =', camps: [Dd.camp('a', '', 'extrem esquerre a', MAX_PUNT, 'negatiu', false)]},
    {etiqueta: 'b =', camps: [Dd.camp('b', '', 'extrem dret b', MAX_PUNT, 'negatiu', false)]},
  ],
  editorOcult: v => Boolean(v.fixa),
  FILA, ALTRES,
  decimal,
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
