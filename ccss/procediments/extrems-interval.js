/* ═══════════════════════════════════════════════════════════════════
   extrems-interval.js — Procediment: el valor més gran i el més petit
   d'una funció en un interval tancat
   ───────────────────────────────────────────────────────────────────
   Mòdul pur: no toca la pàgina (DOM). Exporta «ExtremsInterval», que
   motor.js fa servir. No té editor: els problemes són fixos. Adreça:
     extrems-interval.html?p=gimnas      (gimnas, publicitat, muntanya, diposit)

   Són les preguntes «quan n'hi ha més?» i «quan n'hi ha menys?» de la PAU
   de CCSS (quilos de menjar d'un alberg, valor d'una inversió, seguidors
   a les xarxes), amb enunciats inventats. L'error habitual és mirar només
   on la derivada val 0 i oblidar els extrems de l'interval: per això els
   dos llocs on s'ha de mirar queden escrits a la pissarra des del
   principi, i al primer problema el valor més gran és en un extrem.
   Guió:
     1. llegir l'enunciat: què demanen, la funció i l'interval, que de
        vegades és amagat («com a màxim, hi pot invertir 8.000 €»);
     2. derivar i resoldre f'(x) = 0; una solució de fora de l'interval
        es tatxa;
     3. una taula de valors amb les solucions que queden i els extrems;
     4. el valor més gran i el més petit de la taula, i la resposta amb
        una frase.

   Claus: E… frases de l'enunciat; L… i p… la funció; I… l'interval; J…
   els dos llocs; D, d, q la derivada; e… l'equació; V…, v… el valor que
   es calcula; H… les x de la taula i W… els seus valors; R… la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio, texNombre} = M;
const {clau: K, rel: R} = F;

const q = a => new Fraccio(a);


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */
/*
   text        l'enunciat, amb les frases marcables: [g:…] quan és més gran, [p:…] quan és més petit (els dos
               lila, com a la resposta), [f:…] la funció, [i:…] l'interval
   coefs       els coeficients de la funció, de menys a més grau; interval: els dos extrems
   demanen, saps, onVa      textos de la lectura; «onVa» diu d'on surt l'interval
   gran, petit resposta a cada pregunta; unitats: el que cal vigilar en respondre
*/
const PROBLEMES = Object.freeze([
  {
    id: 'gimnas', nom: 'Socis d\'un gimnàs',
    text: 'El nombre de socis d\'un gimnàs durant el primer any és [f:$f(x) = x^{3} - 15x^{2} + 48x + 200$], en què [i:$x \\in \\lbrack 0,\\ 12\\rbrack$] '
      + 'és el temps en mesos. [g:Quan té més socis], i quants? [p:Quan en té menys], i quants?',
    coefs: [200, 48, -15, 1], interval: [0, 12],
    demanen: 'Quan té més socis i quan en té menys, i quants en té cada vegada.',
    saps: 'La funció que diu quants socis té. La $x$ són mesos.',
    onVa: 'La $x$ només pot anar de $0$ a $12$ mesos. És un interval tancat: els dos extrems també hi són.',
    unitats: 'La $x$ són mesos, i $f(x)$, socis.',
    gran: 'En té més al cap de 12 mesos: 344 socis.', petit: 'En té menys al cap de 8 mesos: 136 socis.',
  },
  {
    id: 'publicitat', nom: 'Inversió en publicitat',
    text: 'Si una empresa inverteix $x$ milers d\'euros en publicitat, guanya [f:$f(x) = -x^{3} + 6x^{2} + 15x + 20$] milers d\'euros. '
      + '[i:Com a màxim, hi pot invertir 8.000 €]. [g:Amb quina inversió guanya més], i quant? [p:Amb quina inversió guanya menys], i quant?',
    coefs: [20, 15, 6, -1], interval: [0, 8],
    demanen: 'Amb quina inversió guanya més i amb quina guanya menys, i quant guanya cada vegada.',
    saps: 'La funció que diu quant guanya. La $x$ són milers d\'euros.',
    onVa: 'L\'interval és amagat en aquesta frase: la $x$ va de $0$ (no invertir-hi res) a $8$ (milers d\'euros).',
    unitats: 'La $x$ i $f(x)$ són milers d\'euros.',
    gran: 'Guanya més si inverteix 5.000 €: guanya 120.000 €.', petit: 'Guanya menys si inverteix 8.000 €: guanya 12.000 €.',
  },
  {
    id: 'muntanya', nom: 'Estació de muntanya',
    text: 'Els visitants d\'una estació de muntanya, en milers, són [f:$f(x) = x^{2} - 10x + 40$], en què $x$ són els mesos que han passat '
      + '[i:des del principi fins al final de l\'any]. [g:Quan en té més], i quants? [p:Quan en té menys], i quants?',
    coefs: [40, -10, 1], interval: [0, 12],
    demanen: 'Quan té més visitants i quan en té menys, i quants en té cada vegada.',
    saps: 'La funció que diu quants visitants té, en milers. La $x$ són mesos.',
    onVa: 'Un any té $12$ mesos: la $x$ va de $0$ a $12$.',
    unitats: 'La $x$ són mesos, i $f(x)$, milers de visitants.',
    gran: 'En té més al final de l\'any: 64.000 visitants.', petit: 'En té menys al cap de 5 mesos: 15.000 visitants.',
  },
  {
    id: 'diposit', nom: 'Aigua d\'un dipòsit',
    text: 'Durant una setmana, els litres d\'aigua del dipòsit d\'un poble, en milers, són [f:$f(x) = x^{3} - 9x^{2} + 15x + 30$], en què $x$ són els dies que han passat, '
      + '[i:des de $x = 0$ fins a $x = 7$]. [g:Quan n\'hi ha més], i quants? [p:Quan n\'hi ha menys], i quants?',
    coefs: [30, 15, -9, 1], interval: [0, 7],
    demanen: 'Quan hi ha més litres i quan n\'hi ha menys, i quants n\'hi ha cada vegada.',
    saps: 'La funció que diu quants litres hi ha, en milers. La $x$ són dies.',
    onVa: 'La $x$ va de $0$ a $7$ dies.',
    unitats: 'La $x$ són dies, i $f(x)$, milers de litres.',
    gran: 'N\'hi ha més al cap d\'1 dia i al cap de 7 dies: 37.000 litres.', petit: 'N\'hi ha menys al cap de 5 dies: 5.000 litres.',
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);

/** Quina marca té cada frase de l'enunciat quan ja s'ha llegit. */
const MARQUES = Object.freeze({g: 'pregunta', p: 'valor', f: 'condicio', i: 'condicio'});


/* ── 2. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. El càlcul de cada valor es fa a sota de la taula, i quan s'acaba no hi deixa cap buit (classe «plega»). */
const FILA = Object.freeze({enunciat: 0, funcio: 1, llocs: 2, derivada: 3, equacio: 4, treball: 5, taula: 6, calcul: 7, resposta: 8});
const N_FILES = 9;

/** «$x = 2$», «$x = 2$ i $x = 8$». */
const llista = valors => valors.map(a => `$x = ${texNombre(a)}$`).join(' i ');

function passos(v) {
  const p = FIXOS.perId(v.p);
  const g = F.guio(N_FILES);
  const termes = M.termes(p.coefs), [a, b] = p.interval.map(q);

  /* 1. La lectura de l'enunciat. */
  const {llegeix, frase} = F.lectura(g, FILA.enunciat, p.text, MARQUES);
  llegeix([], 'Llegeix l\'enunciat i busca tres coses: què et demanen, quina és la funció i entre quins valors va la $x$.');
  llegeix(['g', 'p'], `Què et demanen? ${p.demanen}`);
  llegeix(['f'], `Què saps? ${p.saps}`);
  llegeix(['i'], `Entre quins valors va la $x$? ${p.onVa}`);

  const funcio = F.membreEsquerre('L', 'f', 'x') + F.polinomi('p', termes);
  g.files[FILA.funcio] = funcio;
  g.afegeix('Escriu la funció.', {cursor: {arrossega: frase('f'), fins: 'LF'}});
  g.files[FILA.funcio] = funcio + '\\qquad ' + K('Ix', 'x') + R('Ie', '\\in') + K('Io', '\\lbrack') + K('Ia', texNombre(a)) + ',\\ ' + K('Ib', texNombre(b)) + K('Ic', '\\rbrack');
  g.afegeix(`I, al costat, l'interval: de $${texNombre(a)}$ a $${texNombre(b)}$.`, {cursor: {arrossega: frase('i'), fins: 'Ix'}});

  /* 2. On pot ser: els dos llocs, escrits a la pissarra. */
  const llocs = (m1, m2) => F.filaText(`Només pot ser en dos llocs: ${F.frase('Jd', 'on la derivada val $0$', m1)}, o bé ${F.frase('Je', 'als extrems de l\'interval', m2)}.`);
  g.files[FILA.llocs] = llocs('', '');
  g.afegeix('En un interval tancat, el valor més gran i el més petit d\'un polinomi només poden ser en aquests dos llocs. Escriu-los, i no te\'n deixaràs cap.');

  /* 3. On la derivada val 0. */
  const D = F.membreEsquerre('D', 'f', 'x', 1), d1 = M.derivaTermes(termes);
  g.files[FILA.llocs] = llocs('objectiu', '');
  g.files[FILA.derivada] = D + F.derivadaIndicada('d', termes);
  g.afegeix('Comença pel primer lloc: deriva $f(x)$.', {cursor: {clic: 'LF'}});
  const feta = F.derivadaDirecta('d', 'q', termes);
  g.files[FILA.derivada] = D + feta.tex;
  g.afegeix(`Deriva terme a terme. ${Dd.reglesDerivada(termes)}`, {fusiona: feta.fusiona, reanomena: feta.reanomena, cursor: {clic: 'dQ'}});
  g.files[FILA.equacio] = F.membreEsquerre('e', 'f', 'x', 1) + K('ez', '0');
  g.afegeix('Planteja l\'equació $f\'(x) = 0$.');
  const esDins = x => x.resta(a).signe() >= 0 && b.resta(x).signe() >= 0;
  const sol = F.resolEquacio(g, {fila: FILA.equacio, treball: FILA.treball, P: 'e', termes: d1, lila: true, serveix: esDins,
    text: 'Substitueix $f\'(x)$ per la seva expressió.',
    final: s => {
      const fora = s.filter(t => !esDins(t.valor)).map(t => t.valor), dins = s.filter(t => esDins(t.valor)).map(t => t.valor);
      if (fora.length) return `Compte: ${llista(fora)} és fora de l'interval. Tatxa-la: només et queda ${llista(dins)}.`;
      return dins.length > 1 ? `Les solucions són ${llista(dins)}. Totes dues són dins de l'interval.` : `La solució és ${llista(dins)}, i és dins de l'interval.`;
    }});
  const dins = sol.filter(s => esDins(s.valor));

  /* 4. La taula: primer les solucions; després, els extrems de l'interval. */
  const xs = [{x: a, de: 'Ia', extrem: true}].concat(dins.map(s => ({x: s.valor, de: s.clau})), [{x: b, de: 'Ib', extrem: true}])
    .map((c, j) => Object.assign(c, {j, f: M.valorTermes(termes, c.x), valor: '', marca: ''}));
  let ambExtrems = false;
  const taula = () => {
    const cols = xs.filter(c => ambExtrems || !c.extrem);
    return `\\begin{array}{c|${cols.map(() => 'c').join('|')}} ${[K('Hl', '\\boldsymbol{x}')].concat(cols.map(c => K('H' + c.j, texNombre(c.x), c.marca))).join(' & ')} \\\\ \\hline `
      + `${[K('Wl', '\\boldsymbol{f(x)}')].concat(cols.map(c => (c.valor ? K('W' + c.j, c.valor, c.marca) : ''))).join(' & ')} \\end{array}`;
  };
  g.files[FILA.taula] = taula();
  g.classes[FILA.taula] = 'separat';
  g.classes[FILA.calcul] = 'plega';
  g.afegeix(`Fes una taula de valors. Posa-hi ${dins.length > 1 ? 'les solucions que has trobat' : 'la solució que has trobat'}.`, {cursor: {arrossega: dins[0].clau, fins: 'H1'}});
  ambExtrems = true;
  g.files[FILA.llocs] = llocs('', 'objectiu');
  g.files[FILA.taula] = taula();
  g.afegeix(`Falta el segon lloc: posa-hi també els extrems de l'interval, ${llista([a, b])}. És el que més s'oblida.`, {cursor: {arrossega: 'Ia', fins: 'H0'}});

  /* 5. El valor de la funció a cada x de la taula. */
  g.files[FILA.llocs] = llocs('', '');
  xs.forEach((c, i) => {
    const T = texNombre(c.x);
    g.files[FILA.calcul] = F.membreEsquerre('V', 'f', T) + F.substituit('v', termes, c.x) + R('vq', '=') + K('vR', texNombre(c.f), 'actual');
    c.valor = texNombre(c.f);
    c.marca = 'actual';
    g.files[FILA.taula] = taula();
    g.afegeix(i ? `Fes el mateix amb $x = ${T}$: calcula $f(${T})$.`
      : `Calcula $f(${T})$. Compte: substitueix la $x$ per $${T}$ a la funció, no a la derivada.`, {cursor: {clic: 'H' + c.j}});
    c.marca = '';
  });
  g.files[FILA.calcul] = '';

  /* 6. El més gran i el més petit. */
  const tria = (signe, marca) => {
    const millor = xs.reduce((m, c) => (c.f.resta(m.f).signe() * signe > 0 ? c : m)), tots = xs.filter(c => c.f.igual(millor.f));
    tots.forEach(c => { c.marca = marca; });
    g.files[FILA.taula] = taula();
    return tots;
  };
  /** «és quan $x = 12$. És en un extrem…»: on és, i què passa si no es miren els extrems. */
  const on = tots => {
    const quan = llista(tots.map(c => c.x));
    if (tots.length > 1) return `surt dues vegades: quan ${quan}. Una de les dues és en un extrem de l'interval: si no mires els extrems, te la deixes.`;
    return `és quan ${quan}.` + (tots[0].extrem ? ' És en un extrem de l\'interval: si no mires els extrems, no el trobes.' : '');
  };
  const grans = tria(1, 'pregunta');
  g.afegeix(`El valor més gran de la taula és $${texNombre(grans[0].f)}$, i ${on(grans)}`);
  const petits = tria(-1, 'valor');
  g.afegeix(`El valor més petit de la taula és $${texNombre(petits[0].f)}$, i ${on(petits)}`);
  g.files[FILA.resposta] = F.filaText(`${F.frase('Rg', p.gran, 'pregunta')} ${F.frase('Rp', p.petit, 'valor')}`);
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon cada pregunta amb una frase, i vigila les unitats. ${p.unitats}`, {cursor: {arrossega: 'W' + grans[0].j, fins: 'Rg'}});
  return g.passos;
}


/* ── 3. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.ExtremsInterval = Object.freeze({
  titol: 'Màxim i mínim en un interval tancat',
  categoria: 'analisi',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots es resolen igual: les solucions de f\'(x) = 0 que són dins de l\'interval, els dos extrems, una taula de valors i la resposta.',
  editor: [],
  PROBLEMES, FILA,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
