// Coherència de les dades de les dues webs (Matemàtiques i CCSS), proves del buscador i colors de base de cada web. No necessita res
// més que Node.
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
    demo: a => /^procediments\/[a-z-]+\.html$|^ccss\/procediments\/[a-z-]+\.html(\?p=[a-z-]+)?#ct$/.test(a),       // «#ct»: una pàgina de ccss/ que torna a aquesta web
    cerques: provaCercaMates,
    demosCerca: [['Ruffini', 'ruffini'], ['bolzano', 'bolzano'], ['sarrus', 'determinant'], ['rouché', 'discussio'], ['ortogonal', 'projeccions'], ['cosinus', 'tecnica-derivacio'], ['inflexió', 'grafica-funcio'], ['monotonia', 'creixement'], ['factoritzar', 'ruffini'], ['límits laterals', 'continuitat'], ['tres plans', 'tres-plans']],
  },
  ccss: {
    carpeta: 'ccss',
    prefix: {algebra: 'alg', analisi: 'ana', probabilitat: 'pro', transversal: 'tra'},
    partits: [],
    demo: a => !a.startsWith('../') || a.endsWith('#ccss'),       // «#ccss»: el botó per tornar porta a la web de CCSS
    cerques: provaCercaCcss,
    demosCerca: [['ingressos', 'ingressos'], ['tipificar', 'normal'], ['taula de contingència', 'taula'], ['gauss', 'esglaonar'], ['infinites solucions', 'sistema-sci'], ['límit', 'asimptotes'], ['proporció', 'interval'], ['trossos', 'continuitat']],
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
    // ESTIL.md §5: dins d'una fórmula, \euro va dins de \text{…}; tot sol, surt una «e» en cursiva
    const formules = t.match(/(?<!\\)\$[^$]*\$|\\\[[^]*?\\\]/g) || [];
    const euro = formules.find(f => f.replace(/\\text\w*\{(?:[^{}]|\{[^{}]*\})*\}/g, '').includes('\\euro'));
    espera(!euro, `${id}.tex: \\euro dins d'una fórmula, sense \\text{…}: «${euro}»`);
  }

  /* ── 4. DEMO: les pàgines existeixen, i les de procediments/ (d'aquesta web) hi són totes ── */
  const adreces = Object.values(WEB.demos).flat().map(d => d[0]);
  for (const a of adreces) {
    espera(fs.existsSync(path.join(ARREL, a.split(/[?#]/)[0])), `DEMO: no existeix ${a}`);
    espera(lloc.demo(a), `DEMO: l'adreça ${a} no té la forma que toca`);
  }
  const nomDemo = a => a.split(/[?#]/)[0].split('/').pop().replace('.html', '');
  const noms = adreces.map(nomDemo);
  espera(new Set(noms).size === noms.length, 'una DEMO repetida al menú');
  for (const [a, titol, mots = ''] of Object.values(WEB.demos).flat()) espera(titol && typeof mots === 'string' && !/\bundefined\b/.test(mots), `DEMO ${a}: títol o mots`);
  // Cada exercici diu quines DEMO n'ensenyen la tècnica ('' si no n'hi ha cap): han de ser al menú d'aquesta web
  for (const id of ids) {
    const {demos} = ETIQUETES[id] || {};
    espera(typeof demos === 'string', `${id}: falta «demos» a config.js`);
    const seves = (demos || '').split(' ').filter(Boolean);
    for (const n of seves) espera(noms.includes(n), `${id}: la DEMO «${n}» no és al menú`);
    espera(new Set(seves).size === seves.length && seves.length <= 4, `${id}: DEMO repetides, o massa (${demos})`);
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
  // Les DEMO també es troben, pel títol i pels mots (David, 27/12/2026)
  const fitxesDemo = Object.values(WEB.demos).flat().map(([a, titol, mots = '']) => ({nom: nomDemo(a), any: 0, text: Cerca.normalitza(`${titol} ${mots}`)}));
  for (const [q, nom] of lloc.demosCerca) {
    const surten = Cerca.cerca(fitxesDemo, q).map(d => d.nom);
    espera(surten.includes(nom) && surten.length <= 8, `cercador de DEMO: «${q}» dona ${surten.join(', ') || 'res'}`);
  }
  for (const d of fitxesDemo) espera(Cerca.cerca(fitxesDemo, d.text).some(x => x.nom === d.nom), `cercador de DEMO: ${d.nom} no es troba pel seu títol`);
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

/* ── 6. Els colors de base: les dues webs no es poden confondre (David, 23/12/2026), i els textos es llegeixen bé ── */
function comprovaColors() {
  nomWeb = 'colors';
  const llegeix = f => fs.readFileSync(path.join(REPO, f), 'utf8').replace(/\/\*[^]*?\*\//g, '');
  const variables = (f, selector) => Object.fromEntries([...llegeix(f).split(selector)[1].split('}')[0].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2]]));
  const web = variables('comu/repas.css', ':root {'), demo = variables('procediments/estil.css', ':root{'), ccss = variables('comu/paleta-ccss.css', ':root[data-web="ccss"] {');
  const fulls = llegeix('comu/repas.css') + llegeix('procediments/estil.css'), index = fs.readFileSync(path.join(REPO, 'ccss/index.html'), 'utf8');

  // CCSS canvia tots els colors de base de la web, menys la capçalera (comuna, David), el blanc de les caixes i el verd de «Fet»; i no en canvia cap que no existeixi
  for (const [v, color] of Object.entries(web)) espera(!/^(#|rgb)/.test(color) || /^(hd-bg|surface|fet)$/.test(v) || (ccss[v] && ccss[v] !== color), `paleta-ccss.css: --${v} no canvia`);
  for (const v of Object.keys(ccss)) espera(fulls.includes(`var(--${v}`), `paleta-ccss.css: --${v} no es fa servir enlloc`);
  espera(index.includes('data-web="ccss"'), 'ccss/index.html: falta data-web');
  espera(!ccss['hd-bg'], 'paleta-ccss.css: la capçalera ha de ser la de Matemàtiques');

  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), lineal = x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  const XYZ = c => { const [r, g, b] = rgb(c).map(lineal); return [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089]; };
  const contrast = (a, b) => { const [x, y] = [XYZ(a)[1], XYZ(b)[1]].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const Lab = c => { const [x, y, z] = XYZ(c).map(t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const diferencia = (a, b) => Math.hypot(...Lab(a).map((x, i) => x - Lab(b)[i]));           // ΔE: a partir de 2,3 ja es nota

  for (const [nom, p, exercicis] of [['Matemàtiques, la web', web, 'exercicis.js'], ['Matemàtiques, els DEMO', demo], ['CCSS', ccss, 'ccss/exercicis.js']]) {
    const parells = [['#ffffff', p['hd-bg'] || web['hd-bg'], 4.5], [p.txt, p.bg, 7], [p.muted, p.bg, 4.5], [p.muted, '#ffffff', 4.5], [p.accent, p.bg, p === demo ? 3 : 4.5]];   // als DEMO, --accent només és el requadre del focus
    if (exercicis) for (const m of llegeix(exercicis).matchAll(/color: '(#[0-9a-f]{6})'/g)) parells.push([m[1], p.bg, 4.5]);     // el títol de cada categoria
    for (const [a, b, minim] of parells) espera(contrast(a, b) >= minim, `${nom}: ${a} sobre ${b}, contrast ${contrast(a, b).toFixed(2)} (mínim ${minim})`);
  }
  for (const p of [web, demo]) {
    espera(diferencia(p.bg, ccss.bg) > 10, `els fons s'assemblen massa: ${p.bg} i ${ccss.bg}`);     // la capçalera és comuna: el fons ha de fer tota la diferència
  }
}

const quines = process.argv[2] ? [process.argv[2]] : Object.keys(WEBS);
const resultats = quines.map(q => { if (!WEBS[q]) { console.log(`No hi ha cap web «${q}»: ${Object.keys(WEBS).join(' o ')}.`); process.exit(2); } return [q, comprova(q)]; });

comprovaColors();
nomWeb = 'buscador';
const {Cerca} = resultats[0][1];
espera(Cerca.ressalta('Interval d’una proporció', 'proporcio').filter(t => t.marcat).map(t => t.text).join() === 'proporció', 'ressalta sense mirar accents');
espera(Cerca.distancia('gauss', 'gaus') === 1 && Cerca.distancia('', 'abc') === 3, 'distància de Levenshtein');

console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions (${resultats.map(([q, r]) => `${q}: ${r.quants} exercicis`).join('; ')})`);
process.exit(errors ? 1 : 0);
