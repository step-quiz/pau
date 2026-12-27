/* ═══════════════════════════════════════════════════════════════════
   sistema-text.js — Procediment de CCSS: d'un text a un sistema d'equacions
   ───────────────────────────────────────────────────────────────────
   Problemes fixos amb les frases que més surten a la PAU de CCSS: un total, uns
   diners, «el doble» o «el triple», «tants com els altres dos junts», «10 més
   que», percentatges i descomptes. Adreça: sistema-text.html?p=entrades
   Els enunciats són inventats: cap no és d'un examen.

   Passos:
     1. la lectura: què demanen (groc) i les incògnites (lila);
     2. una equació per a cada frase (verd). Les frases que comparen dues
        quantitats es proven abans amb un número inventat, per no equivocar-se
        de costat; després, l'equació amb les incògnites a l'esquerra i en ordre;
     3. el sistema, resolt pel mètode de Gauss (Matrius.passosGauss) o, si té dues
        incògnites, pel de reducció (Matrius.passosReduccio2);
     4. la resposta, amb una frase.

   Dades d'un problema: S, les equacions (coeficients i terme independent, enters),
   i «traduccio», els passos que les escriuen. Cada línia que es veu és certa per a
   la solució: ho comprova ccss/proves/comprova-procediments.js.

   Claus: E… frases de l'enunciat; I… les incògnites; N… el número inventat o el
   càlcul d'un preu; a…, b…, c… les equacions; G… la matriu; H… el sistema
   esglaonat; V…, C… els valors i els càlculs; X… el mètode de reducció; R… la
   resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const Mt = arrel.Matrius;
const {Fraccio} = M;
const {clau: K, op: O, rel: R} = F;

const q = (a, b = 1) => new Fraccio(a, b);
const n = x => M.texDecimal(x);
const LLETRES = Mt.INCOGNITES;                                          // x, y, z


/* ── 1. PECES D'UNA EQUACIÓ ────────────────────────────────────────── */

/** Una suma amb claus: «4x + 6y», amb els coeficients (0: no surt). Les claus: P + x, y, z, i P + s0, s1, s2 els signes. */
function suma(P, coefs) {
  let s = '';
  coefs.forEach((c, j) => {
    c = Fraccio.de(c);
    if (c.esZero()) return;
    const menys = c.signe() < 0;
    s += (s ? O(`${P}s${j}`, menys ? '-' : '+') : menys ? K(`${P}s${j}`, '-') : '') + K(P + LLETRES[j], (c.abs().igual(1) ? '' : n(c.abs())) + LLETRES[j]);
  });
  return s;
}
/** «4x + 6y = 840». */
const equacio = (P, coefs, d) => suma(P, coefs) + R(P + 'q', '=') + K(P + 'd', n(Fraccio.de(d)));
/** «z = 2x», «y = x + 10»: la incògnita j sola a l'esquerra, i a la dreta els coeficients (i un nombre, si n'hi ha). */
const aillada = (P, j, coefs, mes = null) => K(P + LLETRES[j], LLETRES[j]) + R(P + 'q', '=') + suma(P, coefs) + (mes === null ? '' : O(P + 'm', '+') + K(P + 'd', n(q(mes))));


/* ── 2. PROBLEMES ──────────────────────────────────────────────────── */

/*
   text        l'enunciat, amb les frases marcables: [o:…] què demanen, [x:…] [y:…] [z:…] les incògnites, i la resta, dades
   incognites  què vol dir cada lletra
   S           el sistema: els coeficients i el terme independent de cada equació, tal com queda al final
   traduccio   els passos que escriuen les equacions: {eq: quina (0, 1, 2), tex, text, frases (ids que es marquen), de, a: el
               cursor va de la frase «de» a la clau «a»}; o {nota: línies de sota les equacions, fins que l'equació ja és en ordre, text}
   resposta    la frase final
*/
const PROBLEMES = Object.freeze([
  {
    id: 'entrades', nom: 'Entrades d\'un museu',
    text: 'Un museu ven entrades [x:infantils] a [a:4 €], [y:juvenils] a [b:6 €] i [z:d\'adult] a [c:10 €]. Avui n\'ha venut [t:120 en total] i ha recaptat [r:840 €]. '
      + '[d:D\'adult, n\'ha venut el doble que d\'infantils]. [o:Quantes entrades de cada tipus] ha venut?',
    demanen: 'Quantes entrades ha venut de cada tipus.',
    incognites: ['nombre d\'entrades infantils', 'nombre d\'entrades juvenils', 'nombre d\'entrades d\'adult'],
    S: [[1, 1, 1, 120], [4, 6, 10, 840], [2, 0, -1, 0]],
    traduccio: [
      {eq: 0, tex: equacio('a', [1, 1, 1], 120), text: 'Comença pel total: les tres quantitats juntes fan $120$.', frases: ['t'], de: 't', a: 'ad'},
      {eq: 1, tex: suma('b', [4, 0, 0]), text: 'Ara, els diners. Cada entrada infantil val $4$ €. Per tant, de $x$ entrades en treu $4x$ €.', frases: ['a'], de: 'a', a: 'bx'},
      {eq: 1, tex: suma('b', [4, 6, 10]), text: 'Fes el mateix amb els altres dos tipus, i suma-ho tot.', frases: ['b', 'c'], de: 'b', a: 'by'},
      {eq: 1, tex: equacio('b', [4, 6, 10], 840), text: 'Aquesta suma són els diners que ha recaptat: $840$ €.', frases: ['r'], de: 'r', a: 'bd'},
      {nota: ['x', 10, 'z', 20], text: 'Prova l\'última frase amb un número inventat: si hagués venut $10$ entrades infantils, d\'adult n\'hauria venut $20$.', frases: ['d'], de: 'd', a: 'N1'},
      {eq: 2, tex: aillada('c', 2, [2, 0, 0]), text: 'El nombre gran és $z$. Per tant, el $2$ ha de multiplicar la $x$.', de: 'N2', a: 'cx'},
      {eq: 2, tex: equacio('c', [2, 0, -1], 0), text: 'Escriu les incògnites a l\'esquerra i en ordre.', de: null, a: 'cz'},
    ],
    resposta: ([x, y, z]) => `Ha venut ${x} entrades infantils, ${y} de juvenils i ${z} d'adult.`,
  },
  {
    id: 'forns', nom: 'Pans de tres forns',
    text: '[x:Tres forns] d\'una cooperativa han fet [t:900 pans en total]. [d:El segon forn n\'ha fet tants com els altres dos junts]. Són integrals [a:el 10 % dels pans del primer forn], '
      + '[b:el 20 % dels del segon] i [c:el 30 % dels del tercer]: [r:en total, 165 pans]. [o:Quants pans ha fet cada forn]?',
    demanen: 'Quants pans ha fet cada forn.',
    incognites: ['nombre de pans del primer forn', 'nombre de pans del segon forn', 'nombre de pans del tercer forn'],
    S: [[1, 1, 1, 900], [1, -1, 1, 0], [1, 2, 3, 1650]],
    traduccio: [
      {eq: 0, tex: equacio('a', [1, 1, 1], 900), text: 'Comença pel total: els pans dels tres forns junts són $900$.', frases: ['t'], de: 't', a: 'ad'},
      {nota: ['x', 10, 'z', 30, 'y', 40], text: 'Prova la segona frase amb dos números inventats: si el primer forn n\'hagués fet $10$ i el tercer $30$, el segon n\'hauria fet $40$.', frases: ['d'], de: 'd', a: 'N1'},
      {eq: 1, tex: aillada('b', 1, [1, 0, 1]), text: 'Has sumat els del primer forn i els del tercer. Per tant, $y = x + z$.', de: 'N3', a: 'by'},
      {eq: 1, tex: equacio('b', [1, -1, 1], 0), text: 'Escriu les incògnites a l\'esquerra i en ordre.', de: null, a: 'by'},
      {eq: 2, tex: K('cx', '0{,}1x'), text: 'Ara, els pans integrals. El $10\\,\\%$ d\'una quantitat es calcula multiplicant-la per $0{,}1$.', frases: ['a'], de: 'a', a: 'cx'},
      {eq: 2, tex: K('cx', '0{,}1x') + O('cs1', '+') + K('cy', '0{,}2y') + O('cs2', '+') + K('cz', '0{,}3z'), text: 'Fes el mateix amb els altres dos forns, i suma-ho tot.', frases: ['b', 'c'], de: 'b', a: 'cy'},
      {eq: 2, tex: K('cx', '0{,}1x') + O('cs1', '+') + K('cy', '0{,}2y') + O('cs2', '+') + K('cz', '0{,}3z') + R('cq', '=') + K('cd', '165'), text: 'Aquesta suma són tots els pans integrals: $165$.', frases: ['r'], de: 'r', a: 'cd'},
      {eq: 2, tex: equacio('c', [1, 2, 3], 1650), text: 'Multiplica tota l\'equació per $10$: així no hi ha decimals.', de: 'cx', a: 'cd', clic: true},
    ],
    resposta: ([x, y, z]) => `El primer forn n'ha fet ${x}; el segon, ${y}, i el tercer, ${z}.`,
  },
  {
    id: 'rebaixes', nom: 'Samarretes rebaixades',
    text: 'Una botiga ha venut [t:100 samarretes]: unes, [x:al preu original], [a:20 €]; d\'altres, [y:amb un 10 % de descompte], i la resta, [z:amb un 40 % de descompte]. '
      + 'En total, n\'ha tret [r:1.790 €]. [d:Amb un 10 % de descompte n\'ha venut el triple que amb un 40 %]. [o:Quantes samarretes ha venut a cada preu]?',
    demanen: 'Quantes samarretes ha venut a cada preu.',
    incognites: ['nombre de samarretes al preu original', 'nombre de samarretes amb un 10 % de descompte', 'nombre de samarretes amb un 40 % de descompte'],
    S: [[1, 1, 1, 100], [20, 18, 12, 1790], [0, 1, -3, 0]],
    traduccio: [
      {eq: 0, tex: equacio('a', [1, 1, 1], 100), text: 'Comença pel total: totes les samarretes juntes són $100$.', frases: ['t'], de: 't', a: 'ad'},
      {nota: ['20 \\cdot 0{,}9 = 18'], text: 'Per als diners et falten dos preus. Amb un $10\\,\\%$ de descompte pagues el $90\\,\\%$: $18$ €.', frases: ['a'], de: 'a', a: 'N1'},
      {nota: ['20 \\cdot 0{,}9 = 18', '20 \\cdot 0{,}6 = 12'], text: 'Amb un $40\\,\\%$ de descompte pagues el $60\\,\\%$: $12$ €.', de: 'N1', a: 'N2', clic: true},
      {eq: 1, tex: suma('b', [20, 18, 12]), text: 'Multiplica cada quantitat pel seu preu, i suma-ho tot.', de: 'N1', a: 'by'},
      {eq: 1, tex: equacio('b', [20, 18, 12], 1790), text: 'Aquesta suma són els diners que n\'ha tret: 1.790 €.', frases: ['r'], de: 'r', a: 'bd'},
      {nota: ['z', 10, 'y', 30], text: 'Prova l\'última frase amb un número inventat: si n\'hagués venut $10$ amb un $40\\,\\%$ de descompte, amb un $10\\,\\%$ n\'hauria venut $30$.', frases: ['d'], de: 'd', a: 'N1'},
      {eq: 2, tex: aillada('c', 1, [0, 0, 3]), text: 'El nombre gran és $y$. Per tant, el $3$ ha de multiplicar la $z$.', de: 'N2', a: 'cz'},
      {eq: 2, tex: equacio('c', [0, 1, -3], 0), text: 'Escriu les incògnites a l\'esquerra i en ordre.', de: null, a: 'cz'},
    ],
    resposta: ([x, y, z]) => `N'ha venut ${x} al preu original, ${y} amb un 10 % de descompte i ${z} amb un 40 %.`,
  },
  {
    id: 'entrepans', nom: 'Entrepans per a una festa',
    text: '[x:L\'Anna], [y:la Berta] i [z:la Carla] han fet [t:150 entrepans en total]. [d:La Berta n\'ha fet 10 més que l\'Anna], i [e:la Carla, el doble que l\'Anna]. [o:Quants n\'ha fet cadascuna]?',
    demanen: 'Quants entrepans ha fet cadascuna.',
    incognites: ['nombre d\'entrepans de l\'Anna', 'nombre d\'entrepans de la Berta', 'nombre d\'entrepans de la Carla'],
    S: [[1, 1, 1, 150], [-1, 1, 0, 10], [2, 0, -1, 0]],
    traduccio: [
      {eq: 0, tex: equacio('a', [1, 1, 1], 150), text: 'Comença pel total: els entrepans de les tres juntes són $150$.', frases: ['t'], de: 't', a: 'ad'},
      {nota: ['x', 5, 'y', 15], text: 'Prova la segona frase amb un número inventat: si l\'Anna n\'hagués fet $5$, la Berta n\'hauria fet $15$.', frases: ['d'], de: 'd', a: 'N1'},
      {eq: 1, tex: aillada('b', 1, [1, 0, 0], 10), text: 'Has sumat $10$ als de l\'Anna. Per tant, $y = x + 10$.', de: 'N2', a: 'bd'},
      {eq: 1, tex: equacio('b', [-1, 1, 0], 10), text: 'Escriu les incògnites a l\'esquerra i en ordre: la $x$ hi passa canviada de signe.', de: null, a: 'bx'},
      {nota: ['x', 5, 'z', 10], text: 'Fes el mateix amb la Carla: si l\'Anna n\'hagués fet $5$, la Carla n\'hauria fet $10$.', frases: ['e'], de: 'e', a: 'N1'},
      {eq: 2, tex: aillada('c', 2, [2, 0, 0]), text: 'El nombre gran és $z$. Per tant, el $2$ ha de multiplicar la $x$.', de: 'N2', a: 'cx'},
      {eq: 2, tex: equacio('c', [2, 0, -1], 0), text: 'Escriu les incògnites a l\'esquerra i en ordre.', de: null, a: 'cz'},
    ],
    resposta: ([x, y, z]) => `L'Anna n'ha fet ${x}; la Berta, ${y}, i la Carla, ${z}.`,
  },
  {
    id: 'motxilles', nom: 'Motxilles (dues incògnites)',
    text: 'Un taller fa motxilles [x:grans] i [y:petites]. Una de gran es ven a [a:40 €] i necessita [c:2 m² de tela]. Una de petita es ven a [b:25 €] i necessita [e:1 m² de tela]. '
      + 'Avui ha gastat [s:80 m² de tela] i ha venut totes les motxilles que ha fet: n\'ha tret [r:1.850 €]. [o:Quantes motxilles de cada mida] ha fet?',
    demanen: 'Quantes motxilles ha fet de cada mida.',
    incognites: ['nombre de motxilles grans', 'nombre de motxilles petites'],
    S: [[40, 25, 1850], [2, 1, 80]],
    traduccio: [
      {eq: 0, tex: suma('a', [40, 0]), text: 'Comença pels diners. Cada motxilla gran val $40$ €. Per tant, de $x$ motxilles en treu $40x$ €.', frases: ['a'], de: 'a', a: 'ax'},
      {eq: 0, tex: suma('a', [40, 25]), text: 'Fes el mateix amb les petites, i suma-ho.', frases: ['b'], de: 'b', a: 'ay'},
      {eq: 0, tex: equacio('a', [40, 25], 1850), text: 'Aquesta suma són els diners que n\'ha tret: 1.850 €.', frases: ['r'], de: 'r', a: 'ad'},
      {eq: 1, tex: suma('b', [2, 1]), text: 'Ara, la tela. Cada motxilla gran en necessita $2$ m², i cada petita, $1$ m².', frases: ['c', 'e'], de: 'c', a: 'bx'},
      {eq: 1, tex: equacio('b', [2, 1], 80), text: 'Aquesta suma és la tela que ha gastat: $80$ m².', frases: ['s'], de: 's', a: 'bd'},
    ],
    resposta: ([x, y]) => `Ha fet ${x} motxilles grans i ${y} de petites.`,
  },
  /* Dues equacions i tres incògnites: «amb aquesta informació, ho pots saber?». Guió escrit com a dades: guio-escrit.js. */
  {
    id: 'begudes', nom: 'Begudes d\'un bar (falta una dada)',
    text: 'Un bar ha venut [t:100 begudes en total]: cafès a [a:1 €], tes a [b:2 €] i refrescos a [c:3 €]. N\'ha tret [r:180 €]. '
      + '[o:Pots saber quantes begudes ha venut de cada tipus? Escriu el nombre de cafès i de tes en funció del nombre de refrescos].',
    demanen: 'Si hi ha prou informació, i dues quantitats en funció de la tercera.',
    guio: [
      {f: 1, tex: '§$x$: nombre de cafès\n$y$: nombre de tes\n$z$: nombre de refrescos', text: 'Posa nom a cada quantitat.'},
      {f: 2, tex: 'x + y + z = 100', frases: ['t'], text: 'Primera equació: les begudes juntes són $100$.'},
      {f: 3, tex: 'x + 2y + 3z = 180', frases: ['a', 'b', 'c', 'r'], text: 'Segona equació: multiplica cada quantitat pel seu preu. Tot plegat són $180$ €. El text no diu res més: tens dues equacions i tres incògnites.'},
      {f: 4, tex: 'y + 2z = 80', text: 'Resta les dues equacions, la segona menys la primera: desapareix la $x$.'},
      {f: 4, tex: '\\ \\Rightarrow\\ y = 80 - 2z', text: 'Aïlla la $y$. Ja la tens en funció de la $z$.'},
      {f: 5, tex: 'x + (80 - 2z) + z = 100', text: 'Substitueix la $y$ a la primera equació.'},
      {f: 5, tex: '\\ \\Rightarrow\\ x = 20 + z', text: 'Aïlla la $x$. Cada valor de $z$ dona uns altres valors de $x$ i de $y$. Per tant, no ho pots saber: falta una dada.'},
    ],
    resposta: 'No es pot saber: falta una dada. Si ha venut z refrescos, ha venut 20 + z cafès i 80 − 2z tes.',
  },
  {
    id: 'llibres', nom: 'Llibres d\'una biblioteca',
    text: 'Una biblioteca ha comprat [t:60 llibres]: novel·les a [a:10 €], còmics a [b:15 €] i llibres d\'art a [c:20 €]. Ha pagat [r:750 €]. '
      + '[o:Si n\'ha comprat 10 d\'art, quants n\'ha comprat dels altres dos tipus]?',
    demanen: 'El nombre de novel·les i de còmics, si els llibres d\'art són 10.',
    guio: [
      {f: 1, tex: '§$x$: nombre de novel·les\n$y$: nombre de còmics\n$z$: nombre de llibres d\'art', text: 'Posa nom a cada quantitat.'},
      {f: 2, tex: 'x + y + z = 60', frases: ['t'], text: 'Primera equació: tots els llibres junts són $60$.'},
      {f: 3, tex: '10x + 15y + 20z = 750', frases: ['a', 'b', 'c', 'r'], text: 'Segona equació: multiplica cada quantitat pel seu preu. Tot plegat són $750$ €.'},
      {f: 3, tex: '\\ \\Rightarrow\\ 2x + 3y + 4z = 150', text: 'Divideix tots els termes per $5$: els nombres són més petits.'},
      {f: 4, tex: 'y + 2z = 30', text: 'A la segona equació, resta-li dues vegades la primera: desapareix la $x$.'},
      {f: 4, tex: '\\ \\Rightarrow\\ y = 30 - 2z', text: 'Aïlla la $y$. Només amb aquestes dues equacions no sabries quant val, perquè depèn de la $z$.'},
      {f: 5, tex: 'z = 10,\\quad y = 30 - 2 \\cdot 10 = 10,\\quad x = 60 - 10 - 10 = 40', frases: ['o'], text: 'Però la pregunta dona la dada que falta, $z = 10$. Substitueix-la i troba $y$. Després, troba $x$ amb la primera equació.'},
    ],
    resposta: 'Ha comprat 40 novel·les i 10 còmics.',
  },
  {
    id: 'esmorzar', nom: 'L\'esmorzar (saber-ne la suma)',
    text: 'En un bar, [a:un entrepà, un suc i un cafè valen 7 €], i [b:dos entrepans, un suc i tres cafès, 13 €]. '
      + '[o:Pots saber quant val cada cosa? I quant valen tres entrepans, dos sucs i quatre cafès]?',
    demanen: 'Dues coses: si pots saber cada preu, i quant val una altra comanda.',
    guio: [
      {f: 1, tex: '§$x$: preu d\'un entrepà, en euros\n$y$: preu d\'un suc, en euros\n$z$: preu d\'un cafè, en euros', text: 'Posa nom a cada preu.'},
      {f: 2, tex: 'x + y + z = 7', frases: ['a'], text: 'Primera equació: la primera comanda val $7$ €.'},
      {f: 3, tex: '2x + y + 3z = 13', frases: ['b'], text: 'Segona equació: la segona comanda val $13$ €. Tens dues equacions i tres incògnites.'},
      {f: 4, tex: 'x + 2z = 6', text: 'Resta les dues equacions, la segona menys la primera: desapareix la $y$.'},
      {f: 4, tex: '\\ \\Rightarrow\\ x = 6 - 2z', text: 'Aïlla la $x$. El preu de l\'entrepà depèn del preu del cafè. Per tant, no pots saber quant val cada cosa.'},
      {f: 5, tex: '3x + 2y + 4z = 7 + 13 = 20', text: 'En canvi, la comanda de la segona pregunta és la suma de les altres dues: $1 + 2 = 3$ entrepans, $1 + 1 = 2$ sucs i $1 + 3 = 4$ cafès.'},
    ],
    resposta: 'No es pot saber quant val cada cosa: falta una dada. En canvi, tres entrepans, dos sucs i quatre cafès valen 20 €.',
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);
const perId = FIXOS.perId;


/* ── 3. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. */
const FILA = Object.freeze({enunciat: 0, incognites: 1, sistema: 2, gauss: 3, esglaonat: 4, calcul: 5, resposta: 6});
const N_FILES = 7;

/** Les línies de sota les equacions: «Si x = 10, llavors z = 20» (['x', 10, 'z', 20]) o un càlcul o més (en TeX). */
function liniesNota(nota) {
  if (typeof nota[1] !== 'number') return nota.map((t, i) => K(`N${i + 1}`, t));
  const parts = [];
  for (let i = 0; i < nota.length; i += 2) parts.push(K(`N${i / 2 + 1}`, `${nota[i]} = ${nota[i + 1]}`, i === nota.length - 2 ? 'actual' : ''));
  const ultim = parts.pop();
  return [`\\text{Si }${parts.join('\\text{ i }')}\\text{, llavors }${ultim}`];
}

function passos(v) {
  const p = perId(v.p);
  if (p.guio) return arrel.GuioEscrit.passos(p, N_FILES);
  const N = p.incognites.length;
  const g = F.guio(N_FILES);

  /* 1. La lectura i les incògnites. */
  const {llegeix, pinta: pintaFrases, frase} = F.lectura(g, FILA.enunciat, p.text, {o: 'objectiu'});
  llegeix([], 'Llegeix l\'enunciat sencer. Després, busca què et demanen.');
  llegeix(['o'], `Què et demanen? ${p.demanen}`);
  const llegenda = fins => F.filaText(p.incognites.slice(0, fins).map((t, j) => `${F.frase(`I${j + 1}`, `$${LLETRES[j]}$`)}: ${t}`).join('\n'));
  pintaFrases(LLETRES.slice(0, N).filter(l => p.text.includes(`[${l}:`)), 'pregunta');
  g.files[FILA.incognites] = llegenda(1);
  g.afegeix(`Posa nom a cada quantitat que et demanen. Una incògnita sempre és un nombre: $x$ és el ${p.incognites[0]}.`, {cursor: {arrossega: frase('x'), fins: 'I1'}});
  g.files[FILA.incognites] = llegenda(N);
  g.afegeix(N === 3 ? 'Fes el mateix amb les altres dues: $y$ i $z$.' : 'Fes el mateix amb l\'altra: $y$.', {cursor: {clic: 'I1'}});

  /* 2. Una equació per a cada frase. */
  const linies = [];
  let nota = [];
  const pinta = clau => { g.files[FILA.sistema] = `${clau ? '\\left\\{' : ''}\\begin{array}{l} ${linies.filter(Boolean).concat(nota).join(' \\\\[6pt] ')} \\end{array}${clau ? '\\right.' : ''}`; };
  p.traduccio.forEach(t => {
    if (t.frases) pintaFrases(t.frases, 'condicio');
    if (t.nota) nota = liniesNota(t.nota);
    else {
      linies[t.eq] = t.tex;
      if (t.de === null) nota = [];                                     // l'equació ja és a punt: el número inventat, fora
    }
    pinta(false);
    g.afegeix(t.text, {cursor: t.de === null ? {clic: t.a} : t.clic ? {clic: t.de} : {arrossega: frase(t.de) || t.de, fins: t.a}});
  });
  nota = [];
  pinta(true);
  g.afegeix(N === 3 ? 'Ja tens tres equacions amb tres incògnites: és un sistema.' : 'Ja tens dues equacions amb dues incògnites: és un sistema.');

  /* 3. La resolució. */
  const S = p.S.map(f => f.map(x => q(x)));
  const valors = [];
  if (N === 2) {
    g.files[FILA.sistema] = Mt.texSistemaEq(linies);
    g.afegeix('Resol-lo pel mètode de reducció. Primer, numera les equacions.');
    Mt.passosReduccio2(g, {S, vars: LLETRES.slice(0, 2), fila: FILA.calcul, P: 'X'}).forEach((x, j) => { valors[j] = x; });
  } else {
    const {passos: gauss, B} = Mt.passosGauss(S);
    const cadena = fins => { g.files[FILA.gauss] = Mt.texCadenaGauss(S, gauss, {fins}); };
    cadena(0);
    g.afegeix(`Resol-lo pel mètode de Gauss. La matriu ampliada $${Mt.AMPLIADA}$ és aquesta.`);
    gauss.forEach((pas, t) => { cadena(t + 1); g.afegeix(pas.text); });
    g.files[FILA.esglaonat] = Mt.texSistema(B, {P: 'H'});
    g.afegeix('La matriu ja està esglaonada. Escriu les seves files com a equacions.');

    // Cap amunt: z, y, x. Cada valor trobat, requadrat i a la seva línia (David); el càlcul del següent, a sobre, com a sistema-sci.js.
    // Tot va en una sola fila: el valor que es fa servir no surt mai de la pissarra, i la z, que no té cap càlcul, no deixa cap forat.
    const trobats = [];
    let calcul = [];
    const escriu = () => {
      const blocs = [calcul, trobats].filter(l => l.length).map(l => l.join(' \\\\[8pt] '));
      g.files[FILA.calcul] = `\\begin{array}{l} ${blocs.join(' \\\\[12pt] ')} \\end{array}`;
    };
    const troba = i => { trobats.push(K(`V${i}`, `\\boxed{${LLETRES[i]} = ${n(valors[i])}}`)); escriu(); };
    const ORD = ['primera', 'segona', 'tercera'];
    for (const i of [2, 1, 0]) {
      const [c, d] = [B[i][i], B[i][3]], v = LLETRES[i];
      const altres = [1, 2].filter(j => j > i && !B[i][j].esZero());
      const resta = altres.reduce((r, j) => r.resta(B[i][j].producte(valors[j])), d);
      valors[i] = resta.quocient(c);
      const valor = `${v} = ${n(valors[i])}`;
      if (!altres.length) {
        troba(i);
        g.afegeix(`${i === 2 ? 'Comença per la tercera equació, que' : `La ${ORD[i]} equació`} només té $${v}$: ${c.igual(1) ? `ja diu que $${valor}$` : `divideix per $${n(c)}$`}.`, {cursor: {clic: `H${i + 1}`}});
        continue;
      }
      const terme = j => (B[i][j].signe() < 0 ? ' - ' : ' + ') + (B[i][j].abs().igual(1) ? '' : `${n(B[i][j].abs())} \\cdot `) + n(valors[j]);
      calcul = [K(`C${i}a`, `${Mt.termeVar(c, v, true)}${altres.map(terme).join('')} = ${n(d)}`)];
      escriu();
      g.afegeix(`Substitueix ${altres.map(j => `$${LLETRES[j]} = ${n(valors[j])}$`).join(' i ')} a la ${ORD[i]} equació.`, {cursor: {arrossega: `V${altres[0]}`, fins: `C${i}a`}});
      if (!c.igual(1)) calcul.push(K(`C${i}b`, `${Mt.termeVar(c, v, true)} = ${n(resta)}`));
      troba(i);
      const passa = altres.length > 1 ? 'Passa els nombres a l\'altre costat' : 'Passa el nombre a l\'altre costat';
      g.afegeix(`${passa}${c.igual(1) ? '' : ` i divideix per $${n(c)}$`}: $${valor}$.`, {cursor: {clic: `C${i}a`}});
    }
  }

  /* 4. La resposta. */
  const resposta = p.resposta(valors.map(x => n(x)));
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', resposta));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon la pregunta amb una frase. ${resposta}`);
  return g.passos;
}


/* ── 4. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.SistemaText = Object.freeze({
  titol: 'D\'un text a un sistema d\'equacions',
  categoria: 'algebra',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots comencen igual: què demanen, les incògnites i una equació per a cada frase. Quan una frase compara dues quantitats, prova-la abans amb un número inventat.',
  editor: [],
  PROBLEMES, FILA,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
