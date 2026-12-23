// Coherència de les dades de les dues webs (Matemàtiques i CCSS) i proves del buscador. No necessita res més que Node.
// Ús:  node comu/proves/comprova-web.js           les dues
//      node comu/proves/comprova-web.js ccss      només una (mates o ccss)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const REPO = path.resolve(__dirname, '..', '..');
const CONV = {j: 'Juny', j2: 'Juny (Sèrie 5)', i: 'Juny (inc.)', s: 'Setembre'};

/** Què té de propi cada web. */
const WEBS = {
  mates: {
    carpeta: '',
    prefix: {algebra: 'alg', geometria: 'geo', analisi: 'ana', probabilitat: 'pro'},
    partits: ['ana-25s-q3c', 'pro-25s-q3ab'],     // una pregunta repartida en dos exercicis: no sumen 2,5 punts
    demo: a => /^procediments\/[a-z-]+\.html$/.test(a),
    cerques: provaCercaMates,
  },
  ccss: {
    carpeta: 'ccss',
    prefix: {algebra: 'alg', analisi: 'ana', probabilitat: 'pro', transversal: 'tra'},
    partits: [],
    demo: a => !a.startsWith('../') || a.endsWith('#ccss'),       // «#ccss»: el botó per tornar porta a la web de CCSS
    cerques: provaCercaCcss,
  },
};

let errors = 0, fetes = 0;
let nomWeb = '';
function espera(cond, text) { fetes++; if (!cond) { errors++; console.log(`MALAMENT (${nomWeb}):`, text); } }

function comprova(nom) {
  nomWeb = nom;
  const lloc = WEBS[nom], ARREL = path.join(REPO, lloc.carpeta);
  const llegeix = f => fs.readFileSync(path.join(ARREL, f), 'utf8');

  // Les dades, tal com les llegeix la pàgina
  const entorn = {};
  vm.createContext(entorn);
  for (const f of ['config.js', 'exercicis.js']) vm.runInContext(llegeix(f), entorn, {filename: f});
  vm.runInContext(fs.readFileSync(path.join(REPO, 'comu/repas.js'), 'utf8'), entorn, {filename: 'repas.js'});
  const {WEB, VIDEOS, ETIQUETES, OPTATIUS} = vm.runInContext('({WEB, VIDEOS, ETIQUETES, OPTATIUS})', entorn);
  const {Cerca} = entorn.Repas;

  /* ── 1. Cada exercici: id, any, convocatòria i referència diuen el mateix ── */
  const ids = [];
  for (const [cat, llista] of Object.entries(WEB.exercicis)) {
    espera(WEB.categories[cat], `la categoria «${cat}» és a CATEGORIES`);
    for (const ex of llista) {
      ids.push(ex.id);
      const m = ex.id.match(/^([a-z]{3})-(\d\d)(j2|j|i|s)-(q\d[abc]*)$/);
      if (!m) { espera(false, `id mal format: ${ex.id}`); continue; }
      espera(m[1] === lloc.prefix[cat], `${ex.id} és a «${cat}»`);
      espera('20' + m[2] === ex.any, `${ex.id}: any ${ex.any}`);
      espera(CONV[m[3]] === ex.conv, `${ex.id}: convocatòria ${ex.conv}`);
      espera(m[4] === ex.ref, `${ex.id}: referència ${ex.ref}`);
      espera(ex.titol && ex.titol.length <= 75, `${ex.id}: títol de ${ex.titol.length} caràcters`);
      espera(!/\p{L}'\p{L}/u.test(ex.titol), `${ex.id}: el títol porta un apòstrof recte`);
    }
  }
  espera(new Set(ids).size === ids.length, 'ids repetits');

  /* ── 2. EXERS ↔ data/ ↔ pistes/src/ ↔ config.js ── */
  const conjunt = new Set(ids);
  const PDF = fs.readdirSync(path.join(ARREL, 'data'));
  for (const id of ids) {
    for (const [sufix, que] of [['e', 'enunciat'], ['p', 'pista'], ['s', 'solució']]) espera(PDF.includes(`${id}-${sufix}.pdf`), `${id}: falta el PDF de ${que}`);
    espera(fs.existsSync(path.join(ARREL, 'pistes/src', id + '.tex')), `${id}: falta la font de la pista`);
    espera((ETIQUETES[id] || {}).nota, `${id}: no té etiqueta per al buscador (config.js)`);
  }
  for (const f of PDF) espera(/^(.+)-[eps]\.pdf$/.test(f) && conjunt.has(f.slice(0, -6)), `data/${f} no és de cap exercici`);
  for (const f of fs.readdirSync(path.join(ARREL, 'pistes/src')).filter(f => f.endsWith('.tex'))) espera(conjunt.has(f.slice(0, -4)), `pistes/src/${f} no és de cap exercici`);
  for (const [nom, claus] of Object.entries({ETIQUETES: Object.keys(ETIQUETES), VIDEOS: Object.keys(VIDEOS), OPTATIUS: [...OPTATIUS]})) {
    for (const k of claus) espera(conjunt.has(k), `config.js, ${nom}: «${k}» no és cap exercici`);
  }

  /* ── 3. Les pistes: format i capçalera ── */
  for (const id of ids) {
    const t = llegeix(`pistes/src/${id}.tex`);
    const ex = Object.values(WEB.exercicis).flat().find(e => e.id === id);
    espera(t.includes(`% Pista ${id} · `), `${id}.tex: la primera línia no diu l'id`);
    espera(t.includes(`\\pistainfo{Catalunya ${ex.any}}`), `${id}.tex: any de la capçalera`);
    espera(new RegExp(`\\\\section\\*\\{.*(Qüestió|Exercici) ${ex.ref[1]}\\b`).test(t), `${id}.tex: número de l'exercici`);
    espera((t.match(/\\pista\{/g) || []).length === (t.match(/~punts?\]/g) || []).length, `${id}.tex: hi ha d'haver una pista per apartat`);
    const punts = [...t.matchAll(/\[(\d)(?:(?:\{,\}|,)(\d+))?~punts?\]/g)].reduce((s, m) => s + Number(m[1] + '.' + (m[2] || 0)), 0);
    espera(Math.abs(punts - 2.5) < 1e-9 || lloc.partits.includes(id), `${id}.tex: els apartats sumen ${punts} punts, i no 2,5`);
    // ESTIL.md §4: ni apòstrof davant d'un símbol, ni cometes que no siguin «», ni formes antigues
    const pistes = t.split('\\pista{').slice(1).map(p => p.split(/\n\\subsection|\n\\end\{document\}/)[0]).join('\n');
    espera(!/[dlnsm]'\$/i.test(pistes), `${id}.tex: apòstrof davant d'un símbol`);
    espera(!/``|(?<![\w}])''|"/.test(t), `${id}.tex: cometes que no són «»`);
    espera(!/\bdóna\b|\bvés\b|alçàri|alçada/i.test(pistes), `${id}.tex: «dona», «ves» i «altura»`);
    espera(!/\b(podem|tenim|veiem|obtenim|sabem)\b/.test(pistes), `${id}.tex: primera persona del plural`);
    // ESTIL.md §5: el punt dels milers, sempre (també a l'enunciat); els anys i els decimals no en porten
    const sense = t.replace(/^%.*$|\\pistainfo\{[^}]*\}/gm, '').match(/.{0,20}(?:(?<![\d.]|\d,|\{,\})(?!(?:19|20)\d\d(?!\d))\d{4,}|\d(?:\\,|\\ |~| )\d{3}(?!\d)).{0,12}/);
    espera(!sense, `${id}.tex: falta el punt dels milers: «${sense}»`);
  }

  /* ── 4. DEMO: les pàgines existeixen, i les de procediments/ (d'aquesta web) hi són totes ── */
  const adreces = Object.values(WEB.demos).flat().map(d => d[0]);
  for (const a of adreces) {
    espera(fs.existsSync(path.join(ARREL, a.split(/[?#]/)[0])), `DEMO: no existeix ${a}`);
    espera(lloc.demo(a), `DEMO: l'adreça ${a} no té la forma que toca`);
  }
  const PROPIS = path.join(ARREL, 'procediments');
  if (fs.existsSync(PROPIS)) {
    for (const f of fs.readdirSync(PROPIS).filter(f => f.endsWith('.html'))) espera(adreces.some(a => a.startsWith('procediments/' + f)), `falta a DEMOS: ${f}`);
  }

  /* ── 5. El buscador ── */
  const fitxes = Object.entries(WEB.exercicis).flatMap(([cat, l]) => l.map(ex => { const {nota = '', mots = ''} = ETIQUETES[ex.id] || {}; return {...ex, cat,
    text: Cerca.normalitza([ex.titol, ex.any, ex.conv, ex.ref, ex.id, WEB.categories[cat].nom, nota, mots].join(' '))}; }));
  const cerca = q => Cerca.cerca(fitxes, q).map(f => f.id);
  espera(iguals(cerca('Bayes'), cerca('bayess')), 'una falta d\'escriptura no canvia el resultat de «Bayes»');
  espera(cerca('xyz').length === 0 && cerca('').length === 0, 'cerques sense resultat');
  const anys = cerca('bayes').map(id => Number(id.slice(4, 6)));
  espera(anys.length > 3 && anys.every((a, i) => !i || a <= anys[i - 1]), 'els resultats, dels anys més nous als més antics');
  lloc.cerques(cerca, OPTATIUS);
  return {quants: ids.length, Cerca};
}
const iguals = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

function provaCercaMates(cerca) {
  espera(iguals(cerca('Bolzano'), ['ana-23s-q4', 'ana-24i-q1', 'ana-24s-q1', 'pro-26j-q3']), 'Bolzano: ' + cerca('Bolzano'));
  espera(iguals(cerca('perpendicular comuna'), ['geo-23s-q5', 'geo-24i-q6']), 'perpendicular comuna: ' + cerca('perpendicular comuna'));
  for (const [q, minim] of [['integral', 12], ['rang', 10], ['gauss', 10], ['optimització', 10], ['inflexió', 3], ['logaritme', 4], ['primitiva', 1]]) {
    espera(cerca(q).length >= minim, `«${q}»: ${cerca(q).length} resultats`);
  }
}

function provaCercaCcss(cerca, optatius) {
  espera(cerca('intervals de confiança').includes('pro-24j-q6'), 'plural: «intervals de confiança»');
  espera(iguals(cerca('programació lineal'), [...optatius]), 'programació lineal: ' + cerca('programació lineal'));
  espera(cerca('24s').length === 6 && cerca('2024 setembre').length === 6, 'els sis de setembre del 2024');
  espera(cerca('binomial').includes('tra-26s-q4a') && cerca('binomial').includes('pro-26j-q3'), '«binomial»');
}

const quines = process.argv[2] ? [process.argv[2]] : Object.keys(WEBS);
const resultats = quines.map(q => { if (!WEBS[q]) { console.log(`No hi ha cap web «${q}»: ${Object.keys(WEBS).join(' o ')}.`); process.exit(2); } return [q, comprova(q)]; });

nomWeb = 'buscador';
const {Cerca} = resultats[0][1];
espera(Cerca.ressalta('Interval d’una proporció', 'proporcio').filter(t => t.marcat).map(t => t.text).join() === 'proporció', 'ressalta sense mirar accents');
espera(Cerca.distancia('gauss', 'gaus') === 1 && Cerca.distancia('', 'abc') === 3, 'distància de Levenshtein');

console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions (${resultats.map(([q, r]) => `${q}: ${r.quants} exercicis`).join('; ')})`);
process.exit(errors ? 1 : 0);
