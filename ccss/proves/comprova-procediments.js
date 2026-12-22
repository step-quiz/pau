// Proves dels procediments propis de CCSS (ccss/procediments/). No necessita res més que Node.
// Ús:  node ccss/proves/comprova-procediments.js          (amb KATEX=<katex 0.16.9>/dist, també comprova que KaTeX dibuixa totes les fórmules)
//
// Com a ../../procediments/proves/comprova.js, els resultats esperats es calculen aquí, amb un model a part: no es
// fa servir mai cap càlcul del procediment per comprovar-lo. De cada pas de cada guió es comprova:
//   1. les claus: úniques, i el cursor, les fusions i els canvis de nom només fan servir símbols que hi són;
//   2. la veritat: cada «=» de cada línia uneix dos valors iguals (o la mateixa funció, si hi ha x), i cada «≈»,
//      un valor i el seu arrodoniment;
//   3. el resultat: el màxim ho és de debò, i l'interval i la conclusió són els del model.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const CCSS = path.resolve(__dirname, '..'), COMU = path.join(CCSS, '..', 'procediments');
for (const f of ['mates.js', 'formules.js', 'dades.js']) vm.runInThisContext(fs.readFileSync(path.join(COMU, f), 'utf8'), {filename: f});
for (const f of ['ingressos.js', 'interval.js']) vm.runInThisContext(fs.readFileSync(path.join(CCSS, 'procediments', f), 'utf8'), {filename: f});
const {Ingressos, Interval} = globalThis;
const katex = process.env.KATEX ? require(path.join(path.resolve(process.env.KATEX), 'katex.min.js')) : null;

let errors = 0, fetes = 0;
function espera(cond, text) { fetes++; if (!cond) { errors++; if (errors <= 25) console.log('MALAMENT:', typeof text === 'function' ? text() : text); } }
const proper = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const iguals = (a, b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());


/* ── 1. LECTURA DEL TeX ────────────────────────────────────────────── */

/** El grup {…} que comença a t[i]: [contingut, posició de després]. */
function grup(t, i) {
  let n = 0, j = i;
  do { if (t[j] === '{') n++; else if (t[j] === '}') n--; j++; } while (n && j < t.length);
  return [t.slice(i + 1, j - 1), j];
}
/** Treu una ordre d'un argument (o de dos, i es queda amb «fes»), encara que n'hi hagi de niades. */
function treu(t, ordre, args, fes) {
  for (let i = t.indexOf(ordre + '{'); i >= 0; i = t.indexOf(ordre + '{')) {
    const trossos = [];
    let j = i + ordre.length;
    for (let k = 0; k < args; k++) { const [g, seg] = grup(t, j); trossos.push(g); j = seg; }
    t = t.slice(0, i) + fes(...trossos) + t.slice(j);
  }
  return t;
}
const senseClaus = t => ['\\mathbin', '\\mathrel'].reduce((s, o) => treu(s, o, 1, a => a), treu(t, '\\htmlData', 2, (_, a) => a));

/** Una expressió de TeX (sense claus) com a funció de x. */
function valor(tex) {
  let t = tex.replace(/\{,\}/g, '.');
  t = treu(t, '\\text', 1, () => '');
  t = treu(treu(t, '\\dfrac', 2, (a, b) => `((${a})/(${b}))`), '\\frac', 2, (a, b) => `((${a})/(${b}))`);
  t = treu(t, '\\sqrt', 1, a => `Math.sqrt(${a})`);
  t = t.replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '**$1').replace(/\\[ ,]/g, '').replace(/(\d|\))\s*(?=[x(])/g, '$1*');
  if (!/^[\d\s.+\-*/()x]*$/.test(t.replace(/Math\.sqrt/g, ''))) throw new Error(`no sé llegir «${tex}»`);
  return new Function('x', `return ${t};`);
}

/** Cada «=» i cada «≈» d'una cadena «a = b ≈ c» és cert (per a uns quants valors de x). */
function comprovaCadena(tex, on) {
  const net = senseClaus(tex);
  const parts = net.split(/(=|\\approx)/);
  const esNom = s => !s.replace(/\\text\{[^}]*\}/g, '').trim() || /^[A-Z]\(x\)$/.test(s.trim());      // «preu» o «I(x)»
  const vals = parts.filter((_, i) => i % 2 === 0).map(s => (esNom(s) ? null : valor(s)));
  parts.forEach((r, i) => {
    if (i % 2 === 0) return;
    const [a, b] = [vals[(i - 1) / 2], vals[(i + 1) / 2]];
    if (!a || !b) return;                                                    // «preu = …»: el primer membre és un nom
    for (const x of [0.5, 2, 7]) {
      if (r === '=') espera(proper(a(x), b(x)), () => `${on}: ${parts[i - 1]} = ${parts[i + 1]}`);
      else espera(Math.abs(a(x) - b(x)) <= 0.00005 + 1e-9 && !proper(a(x), b(x), 1e-10), () => `${on}: ${parts[i - 1]} ≈ ${parts[i + 1]}`);
    }
  });
  return vals;
}


/* ── 2. CLAUS I TEXTOS (com comprovaGuio, a comprova.js) ───────────── */

const clausDe = tex => [...tex.matchAll(/\\htmlData\{k=([^,}]+)|\{\{([^|}]*)\|/g)].map(m => m[1] || m[2]).filter(Boolean);
const PLURAL = /\b(podem|hem|tenim|veiem|volem|fem|sabem|obtenim|calculem|substituïm|escrivim|resolem)\b/i;

function comprovaGuio(passos, proc, on) {
  let A = null, abans = null;
  passos.forEach((p, i) => {
    const aqui = `${on}, pas ${i + 1}`;
    espera(p.files.length === proc.files && p.classes.length === proc.files, `${aqui}: nombre de files`);
    espera(p.text.trim() && p.text.split('$').length % 2 === 1, `${aqui}: text`);
    espera(!PLURAL.test(p.text), `${aqui}: primera persona del plural: ${p.text}`);
    const claus = p.files.flatMap(clausDe), B = new Set(claus);
    espera(B.size === claus.length, () => `${aqui}: claus repetides ${claus.filter((k, j) => claus.indexOf(k) !== j)}`);
    if (abans) espera(abans.files.join('\n') !== p.files.join('\n') || abans.classes.join() !== p.classes.join(), `${aqui}: idèntic a l'anterior`);
    const {reanomena = {}, fusiona = {}, cursor = {}} = p;
    if (!A) espera(!Object.keys(reanomena).length && !Object.keys(fusiona).length && !Object.keys(cursor).length, `${aqui}: el primer pas no anima res`);
    else {
      for (const [nova, vella] of Object.entries(reanomena)) espera(B.has(nova) && !A.has(nova) && A.has(vella) && !B.has(vella), `${aqui}: reanomena ${nova}←${vella}`);
      for (const [nova, velles] of Object.entries(fusiona)) espera(B.has(nova) && velles.every(k => A.has(k) && !B.has(k)), `${aqui}: fusiona ${nova}←${velles}`);
      const fonts = Object.values(fusiona).flat();
      espera(new Set(fonts).size === fonts.length, `${aqui}: un símbol es fusiona dues vegades`);
      for (const k of [cursor.clic, cursor.arrossega].filter(Boolean)) espera(A.has(k), `${aqui}: el cursor busca «${k}» i no hi és`);
      if (cursor.fins) espera(B.has(cursor.fins), `${aqui}: el cursor va a «${cursor.fins}» i no hi és`);
    }
    A = B; abans = p;
    if (katex) {
      const formules = p.files.filter(f => f && !/^[§<]/.test(f)).concat([...`${p.text}${p.files.filter(f => f.startsWith('§')).join('')}`.matchAll(/\$([^$]+)\$/g)].map(m => m[1]));
      for (const f of formules) {
        let ok = true;
        try { katex.renderToString(f, {throwOnError: true, trust: true, strict: false}); } catch (e) { ok = false; }
        espera(ok, () => `${aqui}: KaTeX no dibuixa ${f}`);
      }
    }
  });
}


/* ── 3. INGRESSOS MÀXIMS ───────────────────────────────────────────── */

/** El model, llegit de l'enunciat a mà: [base i pas del preu, base i pas de la quantitat, cost, x òptima, resposta]. */
const MODEL = {
  teatre:     {p: [24, -1], q: [100, 10], cost: 0, x: 7, preu: '17', total: '2890'},
  samarretes: {p: [30, -2], q: [50, 10], cost: 0, x: 5, preu: '20', total: '2000'},
  cotxes:     {p: [60, 5], q: [40, -2], cost: 0, x: 4, preu: '80', total: '2560'},
  cirerers:   {p: [20, 1], q: [90, -3], cost: 0, x: 5, preu: '25', total: '1875'},
  bicicletes: {p: [10, 1], q: [100, -5], cost: 2, x: 6, preu: '16', total: '980'},
  cafe:       {p: [1.5, -0.1], q: [240, 40], cost: 0.5, x: 2, preu: '1,30', total: '256'},
};
espera(iguals(Ingressos.PROBLEMES.map(p => p.id), Object.keys(MODEL)), 'el model té els mateixos problemes');
for (const {id} of Ingressos.PROBLEMES) {
  const m = MODEL[id], F = Ingressos.FILA, on = `ingressos, ${id}`;
  const preu = x => m.p[0] + m.p[1] * x, guany = x => preu(x) - m.cost, quant = x => m.q[0] + m.q[1] * x, f = x => guany(x) * quant(x);
  const df = x => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
  for (let x = -10; x <= 30; x += 0.25) espera(f(x) <= f(m.x) + 1e-9, `${on}: el model no té el màxim a x = ${m.x}`);
  espera(m.x !== Ingressos.INVENTAT.valor(), `${on}: el número inventat és la solució`);
  const passos = Ingressos.passos({p: id});
  comprovaGuio(passos, Ingressos, on);
  const vistes = new Set();
  passos.forEach((p, i) => p.files.forEach((tex, k) => {
    if (!tex || tex.startsWith('§') || k === F.cas) return;
    const aqui = `${on}, pas ${i + 1}, fila ${k}`;
    if (k === F.derivada || k === F.segona) {                                 // f'(x) = (…)' o = …;  f''(x) = … < 0
      const [, dreta] = senseClaus(tex).split('=');
      const pendent = dreta.match(/^\((.*)\)\^\{\\prime\}$/);
      const g = valor((pendent ? pendent[1] : dreta).split('<')[0]);
      for (const x of [0, 1.5, 6]) espera(proper(g(x), pendent ? f(x) : k === F.derivada ? df(x) : (df(x + 0.01) - df(x - 0.01)) / 0.02, 1e-4), `${aqui}: ${dreta}`);
      if (dreta.includes('<')) espera(g(0) < 0, `${aqui}: la segona derivada no és negativa`);
      return;
    }
    if (k === F.equacio || k === F.treball) {                                 // equacions amb la mateixa solució que f'(x) = 0
      const [a, b] = senseClaus(tex).split('=');
      if (/\\prime/.test(a)) { espera(b.trim() === '0', `${aqui}: ${tex}`); return; }
      const [va, vb] = [valor(a), valor(b)], d = x => va(x) - vb(x);
      espera(proper(d(m.x), 0) && !proper(d(m.x + 1), 0), `${aqui}: ${a} = ${b} no té la solució x = ${m.x}`);
      return;
    }
    const vals = comprovaCadena(tex, aqui).filter(Boolean);
    const esperat = {[F.a]: preu, [F.finalA]: preu, [F.guany]: guany, [F.finalG]: guany, [F.b]: quant, [F.finalB]: quant, [F.funcio]: f, [F.finalF]: f}[k];
    const general = /x/.test(senseClaus(tex).replace(/\\text\{[^}]*\}/g, '').replace(/^.*?=/, ''));
    const x0 = k >= F.finalA ? m.x : 3;
    for (const g of vals.slice(-1)) for (const x of general ? [0, 1, 2.5, 10] : [x0]) espera(proper(g(x), esperat(x)), () => `${aqui}: ${senseClaus(tex)}, i per x = ${x} hauria de ser ${esperat(x)}`);
    vistes.add(k);
  }));
  for (const k of [F.a, F.b, F.funcio, F.finalA, F.finalB, F.finalF].concat(m.cost ? [F.guany, F.finalG] : [])) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
  const final = passos[passos.length - 1].files[F.resposta];
  espera(new RegExp(`\\b${m.preu} (€|cirerers)`).test(final) && new RegExp(`\\b${m.total} (€|kg)`).test(final), `${on}: resposta ${final}`);
  espera(iguals(Ingressos.llegeixAdreca(Ingressos.escriuAdreca({p: id})).valors, {p: id}), `${on}: anada i tornada de l'adreça`);
}
espera(/no existeix/.test(Ingressos.llegeixAdreca({p: 'res'}).error || ''), 'ingressos: adreça desconeguda');


/* ── 4. INTERVAL DE CONFIANÇA ──────────────────────────────────────── */

const llegeixNum = t => Number(t.replace('{,}', '.').replace(',', '.'));
let dinsVist = 0, foraVist = 0;
function comprovaInterval(v) {
  const on = `interval ${JSON.stringify(v)}`, F = Interval.FILA, prop = v.cas === 'p';
  const z = [1.96, 2.58][v.c], centre = prop ? v.k / v.n : v.m;
  const E = z * (prop ? Math.sqrt(centre * (1 - centre) / v.n) : v.d / Math.sqrt(v.n));
  const antic = prop ? v.rp / 100 : v.r;
  const passos = Interval.passos(v);
  comprovaGuio(passos, Interval, on);
  for (const [i, p] of passos.entries()) {
    const aqui = `${on}, pas ${i + 1}`;
    // les dades: cada línia és certa, i amb els nombres de l'enunciat
    const dades = senseClaus(p.files[F.dades]).replace(/\\begin\{array\}\{ll\}|\\end\{array\}/g, '').split(/\\\\\[6pt\]/).map(l => l.split('&')[0].trim());
    for (const l of dades) {
      const [nom, ...resta] = l.split(/=|\\approx/);
      const esperat = {n: v.n, '\\bar{x}': v.m, '\\hat{p}': centre, '\\sigma': v.d, s: v.d, 'z_{\\gamma}': z}[nom.trim()];
      espera(esperat !== undefined, `${aqui}: lletra desconeguda «${nom}»`);
      resta.forEach(r => espera(Math.abs(valor(r)(0) - esperat) <= 0.00005 + 1e-9, `${aqui}: ${l}`));
      if (resta.length > 1) comprovaCadena(l.replace(/^[^=]*=/, ''), aqui);
    }
    if (p.files[F.quantil]) espera(new RegExp(`^P\\(-${String(z).replace('.', '\\{,\\}')}\\\\leZ\\\\le${String(z).replace('.', '\\{,\\}')}\\)=0\\{,\\}${v.c ? 99 : 95}$`).test(senseClaus(p.files[F.quantil]).replace(/\s/g, '')), `${aqui}: probabilitat ${senseClaus(p.files[F.quantil])}`);
    const marge = senseClaus(p.files[F.marge]);
    if (marge && !/gamma/.test(marge)) {
      const [, a, b] = marge.split(/=|\\approx/);
      espera(Math.abs(valor(a)(0) - E) <= 0.0002, `${aqui}: marge ${marge}`);     // amb p̂ arrodonida
      if (b) { espera(Math.abs(valor(b)(0) - E) <= 0.00005 + 1e-9, `${aqui}: marge ${marge}`); espera(/\\approx/.test(marge) === !proper(valor(b)(0), E, 1e-10), `${aqui}: «=» o «≈»: ${marge}`); }
    }
    const inter = senseClaus(p.files[F.interval]);
    if (inter) {
      const trossos = [...inter.matchAll(/\[([^;\]]*);([^\]]*)\]/g)].map(m => [valor(m[1].replace(/\\ $/, ''))(0), valor(m[2])(0)]);
      espera(trossos.length >= 1 && trossos.every(([a, b]) => Math.abs(a - (centre - E)) < 0.00011 && Math.abs(b - (centre + E)) < 0.00011), `${aqui}: interval ${inter}`);
      if (trossos.length > 1) espera(proper(trossos[0][0], trossos[1][0]) && proper(trossos[0][1], trossos[1][1]), `${aqui}: la resta o la suma no és exacta: ${inter}`);
    }
  }
  const final = passos[passos.length - 1].files;
  const nums = [...final[F.frase].matchAll(/\d+(?:,\d+)?/g)].map(m => llegeixNum(m[0]));
  espera(nums[0] === (v.c ? 99 : 95), `${on}: confiança a la frase`);
  const [a, b] = nums.slice(1).map(x => (prop ? x / 100 : x));
  espera(Math.abs(a - (centre - E)) < 0.00011 && Math.abs(b - (centre + E)) < 0.00011, `${on}: frase ${final[F.frase]}`);
  const dins = antic >= a - 1e-12 && antic <= b + 1e-12;
  if (dins) dinsVist++; else foraVist++;
  espera(/és dins/.test(final[F.conclusio]) === dins && /no pots afirmar/.test(final[F.conclusio]) === dins && /és fora/.test(final[F.conclusio]) === !dins, `${on}: conclusió ${final[F.conclusio]}`);
  espera(final[F.recta].startsWith('<svg') && !/NaN|undefined/.test(final[F.recta]), `${on}: dibuix`);
  const text = Interval.enunciat(v);
  for (const x of prop ? [v.n, v.k, v.rp] : [v.n, v.m, v.d, v.r]) espera(new RegExp(`\\$${x}(\\$|\\\\)`).test(text), `${on}: l'enunciat no diu ${x}`);
  const tornada = Interval.llegeixAdreca(Interval.escriuAdreca(v)).valors || {};
  espera((prop ? ['cas', 'n', 'k', 'c', 'rp'] : ['cas', 'n', 'm', 'd', 'c', 'r']).every(k => tornada[k] === v[k]), `${on}: anada i tornada de l'adreça`);
}
for (const v of Interval.exemples) { espera(Interval.valida(v) === null, `interval: exemple no vàlid ${JSON.stringify(v)}`); comprovaInterval(v); }
const base = Interval.perDefecte;
for (const c of [0, 1]) {
  for (const n of [2, 7, 30, 36, 50, 81, 100, 175, 300, 999, 2500]) {
    for (const cas of ['sigma', 's']) for (const [m, d] of [[53, 8], [500, 1], [500, 200], [999, 25], [90, 7]]) for (const r of [0, m, 999, Math.min(999, m + 1)]) {
      const v = {...base, cas, n, m, d, c, r};
      if (Interval.valida(v) === null) comprovaInterval(v);
    }
    for (const part of [0.05, 1 / 3, 0.5, 0.6875, 0.97]) for (const rp of [0, 50, 67, 100]) {
      const v = {...base, cas: 'p', n, k: Math.round(n * part), c, rp};
      if (Interval.valida(v) === null) comprovaInterval(v);
    }
  }
}
espera(dinsVist > 50 && foraVist > 50, `interval: ${dinsVist} valors a dins i ${foraVist} a fora`);
// els mateixos nombres que les pautes oficials del 2026 (pro-26j2-q2, pro-26j-q3 i pro-26s-q3)
for (const [v, a, b] of [[{cas: 's', n: 300, m: 53, d: 8}, 52.0947, 53.9053], [{cas: 'p', n: 80, k: 55}, 0.5859, 0.7891]]) {
  const c = Interval.calcula({...base, c: 0, ...v});
  espera(Math.abs(c.baix.valor() - a) < 0.00011 && Math.abs(c.dalt.valor() - b) < 0.00011, `interval: pauta oficial ${a}, ${b}`);
}
for (const [v, patro] of [[{cas: 's', n: 20}, /mostra és gran/], [{cas: 'p', n: 100, k: 101}, /k no pot ser/], [{cas: 'p', n: 100, k: 2}, /no és fiable/], [{cas: 'p', n: 100, k: 5, c: 1}, /mostra més gran/], [{m: 10, d: 100}, /nombres negatius/], [{cas: 'p', n: 100, k: 40, rp: 101}, /0 a 100/], [{n: 1}, /de 2 a/], [{d: 0}, /desviació/], [{cas: 'x'}, /Tria/]]) {
  espera(patro.test(Interval.valida({...base, ...v}) || ''), `interval: ${JSON.stringify(v)} hauria de donar ${patro}`);
}
for (const [a, patro] of [[{cas: 'q'}, /sigma, s o p/], [{n: '3,5'}, /enter/], [{c: '90'}, /95 o 99/], [{cas: 'p', k: '1'}, /no és fiable/]]) espera(patro.test(Interval.llegeixAdreca(a).error || ''), `interval: adreça ${JSON.stringify(a)}`);

if (!katex) console.log('(sense KATEX=<katex 0.16.9>/dist: no s\'ha comprovat que KaTeX dibuixi les fórmules)');
console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions`);
process.exit(errors ? 1 : 0);
