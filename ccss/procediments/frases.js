#!/usr/bin/env node
/* Les frases dels procediments de CCSS, una per una: la pàgina on el David les revisa.
     node ccss/procediments/frases.js <katex/dist> <sortida.html>
   Fa servir la pàgina de les pistes (../pistes/editor/plantilla-frases.html i EDITOR-FRASES-PISTES.md, §7).
   Moltes frases es repeteixen amb altres nombres: cada una surt un sol cop, al primer pas on apareix. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const CORE = path.join(__dirname, '../../pistes/editor/wysiwyg/tex-core.js');
require(CORE);
const T = globalThis.TexCore;
const [katexDist, sortida] = process.argv.slice(2);
if (!sortida) { console.log('Ús: frases.js <katex/dist> <sortida.html>'); process.exit(1); }
const katex = globalThis.katex = require(path.resolve(katexDist, '..'));

const PAGINES = [['ingressos', 'Ingressos'], ['interval', 'Interval'], ['normal', 'Normal'], ['sistema-text', 'SistemaText'], ['taula', 'Taula']];
const CASOS_INTERVAL = ['mitjana, σ coneguda', 'mitjana, mostra gran, 95 %', 'mitjana, mostra gran, 99 %', 'proporció, valor antic fora', 'proporció, valor antic dins'];

/** Com a les pistes: «%» escrit «\%», i cap espai dur (l'editor els torna així). */
const net = t => t.replace(/\u00a0/g, ' ').replace(/(\$[^$]*\$)|[%&#]/g, (x, f) => f || '\\' + x).trim();
const talla = t => net(t).split(/(?<=[.?!]»?\)?)\s+(?=[A-ZÀ-Ý«¿$])/);
/** La frase sense fórmules ni nombres: dues d'iguals surten de la mateixa línia de codi. */
const motlle = t => t.replace(/\$[^$]*\$/g, '$').replace(/\d+([.,]\d+)*/g, '#');
const senseMarques = t => t.replace(/^§/, '').replace(/\{\{[^|}]*\|[^|}]*\|(.*?)\}\}/g, '$1');

const exercicis = [], frases = {}, files = [], fila = new Map(), clau = new Map();
const numFila = t => { if (!fila.has(t)) { fila.set(t, files.length); files.push(t); } return fila.get(t); };
let camps = 0;

for (const [nom, global] of PAGINES) {
  const html = fs.readFileSync(path.join(__dirname, nom + '.html'), 'utf8'), c = vm.createContext({console, katex});
  c.globalThis = c.window = c;
  for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) if (!/^https|motor\.js/.test(src)) vm.runInContext(fs.readFileSync(path.join(__dirname, src), 'utf8'), c);
  const P = c[global];
  P.exemples.forEach((v, e) => {
    const id = `${nom}-${v.p || e + 1}`, passos = P.passos(v), enunciat = P.enunciat(v) || senseMarques(passos[0].files[0]);
    const linia = (s, k) => {
      const m = nom + '|' + motlle(s);
      if (clau.has(m)) { frases[clau.get(m)].n++; return [s, 0, 0]; }
      clau.set(m, k); frases[k] = {s, n: 1}; camps++;
      return [k, 0, 0];
    };
    const parts = [{titol: 'Enunciat', enun: '', linies: talla(enunciat.replace(/\n/g, ' ')).map((s, i) => linia(s, `${id}_e_${i}`))}];
    passos.forEach((p, i) => {
      const linies = talla(p.text).map((s, j) => linia(s, `${id}_${i + 1}_${j}`));
      if (linies.some(l => frases[l[0]])) parts.push({titol: `Pas ${i + 1} de ${passos.length}`, enun: '', files: p.files.filter(Boolean).map(numFila), linies});
    });
    const adreca = new URLSearchParams(P.escriuAdreca(v)).toString();
    exercicis.push({id, titol: v.p ? P.nomExemple(v) : `Interval de confiança: ${CASOS_INTERVAL[e]}`, ref: P.titol, url: `https://pau.step-quiz.net/ccss/procediments/${nom}.html?${adreca}`, parts});
  });
}

const mira = ts => ts.forEach(t => (t.t === 'wrap' ? mira(t.kids) : t.t === 'm' ? katex.renderToString(T.prep(t.tex), {throwOnError: true, strict: 'ignore'}) : 0));
Object.values(frases).forEach(f => mira(T.tok(f.s)));
const D = {repetida: 'surt en # llocs, amb altres dades: es canvia a tots', exercicis, frases, files};
let h = fs.readFileSync(path.join(__dirname, '../pistes/editor/plantilla-frases.html'), 'utf8');
const posa = (m, t) => { if (!h.includes(m)) throw new Error('a la plantilla falta ' + m); h = h.split(m).join(t); };
posa('__TITOL__', 'Procediments de CCSS, frase per frase');
posa('__CERCA__', 'Revisió dels textos dels cinc procediments animats de CCSS: enunciats i passos, amb la pissarra de cada pas.');
posa('__INTRO__', `Són els cinc procediments nous: ${exercicis.length} problemes i ${camps} frases. Les que es repeteixen amb altres nombres només surten un cop; en gris hi ha les que ja has vist abans.`);
posa('/*__CORE__*/', fs.readFileSync(CORE, 'utf8')); posa('__DADES__', JSON.stringify(D).replace(/</g, '\\u003c'));
fs.writeFileSync(sortida, h);
console.log(`${exercicis.length} problemes, ${camps} frases, ${files.length} files de pissarra → ${sortida} (${(h.length / 1024).toFixed(0)} kB)`);
