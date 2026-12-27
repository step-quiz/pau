/* ═══════════════════════════════════════════════════════════════════
   proves/llegeix-esbos.js — Llegeix un dibuix de Grafiques.esbos
   ───────────────────────────────────────────────────────────────────
   El dibuix es comprova com ho faria una persona: les marques dels eixos
   diuen quina escala té, i d'aquí surten els punts de la corba i les
   rectes discontínues, en les coordenades de la funció. No fa servir res
   de grafiques.js. El fan servir comprova.js i, a CCSS,
   ccss/proves/comprova-procediments.js.
   ═══════════════════════════════════════════════════════════════════ */
'use strict';

/** «−3/2» → −1.5; «1.000» → 1000; «0,5» → 0.5; «3π/2» → 4.71… */
function nombre(t) {
  const pi = /^(−?)(\d*)π(?:\/(\d+))?$/.exec(t);
  if (pi) return (pi[1] ? -1 : 1) * (Number(pi[2]) || 1) * Math.PI / (Number(pi[3]) || 1);
  const [a, b] = t.replace(/−/g, '-').split('/').map(x => Number(x.replace(/\.(?=\d{3})/g, '').replace(',', '.')));
  return a / (b === undefined ? 1 : b);
}

/** La recta que passa per dos parells [píxel, valor]: píxel → valor. */
function escala(marques, eix) {
  if (marques.length < 2) throw new Error(`l'eix ${eix} té ${marques.length} marques, i en calen dues`);
  const [p, q] = [marques[0], marques[marques.length - 1]], k = (q[1] - p[1]) / (q[0] - p[0]);
  // Una marca amb un nombre que no és el seu: l'escala no seria la mateixa a tot l'eix.
  for (const [px, v] of marques) if (Math.abs(p[1] + k * (px - p[0]) - v) > 0.15 * Math.abs(k) + 1e-9) throw new Error(`l'eix ${eix}: la marca ${v} no és al seu lloc`);
  return px => p[1] + k * (px - p[0]);
}

/**
 * {x(px), y(py): de píxels a coordenades; dx, dy: quant val un píxel; asimptotes: [{v} | {h} | {m, n}]; corba: [[x, y, comença]], «comença» si hi
 * ha un tros nou; punts: [{x, y, obert}]; retols: [text]}.
 */
function llegeixEsbos(svg) {
  if (!svg.startsWith('<svg') || /NaN|Infinity|undefined/.test(svg)) throw new Error('dibuix mal fet');
  const N = '(-?[\\d.]+)', tots = re => [...svg.matchAll(new RegExp(re, 'g'))].map(m => m.slice(1));
  const mx = tots(`<text class="petit" x="${N}" y="${N}" text-anchor="middle">([^<]*)</text>`).map(([x, , t]) => [+x, nombre(t)]);
  const my = tots(`<text class="petit" x="${N}" y="${N}" text-anchor="end">([^<]*)</text>`).map(([, y, t]) => [+y - 4, nombre(t)]);
  const x = escala(mx, 'x'), y = escala(my, 'y'), dx = Math.abs(x(1) - x(0)), dy = Math.abs(y(1) - y(0));
  const asimptotes = tots(`<line class="asimptota" x1="${N}" y1="${N}" x2="${N}" y2="${N}"/>`).map(l => l.map(Number)).map(([a, b, c, d]) => {
    if (a === c) return {v: x(a)};
    const m = (y(d) - y(b)) / (x(c) - x(a));
    return b === d ? {h: y(b)} : {m, n: y(b) - m * x(a)};
  });
  const corba = tots('<path class="corba[^"]*" d="([^"]*)"/>').flatMap(([d]) => [...d.matchAll(/([ML])(-?[\d.]+) (-?[\d.]+)/g)].map(m => [x(+m[2]), y(+m[3]), m[1] === 'M']));
  const punts = tots(`<circle class="punt-esbos( obert)?" cx="${N}" cy="${N}"`).map(([o, a, b]) => ({x: x(+a), y: y(+b), obert: Boolean(o)}));
  const retols = tots('<text class="retol[^"]*"[^>]*>([^<]*)</text>').map(([t]) => t);
  return {x, y, dx, dy, asimptotes, corba, punts, retols};
}

/**
 * La corba dibuixada és la gràfica de f: null, o què falla. Cada punt pot ser a un píxel, com a molt, d'on toca (en vertical, el que hi hagi
 * entre un punt i els del costat: prop d'una asímptota la corba és gairebé vertical).
 */
function fallaCorba(e, f, {ymin = -Infinity, ymax = Infinity} = {}) {
  if (e.corba.length < 20) return 'no hi ha corba';
  for (const [x, y] of e.corba) {
    if (y <= ymin || y >= ymax) continue;                          // retallat, molt lluny de la finestra
    const v = [x - 0.12 * e.dx, x, x + 0.12 * e.dx].map(f).filter(Number.isFinite);
    if (v.length < 3 && [x - 0.5 * e.dx, x + 0.5 * e.dx].map(f).some(Number.isFinite)) continue;   // l'extrem del domini, a mig píxel
    if (!v.length) return `la corba passa per x = ${x.toFixed(3)}, on la funció no existeix`;
    if (y < Math.min(...v) - e.dy || y > Math.max(...v) + e.dy) return `la corba passa per (${x.toFixed(3)}, ${y.toFixed(3)}), i f(${x.toFixed(3)}) = ${f(x).toFixed(3)}`;
  }
  return null;
}

module.exports = {llegeixEsbos, fallaCorba};
