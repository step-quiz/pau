// Les pàgines de procediments d'una carpeta, llegides de la carpeta mateixa: així cap eina no en té una llista escrita a mà,
// i una pàgina nova no es pot quedar sense comprovar. Ho fan servir ../../ccss/proves/comprova-procediments.js,
// prova-navegador.js i ../../ccss/procediments/frases/frases.js.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

/** [{nom: 'normal', global: 'Normal', scripts: [rutes, sense KaTeX ni motor.js]}…], per ordre alfabètic. */
function pagines(carpeta) {
  return fs.readdirSync(carpeta).filter(f => f.endsWith('.html')).sort().map(f => {
    const html = fs.readFileSync(path.join(carpeta, f), 'utf8'), m = html.match(/Motor\.inicia\((\w+)\)/);
    if (!m) throw new Error(`${f}: no hi ha cap «Motor.inicia(…)»`);
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(s => s[1]).filter(s => !/^https?:|motor\.js/.test(s));
    return {nom: f.slice(0, -'.html'.length), global: m[1], scripts: scripts.map(s => path.join(carpeta, s))};
  });
}

/** Les mateixes pàgines, amb el procediment de cadascuna: [{nom, P}…]. Els scripts es carreguen com a la pàgina, un sol cop. */
function carregaPagines(carpeta) {
  const llista = pagines(carpeta);
  for (const f of new Set(llista.flatMap(p => p.scripts))) vm.runInThisContext(fs.readFileSync(f, 'utf8'), {filename: f});
  return llista.map(({nom, global}) => {
    if (!globalThis[global]) throw new Error(`${nom}.html: no existeix «${global}»`);
    return {nom, P: globalThis[global]};
  });
}

/** L'adreça de cada exemple d'una pàgina: «ingressos.html?p=teatre». */
const adreces = ({nom, P}) => P.exemples.map(e => {
  const a = Object.entries(P.escriuAdreca({...P.perDefecte, ...e})).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  return `${nom}.html${a ? '?' + a : ''}`;
});

module.exports = {carregaPagines, adreces};
