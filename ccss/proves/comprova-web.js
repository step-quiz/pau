// Coherència de les dades de la web de CCSS i proves del buscador. No necessita res més que Node.
// Ús:  node ccss/proves/comprova-web.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const CCSS = path.resolve(__dirname, '..');
const llegeix = f => fs.readFileSync(path.join(CCSS, f), 'utf8');

let errors = 0, fetes = 0;
function espera(cond, text) { fetes++; if (!cond) { errors++; console.log('MALAMENT:', text); } }

/* ── Les dades, tal com les llegeix la pàgina ── */
const entorn = {};
vm.createContext(entorn);
for (const f of ['config.js', 'exercicis.js', '../comu/repas.js']) vm.runInContext(llegeix(f), entorn, {filename: f});
const {WEB, VIDEOS, ETIQUETES, OPTATIUS} = vm.runInContext('({WEB, VIDEOS, ETIQUETES, OPTATIUS})', entorn);
const {Cerca} = entorn.Repas;

const PREFIX = {algebra: 'alg', analisi: 'ana', probabilitat: 'pro', transversal: 'tra'};
const CONV = {j: 'Juny', j2: 'Juny (Sèrie 5)', i: 'Juny (inc.)', s: 'Setembre'};

/* ── 1. Cada exercici: id, any, convocatòria i referència diuen el mateix ── */
const ids = [];
for (const [cat, llista] of Object.entries(WEB.exercicis)) {
  espera(WEB.categories[cat], `la categoria «${cat}» és a CATEGORIES`);
  for (const ex of llista) {
    ids.push(ex.id);
    const m = ex.id.match(/^([a-z]{3})-(\d\d)(j2|j|i|s)-(q\d[ab]?)$/);
    if (!m) { espera(false, `id mal format: ${ex.id}`); continue; }
    espera(m[1] === PREFIX[cat], `${ex.id} és a «${cat}»`);
    espera('20' + m[2] === ex.any, `${ex.id}: any ${ex.any}`);
    espera(CONV[m[3]] === ex.conv, `${ex.id}: convocatòria ${ex.conv}`);
    espera(m[4] === ex.ref, `${ex.id}: referència ${ex.ref}`);
    espera(ex.titol && ex.titol.length <= 75, `${ex.id}: títol de ${ex.titol.length} caràcters`);
    espera(!/'/.test(ex.titol), `${ex.id}: el títol porta un apòstrof recte`);
  }
}
espera(new Set(ids).size === ids.length, 'ids repetits');

/* ── 2. EXERS ↔ data/ ↔ pistes/src/ ↔ config.js ── */
const conjunt = new Set(ids);
const PDF = fs.readdirSync(path.join(CCSS, 'data'));
for (const id of ids) {
  for (const [sufix, que] of [['e', 'enunciat'], ['p', 'pista'], ['s', 'solució']]) espera(PDF.includes(`${id}-${sufix}.pdf`), `${id}: falta el PDF de ${que}`);
  espera(fs.existsSync(path.join(CCSS, 'pistes/src', id + '.tex')), `${id}: falta la font de la pista`);
  espera((ETIQUETES[id] || {}).nota, `${id}: no té etiqueta per al buscador (config.js)`);
}
for (const f of PDF) espera(/^(.+)-[eps]\.pdf$/.test(f) && conjunt.has(f.slice(0, -6)), `data/${f} no és de cap exercici`);
for (const f of fs.readdirSync(path.join(CCSS, 'pistes/src')).filter(f => f.endsWith('.tex'))) espera(conjunt.has(f.slice(0, -4)), `pistes/src/${f} no és de cap exercici`);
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
  const punts = [...t.matchAll(/\[(\d)(?:\{,\}(\d+))?~punts?\]/g)].reduce((s, m) => s + Number(m[1] + '.' + (m[2] || 0)), 0);
  espera(Math.abs(punts - 2.5) < 1e-9, `${id}.tex: els apartats sumen ${punts} punts, i no 2,5`);
  // ESTIL.md §4: ni apòstrof davant d'un símbol, ni cometes que no siguin «», ni formes antigues
  const pistes = t.split('\\pista{').slice(1).map(p => p.split(/\n\\subsection|\n\\end\{document\}/)[0]).join('\n');
  espera(!/[dlnsm]'\$/i.test(pistes), `${id}.tex: apòstrof davant d'un símbol`);
  espera(!/``|''|"/.test(t), `${id}.tex: cometes que no són «»`);
  espera(!/\bdóna\b|\bvés\b|alçàri|alçada/i.test(pistes), `${id}.tex: «dona», «ves» i «altura»`);
  espera(!/\b(podem|tenim|veiem|obtenim|sabem)\b/.test(pistes), `${id}.tex: primera persona del plural`);
}

/* ── 4. DEMO: les pàgines existeixen, i les de ccss/procediments/ hi són totes ── */
const adreces = Object.values(WEB.demos).flat().map(d => d[0]);
for (const a of adreces) {
  espera(fs.existsSync(path.join(CCSS, a.split(/[?#]/)[0])), `DEMO: no existeix ${a}`);
  espera(!a.startsWith('../') || a.endsWith('#ccss'), `DEMO: ${a} ha d'acabar amb «#ccss» (el botó per tornar)`);
}
const PROPIS = path.join(CCSS, 'procediments');
if (fs.existsSync(PROPIS)) {
  for (const f of fs.readdirSync(PROPIS).filter(f => f.endsWith('.html'))) espera(adreces.some(a => a.startsWith('procediments/' + f)), `falta a DEMOS: ${f}`);
}

/* ── 5. El buscador ── */
const fitxes = Object.entries(WEB.exercicis).flatMap(([cat, l]) => l.map(ex => ({...ex, cat,
  text: Cerca.normalitza([ex.titol, ex.any, ex.conv, ex.ref, ex.id, WEB.categories[cat].nom, ETIQUETES[ex.id].nota, ETIQUETES[ex.id].mots || ''].join(' '))})));
const cerca = q => Cerca.cerca(fitxes, q).map(f => f.id);
const iguals = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
espera(iguals(cerca('Bayes'), cerca('bayess')), 'una falta d\'escriptura no canvia el resultat de «Bayes»');
espera(cerca('intervals de confiança').includes('pro-24j-q6'), 'plural: «intervals de confiança»');
espera(iguals(cerca('programació lineal'), [...OPTATIUS]), 'programació lineal: ' + cerca('programació lineal'));
espera(cerca('24s').length === 6 && cerca('2024 setembre').length === 6, 'els sis de setembre del 2024');
espera(cerca('binomial').includes('tra-26s-q4a') && cerca('binomial').includes('pro-26j-q3'), '«binomial»');
espera(cerca('xyz').length === 0 && cerca('').length === 0, 'cerques sense resultat');
espera(Cerca.ressalta('Interval d’una proporció', 'proporcio').filter(t => t.marcat).map(t => t.text).join() === 'proporció', 'ressalta sense mirar accents');
espera(Cerca.distancia('gauss', 'gaus') === 1 && Cerca.distancia('', 'abc') === 3, 'distància de Levenshtein');
const anys = cerca('bayes').map(id => Number(id.slice(4, 6)));
espera(anys.every((a, i) => !i || a <= anys[i - 1]), 'els resultats, dels anys més nous als més antics');

console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions (${ids.length} exercicis)`);
process.exit(errors ? 1 : 0);
