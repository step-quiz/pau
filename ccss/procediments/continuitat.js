/* ═══════════════════════════════════════════════════════════════════
   continuitat.js — Procediment: funcions a trossos i continuïtat
   ───────────────────────────────────────────────────────────────────
   Mòdul pur: no toca la pàgina (DOM). Exporta «Continuitat», que
   motor.js fa servir. No té editor: els problemes són fixos. Adreça:
     continuitat.html?p=taronges      (taronges, aigua, accio, aparcament)

   És la pregunta «estudieu-ne la continuïtat» de la PAU de CCSS (les
   tarifes que canvien amb el pes, el cost de la neteja d'una empresa),
   amb enunciats inventats. Guió:
     1. llegir l'enunciat: què demanen i què se sap;
     2. on s'ha de mirar: només als punts on canvia la fórmula;
     3. a cada punt, els dos límits laterals i el valor de la funció, i
        comparar-los (si hi ha dos punts, el primer es resumeix en una
        frase abans de fer el segon);
     4. la gràfica, tros a tros, amb els punts tancats i oberts;
     5. la resposta amb una frase.

   Claus: E… frases de l'enunciat; L… la funció, A0, A1… les seves
   fórmules i Q0, Q1… les condicions; J… els punts del pla; a…, b… i c…
   el límit per l'esquerra, el de la dreta i el valor (0 i 1: a quin
   punt); R… la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Gr = arrel.Grafiques;
const {texNombre} = M;
const {clau: K, rel: R} = F;


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */
/*
   text       l'enunciat, amb la pregunta marcable [o:…]; la funció s'escriu a sota, sencera
   trossos    [{coefs, a, b, tancatA, dibuix, punts}]: els coeficients de la fórmula, de menys a més grau; de quina x a quina x
              va (b: null, sense final; l'extrem b hi és sempre, i l'a, només amb «tancatA»); com es dibuixa, i per quins punts passa
   finestra   de la gràfica: x i y
   saps, resposta      textos de la lectura i de la resposta
*/
const PROBLEMES = Object.freeze([
  {
    id: 'taronges', nom: 'Preu de les taronges',
    text: 'Una botiga ven taronges. El preu de $x$ quilos, en euros, és la funció $f(x)$. [o:És una funció contínua?]',
    trossos: [
      {coefs: [0, 3], a: 0, b: 5, tancatA: true, dibuix: 'és una recta, i la fórmula val fins a $x = 5$', punts: [[0, 0], [5, 15]]},
      {coefs: [0, 2], a: 5, b: null, dibuix: 'és una altra recta, a partir de $x = 5$', punts: [[5, 10], [10, 20]]},
    ],
    finestra: {x: [-0.9, 11], y: [-2, 23]},
    saps: 'Fins a $5$ quilos, el preu és $3x$; si en són més, $2x$.',
    resposta: 'No és contínua a $x = 5$. El preu hi fa un salt: 5 quilos costen 15 €, però si en compres una mica més, pagues poc més de 10 €.',
  },
  {
    id: 'aigua', nom: 'Factura de l\'aigua',
    text: 'La factura de l\'aigua d\'un mes, en euros, si gastes $x$ m³, és la funció $f(x)$. [o:És una funció contínua?]',
    trossos: [
      {coefs: [10, 2], a: 0, b: 10, tancatA: true, dibuix: 'és una recta, i la fórmula val fins a $x = 10$', punts: [[0, 10], [10, 30]]},
      {coefs: [0, 3], a: 10, b: null, dibuix: 'és una altra recta, a partir de $x = 10$', punts: [[10, 30], [20, 60]]},
    ],
    finestra: {x: [-1.8, 22], y: [-6, 68]},
    saps: 'Fins a 10 m³, el preu és $2x + 10$; si en gastes més, $3x$.',
    resposta: 'Sí, és contínua. Quan passes de 10 m³ canvia la fórmula, però el preu no fa cap salt.',
  },
  {
    id: 'accio', nom: 'Preu d\'una acció',
    text: 'El preu d\'una acció, en euros, $x$ mesos després de sortir a borsa, és la funció $f(x)$. [o:És una funció contínua?]',
    trossos: [
      {coefs: [8, 0, 1], a: 0, b: 5, tancatA: true, dibuix: 'és una paràbola que s\'obre cap amunt, i la fórmula val fins a $x = 5$', punts: [[0, 8], [3, 17], [5, 33]]},
      {coefs: [48, -3], a: 5, b: 12, dibuix: 'és una recta que baixa, a partir de $x = 5$', punts: [[5, 33], [12, 12]]},
    ],
    finestra: {x: [-1.1, 13], y: [-3.5, 37]},
    saps: 'Els primers $5$ mesos, el preu és $x^2 + 8$; després, $-3x + 48$.',
    resposta: 'Sí, és contínua. Al cap de 5 mesos el preu deixa de pujar i comença a baixar, però no fa cap salt.',
  },
  {
    id: 'aparcament', nom: 'Preu d\'un aparcament',
    text: 'En un aparcament, el preu de deixar-hi el cotxe $x$ hores, en euros, és la funció $f(x)$. [o:És una funció contínua?]',
    trossos: [
      {coefs: [6], a: 0, b: 3, tancatA: true, dibuix: 'és una recta horitzontal, i la fórmula val fins a $x = 3$', punts: [[0, 6], [3, 6]]},
      {coefs: [0, 2], a: 3, b: 10, dibuix: 'és una recta, de $x = 3$ a $x = 10$', punts: [[3, 6], [10, 20]]},
      {coefs: [24], a: 10, b: 24, dibuix: 'és una altra recta horitzontal, a partir de $x = 10$', punts: [[10, 24], [24, 24]]},
    ],
    finestra: {x: [-2.2, 26], y: [-3, 28]},
    saps: 'Les primeres $3$ hores costen 6 €; després, el preu és $2x$, i a partir de $10$ hores, 24 €.',
    resposta: 'No és contínua a $x = 10$. El preu hi fa un salt: 10 hores costen 20 €, però una mica més de 10 hores, 24 €.',
  },
  /* Amb un paràmetre. Guió escrit com a dades: guio-escrit.js. */
  {
    id: 'parametre', nom: 'Amb un paràmetre',
    text: 'Considera la funció $f(x) = \\begin{cases} x^{2} + m & \\text{si } x \\le 2 \\\\ 3x + 1 & \\text{si } x > 2 \\end{cases}$, on $m$ és un nombre real. [o:Per a quin valor de $m$ és contínua]?',
    demanen: 'El valor de $m$ que fa que la gràfica no faci cap salt.',
    guio: [
      {f: 1, tex: '§Dins de cada tros hi ha un polinomi, que és continu. Només cal mirar $x = 2$.', text: 'Dins de cada tros, la funció és contínua per a qualsevol valor de $m$. Només has de mirar on canvia la fórmula: a $x = 2$.'},
      {f: 2, tex: '\\lim\\limits_{x \\to 2^{-}} f(x) = 2^{2} + m = 4 + m', text: 'El límit per l\'esquerra: fes servir $x^{2} + m$, i substitueix-hi la $x$ per $2$.'},
      {f: 3, tex: '\\lim\\limits_{x \\to 2^{+}} f(x) = 3 \\cdot 2 + 1 = 7', text: 'El límit per la dreta: fes servir $3x + 1$, i substitueix-hi la $x$ per $2$.'},
      {f: 4, tex: 'f(2) = 2^{2} + m = 4 + m', text: 'La condició que inclou el $2$ és $x \\le 2$. Per tant, el valor de la funció surt del primer tros.'},
      {f: 5, tex: '4 + m = 7', eq: true, text: 'La funció és contínua si tots tres valors són iguals. Iguala\'ls.'},
      {f: 5, tex: '\\ \\Rightarrow\\ m = 3', eq: true, text: 'Resol l\'equació.'},
    ],
    resposta: 'La funció és contínua si m = 3. Per a qualsevol altre valor de m, fa un salt a x = 2.',
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);


/* ── 2. LA FUNCIÓ ──────────────────────────────────────────────────── */

const formula = t => M.texPolinomi(M.termes(t.coefs));
const valorA = (t, x) => M.valorTermes(M.termes(t.coefs), x);

/** «0 ≤ x ≤ 5», «x > 5». «vora(n)» escriu cada extrem (per poder-los pintar). */
function condicio(t, vora = texNombre) {
  if (t.b === null) return `x > ${vora(t.a)}`;
  return `${vora(t.a)} ${t.tancatA ? '\\le' : '<'} x \\le ${vora(t.b)}`;
}

/** La funció sencera. «marques»: {A0: 'mes', Q1: 'actual'…}; «canvis»: els nombres que es pinten a les condicions. */
function texFuncio(p, marques = {}, canvis = []) {
  const vora = x => (canvis.includes(x) ? F.marca(texNombre(x), 'tria') : texNombre(x));
  return F.membreEsquerre('L', 'f', 'x') + `\\begin{cases} ${p.trossos.map((t, i) =>
    `${K('A' + i, formula(t), marques['A' + i])} & \\text{si } ${K('Q' + i, condicio(t, vora), marques['Q' + i])}`).join(' \\\\ ')} \\end{cases}`;
}

/** La gràfica dels primers «n» trossos. Un punt és obert si la seva x no és del tros, i cap altre tros dibuixat no hi passa. */
function grafica(p, n) {
  const trossos = p.trossos.slice(0, n);
  const punts = trossos.flatMap(t => t.punts.map(([x, y]) => ({x, y, obert: x === t.a && !t.tancatA})));
  return Gr.esbos({
    f: x => { const t = trossos.find(q => (q.tancatA ? x >= q.a : x > q.a) && (q.b === null || x <= q.b)); return t ? t.coefs.reduce((s, c, k) => s + c * x ** k, 0) : NaN; },
    trams: trossos.map(t => ({a: t.a, b: t.b === null ? Infinity : t.b, tancatA: t.tancatA, tancatB: true})),
    x: p.finestra.x, y: p.finestra.y, alt: 240,                              // baixa: que es vegi la funció mentre es dibuixa
    punts: punts.filter(o => !o.obert || !punts.some(q => !q.obert && q.x === o.x && q.y === o.y)),
  });
}


/* ── 3. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra: a cada canvi de fórmula, els dos límits, el valor i la conclusió. Els càlculs esborrats no deixen buit («plega»). */
const FILA = Object.freeze({enunciat: 0, funcio: 1, pla: 2,
  canvis: Object.freeze([Object.freeze({esquerra: 3, dreta: 4, valor: 5, conclusio: 6}), Object.freeze({esquerra: 7, dreta: 8, valor: 9, conclusio: 10})]),
  grafica: 11, resposta: 12});
const N_FILES = 13;

const PASSAR = ['el primer tros', 'el segon tros', 'el tercer tros'];
const llista = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} i ${l[l.length - 1]}` : l[0]);
const punt = ([x, y]) => `$(${texNombre(x)},\\ ${texNombre(y)})$`;

function passos(v) {
  const p = FIXOS.perId(v.p);
  if (p.guio) return arrel.GuioEscrit.passos(p, N_FILES);
  const g = F.guio(N_FILES);
  const canvis = p.trossos.slice(1).map(t => t.a), llocs = canvis.map(c => `$x = ${texNombre(c)}$`);

  /* 1. La lectura de l'enunciat: la funció hi és des del principi. */
  const {llegeix} = F.lectura(g, FILA.enunciat, p.text, {o: 'objectiu'});
  g.files[FILA.funcio] = texFuncio(p);
  llegeix([], 'Llegeix l\'enunciat i busca dues coses: què et demanen i què saps.');
  llegeix(['o'], 'Què et demanen? Si la funció és contínua, és a dir, si la seva gràfica no fa cap salt.');
  g.files[FILA.funcio] = texFuncio(p, Object.fromEntries(p.trossos.map((_, i) => ['A' + i, 'mes'])));
  g.afegeix(`Què saps? La funció. És una funció a trossos: té una fórmula per a cada tros. ${p.saps}`);

  /* 2. On s'ha de mirar, i què s'hi ha de comparar. */
  g.files[FILA.funcio] = texFuncio(p, {}, canvis);
  g.afegeix(`Dins de cada tros hi ha un polinomi, i un polinomi és sempre continu. Només has de mirar on canvia la fórmula: a ${llista(llocs)}.`);
  const pla = actual => F.filaText(`A ${llista(llocs.map((t, i) => F.frase('J' + i, t, i === actual ? 'objectiu' : '')))}, compara els dos límits laterals i el valor de la funció.`);
  g.files[FILA.funcio] = texFuncio(p);
  g.files[FILA.pla] = pla(-1);
  g.afegeix(`Els límits laterals són dos: per l'esquerra i per la dreta. Si tots tres valors són iguals, la funció és contínua${canvis.length > 1 ? ' en aquell punt' : ` a ${llocs[0]}`}.`);

  /* 3. A cada canvi de fórmula, els tres valors. */
  canvis.forEach((c, i) => {
    const files = FILA.canvis[i], C = texNombre(c), [abans, despres] = [p.trossos[i], p.trossos[i + 1]];
    const calculs = [['a', files.esquerra, abans, 'esquerra'], ['b', files.dreta, despres, 'dreta'], ['c', files.valor, abans, 'valor']]
      .map(([P, fila, t, costat]) => ({P: P + i, fila, t, costat, y: valorA(t, c), marca: 'actual'}));
    const escriu = ({P, fila, t, costat, y, marca}) => {
      const nom = costat === 'valor' ? F.membreEsquerre(P, 'f', C)
        : K(P + 'L', `\\lim\\limits_{x \\to ${C}^{${costat === 'esquerra' ? '-' : '+'}}}`) + '\\,' + K(P + 'F', 'f(x)') + R(P + 'q', '=');
      const calcul = t.coefs.length > 1 ? F.substituit(P + 's', M.termes(t.coefs), c) + R(P + 'r', '=') : '';
      g.files[fila] = nom + calcul + K(P + 'R', texNombre(y), marca);
    };
    const com = (k, t) => (t.coefs.length > 1 ? `Fes servir $${formula(t)}$, i substitueix-hi la $x$ per $${C}$.` : `La fórmula és $${formula(t)}$: no hi ha cap $x$ per substituir.`);
    const textos = [
      `$x \\to ${C}^{-}$ vol dir que $x$ s'acosta a $${C}$ per l'esquerra: són valors més petits que $${C}$. ${com(i, abans)}`,
      `$x \\to ${C}^{+}$ vol dir que $x$ s'acosta a $${C}$ per la dreta: són valors més grans que $${C}$. ${com(i + 1, despres)}`,
      `Per calcular $f(${C})$, busca la condició que inclou el $${C}$: és $${condicio(abans)}$. ${abans.coefs.length > 1 ? `Torna a fer servir $${formula(abans)}$.` : `La fórmula és $${formula(abans)}$.`}`,
    ];
    g.files[FILA.pla] = pla(i);
    if (i) {                                                                 // el primer canvi ja és resumit en una frase: els seus càlculs s'esborren
      const {esquerra, dreta, valor} = FILA.canvis[i - 1];
      [esquerra, dreta, valor].forEach(f => { g.files[f] = ''; });
    }
    calculs.forEach((x, k) => {
      const tros = k === 1 ? i + 1 : i;
      if (i === 0) g.classes[x.fila] = 'plega';
      g.files[FILA.funcio] = texFuncio(p, {['A' + tros]: 'actual', ['Q' + tros]: 'actual'});
      escriu(x);
      g.afegeix((i && !k ? `Esborra els càlculs i mira l'altre canvi, ${llocs[i]}. ` : '') + textos[k], {cursor: {clic: 'A' + tros}});
      x.marca = '';
      escriu(x);
    });
    const igual = calculs[0].y.igual(calculs[1].y), [e, d, w] = calculs.map(x => `$${texNombre(x.y)}$`);
    calculs.forEach(x => { x.marca = x.y.igual(calculs[2].y) ? 'mes' : 'menys'; escriu(x); });
    g.files[FILA.funcio] = texFuncio(p);
    g.files[files.conclusio] = F.filaText(`A ${llocs[i]} ${igual ? `és contínua: els tres valors són ${w}.` : `no és contínua: els dos límits, ${e} i ${d}, són diferents.`}`);
    g.afegeix(`Compara els tres valors: ${e}, ${d} i ${w}. ${igual ? 'Són iguals: allà la gràfica no fa cap salt.' : 'No són iguals: allà la gràfica fa un salt.'}`);
  });

  /* 4. La gràfica, tros a tros. */
  g.files[FILA.pla] = pla(-1);
  p.trossos.forEach((t, i) => {
    const primer = t.punts[0], salta = i > 0 && !valorA(p.trossos[i - 1], t.a).igual(valorA(t, t.a));
    g.files[FILA.grafica] = grafica(p, i + 1);
    g.files[FILA.funcio] = texFuncio(p, {['A' + i]: 'actual', ['Q' + i]: 'actual'});
    g.afegeix(`Dibuixa ${PASSAR[i]}: ${t.dibuix}. Passa per ${llista(t.punts.map(punt))}.`
      + (i === 0 ? '' : salta ? ` El punt ${punt(primer)} és obert: a $x = ${texNombre(t.a)}$ la funció val $${texNombre(valorA(p.trossos[i - 1], t.a))}$.` : ' Comença on acaba l\'altre.'),
    {cursor: {clic: 'A' + i}});
  });

  /* 5. La resposta. */
  g.files[FILA.funcio] = texFuncio(p);
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', p.resposta, 'objectiu'));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(p.resposta.startsWith('No') ? 'Respon la pregunta amb una frase, i digues on fa el salt.' : 'Respon la pregunta amb una frase.');
  return g.passos;
}


/* ── 4. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Continuitat = Object.freeze({
  titol: 'Funcions a trossos i continuïtat',
  categoria: 'analisi',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots es resolen igual: on canvia la fórmula, els dos límits laterals i el valor de la funció, la gràfica i la resposta.',
  editor: [],
  PROBLEMES, FILA,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
