/* ═══════════════════════════════════════════════════════════════════
   funcio-racional.js — Procediment de CCSS: una funció racional en context
   ───────────────────────────────────────────────────────────────────
   Tres problemes inventats, amb les tres preguntes de sempre: el valor inicial, el màxim i què passa a llarg termini (el límit a
   l'infinit, comparant els graus). Guió escrit com a dades: vegeu guio-escrit.js. Adreça: funcio-racional.html?p=grip
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const Gr = arrel.Grafiques;

/** El guió comú. d: les dades, en TeX (vegeu PROBLEMES). La derivada va per la regla del quocient, i després només es mira el numerador. */
function guio(d) {
  const f = `\\dfrac{${d.dalt}}{${d.baix}}`;
  return [
    {f: 1, tex: `f(0) = ${d.zero[0]}`, text: `Primera pregunta: al principi, $t = 0$. Substitueix $t$ per $0$ a la funció.`},
    {f: 1, tex: ` = ${d.zero[1]}`, text: `Opera. Al principi, ${d.diuZero}.`},
    {f: 2, tex: `f'(t) = \\dfrac{(${d.derivades[0]}) \\cdot (${d.baix}) - (${d.dalt}) \\cdot (${d.derivades[1]})}{(${d.baix})^{2}}`, text: 'Segona pregunta: el màxim. Deriva la funció amb la regla del quocient.'},
    {f: 3, tex: `f'(t) = \\dfrac{${d.numerador}}{(${d.baix})^{2}}`, text: 'Multiplica i agrupa els termes del numerador. El denominador, deixa\'l com està.'},
    {f: 4, tex: `${d.numerador} = 0`, eq: true, text: 'Resol $f\'(t) = 0$. Una fracció val $0$ si el numerador val $0$ i el denominador no.'},
    {f: 4, tex: `\\ \\Rightarrow\\ t^{2} = ${d.max * d.max}`, eq: true, text: `Aïlla $t^{2}$.`},
    {f: 4, tex: `\\ \\Rightarrow\\ t = ${d.max}`, eq: true, text: `El temps no pot ser negatiu. Per tant, només val la solució positiva, $t = ${d.max}$.`},
    {f: 5, tex: `f'(${d.proves[0][0]}) = ${d.proves[0][1]} > 0,\\quad f'(${d.proves[1][0]}) = ${d.proves[1][1]} < 0`, text: `Mira el signe de $f'$ abans i després de $t = ${d.max}$. Primer la funció creix i després decreix. Per tant, hi ha un màxim.`},
    {f: 6, tex: `f(${d.max}) = ${d.cim[0]}`, text: `Calcula quant val la funció al màxim: substitueix $t$ per $${d.max}$.`},
    {f: 6, tex: ` = ${d.cim[1]}`, text: 'Opera.'},
    {f: 7, tex: `\\lim\\limits_{t \\to +\\infty} ${f} = ${d.limit}`, text: `Tercera pregunta: a llarg termini vol dir quan $t$ es fa tan gran com vulguis. És el límit a l'infinit. ${d.motiu}`},
    {f: 8, tex: Gr.esbos({f: d.fn, trams: [{a: 0, b: Infinity, tancatA: true}], x: d.finestra.x, y: d.finestra.y, alt: 230, asimptotes: [{h: d.limit}], punts: [{x: 0, y: d.fn(0)}, {x: d.max, y: d.fn(d.max)}]}),
      text: `La gràfica ho resumeix: comença a $(0,\\ ${d.fn(0)})$, té el màxim a $(${d.max},\\ ${d.fn(d.max)})$ i després s'acosta a la recta $y = ${d.limit}$.`},
  ];
}

const PROBLEMES = Object.freeze([
  {
    id: 'grip', nom: 'Una epidèmia de grip',
    text: 'El nombre de persones amb grip en un poble, en centenars, és $f(t) = \\dfrac{40t}{t^{2} + 16}$, on $t$ són les setmanes des que comença el recompte. '
      + '[o:Quants malalts hi ha al principi? Quan n\'hi ha més, i quants? Què passa a llarg termini]?',
    demanen: 'Tres coses: el valor inicial, el màxim i què passa quan el temps es fa molt gran.',
    guio: guio({fn: t => 40 * t / (t * t + 16), dalt: '40t', baix: 't^{2} + 16', zero: ['\\dfrac{40 \\cdot 0}{0^{2} + 16}', '0'], diuZero: 'no hi ha cap malalt', derivades: ['40', '2t'], numerador: '-40t^{2} + 640',
      max: 4, proves: [['1', '\\dfrac{600}{289}'], ['5', '\\dfrac{-360}{1.681}']], cim: ['\\dfrac{40 \\cdot 4}{4^{2} + 16}', '\\dfrac{160}{32} = 5'], limit: 0,
      motiu: 'El grau del numerador, $1$, és més petit que el del denominador, $2$. Per tant, val $0$.', finestra: {x: [-1.5, 22], y: [-0.9, 5.8]}}),
    resposta: 'Al principi no hi ha cap malalt. El màxim és al cap de 4 setmanes, amb 5 centenars de malalts, és a dir, 500 persones. A llarg termini, el nombre de malalts s\'acosta a 0.',
  },
  {
    id: 'bacteris', nom: 'Un cultiu de bacteris',
    text: 'El nombre de bacteris d\'un cultiu, en milions, és $f(t) = \\dfrac{10t^{2} + 40t + 40}{t^{2} + 4}$, on $t$ són les hores que han passat. '
      + '[o:Quants bacteris hi ha al principi? Quan n\'hi ha més, i quants? Què passa a llarg termini]?',
    demanen: 'Tres coses: el valor inicial, el màxim i què passa quan el temps es fa molt gran.',
    guio: guio({fn: t => (10 * t * t + 40 * t + 40) / (t * t + 4), dalt: '10t^{2} + 40t + 40', baix: 't^{2} + 4', zero: ['\\dfrac{10 \\cdot 0^{2} + 40 \\cdot 0 + 40}{0^{2} + 4}', '\\dfrac{40}{4} = 10'], diuZero: 'hi ha $10$ milions de bacteris',
      derivades: ['20t + 40', '2t'], numerador: '-40t^{2} + 160', max: 2, proves: [['1', '\\dfrac{120}{25}'], ['3', '\\dfrac{-200}{169}']],
      cim: ['\\dfrac{10 \\cdot 2^{2} + 40 \\cdot 2 + 40}{2^{2} + 4}', '\\dfrac{160}{8} = 20'], limit: 10,
      motiu: 'Els dos graus són iguals. Per tant, val el quocient dels coeficients de $t^{2}$, $\\frac{10}{1} = 10$.', finestra: {x: [-1.5, 22], y: [-3.5, 23]}}),
    resposta: 'Al principi hi ha 10 milions de bacteris. El màxim és al cap de 2 hores, amb 20 milions. A llarg termini, el nombre de bacteris s\'acosta a 10 milions.',
  },
  {
    id: 'gel', nom: 'Vendes de gel',
    text: 'Les vendes d\'una fàbrica de gel, en tones per dia, són $f(t) = \\dfrac{60t}{t^{2} - 4t + 16}$, on $t$ són els mesos des que va obrir. '
      + '[o:Quant venia el dia que va obrir? Quan ven més, i quant? Què passa a llarg termini]?',
    demanen: 'Tres coses: el valor inicial, el màxim i què passa quan el temps es fa molt gran.',
    guio: guio({fn: t => 60 * t / (t * t - 4 * t + 16), dalt: '60t', baix: 't^{2} - 4t + 16', zero: ['\\dfrac{60 \\cdot 0}{0^{2} - 4 \\cdot 0 + 16}', '0'], diuZero: 'no ven res', derivades: ['60', '2t - 4'], numerador: '-60t^{2} + 960',
      max: 4, proves: [['2', '\\dfrac{720}{144}'], ['6', '\\dfrac{-1.200}{784}']], cim: ['\\dfrac{60 \\cdot 4}{4^{2} - 4 \\cdot 4 + 16}', '\\dfrac{240}{16} = 15'], limit: 0,
      motiu: 'El grau del numerador, $1$, és més petit que el del denominador, $2$. Per tant, val $0$.', finestra: {x: [-1.5, 22], y: [-2.6, 17.5]}}),
    resposta: 'El dia que va obrir no venia res. Ven més al cap de 4 mesos: 15 tones per dia. A llarg termini, les vendes s\'acosten a 0.',
  },
]);

arrel.FuncioRacional = arrel.GuioEscrit.procediment({
  titol: 'Una funció racional en context', categoria: 'analisi', files: 10, PROBLEMES,
  notaEditor: 'Al principi: substitueix t = 0. El màxim: la derivada. A llarg termini: el límit a l\'infinit, comparant els graus.',
});

})(globalThis);
