/* El punt dels milers, sempre i a tot arreu (David, 23/12/2026): «1.250», i mai «1250» ni «1 250». Els decimals no en porten.
   Ho fan servir comprova.js i ../../ccss/proves/comprova-procediments.js. */
'use strict';

const SENSE_MILERS = /(?<![\d.]|\d,\d*|\{,\}\d*)\d{4,}|\d(?:\\[, ]|[ \u00a0\u202f])\d{3}(?!\d)/;

/** El que es veu d'una fila o d'un text: sense claus ni colors; d'un esquema (SVG), només els rètols. */
const visible = t => (t.startsWith('<svg') ? [...t.matchAll(/>([^<>]+)</g)].map(m => m[1]).join(' · ')
  : t.replace(/\\htmlData\{[^}]*\}|\\textcolor\{[^}]*\}/g, ''));

/** Si hi falta algun punt, diu a quin nombre i a quin text; si no, null. */
module.exports = function faltaElPunt(t) {
  const net = visible(t), m = net.match(SENSE_MILERS);
  return m && `falta el punt dels milers a «${m[0]}»: «${net.slice(Math.max(0, m.index - 40), m.index + 40)}»`;
};
