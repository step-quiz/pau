/* ═══════════════════════════════════════════════════════════════════
   taula.js — Procediment de CCSS: probabilitats amb una taula de doble entrada
   ───────────────────────────────────────────────────────────────────
   Problemes fixos: una taula que ja ve feta, i tres que s'han d'omplir a partir
   del text (amb quantitats o amb probabilitats). Les preguntes són les de la PAU
   de CCSS: dues coses alhora, almenys una, una sí i l'altra no, la probabilitat
   condicionada i la independència. Adreça: taula.html?p=esport
   Els enunciats són inventats: cap no és d'un examen.

   Passos:
     1. la taula: les dades del text (verd) van a la seva casella, i les que falten
        s'omplen restant;
     2. els esdeveniments, amb nom;
     3. cada pregunta: primer amb símbols, i després quines caselles compten (verd)
        i entre quin total es divideix (groc). A la condicionada, el total és el d'una
        fila o d'una columna;
     4. les respostes, amb una frase cadascuna, del color de la seva pregunta.

   Una casella es diu amb la fila i la columna, començant per 0; «t» és el total:
   '01' és la primera fila i la segona columna; '0t', el total de la primera fila.
   Tot són fraccions exactes, i cada línia que es veu és certa: ho comprova
   ccss/proves/comprova-procediments.js.

   Claus: E… frases de l'enunciat; T… les caselles; L… els esdeveniments; P…, Q…,
   W…, Z… les línies de les preguntes; R… les respostes.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio} = M;
const {clau: K, op: O, rel: R} = F;

const n = x => M.texDecimal(x);
/** Puntals invisibles: separen les ratlles de la taula dels nombres, i les fraccions d'una línia de les de l'altra. */
const PUNTAL = '\\rule[-0.4em]{0pt}{1.35em}', AIRE = '\\rule[-0.95em]{0pt}{2.35em}';
const fr = x => (typeof x === 'number' && !Number.isInteger(x) ? new Fraccio(Math.round(x * 100), 100) : Fraccio.de(x));


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */

/*
   text            l'enunciat, amb les frases marcables: [u:…], [v:…], [w:…] les preguntes, i la resta, dades
   files, columnes noms de les files i de les columnes
   caselles        la taula sense els totals
   inici           text del primer pas
   omple           (si la taula no ve feta) els passos que l'omplen: {caselles, de: frase, text}; el primer, sense caselles
   esdeveniments   [lletra, què vol dir]
   preguntes       els passos: {fila: línia de la pissarra (0, 1…), tex: trossos que s'hi escriuen, text, frase: la pregunta que
                   es marca (en aquest pas es tradueix a símbols, i el text diu què volen dir), compten: caselles en verd,
                   entre: caselles en groc}
   respostes       una frase per pregunta
*/
const PROBLEMES = Object.freeze([
  {
    id: 'esport', nom: 'Esport i música',
    text: 'En un institut hi ha [t:200 alumnes de batxillerat]: [a:120 fan esport], [b:50 toquen un instrument] i [c:30 fan totes dues coses]. '
      + 'Si en tries un a l\'atzar, [u:quina és la probabilitat que faci almenys una de les dues coses]? I [v:si saps que fa esport, quina és la probabilitat que toqui un instrument]?',
    files: ['fa esport', 'no fa esport'], columnes: ['toca', 'no toca'], caselles: [[30, 90], [20, 60]],
    inici: 'Llegeix l\'enunciat. Parla de dues coses, l\'esport i la música, i cada alumne pot fer-les o no.',
    omple: [
      {caselles: [], text: 'Fes una taula: a les files, si fa esport o no; a les columnes, si toca un instrument o no. Deixa lloc per als totals.'},
      {caselles: ['tt'], de: 't', text: 'Posa-hi les dades. El total de tota la taula és $200$.'},
      {caselles: ['0t'], de: 'a', text: 'Fan esport $120$ alumnes: és el total de la primera fila.'},
      {caselles: ['t0'], de: 'b', text: 'Toquen un instrument $50$ alumnes: és el total de la primera columna.'},
      {caselles: ['00'], de: 'c', text: 'Fan totes dues coses $30$ alumnes: és la casella on es creuen la primera fila i la primera columna.'},
      {caselles: ['01'], restes: [['0t', '00']], text: 'Les caselles que falten s\'omplen restant. A la primera fila, $120 - 30 = 90$.'},
      {caselles: ['10'], restes: [['t0', '00']], text: 'A la primera columna, $50 - 30 = 20$.'},
      {caselles: ['1t', 't1'], restes: [['tt', '0t'], ['tt', 't0']], text: 'Els totals que falten: $200 - 120 = 80$ i $200 - 50 = 150$.'},
      {caselles: ['11'], restes: [['1t', '10']], text: 'I l\'última casella: $80 - 20 = 60$.'},
    ],
    esdeveniments: [['E', 'fa esport'], ['T', 'toca un instrument']],
    preguntes: [
      {fila: 0, frase: 'u', tex: K('Pp', 'P(E \\cup T)'), text: 'Primera pregunta: almenys una de les dues coses. S\'escriu $E \\cup T$: passa $E$, passa $T$, o bé passen tots dos.'},
      {fila: 0, compten: ['00', '01', '10'], tex: '', text: 'Són tres caselles. Només queda fora la dels que no fan cap de les dues coses.'},
      {fila: 0, compten: ['00', '01', '10'], entre: ['tt'], tex: R('Pq', '=') + K('Pf', '\\dfrac{30 + 90 + 20}{200}') + R('Pr', '=') + K('Pg', '\\dfrac{140}{200}') + R('Ps', '=') + K('Pv', '0{,}7'), text: 'Suma les tres caselles i divideix pel total de la taula, $200$.'},
      {fila: 1, frase: 'v', tex: K('Qp', 'P(T \\mid E)'), text: 'Segona pregunta: ja saps que fa esport. S\'escriu $P(T \\mid E)$: la probabilitat de $T$ si saps que passa $E$.'},
      {fila: 1, compten: ['00'], entre: ['0t'], tex: R('Qq', '=') + K('Qf', '\\dfrac{30}{120}') + R('Qs', '=') + K('Qv', '0{,}25'), text: 'Per tant, no comptes els $200$ alumnes, sinó només els $120$ que fan esport. D\'aquests, toquen un instrument $30$.'},
    ],
    respostes: ['La probabilitat que faci almenys una de les dues coses és 0,7.', 'Si fa esport, la probabilitat que toqui un instrument és 0,25.'],
  },
  {
    id: 'idiomes', nom: 'Escola d\'idiomes (taula feta)',
    text: 'La taula diu quants alumnes d\'una escola estudien cada idioma, segons el nivell. [u:Si en tries un a l\'atzar, quina és la probabilitat que estudiï francès i sigui de nivell avançat]? '
      + '[v:Si en tries un de nivell inicial, quina és la probabilitat que estudiï anglès]? I [w:si en tries un que estudia anglès, quina és la probabilitat que sigui de nivell inicial]?',
    files: ['inicial', 'mitjà', 'avançat'], columnes: ['anglès', 'francès', 'alemany'], caselles: [[60, 30, 10], [50, 20, 20], [40, 10, 10]],
    inici: 'Llegeix l\'enunciat i mira la taula. A baix a la dreta hi ha el total: $250$ alumnes.',
    omple: null,
    esdeveniments: [['A', 'estudia anglès'], ['F', 'estudia francès'], ['I', 'és de nivell inicial'], ['V', 'és de nivell avançat']],
    preguntes: [
      {fila: 0, frase: 'u', compten: ['21'], tex: K('Pp', 'P(F \\cap V)'), text: 'Primera pregunta: francès i nivell avançat, totes dues coses alhora. S\'escriu $F \\cap V$, i és una sola casella.'},
      {fila: 0, compten: ['21'], entre: ['tt'], tex: R('Pq', '=') + K('Pf', '\\dfrac{10}{250}') + R('Ps', '=') + K('Pv', '0{,}04'), text: 'Tries entre tots els alumnes. Per tant, divideix pel total de la taula, $250$.'},
      {fila: 1, frase: 'v', tex: K('Qp', 'P(A \\mid I)'), text: 'Segona pregunta: ja saps que és de nivell inicial. S\'escriu $P(A \\mid I)$: la probabilitat de $A$ si saps que passa $I$.'},
      {fila: 1, compten: ['00'], entre: ['0t'], tex: R('Qq', '=') + K('Qf', '\\dfrac{60}{100}') + R('Qs', '=') + K('Qv', '0{,}6'), text: 'Per tant, només comptes els $100$ alumnes de nivell inicial. D\'aquests, estudien anglès $60$.'},
      {fila: 2, frase: 'w', tex: K('Wp', 'P(I \\mid A)'), text: 'Tercera pregunta: ara és al revés. Saps que estudia anglès, i demanen la probabilitat que sigui de nivell inicial.'},
      {fila: 2, compten: ['00'], entre: ['t0'], tex: R('Wq', '=') + K('Wf', '\\dfrac{60}{150}') + R('Ws', '=') + K('Wv', '0{,}4'), text: 'Ara només comptes els $150$ alumnes que estudien anglès. La casella és la mateixa, $60$, però la divideixes per $150$: per això el resultat és un altre.'},
    ],
    respostes: ['La probabilitat que estudiï francès i sigui de nivell avançat és 0,04.', 'Si és de nivell inicial, la probabilitat que estudiï anglès és 0,6.', 'Si estudia anglès, la probabilitat que sigui de nivell inicial és 0,4.'],
  },
  {
    id: 'cinema', nom: 'Cinema i teatre (probabilitats)',
    text: 'Si tries una persona d\'una ciutat a l\'atzar, [a:la probabilitat que vagi al cinema és 0,4]; [b:la que vagi al teatre, 0,2], i [c:la que vagi a tots dos llocs, 0,1]. '
      + '[u:Quina és la probabilitat que vagi al cinema però no al teatre]? [v:Si saps que va com a mínim a un dels dos llocs, quina és la probabilitat que vagi al cinema]? [w:Són independents, anar al cinema i anar al teatre]?',
    files: ['cinema', 'no cinema'], columnes: ['teatre', 'no teatre'], caselles: [[0.1, 0.3], [0.1, 0.5]],
    inici: 'Llegeix l\'enunciat. Aquí les dades ja són probabilitats, però la taula es fa igual.',
    omple: [
      {caselles: [], text: 'Fes una taula: a les files, si va al cinema o no; a les columnes, si va al teatre o no. Deixa lloc per als totals.'},
      {caselles: ['tt'], text: 'Amb probabilitats, el total de tota la taula sempre és $1$.'},
      {caselles: ['0t'], de: 'a', text: 'Anar al cinema té probabilitat $0{,}4$: és el total de la primera fila.'},
      {caselles: ['t0'], de: 'b', text: 'Anar al teatre té probabilitat $0{,}2$: és el total de la primera columna.'},
      {caselles: ['00'], de: 'c', text: 'Anar a tots dos llocs té probabilitat $0{,}1$: és la casella on es creuen la primera fila i la primera columna.'},
      {caselles: ['01', '10'], restes: [['0t', '00'], ['t0', '00']], text: 'Les caselles que falten s\'omplen restant: $0{,}4 - 0{,}1 = 0{,}3$ i $0{,}2 - 0{,}1 = 0{,}1$.'},
      {caselles: ['1t', 't1'], restes: [['tt', '0t'], ['tt', 't0']], text: 'Els totals que falten: $1 - 0{,}4 = 0{,}6$ i $1 - 0{,}2 = 0{,}8$.'},
      {caselles: ['11'], restes: [['1t', '10']], text: 'I l\'última casella: $0{,}6 - 0{,}1 = 0{,}5$.'},
    ],
    esdeveniments: [['C', 'va al cinema'], ['T', 'va al teatre'], ['\\overline{T}', 'no va al teatre']],
    preguntes: [
      {fila: 0, frase: 'u', compten: ['01'], tex: K('Pp', 'P(C \\cap \\overline{T})') + R('Pq', '=') + K('Pv', '0{,}3'), text: 'Primera pregunta: va al cinema i no va al teatre. S\'escriu $C \\cap \\overline{T}$. És una sola casella, i ja és una probabilitat: no has de dividir.'},
      {fila: 1, frase: 'v', tex: K('Qp', 'P(C \\mid C \\cup T)'), text: 'Segona pregunta: ja saps que va com a mínim a un dels dos llocs, és a dir, $C \\cup T$. Demanen la probabilitat de $C$ si saps això.'},
      {fila: 1, entre: ['00', '01', '10'], tex: '', text: 'Per tant, només comptes les tres caselles dels que van a algun dels dos llocs.'},
      {fila: 1, compten: ['0t'], entre: ['00', '01', '10'], tex: R('Qq', '=') + K('Qf', '\\dfrac{0{,}4}{0{,}1 + 0{,}3 + 0{,}1}') + R('Qr', '=') + K('Qg', '\\dfrac{0{,}4}{0{,}5}') + R('Qs', '=') + K('Qv', '0{,}8'), text: 'La probabilitat d\'anar al cinema és $0{,}4$. Divideix-la per la suma d\'aquestes tres caselles.'},
      {fila: 2, frase: 'w', compten: ['0t', 't0'], tex: K('Wp', 'P(C) \\cdot P(T)') + R('Wq', '=') + K('Wf', '0{,}4 \\cdot 0{,}2') + R('Ws', '=') + K('Wv', '0{,}08'), text: 'Tercera pregunta: dos esdeveniments són independents si $P(C \\cap T) = P(C) \\cdot P(T)$. Comença pel producte.'},
      {fila: 3, compten: ['00'], tex: K('Zp', 'P(C \\cap T)') + R('Zq', '=') + K('Zv', '0{,}1'), text: 'Ara mira la casella dels que van a tots dos llocs: és $0{,}1$, i no $0{,}08$. Per tant, no són independents.'},
    ],
    respostes: ['La probabilitat que vagi al cinema però no al teatre és 0,3.', 'Si va com a mínim a un dels dos llocs, la probabilitat que vagi al cinema és 0,8.', 'No són independents.'],
  },
  {
    id: 'cotxe', nom: 'Cotxe i bicicleta',
    text: 'S\'ha preguntat a [t:100 persones] si tenen cotxe i si tenen bicicleta: [a:60 tenen cotxe], [b:50 tenen bicicleta] i [c:20 no tenen ni una cosa ni l\'altra]. '
      + 'Si en tries una a l\'atzar, [u:quina és la probabilitat que tingui cotxe i bicicleta]? [v:Si saps que té cotxe, quina és la probabilitat que tingui bicicleta]? [w:Són independents, tenir cotxe i tenir bicicleta]?',
    files: ['cotxe', 'no cotxe'], columnes: ['bicicleta', 'no bicicleta'], caselles: [[30, 30], [20, 20]],
    inici: 'Llegeix l\'enunciat. Compte: aquesta vegada no et diuen quantes persones tenen totes dues coses, sinó quantes no en tenen cap.',
    omple: [
      {caselles: [], text: 'Fes una taula: a les files, si té cotxe o no; a les columnes, si té bicicleta o no. Deixa lloc per als totals.'},
      {caselles: ['tt'], de: 't', text: 'Posa-hi les dades. El total de tota la taula és $100$.'},
      {caselles: ['0t'], de: 'a', text: 'Tenen cotxe $60$ persones: és el total de la primera fila.'},
      {caselles: ['t0'], de: 'b', text: 'Tenen bicicleta $50$ persones: és el total de la primera columna.'},
      {caselles: ['11'], de: 'c', text: 'No tenen cap de les dues coses $20$ persones: és la casella on es creuen «no cotxe» i «no bicicleta».'},
      {caselles: ['1t', 't1'], restes: [['tt', '0t'], ['tt', 't0']], text: 'Les caselles que falten s\'omplen restant. Comença pels totals: $100 - 60 = 40$ i $100 - 50 = 50$.'},
      {caselles: ['10'], restes: [['1t', '11']], text: 'A la segona fila, $40 - 20 = 20$.'},
      {caselles: ['00'], restes: [['t0', '10']], text: 'A la primera columna, $50 - 20 = 30$. Són els que tenen totes dues coses.'},
      {caselles: ['01'], restes: [['0t', '00']], text: 'I l\'última casella: $60 - 30 = 30$.'},
    ],
    esdeveniments: [['C', 'té cotxe'], ['B', 'té bicicleta']],
    preguntes: [
      {fila: 0, frase: 'u', compten: ['00'], tex: K('Pp', 'P(C \\cap B)'), text: 'Primera pregunta: cotxe i bicicleta, totes dues coses alhora. S\'escriu $C \\cap B$, i és una sola casella.'},
      {fila: 0, compten: ['00'], entre: ['tt'], tex: R('Pq', '=') + K('Pf', '\\dfrac{30}{100}') + R('Ps', '=') + K('Pv', '0{,}3'), text: 'Tries entre totes les persones. Per tant, divideix pel total de la taula, $100$.'},
      {fila: 1, frase: 'v', tex: K('Qp', 'P(B \\mid C)'), text: 'Segona pregunta: ja saps que té cotxe. S\'escriu $P(B \\mid C)$: la probabilitat de $B$ si saps que passa $C$.'},
      {fila: 1, compten: ['00'], entre: ['0t'], tex: R('Qq', '=') + K('Qf', '\\dfrac{30}{60}') + R('Qs', '=') + K('Qv', '0{,}5'), text: 'Per tant, només comptes les $60$ persones que tenen cotxe. D\'aquestes, tenen bicicleta $30$.'},
      {fila: 2, frase: 'w', compten: ['0t', 't0'], entre: ['tt'], tex: K('Wp', 'P(C) \\cdot P(B)') + R('Wq', '=') + K('Wf', '\\dfrac{60}{100} \\cdot \\dfrac{50}{100}') + R('Ws', '=') + K('Wv', '0{,}3'), text: 'Tercera pregunta: dos esdeveniments són independents si $P(C \\cap B) = P(C) \\cdot P(B)$. Calcula el producte.'},
      {fila: 3, compten: ['00'], tex: K('Zp', 'P(C \\cap B)') + R('Zq', '=') + K('Zv', '0{,}3'), text: 'A la primera pregunta ja has trobat $P(C \\cap B)$: també és $0{,}3$. Per tant, són independents.'},
    ],
    respostes: ['La probabilitat que tingui cotxe i bicicleta és 0,3.', 'Si té cotxe, la probabilitat que tingui bicicleta és 0,5.', 'Són independents.'],
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);
const perId = FIXOS.perId;

/** El color de cada pregunta, a l'enunciat i a la resposta. */
const COLOR = Object.freeze({u: 'objectiu', v: 'pregunta', w: 'valor'});


/* ── 2. LA TAULA ───────────────────────────────────────────────────── */

/** El valor d'una casella: '01', '0t', 't1', 'tt'. */
function casella(p, id) {
  const [i, j] = id, suma = l => l.reduce((s, x) => s.suma(fr(x)), Fraccio.de(0));
  const files = i === 't' ? p.caselles : [p.caselles[i]];
  return suma(files.flatMap(f => (j === 't' ? f : [f[j]])));
}

/** La taula en TeX: les caselles de «plenes» amb el seu valor, i la resta en blanc; «marques», {casella: marca}. */
function texTaula(p, plenes, marques = {}) {
  const J = [...p.columnes.map((_, j) => String(j)), 't'], I = [...p.files.map((_, i) => String(i)), 't'];
  const nom = t => `\\textbf{${t}}`;
  const linia = i => [PUNTAL + nom(i === 't' ? 'total' : p.files[i]), ...J.map(j => (plenes.has(i + j) ? K('T' + i + j, n(casella(p, i + j)), marques[i + j] || '') : ''))].join(' & ');
  return `\\begin{array}{l|${'c'.repeat(p.columnes.length)}|c} ${PUNTAL} & ${[...p.columnes, 'total'].map(nom).join(' & ')} \\\\ \\hline ${I.slice(0, -1).map(linia).join(' \\\\ ')} \\\\ \\hline ${linia('t')} \\end{array}`;
}


/* ── 3. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra: les preguntes en fan servir tantes com línies tenen. */
const FILA = Object.freeze({enunciat: 0, taula: 1, esdeveniments: 2, preguntes: 3, resposta: 7});
const N_FILES = 8;

function passos(v) {
  const p = perId(v.p);
  const g = F.guio(N_FILES);
  const marca = {};
  const enunciat = () => F.enunciatMarcat(p.text, id => marca[id] || '');
  const pintaEnunciat = () => { g.files[FILA.enunciat] = enunciat().tex; };
  const frase = id => enunciat().principal[id];
  const totes = new Set([...p.files.map((_, i) => String(i)), 't'].flatMap(i => [...p.columnes.map((_, j) => String(j)), 't'].map(j => i + j)));

  /* 1. La taula. */
  pintaEnunciat();
  if (!p.omple) g.files[FILA.taula] = texTaula(p, totes);
  g.afegeix(p.inici);
  const plenes = new Set(p.omple ? [] : totes);
  (p.omple || []).forEach(o => {
    const marques = {};
    o.caselles.forEach(c => { plenes.add(c); marques[c] = 'actual'; });
    (o.restes || []).flat().forEach(c => { if (!marques[c]) marques[c] = 'mes'; });
    if (o.de) { marca[o.de] = 'condicio'; pintaEnunciat(); }
    g.files[FILA.taula] = texTaula(p, plenes, marques);
    g.afegeix(o.text, o.de ? {cursor: {arrossega: frase(o.de), fins: 'T' + o.caselles[0]}} : o.restes ? {cursor: {clic: 'T' + o.restes[0][0]}} : {});
  });

  /* 2. Els esdeveniments. */
  g.files[FILA.taula] = texTaula(p, totes);
  g.files[FILA.esdeveniments] = F.filaText(p.esdeveniments.map(([l, que], i) => `${F.frase(`L${i}`, `$${l}$`)}: ${que}`).join('\n'));
  g.afegeix('Posa nom als esdeveniments que surten a les preguntes.');

  /* 3. Les preguntes. */
  p.preguntes.forEach(t => {
    if (t.frase) { marca[t.frase] = COLOR[t.frase]; pintaEnunciat(); }
    const marques = {};
    (t.entre || []).forEach(c => { marques[c] = 'tria'; });
    (t.compten || []).forEach(c => { marques[c] = 'mes'; });
    g.files[FILA.taula] = texTaula(p, totes, marques);
    g.files[FILA.preguntes + t.fila] = (g.files[FILA.preguntes + t.fila] || AIRE) + t.tex;
    g.afegeix(t.text, {cursor: t.frase ? {arrossega: frase(t.frase), fins: t.tex.match(/k=([^,}]+)/)[1]} : {clic: 'T' + (t.compten || t.entre)[0]}});
  });

  /* 4. Les respostes. */
  g.files[FILA.taula] = texTaula(p, totes);
  g.files[FILA.resposta] = F.filaText(p.respostes.map((r, i) => F.frase(`R${i}`, r, COLOR['uvw'[i]])).join('\n'));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon cada pregunta amb una frase. ${p.respostes.join(' ')}`);
  return g.passos;
}


/* ── 4. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Taula = Object.freeze({
  titol: 'Probabilitats amb una taula',
  categoria: 'probabilitat',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'A cada pregunta, mira dues coses: quines caselles compten i entre quin total has de dividir. Si ja saps alguna cosa, el total no és el de tota la taula.',
  editor: [],
  PROBLEMES, FILA, casella,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
