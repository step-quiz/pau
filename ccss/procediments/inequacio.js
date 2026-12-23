/* ═══════════════════════════════════════════════════════════════════
   inequacio.js — Procediment: inequacions de segon grau (quan no hi ha
   pèrdues)
   ───────────────────────────────────────────────────────────────────
   Mòdul pur: no toca la pàgina (DOM). Exporta «Inequacio», que motor.js
   fa servir. No té editor: els problemes són fixos. Adreça:
     inequacio.html?p=cadires      (cadires, llums, ampolles, comerc, obra)

   És la pregunta «entre quins valors no té pèrdues?» de la PAU de CCSS,
   amb enunciats inventats. Guió:
     1. llegir l'enunciat: què demanen i què se sap (si l'enunciat dona
        un preu i uns costos, primer s'escriu el benefici);
     2. escriure la pregunta com una desigualtat: B(x) ≥ 0;
     3. resoldre l'equació: on val 0;
     4. dibuixar una recta amb les dues solucions i, a cada tros, provar
        un valor i escriure el signe que hi surt;
     5. triar el tros que serveix, i la resposta amb una frase.
   L'últim problema demana «≤»: el tros que serveix és el del signe «−».
   Així es veu que s'ha de mirar què demanen, i no triar sempre el «+».

   Claus: E… frases de l'enunciat; I… i i… els ingressos; L…, k… i p…
   la funció; N… i n… la desigualtat; e… l'equació; V… i v… el valor que
   es prova; S… la solució; R… la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {texNombre} = M;
const {clau: K, op: O, rel: R} = F;


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */
/*
   text        l'enunciat, amb les frases marcables: [o:…] què demanen, [f:…] la funció, i [p:…] i [c:…] el preu i els costos
   nom, coefs  la funció: el seu nom i els coeficients, de menys a més grau («llums»: l'expressió surt de «preu» i «costos»)
   relacio     '\\ge' o '\\le', i «compara» el nombre amb què es compara
   saps, volDir, justs, punts      textos de la lectura, de la desigualtat, de les dues solucions i dels dos punts de la recta
   proves      el valor que es prova a cada tros, d'esquerra a dreta. Si n'hi ha dos, no hi ha tros a l'esquerra (la recta comença a 0)
   mes, menys  què vol dir que surti positiu o negatiu
*/
const PROBLEMES = Object.freeze([
  {
    id: 'cadires', nom: 'Fàbrica de cadires',
    text: 'El benefici diari d\'una fàbrica, en euros, és [f:$B(x) = -x^{2} + 50x - 400$], en què $x$ és el nombre de cadires que fa al dia. '
      + '[o:Quantes cadires ha de fer al dia per no tenir pèrdues?]',
    funcio: 'B', coefs: [-400, 50, -1], relacio: '\\ge', compara: 0,
    demanen: 'Quantes cadires ha de fer al dia per no tenir pèrdues.', saps: 'La funció que diu quin benefici té si fa $x$ cadires.',
    volDir: '«No tenir pèrdues» vol dir que el benefici és més gran o igual que $0$.',
    justs: 'Amb $10$ cadires i amb $40$, el benefici és $0$: ni guanya ni perd.',
    proves: [0, 20, 50], mes: 'hi ha beneficis', menys: 'hi ha pèrdues', punts: 'el benefici hi és $0$, i no hi ha pèrdues',
    unitats: 'La $x$ són cadires al dia.', resposta: 'No té pèrdues si fa entre 10 i 40 cadires al dia.',
  },
  {
    id: 'llums', nom: 'Taller de llums',
    text: 'Un taller ven tots els llums que fa, [p:a 95 € cada un]. [c:Fer-ne $x$ li costa $C(x) = x^{2} + 40x + 600$ euros]. '
      + '[o:Quants llums ha de fer per no tenir pèrdues?]',
    funcio: 'B', coefs: [-600, 55, -1], relacio: '\\ge', compara: 0, preu: 95, costos: [600, 40, 1],
    demanen: 'Quants llums ha de fer per no tenir pèrdues.', saps: 'El preu de cada llum i què li costa fer-ne $x$.',
    volDir: '«No tenir pèrdues» vol dir que el benefici és més gran o igual que $0$.',
    justs: 'Amb $15$ llums i amb $40$, el benefici és $0$: ni guanya ni perd.',
    proves: [0, 20, 50], mes: 'hi ha beneficis', menys: 'hi ha pèrdues', punts: 'el benefici hi és $0$, i no hi ha pèrdues',
    unitats: 'La $x$ són llums.', resposta: 'No té pèrdues si fa entre 15 i 40 llums.',
  },
  {
    id: 'ampolles', nom: 'Venda d\'ampolles',
    text: 'El benefici d\'una empresa, en milers d\'euros, és [f:$B(x) = -2x^{2} + 16x$], en què $x$ són els milers d\'ampolles que ven. '
      + '[o:Entre quins valors ha de ser $x$ per no tenir pèrdues?]',
    funcio: 'B', coefs: [0, 16, -2], relacio: '\\ge', compara: 0,
    demanen: 'Entre quins valors ha de ser $x$ per no tenir pèrdues.', saps: 'La funció que diu quin benefici té si ven $x$ milers d\'ampolles.',
    volDir: '«No tenir pèrdues» vol dir que el benefici és més gran o igual que $0$.',
    justs: 'Si no ven cap ampolla, i també si en ven $8$ milers, el benefici és $0$: ni guanya ni perd.',
    proves: [1, 10], mes: 'hi ha beneficis', menys: 'hi ha pèrdues', punts: 'el benefici hi és $0$, i no hi ha pèrdues',
    unitats: 'La $x$ són milers d\'ampolles.', resposta: 'No té pèrdues si $x$ és entre 0 i 8, és a dir, si ven 8.000 ampolles o menys.',
  },
  {
    id: 'comerc', nom: 'Hores d\'obertura',
    text: 'El benefici diari d\'un centre comercial, en milers d\'euros, és [f:$B(x) = -x^{2} + 14x - 20$], en què $x$ són les hores que obre. '
      + '[o:Quantes hores ha d\'obrir per guanyar 20.000 € o més?]',
    funcio: 'B', coefs: [-20, 14, -1], relacio: '\\ge', compara: 20,
    demanen: 'Quantes hores ha d\'obrir per guanyar 20.000 € o més.', saps: 'La funció que diu quin benefici té, en milers d\'euros, si obre $x$ hores.',
    volDir: '20.000 € són $20$ milers d\'euros. «20.000 € o més» vol dir que el benefici és més gran o igual que $20$.',
    justs: 'Si obre $4$ hores, i també si n\'obre $10$, guanya exactament 20.000 €.',
    proves: [0, 5, 12], mes: 'guanya més de 20.000 €', menys: 'guanya menys de 20.000 €', punts: 'allà guanya exactament 20.000 €',
    unitats: 'La $x$ són hores.', resposta: 'Guanya 20.000 € o més si obre entre 4 i 10 hores al dia.',
  },
  {
    id: 'obra', nom: 'Cost d\'una obra',
    text: 'El cost d\'una obra, en milers d\'euros, és [f:$C(x) = x^{2} - 16x + 84$], en què $x$ és el nombre de persones que hi treballen. '
      + '[o:Quantes persones hi han de treballar perquè el cost no passi de 36.000 €?]',
    funcio: 'C', coefs: [84, -16, 1], relacio: '\\le', compara: 36,
    demanen: 'Quantes persones hi han de treballar perquè el cost no passi de 36.000 €.', saps: 'La funció que diu quin cost té, en milers d\'euros, si hi treballen $x$ persones.',
    volDir: '36.000 € són $36$ milers d\'euros. «No passar de 36.000 €» vol dir que el cost és més petit o igual que $36$.',
    justs: 'Si hi treballen $4$ persones, i també si n\'hi treballen $12$, el cost és exactament de 36.000 €.',
    proves: [0, 10, 20], mes: 'el cost passa de 36.000 €', menys: 'el cost no arriba a 36.000 €', punts: 'allà el cost és exactament de 36.000 €',
    unitats: 'La $x$ són persones.', resposta: 'El cost no passa de 36.000 € si hi treballen entre 4 i 12 persones.',
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);

/** Quina marca té cada frase de l'enunciat quan ja s'ha llegit. */
const MARQUES = Object.freeze({o: 'objectiu', f: 'condicio', p: 'condicio', c: 'condicio'});


/* ── 2. DIBUIX ─────────────────────────────────────────────────────── */

/**
 * La recta, partida per les dues solucions. «trossos», d'esquerra a dreta: {prova, signe, tria}, el valor que s'hi ha provat,
 * el signe que hi ha sortit i si és el tros que serveix (en verd). És un esquema: no és a escala.
 */
function recta(solucions, trossos) {
  const [Y, X0, X1] = [48, 16, 424], punts = trossos.length === 3 ? [160, 290] : [48, 270];
  const vores = (trossos.length === 3 ? [X0] : []).concat(punts, [X1]);
  const text = (x, y, t, classe = '') => `<text class="${classe}" text-anchor="middle" x="${x}" y="${y}">${t}</text>`;
  const tria = trossos.some(t => t.tria);
  let svg = `<line class="eix" x1="${trossos.length === 3 ? X0 : punts[0]}" y1="${Y}" x2="${X1}" y2="${Y}"/>`;
  trossos.forEach((t, i) => {
    const [a, b] = [vores[i], vores[i + 1]], mig = (a + b) / 2;
    if (t.tria) svg += `<g class="conj-dom"><line class="conj" x1="${a}" y1="${Y}" x2="${b}" y2="${Y}"/></g>`;
    if (t.prova !== undefined) svg += `<line class="eix" x1="${mig}" y1="${Y - 5}" x2="${mig}" y2="${Y + 5}"/>` + text(mig, Y + 26, texNombre(t.prova), 'prova');
    if (t.signe) svg += text(mig, Y - 14, t.signe === '-' ? '−' : t.signe, 'signe');
  });
  punts.forEach((x, i) => { svg += `<g class="${tria ? 'conj-dom' : 'conj-cond'}"><circle class="pt-tancat" cx="${x}" cy="${Y}" r="5.5"/></g>` + text(x, Y + 26, texNombre(solucions[i])); });
  return `<svg class="signes" viewBox="0 0 440 84" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="La recta, partida per les solucions, amb el signe de cada tros">${svg}</svg>`;
}


/* ── 3. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. El valor de cada tros es calcula a sota de la recta, i quan s'acaba no hi deixa cap buit (classe «plega»). */
const FILA = Object.freeze({enunciat: 0, ingressos: 1, funcio: 2, desigualtat: 3, equacio: 4, treball: 5, recta: 6, calcul: 7, solucio: 8, resposta: 9});
const N_FILES = 10;

/** El benefici, a partir del preu i dels costos: B(x) = 95x − (x² + 40x + 600) = −x² + 55x − 600. */
function escriuBenefici(g, p, frase, L) {
  const ingressos = P => K(P + 'c', texNombre(p.preu)) + K(P + 'v', 'x'), costos = M.termes(p.costos);
  g.files[FILA.ingressos] = K('In', '\\text{ingressos}') + R('Iq', '=') + ingressos('I');
  g.afegeix(`Els ingressos són el preu d'un llum multiplicat pel nombre de llums: $${texNombre(p.preu)} \\cdot x$.`, {cursor: {arrossega: frase('p'), fins: 'Ic'}});
  g.files[FILA.funcio] = L + ingressos('i') + O('km', '-') + K('ko', '(') + F.polinomi('k', costos) + K('kt', ')');
  g.afegeix('El benefici són els ingressos menys els costos. Escriu els costos entre parèntesis: els has de restar tots.', {cursor: {arrossega: frase('c'), fins: 'ko'}});
  const restats = costos.map(t => ({n: t.n, c: t.c.oposada()}));
  g.files[FILA.funcio] = L + ingressos('i') + O('ks2', '-') + F.polinomi('k', costos.slice(0, 1)) + restats.slice(1).map(t => F.polinomi('k', [costos[0], t]).slice(F.polinomi('k', costos.slice(0, 1)).length)).join('');
  g.afegeix('Treu el parèntesi: el $-$ del davant canvia el signe de cada terme de dins.', {fusiona: {ks2: ['km', 'ko', 'kt']}});
  g.files[FILA.funcio] = L + F.polinomi('p', M.termes(p.coefs));
  g.afegeix(`Ajunta els termes amb $x$, $${texNombre(p.preu)}x - ${texNombre(p.costos[1])}x = ${texNombre(p.coefs[1])}x$, i ordena'ls de més grau a menys.`,
    {reanomena: {ps2: 'ks2', pv2: 'kv2', pe2: 'ke2', ps0: 'ks0', pc0: 'kc0'}, fusiona: {pc1: ['ic', 'ks1', 'kc1'], pv1: ['iv', 'kv1']}});
}

function passos(v) {
  const p = FIXOS.perId(v.p);
  const g = F.guio(N_FILES);
  const termes = M.termes(p.coefs), comparats = M.termes([p.coefs[0] - p.compara].concat(p.coefs.slice(1)));
  const nom = `${p.funcio}(x)`, L = F.membreEsquerre('L', p.funcio, 'x');

  /* 1. La lectura de l'enunciat, i la funció. */
  const {llegeix, frase} = F.lectura(g, FILA.enunciat, p.text, MARQUES);
  llegeix([], 'Llegeix l\'enunciat i busca dues coses: què et demanen i què saps.');
  llegeix(['o'], `Què et demanen? ${p.demanen}`);
  llegeix(p.preu ? ['p', 'c'] : ['f'], `Què saps? ${p.saps}`);
  if (p.preu) escriuBenefici(g, p, frase, L);
  else {
    g.files[FILA.funcio] = L + F.polinomi('p', termes);
    g.afegeix('Escriu la funció.', {cursor: {arrossega: frase('f'), fins: 'LF'}});
  }

  /* 2. La pregunta, escrita com una desigualtat. */
  g.files[FILA.desigualtat] = K('Nf', nom) + R('Nr', p.relacio) + K('Nz', texNombre(p.compara));
  g.afegeix(`Escriu la pregunta amb símbols. ${p.volDir}`, {cursor: {arrossega: frase('o'), fins: 'Nf'}});
  if (p.compara) {
    g.files[FILA.desigualtat] = F.polinomi('n', termes) + R('Nr', p.relacio) + K('Nz', texNombre(p.compara));
    g.afegeix(`Substitueix $${nom}$ per la seva expressió.`, {fusiona: {[(p.coefs[2] < 0 ? 'ns2' : 'nv2')]: ['Nf']}});
    g.files[FILA.desigualtat] = F.polinomi('n', comparats) + R('Nr', p.relacio) + K('N0', '0');
    g.afegeix(`Passa el $${texNombre(p.compara)}$ a l'altre costat restant: $${texNombre(p.coefs[0])} - ${texNombre(p.compara)} = ${texNombre(p.coefs[0] - p.compara)}$. A la dreta queda $0$.`, {cursor: {arrossega: 'Nz', fins: 'nc0'}});
  }

  /* 3. On val 0. */
  if (!p.compara) {
    g.files[FILA.equacio] = K('Mf', nom) + R('eq', '=') + K('ez', '0');
    g.afegeix(`Per saber on és positiu, primer busca on val $0$: planteja l'equació $${nom} = 0$.`);
  }
  const sol = F.resolEquacio(g, {fila: FILA.equacio, treball: FILA.treball, P: 'e', termes: comparats, lila: true,
    text: p.compara ? 'Per saber quin signe té, primer busca on val $0$: resol l\'equació.' : `Substitueix $${nom}$ per la seva expressió.`,
    final: p.justs}).map(s => s.valor).sort((a, b) => a.resta(b).signe());

  /* 4. La recta, i el signe de cada tros. */
  const tres = p.proves.length === 3, noms = (tres ? ['de l\'esquerra'] : []).concat(['del mig', 'de la dreta']);
  const trossos = p.proves.map(() => ({}));
  const pinta = () => { g.files[FILA.recta] = recta(sol, trossos); };
  g.classes[FILA.calcul] = 'plega';
  pinta();
  g.afegeix('Dibuixa una recta i marca-hi les dues solucions. ' + (tres ? 'La parteixen en tres trossos.'
    : 'A l\'esquerra del $0$ no hi ha res: no es pot vendre un nombre negatiu d\'ampolles.')
    + ' Dins de cada tros, el signe és sempre el mateix: només pot canviar on val $0$.');
  p.proves.forEach((x, i) => {
    const T = texNombre(x), valor = M.valorTermes(comparats, x), positiu = valor.signe() > 0;
    // el «{}»: sense, l'espai d'abans del «<» quedaria dins del fons lila del resultat
    g.files[FILA.calcul] = (p.compara ? '' : F.membreEsquerre('V', p.funcio, T)) + F.substituit('v', comparats, x) + R('Vr', '=') + K('VR', texNombre(valor), 'actual') + '{}'
      + R('Vw', positiu ? '>' : '<') + K('Vz', '0');
    trossos[i].prova = x;
    const surt = `urt ${positiu ? 'positiu' : 'negatiu'}: ${positiu ? p.mes : p.menys}. Escriu-hi un $${positiu ? '+' : '-'}$.`;
    if (i === 0) {
      pinta();
      g.afegeix(`Per saber el signe d'un tros, n'hi ha prou de provar-hi un valor. Al tros ${noms[i]}, prova $x = ${T}$.`);
    }
    trossos[i].signe = positiu ? '+' : '-';
    pinta();
    g.afegeix(i === 0 ? 'S' + surt : `Al tros ${noms[i]}, prova $x = ${T}$. S${surt}`, i === 0 ? {cursor: {clic: 'Vw'}} : {});
  });

  /* 5. El tros que serveix, i la resposta. */
  const bo = p.relacio === '\\ge' ? '+' : '-';
  trossos.forEach(t => { t.tria = t.signe === bo; });
  g.files[FILA.calcul] = '';
  pinta();
  g.afegeix(`Busques $${p.compara ? M.texPolinomi(comparats) : nom} ${p.relacio} 0$: serveix el tros amb $${bo}$. Els dos punts també: ${p.punts}.`);
  g.files[FILA.solucio] = K('Sx', 'x') + R('Se', '\\in') + K('So', '\\lbrack') + K('Sa', texNombre(sol[0])) + ',\\ ' + K('Sb', texNombre(sol[1])) + K('Sc', '\\rbrack');
  g.afegeix(`Escriu-ho com un interval: els valors entre $${texNombre(sol[0])}$ i $${texNombre(sol[1])}$. Els dos extrems també hi són: per això, claudàtors.`);
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', p.resposta, 'objectiu'));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon la pregunta amb una frase, i vigila les unitats. ${p.unitats}`, {cursor: {arrossega: 'Sa', fins: 'Rf'}});
  return g.passos;
}


/* ── 4. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Inequacio = Object.freeze({
  titol: 'Sense pèrdues: inequacions de segon grau',
  categoria: 'analisi',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots es resolen igual: la desigualtat, on val 0, una recta amb el signe de cada tros i la resposta.',
  editor: [],
  PROBLEMES, FILA,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
