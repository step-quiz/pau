// Proves dels procediments propis de CCSS (ccss/procediments/). No necessita res més que Node.
// Ús:  node ccss/proves/comprova-procediments.js          (amb KATEX=<katex 0.16.9>/dist, també comprova que KaTeX dibuixa totes les fórmules)
//
// Com a ../../procediments/proves/comprova.js, els resultats esperats es calculen aquí, amb un model a part: no es
// fa servir mai cap càlcul del procediment per comprovar-lo. De cada pas de cada guió es comprova:
//   1. les claus: úniques, i el cursor, les fusions i els canvis de nom només fan servir símbols que hi són;
//   2. la veritat: cada «=» de cada línia uneix dos valors iguals (o la mateixa funció, si hi ha x), i cada «≈»,
//      un valor i el seu arrodoniment;
//   3. el resultat: el màxim ho és de debò; l'interval i la conclusió són els del model; les probabilitats de la normal
//      coincideixen amb la integral de la campana; els sistemes i les taules es resolen aquí per un altre camí.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const CCSS = path.resolve(__dirname, '..'), COMU = path.join(CCSS, '..', 'procediments');
for (const f of ['mates.js', 'formules.js', 'dades.js', 'matrius.js']) vm.runInThisContext(fs.readFileSync(path.join(COMU, f), 'utf8'), {filename: f});
for (const f of ['ingressos.js', 'interval.js', 'normal.js', 'sistema-text.js', 'taula.js']) vm.runInThisContext(fs.readFileSync(path.join(CCSS, 'procediments', f), 'utf8'), {filename: f});
const {Ingressos, Interval, Normal, SistemaText, Taula} = globalThis;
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
const senseClaus = t => ['\\mathbin', '\\mathrel'].reduce((s, o) => treu(s, o, 1, a => a), treu(t.replace(/\\rule\[[^\]]*\]\{[^}]*\}\{[^}]*\}/g, ''), '\\htmlData', 2, (_, a) => a));

/** Una expressió de TeX (sense claus) com a funció de x, o de les lletres que es diguin. */
function valor(tex, lletres = 'x') {
  let t = tex.replace(/\{,\}/g, '.');
  t = treu(t, '\\text', 1, () => '');
  t = treu(treu(t, '\\dfrac', 2, (a, b) => `((${a})/(${b}))`), '\\frac', 2, (a, b) => `((${a})/(${b}))`);
  t = treu(t, '\\sqrt', 1, a => `Math.sqrt(${a})`);
  t = t.replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^\{(\d+)\}/g, '**$1').replace(/\\[ ,]/g, '').replace(new RegExp(`(\\d|\\))\\s*(?=[${lletres}(])`, 'g'), '$1*');
  if (!new RegExp(`^[\\d\\s.+\\-*/()${lletres}]*$`).test(t.replace(/Math\.sqrt/g, ''))) throw new Error(`no sé llegir «${tex}»`);
  return new Function(...lletres, `return ${t};`);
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
    for (const [, f] of p.text.matchAll(/\$([^$]*=[^$]*)\$/g)) if (!/[a-zA-Z]/.test(f.replace(/\\cdot/g, ''))) comprovaCadena(f, `${aqui}, text`);   // «120 - 30 = 90»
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
      if (/^E/.test(cursor.arrossega || '')) espera(p.files[0].includes(`{{${cursor.arrossega}|`) && !p.files[0].includes(`{{${cursor.arrossega}||`), `${aqui}: la frase que s'arrossega no està marcada`);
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

/* ── 5. DISTRIBUCIÓ NORMAL ─────────────────────────────────────────── */

/** El model, llegit de l'enunciat a mà: mitjana, desviació típica, zona (null: sense final) i probabilitat, amb els valors de l'examen. */
const MODEL_NORMAL = {
  bateries: {mu: 400, s: 50, a: 302, b: 498, r: 0.95},
  taronges: {mu: 200, s: 10, a: 174.2, b: 225.8, r: 0.99},
  autobus:  {mu: 45, s: 5, a: 54.8, b: null, r: 0.025},
  arros:    {mu: 1000, s: 10, a: null, b: 974.2, r: 0.005},
  prova:    {mu: 500, s: 100, a: null, b: 696, r: 0.975},
  moneda:   {mu: 10000 * 0.5, s: Math.sqrt(10000 * 0.5 * 0.5), a: null, b: 5098, r: 0.975, n: 10000, p: 0.5},
};
/** Àrea de la campana entre a i b (en unitats de Z), per la regla de Simpson: no fa servir cap taula. */
function area(a, b) {
  const N = 2000, [u, v] = [Math.max(a, -9), Math.min(b, 9)], h = (v - u) / N, f = t => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
  let t = f(u) + f(v);
  for (let i = 1; i < N; i++) t += f(u + i * h) * (i % 2 ? 4 : 2);
  return t * h / 3;
}
/** El valor de «P(a ≤ X ≤ b)», «P(X > a)»… amb la X (o la Z) del model. */
function probabilitat(t, m) {
  const k = t.match(/^P\((?:(.+?)\\le)?([XZ])(?:(\\le|<|>)(.+))?\)$/);
  if (!k) return null;
  const num = x => (x === undefined ? undefined : valor(x)(0)), z = x => (k[2] === 'Z' ? x : (x - m.mu) / m.s);
  const [baix, dalt] = [num(k[1]), num(k[4])];
  if (k[3] === '>') return area(z(dalt), Infinity);
  return area(baix === undefined ? -Infinity : z(baix), dalt === undefined ? Infinity : z(dalt));
}
/** 5098 → «5.098»; 54.8 → «54,8». */
const ambMilers = x => String(x).replace('.', ',').replace(/^(\d+)(\d{3})(?=,|$)/, '$1.$2');
espera(iguals(Normal.PROBLEMES.map(p => p.id), Object.keys(MODEL_NORMAL)), 'normal: el model té els mateixos problemes');
for (const {id, text} of Normal.PROBLEMES) {
  const m = MODEL_NORMAL[id], F = Normal.FILA, on = `normal, ${id}`;
  espera(Math.abs(area(m.a === null ? -Infinity : (m.a - m.mu) / m.s, m.b === null ? Infinity : (m.b - m.mu) / m.s) - m.r) < 0.0003, `${on}: el model no quadra amb la campana`);
  for (const x of (m.n ? [m.n] : [m.mu, m.s]).concat([m.a, m.b].filter(y => y !== null))) espera(new RegExp(`(^|[^\\d,.])${ambMilers(x)}([^\\d,]|, |$)`).test(text), `${on}: l'enunciat no diu ${x}`);
  const passos = Normal.passos({p: id});
  comprovaGuio(passos, Normal, on);
  const vistes = new Set();
  passos.forEach((p, i) => p.files.forEach((tex, k) => {
    if (!tex || tex.startsWith('§')) return;
    const aqui = `${on}, pas ${i + 1}, fila ${k}`, net = senseClaus(tex);
    vistes.add(k);
    if (k === F.dibuix) {                                                     // la zona pintada fa la part de la campana que diu la resposta
      espera(tex.startsWith('<svg') && !/NaN|undefined|null/.test(tex), `${aqui}: dibuix`);
      const punts = classe => tex.match(new RegExp(`class="${classe}"[^>]* d="M ([^"Z]+)`))[1].split(' L ').map(t => t.split(',').map(Number));
      const terra = Number(tex.match(/class="eix"[^>]* y1="([\d.]+)"/)[1]);
      const sota = l => l.slice(1).reduce((s, [x, y], j) => s + (x - l[j][0]) * (terra - (y + l[j][1]) / 2), 0);
      espera(Math.abs(sota(punts('zona')) / sota(punts('corba')) - m.r) < 0.004, () => `${aqui}: la zona pintada és ${sota(punts('zona')) / sota(punts('corba'))}, i no ${m.r}`);
      return;
    }
    if (k === F.binomial) { espera(net === `X\\simB(${m.n};\\ 0{,}5)`, `${aqui}: ${net}`); return; }
    if (k === F.formula) { espera(net === 'Z=\\dfrac{X - \\mu}{\\sigma}', `${aqui}: ${net}`); return; }
    if (k === F.dades || k === F.repeticions) {
      for (const l of net.replace(/\\begin\{array\}\{ll\}|\\end\{array\}/g, '').split(/\\\\\[8pt\]/).map(x => x.split('&')[0].trim())) {
        const [nom, ...resta] = l.split('='), esperat = {'\\mu': m.mu, '\\sigma': m.s, n: m.n, p: m.p}[nom.trim()];
        espera(esperat !== undefined, `${aqui}: ${l}`);
        for (const r of resta) espera(proper(valor(r.replace(/n(?![a-z])/g, m.n).replace(/p(?![a-z])/g, m.p))(0), esperat), `${aqui}: ${l}`);
      }
      return;
    }
    if (k === F.z1 || k === F.z2) {                                           // «302 → (302 - 400)/50 = … = -1,96»
      const [x, dreta] = net.split('\\to'), z = (valor(x)(0) - m.mu) / m.s;
      espera([m.a, m.b].some(y => y !== null && proper(y, valor(x)(0))), `${aqui}: ${x} no és cap extrem`);
      for (const r of dreta.split('=')) espera(proper(valor(r)(0), z), `${aqui}: ${net}`);
      return;
    }
    const linies = k === F.examen ? net.replace(/\\begin\{array\}\{l\}|\\end\{array\}/g, '').split(/\\\\\[6pt\]/) : [net];
    for (const l of linies) {
      const vals = l.trim().split('=').map(t => { const w = probabilitat(t.replace(/\s/g, ''), m); return w === null ? valor(t)(0) : w; });
      vals.slice(1).forEach(w => espera(Math.abs(w - vals[0]) < 0.0003, () => `${aqui}: ${l} (${vals})`));
      if (k === F.pregunta || k === F.ambZ) espera(Math.abs(vals[0] - m.r) < 0.0003, `${aqui}: no és la pregunta: ${l}`);
    }
  }));
  for (const k of [F.dades, F.pregunta, F.examen, F.formula, F.z1, F.ambZ, F.dibuix].concat(m.a !== null && m.b !== null ? [F.z2] : [F.fora, F.cua]).concat(m.n ? [F.repeticions, F.binomial] : [])) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
  const final = passos[passos.length - 1].files, dec = x => String(x).replace('.', ',');
  espera(final[F.resposta].includes(` és ${dec(m.r)}, és a dir, del ${dec(+(100 * m.r).toFixed(1))} %.`), `${on}: resposta ${final[F.resposta]}`);
  espera(senseClaus(final[F.ambZ]).endsWith(`=${dec(m.r).replace(',', '{,}')}`), `${on}: resultat ${senseClaus(final[F.ambZ])}`);
  espera(iguals(Normal.llegeixAdreca(Normal.escriuAdreca({p: id})).valors, {p: id}), `${on}: anada i tornada de l'adreça`);
}
espera(/no existeix/.test(Normal.llegeixAdreca({p: 'res'}).error || ''), 'normal: adreça desconeguda');

/* ── 6. D'UN TEXT A UN SISTEMA ─────────────────────────────────────── */

/** El model, llegit de l'enunciat a mà: les condicions, tal com les diu el text, la solució i els nombres del text. */
const MODEL_TEXT = {
  entrades:  {sol: [20, 60, 40], dades: [4, 6, 10, 120, 840], total: 120, cond: [(x, y, z) => 4 * x + 6 * y + 10 * z === 840, (x, y, z) => z === 2 * x]},
  forns:     {sol: [300, 450, 150], dades: [900, 10, 20, 30, 165], total: 900, cond: [(x, y, z) => y === x + z, (x, y, z) => (10 * x + 20 * y + 30 * z) / 100 === 165]},
  rebaixes:  {sol: [40, 45, 15], dades: [100, 20, 10, 40, 1790], total: 100, cond: [(x, y, z) => 20 * x + 18 * y + 12 * z === 1790, (x, y, z) => y === 3 * z]},
  entrepans: {sol: [35, 45, 70], dades: [150, 10], total: 150, cond: [(x, y) => y === x + 10, (x, y, z) => z === 2 * x]},
  motxilles: {sol: [15, 50], dades: [40, 25, 2, 1, 80, 1850], total: null, cond: [(x, y) => 40 * x + 25 * y === 1850, (x, y) => 2 * x + y === 80]},
};
espera(iguals(SistemaText.PROBLEMES.map(p => p.id), Object.keys(MODEL_TEXT)), 'sistema-text: el model té els mateixos problemes');
for (const {id, text} of SistemaText.PROBLEMES) {
  const m = MODEL_TEXT[id], F = SistemaText.FILA, on = `sistema-text, ${id}`, sol = [...m.sol, 0].slice(0, 3), N = m.sol.length;
  // el model només té una solució amb nombres naturals, i és aquesta
  const solucions = [];
  for (let x = 0; x <= 1850; x++) for (let y = 0; y <= (m.total === null ? 200 : m.total - x); y++) {
    const z = m.total === null ? 0 : m.total - x - y;
    if (m.cond.every(c => c(x, y, z))) solucions.push([x, y, z]);
  }
  espera(solucions.length === 1 && iguals(solucions[0], sol), `${on}: el model té ${solucions.length} solucions: ${solucions.slice(0, 3).join(' | ')}`);
  for (const d of m.dades) espera(new RegExp(`(^|[^\\d,.])${ambMilers(d)}([^\\d,]|, |$)`).test(text), `${on}: l'enunciat no diu ${d}`);

  const passos = SistemaText.passos({p: id});
  comprovaGuio(passos, SistemaText, on);
  const cos = t => senseClaus(t).replace(/\\left\\\{|\\right\.|\\begin\{array\}\{[^}]*\}|\\end\{array\}|\\hline/g, '').split(/\\\\(?:\[\d+pt\])?/).map(l => l.trim()).filter(Boolean);
  /** Una equació com a funció (esquerra − dreta) de x, y, z. */
  const funcio = l => { const [a, b, ...mes] = l.split('=').map(t => valor(t, 'xyz')); espera(b && !mes.length, `${on}: no és una equació: ${l}`); return (...v) => a(...v) - b(...v); };
  const certa = (l, aqui) => {
    const f = funcio(l);
    espera(proper(f(...sol), 0), `${aqui}: no és certa per a la solució: ${l}`);
    return f;
  };
  const vistes = new Set();
  let sistemes = 0;
  passos.forEach((p, i) => p.files.forEach((tex, k) => {
    if (!tex || tex.startsWith('§')) return;
    const aqui = `${on}, pas ${i + 1}, fila ${k}`;
    vistes.add(k);
    if (k === F.sistema) {
      const totes = cos(tex).map(l => l.split('&')[0].trim()), esNota = l => l.includes('llavors') || !/[xyz]/.test(l);
      for (const l of totes.filter(esNota)) {
        if (!l.includes('llavors')) { comprovaCadena(l, aqui); continue; }      // «20 · 0,9 = 18»
        // «Si x = 10, llavors z = 20» compleix alguna condició del text, i no és la solució
        const o = Object.fromEntries([...l.matchAll(/([xyz]) = (\d+)/g)].map(t => [t[1], Number(t[2])]));
        espera(m.cond.some(c => c(...['x', 'y', 'z'].map(w => (w in o ? o[w] : NaN)))), `${aqui}: ${l}`);
        espera(!Object.entries(o).every(([w, u]) => sol['xyz'.indexOf(w)] === u), `${aqui}: el número inventat és la solució`);
      }
      const linies = totes.filter(l => !esNota(l)), fs = linies.filter(l => l.includes('=')).map(l => certa(l, aqui));
      linies.filter(l => !l.includes('=')).forEach(l => valor(l, 'xyz'));      // una equació a mig escriure: només s'ha de poder llegir
      fs.forEach((f, j) => espera([[1, 0, 0], [0, 1, 0], [0, 0, 1]].some(d => !proper(f(...sol.map((x, q) => x + d[q])), 0)), `${aqui}: no diu res: ${linies[j]}`));
      if (tex.includes('\\left\\{')) {                                       // el sistema sencer: una sola solució, que és la del model
        sistemes++;
        espera(fs.length === N, `${aqui}: ${fs.length} equacions`);
        const c = fs.map(f => [f(1, 0, 0) - f(0, 0, 0), f(0, 1, 0) - f(0, 0, 0), f(0, 0, 1) - f(0, 0, 0)]);
        const det = N === 2 ? c[0][0] * c[1][1] - c[0][1] * c[1][0]
          : c[0][0] * (c[1][1] * c[2][2] - c[1][2] * c[2][1]) - c[0][1] * (c[1][0] * c[2][2] - c[1][2] * c[2][0]) + c[0][2] * (c[1][0] * c[2][1] - c[1][1] * c[2][0]);
        espera(!proper(det, 0), `${aqui}: el determinant és 0`);
        for (const l of linies) espera(!/\d,\d|\{,\}/.test(l) && /^-?\d*[xyz]/.test(l), `${aqui}: les equacions, amb enters i en ordre: ${l}`);
      }
    } else if (k === F.gauss) {
      const matrius = [...senseClaus(tex).matchAll(/\\left\(\\begin\{array\}\{rrr\|r\}(.*?)\\end\{array\}\\right\)/g)].map(t => t[1].split('\\\\').map(f => f.split('&').map(Number)));
      espera(matrius.length >= 1 && matrius.every(A => A.length === 3 && A.every(f => f.length === 4 && proper(f[0] * sol[0] + f[1] * sol[1] + f[2] * sol[2], f[3]))), `${aqui}: una matriu no té la solució del model`);
      const U = matrius[matrius.length - 1];
      if (passos[i + 1] && passos[i + 1].files[F.esglaonat]) espera(!U[1][0] && !U[2][0] && !U[2][1] && U[0][0] && U[1][1] && U[2][2], `${aqui}: no és esglaonada`);
    } else if (k === F.esglaonat || k === F.valors || k === F.calcul) {
      for (const l of cos(tex)) certa(treu(l.replace(/^.*&/, ''), '\\boxed', 1, a => a), aqui);
    }
  }));
  espera(sistemes > 0, `${on}: el sistema sencer no surt mai`);
  for (const k of [F.sistema].concat(N === 3 ? [F.gauss, F.esglaonat, F.valors] : [F.calcul])) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
  const final = passos[passos.length - 1].files;
  const valors = [...(N === 3 ? final[F.valors] : final[F.calcul]).matchAll(/\\boxed\{([xyz]) = (-?\d+)\}/g)];
  espera(valors.length === N && valors.every(([, l, w]) => sol['xyz'.indexOf(l)] === Number(w)), `${on}: valors requadrats ${valors.map(w => w[0])}`);
  espera(iguals([...final[F.resposta].replace(/10 %|40 %/g, '').matchAll(/\d+/g)].map(t => Number(t[0])), m.sol), `${on}: resposta ${final[F.resposta]}`);
  espera(iguals(SistemaText.llegeixAdreca(SistemaText.escriuAdreca({p: id})).valors, {p: id}), `${on}: anada i tornada de l'adreça`);
}
espera(/no existeix/.test(SistemaText.llegeixAdreca({p: 'res'}).error || ''), 'sistema-text: adreça desconeguda');

/* ── 7. PROBABILITATS AMB UNA TAULA ────────────────────────────────── */

/** El model: la població, casella per casella, les condicions del text que la determinen, i què és cada esdeveniment. */
const suma = l => l.reduce((a, b) => a + b, 0);
const MODEL_TAULA = {
  esport:  {pobl: [[30, 90], [20, 60]], dades: [200, 120, 50, 30], cond: [t => t.tot === 200, t => t.f[0] === 120, t => t.c[0] === 50, t => t.p[0][0] === 30],
    esd: {E: i => i === 0, T: (i, j) => j === 0}, valors: [0.7, 0.25]},
  idiomes: {pobl: [[60, 30, 10], [50, 20, 20], [40, 10, 10]], dades: [], cond: [t => t.tot === 250],
    esd: {A: (i, j) => j === 0, F: (i, j) => j === 1, I: i => i === 0, V: i => i === 2}, valors: [0.04, 0.6, 0.4]},
  cinema:  {pobl: [[0.1, 0.3], [0.1, 0.5]], dades: [0.4, 0.2, 0.1], cond: [t => proper(t.tot, 1), t => proper(t.f[0], 0.4), t => proper(t.c[0], 0.2), t => t.p[0][0] === 0.1],
    esd: {C: i => i === 0, T: (i, j) => j === 0}, valors: [0.3, 0.8], parella: ['C', 'T']},
  cotxe:   {pobl: [[30, 30], [20, 20]], dades: [100, 60, 50, 20], cond: [t => t.tot === 100, t => t.f[0] === 60, t => t.c[0] === 50, t => t.p[1][1] === 20],
    esd: {C: i => i === 0, B: (i, j) => j === 0}, valors: [0.3, 0.5], parella: ['C', 'B']},
};
/** «P(C \mid C \cup T)», «P(C \cap \overline{T})» o «P(C) \cdot P(T)», comptant la població casella per casella. */
function probabilitatTaula(tex, m) {
  if (/\\cdot/.test(tex)) return tex.split('\\cdot').reduce((a, t) => a * probabilitatTaula(t, m), 1);
  const [, dins] = tex.trim().match(/^P\((.*)\)$/);
  const hiEs = (expr, i, j) => {
    const op = expr.includes('\\cup') ? '\\cup' : '\\cap', trossos = expr.split(op).map(t => t.trim());
    const val = t => { const no = t.match(/^\\overline\{(.)\}$/), l = no ? no[1] : t; if (!m.esd[l]) throw new Error(`esdeveniment «${t}»`); return no ? !m.esd[l](i, j) : m.esd[l](i, j); };
    return op === '\\cup' ? trossos.some(val) : trossos.every(val);
  };
  const [que, sabent] = dins.split('\\mid');
  const pes = f => suma(m.pobl.flatMap((fila, i) => fila.map((w, j) => (f(i, j) ? w : 0))));
  const base = (i, j) => !sabent || hiEs(sabent, i, j);
  return pes((i, j) => base(i, j) && hiEs(que, i, j)) / pes(base);
}
espera(iguals(Taula.PROBLEMES.map(p => p.id), Object.keys(MODEL_TAULA)), 'taula: el model té els mateixos problemes');
for (const {id, text, preguntes, respostes, esdeveniments} of Taula.PROBLEMES) {
  const m = MODEL_TAULA[id], F = Taula.FILA, on = `taula, ${id}`;
  const t = {p: m.pobl, f: m.pobl.map(suma), c: m.pobl[0].map((_, j) => suma(m.pobl.map(f => f[j]))), tot: suma(m.pobl.flat())};
  espera(m.cond.every(c => c(t)), `${on}: el model no compleix el text`);
  for (const d of m.dades) espera(new RegExp(`(^|[^\\d,.])${ambMilers(d)}([^\\d,]|, |$)`).test(text), `${on}: l'enunciat no diu ${d}`);
  const model = c => (c[0] === 't' ? (c[1] === 't' ? t.tot : t.c[c[1]]) : c[1] === 't' ? t.f[c[0]] : t.p[c[0]][c[1]]);
  const passos = Taula.passos({p: id});
  comprovaGuio(passos, Taula, on);
  let plenes = 0;
  passos.forEach((p, i) => {
    const aqui = `${on}, pas ${i + 1}`, tex = p.files[F.taula];
    if (tex) {                                                               // cada casella escrita té el valor del model, i no se n'esborra cap
      const caselles = [...tex.matchAll(/\\htmlData\{k=T(..)[^}]*\}\{(\d+(?:\{,\}\d+)?)\}/g)];
      for (const [, c, w] of caselles) espera(proper(llegeixNum(w), model(c)), `${aqui}: casella ${c}: ${w}, i hauria de ser ${model(c)}`);
      espera(caselles.length >= plenes, `${aqui}: s'esborra una casella`);
      plenes = caselles.length;
    }
    for (let k = F.preguntes; k < F.resposta; k++) {
      const l = senseClaus(p.files[k]);
      if (!l) continue;
      const vals = l.split('=').map(x => (/P\(/.test(x) ? probabilitatTaula(x, m) : valor(x)(0)));
      vals.forEach(w => espera(proper(w, vals[0]), () => `${aqui}: ${l} (${vals})`));
    }
  });
  espera(plenes === (t.f.length + 1) * (t.c.length + 1), `${on}: la taula no queda plena`);
  // les caselles pintades donen el resultat: les verdes, dividides per les grogues
  for (const p of preguntes.filter(q => q.compten && q.entre && q.frase !== 'w')) {
    const quocient = suma(p.compten.map(model)) / suma(p.entre.map(model)), final = llegeixNum(senseClaus(p.tex).split('=').pop());
    espera(proper(quocient, final), `${on}: les caselles pintades donen ${quocient}, i surt ${final}`);
  }
  const diuen = respostes.join(' ').match(/\d+(,\d+)?/g).map(llegeixNum);
  espera(iguals(diuen, m.valors), `${on}: respostes ${diuen}`);
  if (m.parella) {
    const [a, b] = m.parella, independents = proper(probabilitatTaula(`P(${a} \\cap ${b})`, m), probabilitatTaula(`P(${a}) \\cdot P(${b})`, m));
    espera(respostes[respostes.length - 1] === (independents ? 'Són independents.' : 'No són independents.'), `${on}: independència`);
  }
  // no hi ha cap lletra a les preguntes que no s'hagi explicat abans
  const lletres = new Set(esdeveniments.map(e => e[0]));
  for (const p of preguntes) for (const [, dins] of senseClaus(p.tex).matchAll(/P\(([^)]*)\)/g)) for (const l of dins.split(/\\cup|\\cap|\\mid/)) espera(lletres.has(l.trim()), `${on}: «${l.trim()}» no té nom`);
  espera(iguals(Taula.llegeixAdreca(Taula.escriuAdreca({p: id})).valors, {p: id}), `${on}: anada i tornada de l'adreça`);
}
espera(/no existeix/.test(Taula.llegeixAdreca({p: 'res'}).error || ''), 'taula: adreça desconeguda');

if (!katex) console.log('(sense KATEX=<katex 0.16.9>/dist: no s\'ha comprovat que KaTeX dibuixi les fórmules)');
console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions`);
process.exit(errors ? 1 : 0);
