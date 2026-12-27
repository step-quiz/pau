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
// Les pàgines es llegeixen de la carpeta: si n'hi ha cap sense comprovació a PROVES (apartat 3), és un error.
'use strict';
const path = require('path');
const {carregaPagines} = require('../../comu/proves/pagines.js'), faltaElPunt = require('../../procediments/proves/milers.js');

const PAGINES = carregaPagines(path.resolve(__dirname, '../procediments'));
const NOMES = process.argv[2] || '';            // «comprova-procediments.js taula»: només aquesta pàgina, mentre s'hi treballa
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

/** El punt dels milers se'n va: «1.250» → «1250». */
const sensePunts = t => t.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1');
/** «1.250,5» o «1.250{,}5» → 1250.5. */
const llegeixNum = t => Number(sensePunts(t).replace('{,}', '.').replace(',', '.'));
/** Tots els nombres d'un text. */
const nombresDe = t => (t.match(/\d+(?:\.\d{3})*(?:,\d+)?/g) || []).map(llegeixNum);
/** Com s'escriu un nombre: 5098 → «5.098»; 54.8 → «54,8». */
const escrit = x => { const [e, d] = String(x).split('.'); return e.replace(/\B(?=(\d{3})+$)/g, '.') + (d ? ',' + d : ''); };
/** Un text diu tots aquests nombres, sencers i ben escrits. */
function diu(text, nombres, on) {
  for (const x of nombres) espera(new RegExp(`(^|[^\\d,.])${escrit(x).replace('.', '\\.')}([^\\d,.]|[,.](?!\\d)|$)`).test(text), `${on}: l'enunciat no diu ${escrit(x)}`);
}

/** Una expressió de TeX (sense claus) com a funció de x, o de les lletres que es diguin. */
function valor(tex, lletres = 'x') {
  let t = sensePunts(tex).replace(/\{,\}/g, '.');
  t = treu(t, '\\text', 1, () => '');
  t = treu(treu(t, '\\dfrac', 2, (a, b) => `((${a})/(${b}))`), '\\frac', 2, (a, b) => `((${a})/(${b}))`);
  t = treu(t, '\\sqrt', 1, a => `Math.sqrt(${a})`);
  t = t.replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\^\{(\d+)\}/g, '**$1').replace(/\\[ ,]/g, '').replace(new RegExp(`(\\d|\\))\\s*(?=[${lletres}(])`, 'g'), '$1*');
  t = t.replace(/(^|\()\s*-/g, '$1-1*');                                       // «-x³»: JavaScript no admet «-x**3»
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

/** La funció que dona un enunciat, «$f(x) = …$», és la del model. */
function comprovaFuncioDelText(text, nom, f, on) {
  const [, tex] = text.match(new RegExp(`\\$${nom}\\(x\\) = ([^$]+)\\$`)) || [];
  espera(tex && [0, 1.5, 6].every(x => proper(valor(tex)(x), f(x))), `${on}: l'enunciat diu ${nom}(x) = ${tex}`);
}

/** Una línia (sense claus) amb una derivada: «f'(x) = (…)'», amb la funció a dins, o ja feta. */
function comprovaDerivada(net, f, df, on) {
  const dreta = net.split('=')[1], pendent = dreta.match(/^\((.*)\)\^\{\\prime\}$/), g = valor(pendent ? pendent[1] : dreta);
  for (const x of [0, 1.5, 6]) espera(proper(g(x), pendent ? f(x) : df(x), 1e-4), `${on}: ${dreta}`);
}

/**
 * Una línia (sense claus) de la resolució d'una equació: la fórmula amb «±», un producte igual a 0, «x = 2 o x = 8»… Cada
 * igualtat ha de ser certa per a alguna solució, i entre totes hi han de ser totes. Torna les solucions tatxades.
 */
function comprovaEquacio(net, solucions, on) {
  const tatxades = [];
  let t = treu(net, '\\textcolor', 2, (_, a) => a);
  t = treu(t, '\\cancel', 1, a => { tatxades.push(Number(a.replace(/^x\s*=\s*/, ''))); return a; });
  const bones = new Set();
  for (const part of t.split(/\\quad\s*\\text\{o\}\s*\\quad/)) for (const l of /\\pm/.test(part) ? ['+', '-'].map(s => part.replace('\\pm', s)) : [part]) {
    const [a, b] = l.split('=').map(x => valor(x)), certes = solucions.filter(x => proper(a(x), b(x)));
    espera(certes.length, `${on}: ${l} no és certa per a cap solució (${solucions})`);
    espera(!proper(a(0.37), b(0.37)), `${on}: ${l} no diu res`);
    certes.forEach(x => bones.add(x));
  }
  espera(bones.size === solucions.length, `${on}: ${net}: hi falta alguna solució de ${solucions}`);
  return tatxades;
}


/* ── 2. CLAUS I TEXTOS (com comprovaGuio, a comprova.js) ───────────── */

const clausDe = tex => [...tex.matchAll(/\\htmlData\{k=([^,}]+)|\{\{([^|}]*)\|/g)].map(m => m[1] || m[2]).filter(Boolean);
const PLURAL = /\b(podem|hem|tenim|veiem|volem|fem|sabem|obtenim|calculem|substituïm|escrivim|resolem)\b/i;

function comprovaGuio(passos, proc, on) {
  let A = null, abans = null;
  const usades = new Set(passos.flatMap(p => p.files.map((f, j) => (f ? j : -1))));
  passos.forEach((p, i) => {
    const aqui = `${on}, pas ${i + 1}`;
    const forat = p.files.findIndex((f, j) => !f && usades.has(j) && p.files.slice(j).some(Boolean) && !/\bplega\b/.test(p.classes[j]));
    espera(forat < 0, `${aqui}: la fila ${forat} és buida i deixa un forat a la pissarra (li falta la classe «plega»)`);
    espera(p.files.length === proc.files && p.classes.length === proc.files, `${aqui}: nombre de files`);
    espera(p.text.trim() && p.text.split('$').length % 2 === 1, `${aqui}: text`);
    espera(!PLURAL.test(p.text), `${aqui}: primera persona del plural: ${p.text}`);
    for (const [, f] of p.text.matchAll(/\$([^$]*=[^$]*)\$/g)) {                // els càlculs del text: «120 - 30 = 90», «95x - 40x = 55x»
      if (!/[a-zA-Z]/.test(f.replace(/\\cdot/g, '')) || /^-?[\d.]*x( [-+] [\d.]*x)+ = -?[\d.]*x$/.test(f)) comprovaCadena(f, `${aqui}, text`);
    }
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
    for (const t of p.files.concat(p.text)) if (t) espera(!faltaElPunt(t), () => `${aqui}: ${faltaElPunt(t)}`);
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



/* ── 3. UNA COMPROVACIÓ PER A CADA PÀGINA ──────────────────────────── */

/** El nom de cada pàgina → la seva comprovació: una funció que rep el procediment. */
const PROVES = {};

PROVES.continuitat = Continuitat => {
  /** El model, llegit de l'enunciat a mà: la funció, on canvia la fórmula, fins on arriba, on no és contínua i els nombres dels textos. */
  const MODEL = {
    taronges:   {f: x => (x <= 5 ? 3 * x : 2 * x), canvis: [5], fi: Infinity, salts: [5], saps: [5, 3, 2], resposta: [5, 5, 15, 10]},
    aigua:      {f: x => (x <= 10 ? 2 * x + 10 : 3 * x), canvis: [10], fi: Infinity, salts: [], saps: [10, 2, 10, 3], resposta: [10]},
    accio:      {f: x => (x <= 5 ? x ** 2 + 8 : 48 - 3 * x), canvis: [5], fi: 12, salts: [], saps: [5, 2, 8, 3, 48], resposta: [5]},
    aparcament: {f: x => (x <= 3 ? 6 : x <= 10 ? 2 * x : 24), canvis: [3, 10], fi: 24, salts: [10], saps: [3, 6, 2, 10, 24], resposta: [10, 10, 20, 10, 24]},
  };
  const COMPARA = {'\\le': (a, b) => a <= b, '<': (a, b) => a < b, '>': (a, b) => a > b};
  const dreta = (f, x) => Math.round(f(x + 1e-7) * 1e4) / 1e4, esquerra = (f, x) => Math.round(f(x - 1e-7) * 1e4) / 1e4;
  for (const p of Continuitat.PROBLEMES.filter(q => q.guio)) {
    comprovaGuio(Continuitat.passos({p: p.id}), Continuitat, `continuitat, ${p.id}`);
    comprovaEscrit({guio: p.guio.map(q => ({...q, tex: q.tex.replace(/^\\lim\\limits_\{x \\to 2\^\{[-+]\}\} f\(x\) = /, '')})).filter(q => !q.tex.startsWith('3 ')).map(q => ({...q, tex: q.tex.replace('f(2) = ', '')}))}, {}, {m: 3}, `continuitat, ${p.id}`);
    espera(4 + 3 === 3 * 2 + 1 && p.text.includes('x^{2} + m') && p.text.includes('3x + 1'), 'continuitat, parametre: el model');
  }
  espera(iguals(Continuitat.PROBLEMES.filter(p => !p.guio).map(p => p.id), Object.keys(MODEL)), 'continuitat: el model té els mateixos problemes');
  for (const {id, finestra: {x: [x0, x1], y: [y0, y1]}} of Continuitat.PROBLEMES.filter(p => !p.guio)) {
    const m = MODEL[id], {f, canvis, fi, salts} = m, F = Continuitat.FILA, on = `continuitat, ${id}`;
    const passos = Continuitat.passos({p: id});
    comprovaGuio(passos, Continuitat, on);
    espera(iguals(canvis.filter(c => esquerra(f, c) !== dreta(f, c)), salts), `${on}: el model no salta on diu`);
    const saps = passos.find(p => p.text.startsWith('Què saps?')).text.split('per a cada tros.')[1];
    espera(iguals(nombresDe(saps), m.saps), `${on}: què saps, ${saps}`);
    const vistes = new Set();
    passos.forEach((p, i) => {
      for (const [, x, y] of p.text.matchAll(/\$\((\d+),\\ (\d+)\)\$/g)) espera([f(Number(x)), dreta(f, Number(x))].includes(Number(y)), `${on}, pas ${i + 1}: el punt (${x}, ${y})`);
      p.files.forEach((tex, k) => {
        if (!tex || k === F.enunciat || k === F.resposta) return;
        const aqui = `${on}, pas ${i + 1}, fila ${k}`, net = senseClaus(tex).replace(/ /g, '');
        vistes.add(k);
        if (k === F.funcio) {                                                  // a cada x del domini hi va una fórmula, i només una
          const trossos = net.match(/^f\(x\)=\\begin\{cases\}(.+)\\end\{cases\}$/)[1].split('\\\\').map(t => {
            const [formula, condicio] = t.split('&\\text{si}'), [, a, r, s, b] = condicio.match(/^(?:(\d+)(\\le|<))?x(\\le|>)(\d+)$/), g = valor(formula);
            return {g, hiEs: x => (a === undefined || COMPARA[r](Number(a), x)) && COMPARA[s](x, Number(b))};
          });
          for (let x = -1; x <= 30; x += 0.25) {
            const va = trossos.filter(t => t.hiEs(x));
            espera(x < 0 || x > fi ? !va.length : va.length === 1 && proper(va[0].g(x), f(x)), `${aqui}: a x = ${x}, ${net}`);
          }
          return;
        }
        if (k === F.pla) { espera(iguals(nombresDe(tex.replace(/\{\{\w+\|/g, '')), canvis), `${aqui}: ${tex}`); return; }
        if (k === F.grafica) {                                                 // el dibuix passa per la funció, i els punts oberts són on salta
          const X = v => x0 + (Number(v) - 16) / 388 * (x1 - x0), Y = v => y1 - (Number(v) - 16) / 208 * (y1 - y0);
          espera(tex.startsWith('<svg') && !/NaN|undefined|null/.test(tex), `${aqui}: dibuix`);
          const trams = tex.match(/<path class="corba" d="([^"]+)"/)[1].split('M').filter(Boolean).map(t => t.split('L').map(q => q.split(' ')).map(([a, b]) => [X(a), Y(b)]));
          for (const [x, y] of trams.flat()) espera([f(x), esquerra(f, x + 0.05), dreta(f, x - 0.05)].some(v => Math.abs(v - y) < (y1 - y0) / 80), `${aqui}: la corba passa per (${x}, ${y})`);
          const dibuixats = trams.map(t => [t[0][0], t[t.length - 1][0]]), final = dibuixats[dibuixats.length - 1][1];
          const talls = [0, ...salts.filter(c => c < final - 0.1).flatMap(c => [c, c]), [...canvis, Math.min(fi, x1)].find(c => c > final - 0.1)];
          espera(dibuixats.flat().length === talls.length && dibuixats.flat().every((x, n) => Math.abs(x - talls[n]) < 0.1), `${aqui}: es dibuixa de ${dibuixats.join(' i de ')}`);
          vistes.add('fins a ' + talls[talls.length - 1]);
          for (const [, obert, cx, cy] of tex.matchAll(/<circle class="punt-esbos( obert)?" cx="([\d.]+)" cy="([\d.]+)"/g)) {
            const x = Math.round(X(cx) * 4) / 4, y = Math.round(Y(cy));
            espera(obert ? salts.includes(x) && proper(y, dreta(f, x)) : proper(y, f(x)), `${aqui}: punt${obert || ''} (${x}, ${y})`);
            if (obert) vistes.add('obert' + x);
          }
          return;
        }
        const n = F.canvis.findIndex(c => Object.values(c).includes(k)), c = canvis[n], costat = Object.keys(F.canvis[n]).find(q => F.canvis[n][q] === k);
        const [e, d] = [esquerra(f, c), dreta(f, c)];
        if (costat === 'conclusio') {
          espera(tex.includes('no és contínua') === (e !== d) && iguals(nombresDe(tex), e === d ? [c, f(c)] : [c, e, d]), `${aqui}: ${tex}`);
          return;
        }
        const [nom, ...parts] = net.split('='), y = {esquerra: e, dreta: d, valor: f(c)}[costat];
        espera(nom === (costat === 'valor' ? `f(${c})` : `\\lim\\limits_{x\\to${c}^{${costat === 'dreta' ? '+' : '-'}}}\\,f(x)`), `${aqui}: ${nom}`);
        espera(parts.length && parts.every(t => proper(valor(t)(0), y)), `${aqui}: ${net}`);
      });
    });
    const files = canvis.flatMap((c, n) => Object.values(F.canvis[n]));
    for (const k of [F.funcio, F.pla, F.grafica, ...files, ...salts.map(c => 'obert' + c), ...[...canvis, Math.min(fi, x1)].map(c => 'fins a ' + c)]) espera(vistes.has(k), `${on}: falta ${k}`);
    const final = passos[passos.length - 1].files[F.resposta];
    espera(final.includes('No és contínua') === salts.length > 0 && iguals(nombresDe(final), m.resposta), `${on}: resposta ${final}`);
  }
};

PROVES.ingressos = Ingressos => {
  /** El model, llegit de l'enunciat a mà: [base i pas del preu, base i pas de la quantitat, cost, x òptima, resposta]. */
  const MODEL = {
    teatre:     {p: [24, -1], q: [100, 10], cost: 0, x: 7, preu: '17', total: '2.890'},
    samarretes: {p: [30, -2], q: [50, 10], cost: 0, x: 5, preu: '20', total: '2.000'},
    cotxes:     {p: [60, 5], q: [40, -2], cost: 0, x: 4, preu: '80', total: '2.560'},
    cirerers:   {p: [20, 1], q: [90, -3], cost: 0, x: 5, preu: '25', total: '1.875'},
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
      if (k === F.derivada) { comprovaDerivada(senseClaus(tex), f, df, aqui); return; }
      if (k === F.abans || k === F.despres) {                                   // f'(6) = −20 · 6 + 140 = 20 > 0, i la funció creix
        const t = senseClaus(tex).match(/^[A-Z]\^\{\\prime\}\((\d+)\)=(.+)=(-?\d+)([<>])0(?:\\quad\\text\{(\w+)\})?$/);
        if (!t) { espera(false, `${aqui}: no sé llegir «${senseClaus(tex)}»`); return; }
        const x = Number(t[1]), d = df(x);
        espera(k === F.abans ? x < m.x : x > m.x, `${aqui}: x = ${x} no és al costat que toca`);
        for (const w of [t[2], t[3]]) espera(proper(valor(w)(0), d, 1e-4), `${aqui}: ${w}, i la derivada és ${d}`);
        espera(t[4] === (d > 0 ? '>' : '<'), `${aqui}: el signe`);
        espera(!t[5] || t[5] === (d > 0 ? 'creix' : 'decreix'), `${aqui}: ${t[5]}`);
        if (t[5]) vistes.add(k);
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
    for (const k of [F.a, F.b, F.funcio, F.abans, F.despres, F.finalA, F.finalB, F.finalF].concat(m.cost ? [F.guany, F.finalG] : [])) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
    const final = passos[passos.length - 1].files[F.resposta];
    espera([`${m.preu} €`, `${m.preu} cirerers`].some(t => final.includes(' ' + t)) && [`${m.total} €`, `${m.total} kg`].some(t => final.includes(' ' + t)), `${on}: resposta ${final}`);
  }
};

PROVES['extrems-interval'] = ExtremsInterval => {
  /** El model, llegit de l'enunciat a mà: la funció, l'interval, i els nombres de la resposta (quan i quant), en l'ordre en què s'hi diuen. */
  const MODEL = {
    gimnas:     {f: x => x ** 3 - 15 * x ** 2 + 48 * x + 200, a: 0, b: 12, x1: [12], x2: [8], gran: [12, 344], petit: [8, 136], fora: []},
    publicitat: {f: x => -(x ** 3) + 6 * x ** 2 + 15 * x + 20, a: 0, b: 8, x1: [5], x2: [8], gran: [5000, 120000], petit: [8000, 12000], fora: [-1]},
    muntanya:   {f: x => x ** 2 - 10 * x + 40, a: 0, b: 12, x1: [12], x2: [5], gran: [64000], petit: [5, 15000], fora: []},
    diposit:    {f: x => x ** 3 - 9 * x ** 2 + 15 * x + 30, a: 0, b: 7, x1: [1, 7], x2: [5], gran: [1, 7, 37000], petit: [5, 5000], fora: []},
  };
  espera(iguals(ExtremsInterval.PROBLEMES.map(p => p.id), Object.keys(MODEL)), 'extrems-interval: el model té els mateixos problemes');
  for (const {id, text} of ExtremsInterval.PROBLEMES) {
    const m = MODEL[id], F = ExtremsInterval.FILA, on = `extrems-interval, ${id}`, df = x => (m.f(x + 1e-4) - m.f(x - 1e-4)) / 2e-4;
    // el model, mirat punt per punt: el màxim i el mínim de l'interval són on diu, i enlloc més
    const punts = Array.from({length: 1000 * (m.b - m.a) + 1}, (_, i) => m.a + i / 1000), vals = punts.map(m.f), dalt = Math.max(...vals), baix = Math.min(...vals);
    for (const [v, xs] of [[dalt, m.x1], [baix, m.x2]]) espera(iguals(punts.filter((_, i) => proper(vals[i], v)), xs), `${on}: el model no té l'extrem a ${xs}`);
    // les x de la taula: els extrems de l'interval i els punts de dins on la derivada canvia de signe
    const critics = punts.slice(1, -1).filter(x => Math.abs(df(x)) < 1e-3), esperades = [m.a, ...critics, m.b];
    comprovaFuncioDelText(text, 'f', m.f, on);
    const passos = ExtremsInterval.passos({p: id});
    comprovaGuio(passos, ExtremsInterval, on);
    const vistes = new Set();
    let columnes = [];
    passos.forEach((p, i) => p.files.forEach((tex, k) => {
      if (!tex || tex.startsWith('§')) return;
      const aqui = `${on}, pas ${i + 1}, fila ${k}`, net = senseClaus(tex);
      vistes.add(k);
      if (k === F.funcio) {                                                    // f(x) = …   x ∈ [a, b]
        const [formula, interval] = net.split('\\qquad ');
        const f = valor(formula.split('=')[1]);
        for (const x of [0, 1.5, 6]) espera(proper(f(x), m.f(x)), `${aqui}: ${formula}`);
        if (interval) espera(interval === `x\\in\\lbrack${m.a},\\ ${m.b}\\rbrack`, `${aqui}: interval ${interval}`);
        return;
      }
      if (k === F.derivada) { comprovaDerivada(net, m.f, df, aqui); return; }
      if (k === F.equacio) {
        const [a, b] = net.split('=');
        espera(b.trim() === '0' && (/\\prime/.test(a) || [0, 1.5, 6].every(x => proper(valor(a)(x), df(x), 1e-4))), `${aqui}: ${net}`);
        return;
      }
      if (k === F.treball) {                                                   // les solucions de f'(x) = 0; si se'n tatxa cap, són les de fora
        const tatxades = comprovaEquacio(net, critics.concat(m.fora), aqui);
        espera(!tatxades.length || iguals(tatxades, m.fora), `${aqui}: es tatxa ${tatxades}, i és fora ${m.fora}`);
        if (tatxades.length) vistes.add('tatxa');
        return;
      }
      if (k === F.calcul) {                                                    // f(8) = 8³ − 15 · 8² + 48 · 8 + 200 = 136
        const [, x, a, b] = net.match(/^f\((-?\d+)\)=(.+)=(-?[\d.]+)$/) || [];
        espera(x !== undefined, `${aqui}: no sé llegir ${net}`);
        for (const w of [a, b]) espera(proper(valor(w)(0), m.f(Number(x))), `${aqui}: ${net}`);
        return;
      }
      if (k === F.taula) {                                                     // cada columna, una x i, a sota, el seu valor
        const [xs, fs] = net.replace(/\\begin\{array\}\{[^}]*\}|\\end\{array\}/g, '').split('\\\\ \\hline').map(l => l.split('&').slice(1).map(c => c.trim()));
        fs.forEach((w, j) => { if (w) espera(llegeixNum(w) === m.f(Number(xs[j])), `${aqui}: f(${xs[j]}) = ${w}`); });
        columnes = xs.map(Number);
        const pintades = marca => [...tex.matchAll(new RegExp(`\\{k=H(\\d+),marca=${marca}\\}\\{(-?\\d+)\\}`, 'g'))].map(c => Number(c[2]));
        for (const [marca, bons] of [['pregunta', m.x1], ['valor', m.x2]]) {
          const ara = pintades(marca);
          if (ara.length) { vistes.add(marca); espera(iguals(ara, bons), `${aqui}: pintades de ${marca}: ${ara}`); }
        }
        return;
      }
      espera(false, `${aqui}: fila sense comprovació`);
    }));
    espera(iguals(columnes, esperades), `${on}: la taula té ${columnes}, i hi ha de tenir ${esperades}`);
    for (const k of [F.funcio, F.derivada, F.equacio, F.treball, F.calcul, F.taula, 'pregunta', 'valor'].concat(m.fora.length ? ['tatxa'] : [])) espera(vistes.has(k), `${on}: falta ${k}`);
    // la resposta: els nombres del model, i res més; «al cap de» o «euros» no porten cap altre nombre
    const [gran, petit] = [...passos[passos.length - 1].files[F.resposta].matchAll(/\{\{R[gp]\|[a-z]*\|([^}]*)\}\}/g)].map(t => nombresDe(t[1]));
    espera(iguals(gran, m.gran) && iguals(petit, m.petit), `${on}: resposta ${gran} | ${petit}`);
  }
};

PROVES.inequacio = Inequacio => {
  /** El model, llegit de l'enunciat a mà: la funció, quins valors serveixen, entre quines x (sol) i els nombres de la resposta. */
  const MODEL = {
    cadires:  {f: x => -(x ** 2) + 50 * x - 400, serveix: y => y >= 0, sol: [10, 40], resposta: [10, 40]},
    llums:    {f: x => 95 * x - (x ** 2 + 40 * x + 600), costos: x => x ** 2 + 40 * x + 600, serveix: y => y >= 0, sol: [15, 40], resposta: [15, 40]},
    ampolles: {f: x => -2 * x ** 2 + 16 * x, serveix: y => y >= 0, sol: [0, 8], resposta: [0, 8, 8000]},
    comerc:   {f: x => -(x ** 2) + 14 * x - 20, serveix: y => y >= 20, limit: 20, sol: [4, 10], resposta: [20000, 4, 10]},
    obra:     {f: x => x ** 2 - 16 * x + 84, nom: 'C', serveix: y => y <= 36, limit: 36, sol: [4, 12], resposta: [36000, 4, 12]},
  };
  const COMPARA = {'\\ge': (a, b) => a >= b, '\\le': (a, b) => a <= b, '<': (a, b) => a < b, '>': (a, b) => a > b};
  espera(iguals(Inequacio.PROBLEMES.map(p => p.id), Object.keys(MODEL)), 'inequacio: el model té els mateixos problemes');
  for (const {id, text} of Inequacio.PROBLEMES) {
    const m = MODEL[id], {nom = 'B', limit = 0} = m, F = Inequacio.FILA, on = `inequacio, ${id}`;
    const xs = Array.from({length: 10001}, (_, i) => i / 100), entre = x => x >= m.sol[0] && x <= m.sol[1];
    espera(xs.every(x => m.serveix(m.f(x)) === entre(x)), `${on}: el model no té la solució ${m.sol}`);
    comprovaFuncioDelText(text, m.costos ? 'C' : nom, m.costos || m.f, on);
    if (m.costos) diu(text, [95], on);
    if (limit) diu(text, [1000 * limit], on);
    const passos = Inequacio.passos({p: id});
    comprovaGuio(passos, Inequacio, on);
    const vistes = new Set();
    passos.forEach((p, i) => p.files.forEach((tex, k) => {
      if (!tex || tex.startsWith('§')) return;
      const aqui = `${on}, pas ${i + 1}, fila ${k}`, net = senseClaus(tex).replace('{}', '');
      vistes.add(k);
      if (k === F.ingressos || k === F.funcio) {
        const g = valor(net.split('=')[1]);
        for (const x of [0, 1.5, 6]) espera(proper(g(x), k === F.funcio ? m.f(x) : 95 * x), `${aqui}: ${net}`);
        return;
      }
      if (k === F.desigualtat) {                                               // compleixen la desigualtat les mateixes x que serveixen
        const [, a, r, b] = net.match(/^(.+)(\\ge|\\le)(.+)$/), g = a === `${nom}(x)` ? m.f : valor(a), h = valor(b);
        espera(xs.every(x => COMPARA[r](g(x), h(x)) === entre(x)), `${aqui}: ${net}`);
        return;
      }
      if (k === F.equacio) { const [a, b] = net.split('='); if (a === `${nom}(x)`) espera(b === '0' && !limit, `${aqui}: ${net}`); else espera(!comprovaEquacio(net, m.sol, aqui).length, aqui); return; }
      if (k === F.treball) { espera(!comprovaEquacio(net, m.sol, aqui).length, `${aqui}: no se'n tatxa cap`); return; }
      if (k === F.calcul) {                                                    // B(20) = −20² + 50 · 20 − 400 = 200 > 0
        const [, x, a, b, r] = net.match(/^(?:[BC]\((\d+)\)=)?(.+)=(-?[\d.]+)([<>])0$/) || [];
        espera(b !== undefined, `${aqui}: no sé llegir ${net}`);
        const y = x === undefined ? null : m.f(Number(x)) - limit;
        espera(proper(valor(a)(0), valor(b)(0)) && (y === null ? limit > 0 : proper(valor(b)(0), y)) && COMPARA[r](valor(b)(0), 0), `${aqui}: ${net}`);
        return;
      }
      if (k === F.recta) {                                                     // el dibuix: els nombres, en ordre; a cada tros, el signe del valor que s'hi prova
        espera(tex.startsWith('<svg') && !/NaN|undefined|null/.test(tex), `${aqui}: dibuix`);
        const lletres = [...tex.matchAll(/<text class="([a-z]*)"[^>]* x="([\d.]+)"[^>]*>([^<]+)</g)].map(t => ({classe: t[1], x: Number(t[2]), t: t[3]}));
        const de = classe => lletres.filter(l => l.classe === classe);
        const nombres = lletres.filter(l => l.classe !== 'signe').sort((a, b) => a.x - b.x).map(l => llegeixNum(l.t));
        espera(iguals(nombres, [...nombres].sort((a, b) => a - b)) && iguals(de('').map(l => llegeixNum(l.t)), m.sol), `${aqui}: nombres de la recta ${nombres}`);
        const signes = de('signe');
        for (const s of signes) {
          const prova = de('prova').find(l => l.x === s.x);
          espera(prova && (m.f(llegeixNum(prova.t)) > limit ? '+' : '−') === s.t, `${aqui}: signe ${s.t} a ${prova && prova.t}`);
          if (prova) vistes.add('tros' + (llegeixNum(prova.t) < m.sol[0] ? 0 : llegeixNum(prova.t) < m.sol[1] ? 1 : 2));
        }
        const verd = [...tex.matchAll(/class="conj" x1="([\d.]+)"[^>]* x2="([\d.]+)"/g)];
        if (verd.length) {
          espera(verd.length === 1 && iguals(verd[0].slice(1).map(Number), de('').map(l => l.x)), `${aqui}: el tros verd no va d'una solució a l'altra`);
          vistes.add('verd');
        }
        return;
      }
      if (k === F.solucio) { espera(net === `x\\in\\lbrack${m.sol[0]},\\ ${m.sol[1]}\\rbrack`, `${aqui}: ${net}`); return; }
      espera(false, `${aqui}: fila sense comprovació`);
    }));
    const trossos = m.sol[0] ? ['tros0', 'tros1', 'tros2'] : ['tros1', 'tros2'];
    for (const k of [F.funcio, F.desigualtat, F.equacio, F.treball, F.recta, F.calcul, F.solucio, 'verd', ...trossos].concat(m.costos ? [F.ingressos] : [])) espera(vistes.has(k), `${on}: falta ${k}`);
    const final = passos[passos.length - 1].files[F.resposta];
    espera(iguals(nombresDe(final), m.resposta), `${on}: resposta ${final}`);
  }
};

PROVES.interval = Interval => {
  let dinsVist = 0, foraVist = 0;
  function comprovaInterval(v) {
    const on = `interval ${JSON.stringify(v)}`, F = Interval.FILA, prop = v.cas === 'p';
    const z = [1.96, 2.58][v.c], centre = prop ? v.k / v.n : v.m;
    // E es calcula amb la p̂ que es veu escrita, de 4 decimals: qui refaci el càlcul amb la calculadora hi ha de trobar el mateix (David, 23/12/2026)
    const escrita = Math.floor((20000 * v.k + v.n) / (2 * v.n)) / 10000;
    const E = z * (prop ? Math.sqrt(escrita * (1 - escrita) / v.n) : v.d / Math.sqrt(v.n));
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
        espera(proper(valor(a)(0), E), `${aqui}: marge ${marge}`);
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
    const nums = nombresDe(final[F.frase]);
    espera(nums[0] === (v.c ? 99 : 95), `${on}: confiança a la frase`);
    const [a, b] = nums.slice(1).map(x => (prop ? x / 100 : x));
    espera(Math.abs(a - (centre - E)) < 0.00011 && Math.abs(b - (centre + E)) < 0.00011, `${on}: frase ${final[F.frase]}`);
    const dins = antic >= a - 1e-12 && antic <= b + 1e-12;
    if (dins) dinsVist++; else foraVist++;
    espera(/és dins/.test(final[F.conclusio]) === dins && /no pots afirmar/.test(final[F.conclusio]) === dins && /és fora/.test(final[F.conclusio]) === !dins, `${on}: conclusió ${final[F.conclusio]}`);
    espera(final[F.recta].startsWith('<svg') && !/NaN|undefined/.test(final[F.recta]), `${on}: dibuix`);
    diu(Interval.enunciat(v), prop ? [v.n, v.k, v.rp] : [v.n, v.m, v.d, v.r], on);
    const tornada = Interval.llegeixAdreca(Interval.escriuAdreca(v)).valors || {};
    espera((prop ? ['cas', 'n', 'k', 'c', 'rp'] : ['cas', 'n', 'm', 'd', 'c', 'r']).every(k => tornada[k] === v[k]), `${on}: anada i tornada de l'adreça`);
  }
  for (const v of Interval.exemples) comprovaInterval(v);
  // «Un altre exemple»: totes les dades valen, i el valor antic surt a dins i a fora
  let llavor = 7;
  const r01 = () => { llavor = (llavor * 48271) % 2147483647; return llavor / 2147483647; };
  const s = {enter: (a, b) => a + Math.floor(r01() * (b - a + 1)), tria: l => l[Math.floor(r01() * l.length)]};
  for (const cas of Interval.CASOS) {
    const abans = [dinsVist, foraVist], inicial = Interval.exemples.find(e => e.cas === cas);
    for (let i = 0; i < 300; i++) {
      const v = {...inicial, ...Interval.atzar(s, inicial)};
      espera(v.cas === cas && Interval.valida(v) === null, `interval: «Un altre exemple» dona ${JSON.stringify(v)}: ${Interval.valida(v)}`);
      comprovaInterval(v);
    }
    espera(dinsVist - abans[0] > 60 && foraVist - abans[1] > 60, `interval, cas ${cas}: «Un altre exemple», gairebé sempre la mateixa conclusió`);
  }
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
};

PROVES.normal = Normal => {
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
  espera(iguals(Normal.PROBLEMES.map(p => p.id), Object.keys(MODEL_NORMAL)), 'normal: el model té els mateixos problemes');
  for (const {id, text} of Normal.PROBLEMES) {
    const m = MODEL_NORMAL[id], F = Normal.FILA, on = `normal, ${id}`;
    espera(Math.abs(area(m.a === null ? -Infinity : (m.a - m.mu) / m.s, m.b === null ? Infinity : (m.b - m.mu) / m.s) - m.r) < 0.0003, `${on}: el model no quadra amb la campana`);
    diu(text, (m.n ? [m.n] : [m.mu, m.s]).concat([m.a, m.b].filter(y => y !== null)), on);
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
      if (k === F.binomial) { espera(net === `X\\simB(${escrit(m.n)};\\ 0{,}5)`, `${aqui}: ${net}`); return; }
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
        // La binomial només s'aproxima amb la Z: entre la X i la Z hi va «≈»; a la resta de llocs, «=».
        const signes = l.match(/=|\\approx/g) || [];
        if (k === F.ambZ) espera(signes.every((r, j) => (r === '\\approx') === (Boolean(m.n) && j === 0)), `${aqui}: «=» o «≈»: ${l}`);
        const vals = l.trim().split(/=|\\approx/).map(t => { const w = probabilitat(t.replace(/\s/g, ''), m); return w === null ? valor(t)(0) : w; });
        vals.slice(1).forEach(w => espera(Math.abs(w - vals[0]) < 0.0003, () => `${aqui}: ${l} (${vals})`));
        if (k === F.pregunta || k === F.ambZ) espera(Math.abs(vals[0] - m.r) < 0.0003, `${aqui}: no és la pregunta: ${l}`);
      }
    }));
    for (const k of [F.dades, F.pregunta, F.examen, F.formula, F.z1, F.ambZ, F.dibuix].concat(m.a !== null && m.b !== null ? [F.z2] : [F.fora, F.cua]).concat(m.n ? [F.repeticions, F.binomial] : [])) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
    const final = passos[passos.length - 1].files, dec = x => String(x).replace('.', ',');
    espera(final[F.resposta].includes(` és ${m.n ? 'aproximadament ' : ''}${dec(m.r)}, és a dir, del ${dec(+(100 * m.r).toFixed(1))} %.`), `${on}: resposta ${final[F.resposta]}`);
    espera(senseClaus(final[F.ambZ]).endsWith(`=${dec(m.r).replace(',', '{,}')}`), `${on}: resultat ${senseClaus(final[F.ambZ])}`);
  }
};

PROVES['sistema-text'] = SistemaText => {
  /** El model, llegit de l'enunciat a mà: les condicions, tal com les diu el text, la solució i els nombres del text. */
  const MODEL_TEXT = {
    entrades:  {sol: [20, 60, 40], dades: [4, 6, 10, 120, 840], total: 120, cond: [(x, y, z) => 4 * x + 6 * y + 10 * z === 840, (x, y, z) => z === 2 * x]},
    forns:     {sol: [300, 450, 150], dades: [900, 10, 20, 30, 165], total: 900, cond: [(x, y, z) => y === x + z, (x, y, z) => (10 * x + 20 * y + 30 * z) / 100 === 165]},
    rebaixes:  {sol: [40, 45, 15], dades: [100, 20, 10, 40, 1790], total: 100, cond: [(x, y, z) => 20 * x + 18 * y + 12 * z === 1790, (x, y, z) => y === 3 * z]},
    entrepans: {sol: [35, 45, 70], dades: [150, 10], total: 150, cond: [(x, y) => y === x + 10, (x, y, z) => z === 2 * x]},
    motxilles: {sol: [15, 50], dades: [40, 25, 2, 1, 80, 1850], total: null, cond: [(x, y) => 40 * x + 25 * y === 1850, (x, y) => 2 * x + y === 80]},
  };
  espera(iguals(SistemaText.PROBLEMES.filter(p => !p.guio).map(p => p.id), Object.keys(MODEL_TEXT)), 'sistema-text: el model té els mateixos problemes');
  for (const p of SistemaText.PROBLEMES.filter(q => q.guio)) {
    // dues equacions i tres incògnites: tot és cert per a cada solució, és a dir, per a uns quants valors de z
    const on = `sistema-text, ${p.id}`, [xDe, yDe, bona] = {begudes: [z => 20 + z, z => 80 - 2 * z, null], llibres: [z => 30 + z, z => 30 - 2 * z, 10], esmorzar: [z => 6 - 2 * z, z => z + 1, null]}[p.id];
    comprovaGuio(SistemaText.passos({p: p.id}), SistemaText, on);
    for (const z of bona === null ? [1, 2.5, 7] : [bona]) for (const t of p.guio.flatMap(q => q.files || [[q.f, q.tex]]).map(q => q[1]).filter(q => !/^§/.test(q))) {
      const net = t.replace(/\\left\\\{|\\right\./g, '').replace(/\\begin\{array\}\{l\}|\\end\{array\}/g, '');
      for (const l of net.split('\\\\[6pt]')) espera(comprovaLinia(l.replace(/\\ \\text\{.*$/, '').replace(/^\\ \\Rightarrow\\ /, ''), {}, {x: xDe(z), y: yDe(z), z}, on), `${on}: fals ${l} (z = ${z})`);
    }
    const E = {begudes: (x, y, z) => x + y + z === 100 && x + 2 * y + 3 * z === 180, llibres: (x, y, z) => x + y + z === 60 && 10 * x + 15 * y + 20 * z === 750, esmorzar: (x, y, z) => x + y + z === 7 && 2 * x + y + 3 * z === 13 && 3 * x + 2 * y + 4 * z === 20}[p.id];
    for (const z of [1, 2, 10]) espera(E(xDe(z), yDe(z), z), `${on}: el model`);
  }
  for (const {id, text} of SistemaText.PROBLEMES.filter(q => !q.guio)) {
    const m = MODEL_TEXT[id], F = SistemaText.FILA, on = `sistema-text, ${id}`, sol = [...m.sol, 0].slice(0, 3), N = m.sol.length;
    // el model només té una solució amb nombres naturals, i és aquesta
    const solucions = [];
    for (let x = 0; x <= 1850; x++) for (let y = 0; y <= (m.total === null ? 200 : m.total - x); y++) {
      const z = m.total === null ? 0 : m.total - x - y;
      if (m.cond.every(c => c(x, y, z))) solucions.push([x, y, z]);
    }
    espera(solucions.length === 1 && iguals(solucions[0], sol), `${on}: el model té ${solucions.length} solucions: ${solucions.slice(0, 3).join(' | ')}`);
    diu(text, m.dades, on);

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
          const o = Object.fromEntries([...l.matchAll(/([xyz]) = ([\d.]+)/g)].map(t => [t[1], llegeixNum(t[2])]));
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
        const matrius = [...senseClaus(tex).matchAll(/\\left\(\\begin\{array\}\{rrr\|r\}(.*?)\\end\{array\}\\right\)/g)].map(t => t[1].split('\\\\').map(f => f.split('&').map(llegeixNum)));
        espera(matrius.length >= 1 && matrius.every(A => A.length === 3 && A.every(f => f.length === 4 && proper(f[0] * sol[0] + f[1] * sol[1] + f[2] * sol[2], f[3]))), `${aqui}: una matriu no té la solució del model`);
        const U = matrius[matrius.length - 1];
        if (passos[i + 1] && passos[i + 1].files[F.esglaonat]) espera(!U[1][0] && !U[2][0] && !U[2][1] && U[0][0] && U[1][1] && U[2][2], `${aqui}: no és esglaonada`);
      } else if (k === F.esglaonat || k === F.calcul) {
        const linies = cos(tex), caixes = linies.map(l => l.includes('\\boxed'));
        for (const l of linies) certa(treu(l.replace(/^.*&/, ''), '\\boxed', 1, a => a), aqui);
        // amb tres incògnites, el càlcul, a sobre dels resultats (David, 23/12/2026): cap línia sense requadre a sota d'un requadre
        if (N === 3) espera(!caixes.some((c, j) => c && caixes[j + 1] === false), `${aqui}: un càlcul a sota d'un resultat: ${linies.join(' | ')}`);
      }
    }));
    espera(sistemes > 0, `${on}: el sistema sencer no surt mai`);
    for (const k of [F.sistema].concat(N === 3 ? [F.gauss, F.esglaonat] : [], F.calcul)) espera(vistes.has(k), `${on}: la fila ${k} no s'escriu mai`);
    const final = passos[passos.length - 1].files;
    const valors = [...final[F.calcul].matchAll(/\\boxed\{([xyz]) = (-?[\d.]+)\}/g)];
    espera(valors.length === N && valors.every(([, l, w]) => sol['xyz'.indexOf(l)] === llegeixNum(w)), `${on}: valors requadrats ${valors.map(w => w[0])}`);
    espera(iguals(nombresDe(final[F.resposta].replace(/10 %|40 %/g, '')), m.sol), `${on}: resposta ${final[F.resposta]}`);
  }
};

PROVES.taula = Taula => {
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
    diu(text, m.dades, on);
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
    const diuen = nombresDe(respostes.join(' '));
    espera(iguals(diuen, m.valors), `${on}: respostes ${diuen}`);
    if (m.parella) {
      const [a, b] = m.parella, independents = proper(probabilitatTaula(`P(${a} \\cap ${b})`, m), probabilitatTaula(`P(${a}) \\cdot P(${b})`, m));
      espera(respostes[respostes.length - 1] === (independents ? 'Són independents.' : 'No són independents.'), `${on}: independència`);
    }
    // no hi ha cap lletra a les preguntes que no s'hagi explicat abans
    const lletres = new Set(esdeveniments.map(e => e[0]));
    for (const p of preguntes) for (const [, dins] of senseClaus(p.tex).matchAll(/P\(([^)]*)\)/g)) for (const l of dins.split(/\\cup|\\cap|\\mid/)) espera(lletres.has(l.trim()), `${on}: «${l.trim()}» no té nom`);
  }
};

/** Una línia amb funcions («C(4) = 11», «f'(t) = …», «a ⇒ b»): cada «=» és cert. «noms»: {C: funció}; x: el valor de les incògnites. */
function comprovaLinia(tex, noms, x, on) {
  let bo = true, n = 0;
  const net = senseClaus(tex).replace(/\\begin\{array\}\{l\}|\\end\{array\}|\\\\\[8pt\]|\\qquad/g, ' ');
  for (const eq of net.split(/\\Rightarrow|,\\quad/)) {
    const vals = eq.split(/=|>|</).map(m => {
      let t = sensePunts(m).replace(/\{,\}/g, '.').replace(/\\ /g, ' ').trim();
      t = treu(t, '\\dfrac', 2, (a, b) => `((${a})/(${b}))`).replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '**$1').replace(/([A-Zf])'/g, 'd$1');
      t = t.replace(/(\d|\))\s*(?=[xtyzmn(])/g, '$1*').replace(/(^|\()\s*-/g, '$1-1*');
      const claus = Object.keys(noms), vars = Object.keys(x);
      return new Function(...claus, ...vars, `return ${t};`)(...claus.map(k => noms[k]), ...vars.map(k => x[k]));
    });
    const ops = eq.match(/=|>|</g) || [];
    ops.forEach((o, i) => { n++; if (!(o === '=' ? proper(vals[i], vals[i + 1], 1e-6) : o === '>' ? vals[i] > vals[i + 1] : vals[i] < vals[i + 1])) bo = false; });
  }
  espera(n > 0, `${on}: cap igualtat a ${net}`);
  return bo;
}
const derivada = f => x => (f(x - 2e-3) - 8 * f(x - 1e-3) + 8 * f(x + 1e-3) - f(x + 2e-3)) / 12e-3;
/** Els passos d'un problema de guio-escrit.js: les identitats, certes per a uns quants valors; les equacions, només per a la solució. */
function comprovaEscrit(p, noms, sol, on) {
  for (const [i, pas] of p.guio.entries()) for (const [f, tex] of pas.files || [[pas.f, pas.tex]]) {
    if (/^(§|<svg)/.test(tex)) continue;
    const aqui = `${on}, guió ${i + 1}, fila ${f}`, t = tex.replace(/^\s*,\\quad/, '').replace(/^\\ \\Rightarrow\\ /, '');
    if (/^\s*=/.test(t)) { const abans = p.guio.slice(0, i).flatMap(q => q.files || [[q.f, q.tex]]).filter(q => q[0] === f).map(q => q[1]).join(''); espera(comprovaLinia(abans + t, noms, sol, aqui), `${aqui}: fals ${abans + t}`); continue; }
    if (/\\lim|mx \+ n/.test(t)) continue;
    espera(comprovaLinia(t, noms, sol, aqui), `${aqui}: fals ${t}`);
    const altres = Object.fromEntries(Object.entries(sol).map(([k, v]) => [k, v + 1.37]));
    if (pas.eq) espera(!comprovaLinia(t, noms, altres, aqui), `${aqui}: no és una equació: ${t}`);
    else if (!/^m = |mx \+ n/.test(t)) espera(comprovaLinia(t, noms, altres, aqui), `${aqui}: no és una identitat: ${t}`);
  }
}

PROVES['matrius-taula'] = T => {
  const MODEL = {botigues: [240, 222], restaurants: [50, 60, 105, 90], musica: [44, 48, 28], pastisseria: [2400, 1300]};
  espera(iguals(T.PROBLEMES.map(p => p.id), Object.keys(MODEL)), 'matrius-taula: els problemes del model');
  for (const p of T.PROBLEMES) {
    const on = `matrius-taula, ${p.id}`, passos = T.passos({p: p.id}), m = MODEL[p.id], final = passos[passos.length - 1].files;
    comprovaGuio(passos, T, on);
    espera(iguals(p.A.columnes, p.B.files), `${on}: les columnes de A no són les files de B`);
    diu(p.text.replace(/ %/g, ''), p.A.m.flat().concat(p.id === 'musica' ? p.B.m.flat().map(x => Math.round(100 * x)) : p.B.m.flat()), on);
    const producte = p.A.m.flatMap(f => p.B.m[0].map((_, j) => f.reduce((s, x, k) => s + x * p.B.m[k][j], 0)));
    espera(producte.every((x, i) => proper(x, m[i])), `${on}: ${producte}`);
    const dins = [...final[T.FILA.producte].matchAll(/k=C\d\d[^}]*\}\{([^}]*)\}/g)].map(x => llegeixNum(x[1]));
    espera(iguals(dins, m), `${on}: la pissarra diu ${dins}`);
    for (const l of final[T.FILA.sumes].replace(/\\begin\{array\}\{l\}|\\end\{array\}/g, '').split('\\\\[6pt]')) comprovaCadena(l, on);
    if (p.id !== 'restaurants') espera(iguals(nombresDe(p.resposta), m), `${on}: resposta`);
    else espera(iguals(nombresDe(p.resposta).sort(), m.slice().sort()), `${on}: resposta`);
    passos.forEach((q, i) => i && q.files.forEach((t, k) => espera(k === 0 || !passos[i - 1].files[k] || t, `${on}, pas ${i + 1}: s'esborra la fila ${k}`)));
  }
};

PROVES['funcio-lineal'] = L => {
  const C = x => 1.5 * x + 5, A = x => 3 * x + 20, B = x => 8 * x, N = x => -20 * x + 500;
  const MODEL = {taxi: [{C}, {x: 20, n: 5, m: 1.5}, [4, 11, 10, 20, 35]], gimnas: [{A, B}, {x: 4}, [20, 3, 8]], teatre: [{N}, {x: 25, n: 500, m: -20}, [10, 300, 20]]};
  for (const p of L.PROBLEMES) {
    const [noms, sol, dades] = MODEL[p.id], on = `funcio-lineal, ${p.id}`;
    comprovaGuio(L.passos({p: p.id}), L, on);
    diu(p.text, dades, on);
    comprovaEscrit(p, noms, sol, on);
  }
  espera(proper(C(4), 11) && proper(C(10), 20) && A(4) === B(4) && A(5) < B(5) && N(10) === 300 && N(11) === 280, 'funcio-lineal: el model');
};

PROVES['funcio-racional'] = Q => {
  const MODEL = {grip: [t => 40 * t / (t * t + 16), 4, 0], bacteris: [t => (10 * t * t + 40 * t + 40) / (t * t + 4), 2, 10], gel: [t => 60 * t / (t * t - 4 * t + 16), 4, 0]};
  for (const p of Q.PROBLEMES) {
    const [f, max, limit] = MODEL[p.id], on = `funcio-racional, ${p.id}`, df = derivada(f);
    comprovaGuio(Q.passos({p: p.id}), Q, on);
    const text = p.text.match(/f\(t\) = ([^$]+)/)[0];
    espera(comprovaLinia(text, {f}, {t: 1.7}, on) && comprovaLinia(text, {f}, {t: 5}, on), `${on}: la funció de l'enunciat`);
    comprovaEscrit(p, {f, df}, {t: max}, on);
    for (let t = 0; t < 60; t += 0.05) espera(f(t) <= f(max) + 1e-12, `${on}: el màxim no és a ${max}`);
    espera(Math.abs(f(1e7) - limit) < 1e-4 && p.guio.some(q => q.tex.startsWith('\\lim') && q.tex.endsWith(`= ${limit}`)), `${on}: el límit`);
  }
};

/* ── 4. TOTES LES PÀGINES DE LA CARPETA ────────────────────────────── */

for (const {nom, P} of PAGINES) {
  const prova = PROVES[nom], abans = fetes;
  espera(prova, `${nom}.html no té cap comprovació: afegeix-la a PROVES`);
  if (!prova || (NOMES && nom !== NOMES)) continue;
  try { prova(P); } catch (e) { espera(false, `${nom}: ${e.stack}`); }
  // el que és igual a totes les pàgines
  for (const v of P.exemples) {
    const on = `${nom}, ${JSON.stringify(v)}`, tot = {...P.perDefecte, ...v};
    espera(P.valida(tot) === null, `${on}: l'exemple no és vàlid: ${P.valida(tot)}`);
    for (const t of [P.enunciat(tot), P.resum(tot), P.nomExemple ? P.nomExemple(tot) : '']) espera(!faltaElPunt(t), () => `${on}: ${faltaElPunt(t)}`);
    if (P.PROBLEMES) espera(iguals(P.llegeixAdreca(P.escriuAdreca(tot)).valors, v), `${on}: anada i tornada de l'adreça`);
  }
  if (P.PROBLEMES) espera(/no existeix/.test(P.llegeixAdreca({p: 'res'}).error || ''), `${nom}: adreça desconeguda`);
  console.log(`  ${nom}: ${fetes - abans} comprovacions`);
}
espera(Object.keys(PROVES).every(n => PAGINES.some(p => p.nom === n)), 'PROVES té una pàgina que no existeix');

if (!katex) console.log('(sense KATEX=<katex 0.16.9>/dist: no s\'ha comprovat que KaTeX dibuixi les fórmules)');
console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions`);
process.exit(errors ? 1 : 0);
