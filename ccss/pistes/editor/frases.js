#!/usr/bin/env node
/* Pistes de CCSS, frase per frase: la pàgina on el David les revisa, i com es porten els seus canvis als .tex.
     node ccss/pistes/editor/frases.js genera <katex/dist> <sortida.html> [lot]
     node ccss/pistes/editor/frases.js aplica <canvis.json>        [{original, nou}, …]
   Documentació: EDITOR-FRASES-PISTES.md. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const CCSS = path.join(__dirname, '../..'), SRC = path.join(CCSS, 'pistes/src');
const CORE = path.join(CCSS, '../pistes/editor/wysiwyg/tex-core.js');
require(CORE);
const T = globalThis.TexCore;

/** Els lots: entre tots, les 66 pistes. */
const LOTS = [
  {nom: 'Intervals de confiança i distribució normal',
    ids: ['pro-24i-q6', 'pro-24j-q6', 'pro-24s-q6', 'pro-25i-q2', 'pro-25j-q3', 'pro-25s-q3', 'pro-26j-q3', 'pro-26j2-q2', 'pro-26s-q3', 'tra-25i-q4b']},
  {nom: 'Ingressos i beneficis màxims',
    ids: ['ana-23j-q1', 'ana-23s-q2', 'ana-24i-q3', 'ana-24s-q1', 'ana-26j2-q3', 'ana-26s-q1', 'tra-25i-q4a', 'tra-25j-q4b', 'tra-26j2-q4a', 'tra-26j2-q4b']},
  {nom: 'Probabilitat, taules i exercicis transversals',
    ids: ['pro-24i-q5', 'pro-24j-q5', 'pro-24s-q5', 'tra-25j-q4a', 'tra-25s-q4a', 'tra-25s-q4b', 'tra-26j-q4a', 'tra-26j-q4b', 'tra-26s-q4a', 'tra-26s-q4b']},
  {nom: 'Anàlisi: funcions, derivades i optimització',
    ids: ['ana-23j-q5', 'ana-23j-q6', 'ana-23j2-q1', 'ana-23j2-q4', 'ana-23j2-q6', 'ana-23s-q4', 'ana-24i-q1', 'ana-24j-q1', 'ana-24j-q3', 'ana-24s-q3', 'ana-25i-q3', 'ana-25j-q2', 'ana-25s-q1', 'ana-26j-q1']},
  {nom: 'Sistemes d’equacions',
    ids: ['alg-23j-q3', 'alg-23j2-q3', 'alg-23s-q1', 'alg-24i-q2', 'alg-24j-q2', 'alg-24s-q2', 'alg-25i-q1', 'alg-25j-q1', 'alg-25s-q2', 'alg-26j-q2', 'alg-26j2-q1', 'alg-26s-q2']},
  {nom: 'Matrius, percentatges i programació lineal',
    ids: ['alg-23j-q2', 'alg-23j-q4', 'alg-23j2-q2', 'alg-23j2-q5', 'alg-23s-q3', 'alg-23s-q5', 'alg-23s-q6', 'alg-24i-q4', 'alg-24j-q4', 'alg-24s-q4']},
];

const fitxer = id => path.join(SRC, id + '.tex');
const TOTES = fs.readdirSync(SRC).filter(f => f.endsWith('.tex')).map(f => f.slice(0, -4)).sort();


/* ── 1. DEL .tex A LES FRASES ──────────────────────────────────────── */

/** El cos d'un .tex, partit en {enun: text de l'enunciat, pista: contingut de \pista{…}} i el que queda al final. */
function parteix(s) {
  const ini = s.indexOf('\\begin{document}') + 16, fi = s.lastIndexOf('\\end{document}'), re = /\\pista\{/g, parts = [];
  let darrer = ini, m;
  re.lastIndex = ini;
  while ((m = re.exec(s)) && m.index < fi) {
    const e = T.brace(s, m.index + 6);
    if (e < 0) throw new Error('claus sense tancar');
    parts.push({enun: s.slice(darrer, m.index), pista: s.slice(m.index + 7, e - 1), des: m.index + 7, fins: e - 1});
    re.lastIndex = darrer = e;
  }
  return parts;
}

/**
 * Una pista, partida en trossos {s: frase} i {sep: el que hi ha entremig}: units, tornen a donar la pista exacta.
 * Una frase s'acaba amb «.», «?» o «!» davant d'un espai i d'una majúscula (o «, ¿), o al final d'un paràgraf o
 * d'un punt de llista. Les fórmules en una línia a part són de la frase que les presenta.
 */
function trossos(src) {
  const out = [], ts = T.tok(src);
  let f = '';
  const tanca = () => {
    const [, a, s, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(f);
    for (const [k, v] of [['sep', a], ['s', s], ['sep', b]]) if (v) out.push({[k]: v});
    f = '';
  };
  ts.forEach((t, i) => {
    if (['par', 'skip', 'ibeg', 'iend', 'item'].includes(t.t)) { tanca(); out.push({sep: t.src, item: t.t === 'item', fiLlista: t.t === 'iend', par: t.t === 'par' || t.t === 'skip'}); return; }
    if (t.t === 'D') { f += t.src; const seg = ts[i + 1]; if (!seg || (seg.t === 'txt' && /^\s*[A-ZÀ-Ý«¿]/.test(seg.v))) tanca(); return; }
    if (t.t !== 'txt') { f += T.join([t]); return; }
    const p = t.v.split(/(?<=[.?!]»?\)?)(\s+)(?=[A-ZÀ-Ý«¿]|$)/);
    p.forEach((x, j) => {
      if (j % 2 === 0) f += x;
      else if (p[j + 1] === '' && !ts[i + 1]) f += x;
      else { tanca(); f = x; }
    });
  });
  tanca();
  if (out.map(x => x.s ?? x.sep).join('') !== src) throw new Error('les frases no tornen a donar la pista');
  return out;
}


/* ── 2. L'ENUNCIAT, NOMÉS DE LECTURA ───────────────────────────────── */

const FORMULES = (() => {                                                    // la macro \formulesinterval, tal com és a pistaccss.sty
  const s = fs.readFileSync(path.join(SRC, 'pistaccss.sty'), 'utf8'), i = s.indexOf('\\newcommand{\\formulesinterval}{') + 30;
  return s.slice(i + 1, T.brace(s, i) - 1).replace(/^%.*\n?|(?<!\\)%.*$/gm, '').replace(/^[\s\S]*?(?=\\begin\{itemize\})/, '');
})();
const BUIDES = new Set(['noindent', 'normalfont', 'scshape', 'hline', 'medskip', 'smallskip', 'bigskip', 'centering']);
const SIGNES = {',': '\u202f', ' ': ' ', '%': '%', '&': '&amp;', '#': '#', euro: '€', ldots: '…'};
/* Les llistes, les taules i els altres blocs no poden anar dins d'un <p>: es guarden a part i es posen al seu lloc al final. */
const blocs = [];
const bloc = h => `\n\n\u0001${blocs.push(h) - 1}\u0001\n\n`;
/** KaTeX no entén el «@{}» de les columnes d'un array. */
const formula = (t, d, tex = t.replace(/@\{[^{}]*\}/g, '')) => `<span class="${d ? 'D' : 'm'}" data-tex="${T.esc(tex)}"></span>`;

/** El text d'un enunciat en HTML; les fórmules, com a <span data-tex>, les dibuixa la pàgina. S'atura si troba una ordre que no coneix. */
function enunciat(s) {
  let h = '', i = 0;
  const grup = () => { while (s[i] === ' ') i++; const e = T.brace(s, i), g = s.slice(i + 1, e - 1); i = e; return g; };
  while (i < s.length) {
    const r = s.slice(i);
    let m;
    if (s[i] === '$') { const e = s.indexOf('$', i + 1); h += formula(s.slice(i + 1, e)); i = e + 1; }
    else if (r.startsWith('\\[')) { const e = s.indexOf('\\]', i); h += formula(s.slice(i + 2, e).trim(), true); i = e + 2; }
    else if ((m = /^\\begin\{(\w+)\}(?:\[[^\]]*\])?/.exec(r))) {
      let n = 1, e = i + m[0].length;
      const re = new RegExp(`\\\\(begin|end)\\{${m[1]}\\}`, 'g');
      re.lastIndex = e;
      let k;
      while (n && (k = re.exec(s))) n += k[1] === 'begin' ? 1 : -1;
      const dins = s.slice(e, k.index);
      i = re.lastIndex;
      if (m[1] === 'center') h += bloc(`<div class="centre">${enunciat(dins).trim()}</div>`);
      else if (m[1] === 'itemize' || m[1] === 'enumerate') {
        const items = [];
        let nivell = 0;
        dins.split(/(\\begin\{\w+\}|\\end\{\w+\}|\\item(?:\[[^\]]*\])?)/).forEach(t => {
          if (/^\\begin/.test(t)) nivell++;
          if (/^\\end/.test(t)) nivell--;
          if (/^\\item/.test(t) && !nivell) items.push(''); else if (items.length) items[items.length - 1] += t;
        });
        const l = m[1] === 'itemize' ? 'ul' : 'ol';
        h += bloc(`<${l}>${items.map(t => `<li>${enunciat(t.trim())}</li>`).join('')}</${l}>`);
      } else if (m[1] === 'tabular') {
        const files = dins.replace(/^\{[^}]*\}/, '').replace(/\\hline/g, '').split('\\\\').map(f => f.trim()).filter(Boolean);
        h += bloc(`<table>${files.map(f => `<tr>${f.split('&').map(c => `<td>${enunciat(c.trim())}</td>`).join('')}</tr>`).join('')}</table>`);
      } else throw new Error('entorn ' + m[1]);
    }
    else if ((m = /^\\([a-zA-Z]+\*?|[^a-zA-Z])\s?/.exec(r))) {
      const c = m[1];
      i += c.length + 1;
      if (BUIDES.has(c)) { while (/[ \n]/.test(s[i] || '')) i++; }
      else if (c in SIGNES) { h += SIGNES[c]; if (s.startsWith('{}', i)) i += 2; }
      else if (c === 'textit') h += `<i>${enunciat(grup())}</i>`;
      else if (c === 'textbf') h += `<b>${enunciat(grup())}</b>`;
      else if (c === 'textnormal') h += `<span class="punts">${enunciat(grup())}</span>`;
      else if (c === 'hspace*') { grup(); h += ' '; }
      else if (c === 'section*') grup();
      else if (c === 'subsection*') h += `\n\n${enunciat(grup())}\n\n`;
      else if (c === 'textcolor') { grup(); h += enunciat(grup()); }
      else if (c === 'formulesinterval') h += bloc(`<details><summary>Fórmules de l’enunciat</summary>${enunciat(FORMULES)}</details>`);
      else throw new Error('ordre \\' + c);
    }
    else if (s[i] === '~') { h += ' '; i++; }
    else if (s[i] === '{' || s[i] === '}') i++;
    else if ((m = /^\n\s*\n\s*/.exec(r))) { h += '\n\n'; i += m[0].length; }
    else if (r.startsWith('---')) { h += '—'; i += 3; }
    else h += T.esc(s[i++]);
  }
  return h;
}
const posaBlocs = h => h.replace(/\s*\u0001(\d+)\u0001\s*/g, (_, i) => posaBlocs(blocs[i]));
const paragrafs = h => h.split(/\n\n+/).map(p => p.trim()).filter(Boolean).map(p => (/^\u0001\d+\u0001$/.test(p) ? posaBlocs(p) : `<p>${posaBlocs(p)}</p>`)).join('');


/* ── 3. LES DADES D'UN LOT, I LA PÀGINA ────────────────────────────── */

function dadesLot(num) {
  const lot = LOTS[num - 1], c = {document: {addEventListener() {}}, window: {}};
  vm.createContext(c);
  vm.runInContext(['config.js', 'exercicis.js'].map(f => fs.readFileSync(path.join(CCSS, f), 'utf8')).join('\n') + '\n;this.E = EXERS;', c);
  const fitxes = new Map(Object.values(c.E).flat().map(e => [e.id, e]));
  // a quantes pistes de les 66 surt cada frase
  const surt = new Map();
  for (const id of TOTES) parteix(fs.readFileSync(fitxer(id), 'utf8')).forEach(p => new Set(trossos(p.pista).map(t => t.s).filter(Boolean)).forEach(s => surt.set(s, (surt.get(s) || 0) + 1)));
  const frases = {}, clau = new Map();
  const exercicis = lot.ids.map(id => ({
    id, titol: fitxes.get(id).titol, ref: `${fitxes.get(id).conv} ${fitxes.get(id).any}`,
    parts: parteix(fs.readFileSync(fitxer(id), 'utf8')).map((p, i) => {
      const nom = (/\\subsection\*\{(?:\\textit\{([^}]*)\}|([\d.]+))(?![\s\S]*\\subsection)/.exec(p.enun) || []).slice(1).find(Boolean) || '';
      let par = false, item = 0;
      const linies = [];
      for (const t of trossos(p.pista)) {
        if (t.sep !== undefined) { if (t.par) par = true; if (t.item) item = 1; if (t.fiLlista) { item = 0; par = false; } continue; }
        if (!clau.has(t.s)) { const k = `${id}_${i}_${linies.length}`; clau.set(t.s, k); frases[k] = {s: t.s, n: surt.get(t.s)}; }
        linies.push([clau.get(t.s), item, par && linies.length ? 1 : 0]);        // [clau, 0 text · 1 comença un punt de llista · 2 el continua, paràgraf nou]
        if (item === 1) item = 2;
        par = false;
      }
      return {nom, enun: paragrafs(enunciat(p.enun)), linies};
    }),
  }));
  return {lot: num, de: LOTS.length, nom: lot.nom, exercicis, frases};
}

function genera(katexDist, sortida, num) {
  const katex = globalThis.katex = require(path.resolve(katexDist, '..')), D = dadesLot(num);
  let formules = 0;
  const prova = (tex, d) => { formules++; katex.renderToString(T.prep(tex), {displayMode: d, throwOnError: true, macros: {...T.MACROS}, strict: 'ignore'}); };
  const mira = ts => ts.forEach(t => (t.t === 'wrap' ? mira(t.kids) : t.t === 'm' || t.t === 'D' ? prova(t.tex, t.t === 'D') : 0));
  Object.values(D.frases).forEach(f => mira(T.tok(f.s)));
  const desfes = s => s.replace(/&(amp|lt|gt|quot);/g, (_, e) => ({amp: '&', lt: '<', gt: '>', quot: '"'}[e]));
  for (const e of D.exercicis) for (const p of e.parts) for (const [, c, t] of p.enun.matchAll(/<span class="([mD])" data-tex="([^"]*)"/g)) prova(desfes(t), c === 'D');
  const json = JSON.stringify(D).replace(/</g, '\\u003c');
  const n = {exercicis: D.exercicis.length, frases: D.exercicis.flatMap(e => e.parts.flatMap(p => p.linies)).length};
  let html = fs.readFileSync(path.join(__dirname, 'plantilla-frases.html'), 'utf8');
  const posa = (marca, text) => { if (!html.includes(marca)) throw new Error('a la plantilla falta ' + marca); html = html.split(marca).join(text); };
  const nom = D.nom[0].toLowerCase() + D.nom.slice(1);
  posa('__TITOL__', 'Pistes de CCSS, frase per frase');
  posa('__CERCA__', `Revisió de les pistes de la PAU de Matemàtiques Aplicades a les Ciències Socials, lot ${D.lot}: ${nom}. Sota de cada enunciat hi ha la pista en un requadre blau.`);
  posa('__INTRO__', `Lot ${D.lot} de ${D.de}: ${nom}. Són ${n.exercicis} exercicis i ${n.frases} frases.`);
  posa('/*__CORE__*/', fs.readFileSync(CORE, 'utf8')); posa('__DADES__', json);
  fs.writeFileSync(sortida, html);
  console.log(`Lot ${num}: ${n.exercicis} exercicis, ${n.frases} frases (${Object.keys(D.frases).length} de diferents), ${formules} fórmules correctes → ${sortida} (${(html.length / 1024).toFixed(0)} kB)`);
}


/* ── 4. ELS CANVIS, ALS .tex ───────────────────────────────────────── */

/** Canvia cada frase «original» per «nou» a totes les pistes on surt. Una frase buida s'esborra (amb l'espai que la segueix). */
function aplica(fitxerCanvis) {
  const canvis = new Map(JSON.parse(fs.readFileSync(fitxerCanvis, 'utf8')).map(c => [c.original, c.nou.trim()])), fets = new Map();
  for (const id of TOTES) {
    let s = fs.readFileSync(fitxer(id), 'utf8'), tocat = false;
    for (const p of parteix(s).reverse()) {                                  // del final al principi: les posicions anteriors no canvien
      const ts = trossos(p.pista);
      if (!ts.some(t => canvis.has(t.s))) continue;
      const nova = ts.map((t, i) => {
        if (t.s === undefined) return i && canvis.get(ts[i - 1].s) === '' && /^\s*$/.test(t.sep) ? '' : t.sep;
        if (!canvis.has(t.s)) return t.s;
        fets.set(t.s, (fets.get(t.s) || []).concat(id));
        return canvis.get(t.s);
      }).join('').replace(/[ \n]+$/, '');
      s = s.slice(0, p.des) + nova + s.slice(p.fins);
      tocat = true;
    }
    if (tocat) fs.writeFileSync(fitxer(id), s);
  }
  for (const [o, n] of canvis) console.log(fets.has(o) ? `✓ ${fets.get(o).join(', ')}` : '✗ NO TROBADA', '\n   −', o.replace(/\n/g, ' '), '\n   +', n.replace(/\n/g, ' ') || '(esborrada)');
  const pistes = [...new Set([...fets.values()].flat())];
  console.log(`\n${fets.size} de ${canvis.size} frases canviades. Ara compila:\n  python3 ccss/pistes/build.py ${pistes.join(' ')}`);
  if (fets.size < canvis.size) process.exitCode = 1;
}

const [ordre, a, b, c] = process.argv.slice(2);
if (ordre === 'genera' && b) genera(a, b, Number(c || LOTS.length));
else if (ordre === 'aplica' && a) aplica(a);
else { console.log('Ús: frases.js genera <katex/dist> <sortida.html> [lot]  |  frases.js aplica <canvis.json>'); process.exitCode = 1; }
