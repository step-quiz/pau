/* ═══════════════════════════════════════════════════════════════════
   ingressos.js — Procediment de CCSS: ingressos (o beneficis) màxims
   ───────────────────────────────────────────────────────────────────
   Problemes fixos amb l'estructura que més surt a la PAU de CCSS: ara es
   ven una quantitat a un preu i, cada vegada que el preu canvia una mica,
   la quantitat també canvia (sempre el mateix). Adreça: ingressos.html?p=teatre
   Els enunciats són inventats: cap no és d'un examen.

   Passos:
     1. la lectura: què demanen (groc), què se sap i què canvia (verd);
     2. què és la x: no és el preu, sinó el nombre de canvis;
     3. un cas amb un número inventat (x = 3): preu, quantitat i ingressos;
     4. el mateix amb x en lloc de 3: la funció, com a polinomi;
     5. f'(x) = 0 i el signe de la derivada abans i després: el màxim;
     6. el preu, la quantitat i els ingressos amb la x trobada, i la resposta.

   Dades d'un problema: A és el primer factor (el preu) i B el segon (la
   quantitat): cadascun val base + pas·x. Amb «cost», el primer factor és
   el guany (preu − cost). Tot són fraccions exactes, i cada línia que es
   veu és certa: ho comprova ccss/proves/comprova-procediments.js.

   Claus: E… frases de l'enunciat; C… el cas (x = 3); A…, G…, B… el preu,
   el guany i la quantitat; F… el producte amb números; L… I(x); a…, b…
   els dos parèntesis; t…, s… els quatre productes; p… el polinomi; D, d, q
   la derivada; e… l'equació; S…, T… el signe de la derivada abans i després
   de la solució; U…, V…, W…, R… el preu, el guany, la quantitat i els ingressos amb la x trobada.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio} = M;
const {clau: K, op: O, rel: R} = F;

const q = (a, b = 1) => new Fraccio(a, b);
/** Un nombre en decimal, amb coma (tots els d'aquí en tenen com a màxim dos). */
const n = x => M.texDecimal(x);
/** Per al text: «17», «1,30» (els euros, amb dos decimals si no són enters). */
const euros = x => (x.esEnter() ? n(x) : n(x).replace('{,}', ',').replace(/,(\d)$/, ',$10'));


/* ── 1. PROBLEMES ──────────────────────────────────────────────────── */
/*
   text      l'enunciat, amb les frases marcables: [r:…] primera pregunta, [o:…] què ha de ser màxim, [i:…] segona
             pregunta (l'encapçalen el lila i el groc); [p:…], [q:…] el que se sap ara; [c:…], [d:…] què canvia; [k:…] el cost
   A, B      {nom, base, pas}: preu (o arbres) i quantitat; cadascun val base + pas·x
   f         {lletra, nom}: la funció, I(x) ingressos, B(x) beneficis, P(x) producció
   demanen, saps, canvia, que     textos de la lectura; «que» és què vol dir la x
   casA, casB, casG, producte     com es calcula cada cosa, amb paraules
   elA, elB, multiplica           els dos factors amb article, i el producte com a instrucció
   resposta(a, f)                 les dues frases finals
*/
const PROBLEMES = Object.freeze([
  {
    id: 'teatre', nom: 'Entrades de teatre',
    text: 'Un teatre ven [q:100 entrades] cada dia a [p:24 €]. Segons un estudi, [c:per cada euro de descompte] en vendria [d:10 més]. '
      + '[r:A quin preu] les ha de vendre perquè [o:els ingressos siguin màxims]? [i:Quins serien aquests ingressos]?',
    A: {nom: 'preu', base: q(24), pas: q(-1)}, B: {nom: 'entrades', base: q(100), pas: q(10)}, f: {lletra: 'I', nom: 'ingressos'},
    demanen: 'El preu que fa màxims els ingressos i, a més, quins són aquests ingressos.',
    saps: 'Ara ven $100$ entrades a $24$ €.',
    canvia: 'Cada vegada que el preu baixa $1$ €, ven $10$ entrades més.',
    que: 'nombre de vegades que el preu baixa 1 €',
    casA: 'El preu baixa $3$ vegades $1$ €.', casB: 'Cada vegada ven $10$ entrades més, i això passa $3$ vegades.',
    producte: 'Els ingressos són el preu d\'una entrada multiplicat pel nombre d\'entrades.',
    elA: 'el preu', elB: 'el nombre d\'entrades', multiplica: 'Multiplica el preu pel nombre d\'entrades.',
    resposta: (a, f) => [`El preu ha de ser de ${a} €.`, `Els ingressos serien de ${f} €.`],
  },
  {
    id: 'samarretes', nom: 'Samarretes',
    text: 'Una botiga ven [q:50 samarretes] al mes a [p:30 €] cadascuna. [c:Per cada 2 € que baixa el preu], en ven [d:10 més]. '
      + '[r:A quin preu] les ha de vendre perquè [o:els ingressos siguin màxims]? [i:Quins serien aquests ingressos]?',
    A: {nom: 'preu', base: q(30), pas: q(-2)}, B: {nom: 'samarretes', base: q(50), pas: q(10)}, f: {lletra: 'I', nom: 'ingressos'},
    demanen: 'El preu que fa màxims els ingressos i, a més, quins són aquests ingressos.',
    saps: 'Ara ven $50$ samarretes a $30$ €.',
    canvia: 'Cada vegada que el preu baixa $2$ €, ven $10$ samarretes més.',
    que: 'nombre de vegades que el preu baixa 2 €',
    casA: 'El preu baixa $3$ vegades $2$ €.', casB: 'Cada vegada ven $10$ samarretes més, i això passa $3$ vegades.',
    producte: 'Els ingressos són el preu d\'una samarreta multiplicat pel nombre de samarretes.',
    elA: 'el preu', elB: 'el nombre de samarretes', multiplica: 'Multiplica el preu pel nombre de samarretes.',
    resposta: (a, f) => [`El preu ha de ser de ${a} €.`, `Els ingressos serien de ${f} €.`],
  },
  {
    id: 'cotxes', nom: 'Cotxes de lloguer',
    text: 'Una empresa lloga [q:40 cotxes] al dia a [p:60 €] cadascun. [c:Per cada 5 € que puja el preu], en lloga [d:2 menys]. '
      + '[r:A quin preu] els ha de llogar perquè [o:els ingressos siguin màxims]? [i:Quins serien aquests ingressos]?',
    A: {nom: 'preu', base: q(60), pas: q(5)}, B: {nom: 'cotxes', base: q(40), pas: q(-2)}, f: {lletra: 'I', nom: 'ingressos'},
    demanen: 'El preu que fa màxims els ingressos i, a més, quins són aquests ingressos.',
    saps: 'Ara lloga $40$ cotxes a $60$ €.',
    canvia: 'Cada vegada que el preu puja $5$ €, lloga $2$ cotxes menys.',
    que: 'nombre de vegades que el preu puja 5 €',
    casA: 'El preu puja $3$ vegades $5$ €.', casB: 'Cada vegada lloga $2$ cotxes menys, i això passa $3$ vegades.',
    producte: 'Els ingressos són el preu d\'un cotxe multiplicat pel nombre de cotxes.',
    elA: 'el preu', elB: 'el nombre de cotxes', multiplica: 'Multiplica el preu pel nombre de cotxes.',
    resposta: (a, f) => [`El preu ha de ser de ${a} €.`, `Els ingressos serien de ${f} €.`],
  },
  {
    id: 'cirerers', nom: 'Cirerers d\'un hort',
    text: 'En un hort hi ha [p:20 cirerers], i cadascun fa [q:90 kg] de cireres. [c:Per cada cirerer que s\'hi afegeix], tots en fan [d:3 kg menys]. '
      + '[r:Quants cirerers] hi ha d\'haver perquè [o:la producció sigui màxima]? [i:Quina seria aquesta producció]?',
    A: {nom: 'cirerers', base: q(20), pas: q(1)}, B: {nom: 'kg per cirerer', base: q(90), pas: q(-3)}, f: {lletra: 'P', nom: 'producció'},
    demanen: 'El nombre de cirerers que fa màxima la producció i, a més, quina és aquesta producció.',
    saps: 'Ara hi ha $20$ cirerers i cadascun fa $90$ kg.',
    canvia: 'Per cada cirerer nou, tots els arbres fan $3$ kg menys.',
    que: 'nombre de cirerers que s\'hi afegeixen',
    casA: 'S\'hi afegeixen $3$ cirerers.', casB: 'Per cada cirerer nou, cada arbre fa $3$ kg menys.',
    producte: 'La producció és el nombre de cirerers multiplicat pels kilograms que fa cadascun.',
    elA: 'el nombre de cirerers', elB: 'els kilograms que fa cada cirerer', multiplica: 'Multiplica el nombre de cirerers pels kilograms que fa cadascun.',
    resposta: (a, f) => [`Hi ha d'haver ${a} cirerers.`, `La producció seria de ${f} kg.`],
  },
  {
    id: 'bicicletes', nom: 'Bicicletes (beneficis)',
    text: 'Una botiga lloga [q:100 bicicletes] al dia a [p:10 €] cadascuna. [c:Per cada euro que puja el preu], en lloga [d:5 menys]. '
      + 'Cada bicicleta llogada té [k:un cost de 2 €]. [r:A quin preu] les ha de llogar perquè [o:els beneficis siguin màxims]? [i:Quins serien aquests beneficis]?',
    A: {nom: 'preu', base: q(10), pas: q(1)}, B: {nom: 'bicicletes', base: q(100), pas: q(-5)}, cost: q(2), f: {lletra: 'B', nom: 'beneficis'},
    demanen: 'El preu que fa màxims els beneficis i, a més, quins són aquests beneficis.',
    saps: 'Ara lloga $100$ bicicletes a $10$ €. Cada bicicleta llogada li costa $2$ €.',
    canvia: 'Cada vegada que el preu puja $1$ €, lloga $5$ bicicletes menys.',
    que: 'nombre de vegades que el preu puja 1 €',
    casA: 'El preu puja $3$ vegades $1$ €.', casB: 'Cada vegada lloga $5$ bicicletes menys, i això passa $3$ vegades.',
    casG: 'Amb cada bicicleta guanya el preu menys el que li costa.',
    producte: 'Els beneficis són el que guanya amb una bicicleta multiplicat pel nombre de bicicletes.',
    elA: 'el preu', elB: 'el nombre de bicicletes', multiplica: 'Multiplica el guany pel nombre de bicicletes.',
    resposta: (a, f) => [`El preu ha de ser de ${a} €.`, `Els beneficis serien de ${f} €.`],
  },
  {
    id: 'cafe', nom: 'Cafès (beneficis)',
    text: 'Una cafeteria ven [q:240 cafès] al dia a [p:1,50 €]. [c:Per cada 0,10 € que baixa el preu], en ven [d:40 més]. '
      + 'Cada cafè li [k:costa 0,50 €]. [r:A quin preu] els ha de vendre perquè [o:els beneficis siguin màxims]? [i:Quins serien aquests beneficis]?',
    A: {nom: 'preu', base: q(3, 2), pas: q(-1, 10)}, B: {nom: 'cafès', base: q(240), pas: q(40)}, cost: q(1, 2), f: {lletra: 'B', nom: 'beneficis'},
    demanen: 'El preu que fa màxims els beneficis i, a més, quins són aquests beneficis.',
    saps: 'Ara ven $240$ cafès a $1{,}50$ €. Cada cafè li costa $0{,}50$ €.',
    canvia: 'Cada vegada que el preu baixa $0{,}10$ €, ven $40$ cafès més.',
    que: 'nombre de vegades que el preu baixa 0,10 €',
    casA: 'El preu baixa $3$ vegades $0{,}10$ €.', casB: 'Cada vegada ven $40$ cafès més, i això passa $3$ vegades.',
    casG: 'Amb cada cafè guanya el preu menys el que li costa.',
    producte: 'Els beneficis són el que guanya amb un cafè multiplicat pel nombre de cafès.',
    elA: 'el preu', elB: 'el nombre de cafès', multiplica: 'Multiplica el guany pel nombre de cafès.',
    resposta: (a, f) => [`El preu ha de ser de ${a} €.`, `Els beneficis serien de ${f} €.`],
  },
]);

const FIXOS = Dd.problemesFixos(PROBLEMES);
const perId = FIXOS.perId;

/** El número inventat del primer cas. No és mai la solució. */
const INVENTAT = q(3);
/** Quina marca té cada frase de l'enunciat quan ja s'ha llegit. */
const MARQUES = Object.freeze({o: 'objectiu', r: 'pregunta', i: 'valor', p: 'condicio', q: 'condicio', c: 'condicio', d: 'condicio', k: 'condicio'});


/* ── 2. PASSOS ─────────────────────────────────────────────────────── */

/** Files de la pissarra. */
const FILA = Object.freeze({enunciat: 0, que: 1, cas: 2, a: 3, guany: 4, b: 5, funcio: 6, derivada: 7, equacio: 8, treball: 9, abans: 10, despres: 11,
  finalA: 12, finalG: 13, finalB: 14, finalF: 15, resposta: 16});
const N_FILES = 17;

const nomFila = (P, nom) => K(P + 'n', `\\text{${nom}}`) + R(P + 'q', '=');
/** «30 - 2 · 3» o, si el pas és 1, «24 - 3»: base + pas·valor, amb números. */
const ambNumero = (P, {base, pas}, valor, marca = 'actual') => K(P + '0', n(base)) + O(P + 's', pas.signe() < 0 ? '-' : '+')
  + (pas.abs().igual(1) ? '' : K(P + '1', n(pas.abs())) + O(P + 'm', '\\cdot')) + K(P + 't', n(valor), marca);
/** «24 - x», «30 - 2x»: el mateix amb x. */
const ambX = (P, {base, pas}) => K(P + '0', n(base)) + O(P + 's', pas.signe() < 0 ? '-' : '+')
  + (pas.abs().igual(1) ? '' : K(P + '1', n(pas.abs()))) + K(P + 't', 'x');
const valorEn = ({base, pas}, x) => base.suma(pas.producte(x));

function passos(v) {
  const p = perId(v.p);
  const {A, B, cost} = p;
  const g = F.guio(N_FILES);
  const f = p.f.lletra;                                                    // la lletra de la funció
  const guany = cost ? {base: A.base.resta(cost), pas: A.pas} : A;          // el primer factor del producte
  const P1 = cost ? 'G' : 'A';                                             // la fila d'on surt

  /* 1. La lectura de l'enunciat. */
  const {llegeix, frase} = F.lectura(g, FILA.enunciat, p.text, MARQUES);
  llegeix([], 'Llegeix l\'enunciat a poc a poc i busca tres coses: què et demanen, què saps i què canvia.');
  llegeix(['r', 'o', 'i'], `Què et demanen? ${p.demanen}`);
  llegeix(cost ? ['p', 'q', 'k'] : ['p', 'q'], `Què saps? ${p.saps}`);
  llegeix(['c', 'd'], `I què canvia? ${p.canvia}`);

  /* 2. Què és la x. */
  g.files[FILA.que] = F.filaText(`${F.frase('Qx', '$x$')}: ${p.que}`);
  g.afegeix(`Posa nom al que canvia. Compte: la $x$ no és ${p.elA}, sinó el ${p.que}.`,
    {cursor: {arrossega: frase('c'), fins: 'Qx'}});

  /* 3. Un cas amb un número inventat. */
  const t = INVENTAT;
  const a3 = valorEn(A, t), g3 = valorEn(guany, t), b3 = valorEn(B, t);
  g.files[FILA.cas] = '\\text{Si }' + K('Cx', 'x') + R('Cq', '=') + K('Ct', n(t), 'actual') + '\\text{:}';
  g.afegeix(`Prova-ho en primer lloc amb un número inventat, per exemple $x = ${n(t)}$.`, {cursor: {clic: 'Qx'}});
  g.files[FILA.a] = nomFila('A', A.nom) + ambNumero('A', A, t) + R('Ar', '=') + K('Av', n(a3));
  g.afegeix(p.casA, {cursor: {arrossega: frase('p'), fins: 'A0'}});
  if (cost) {
    g.files[FILA.guany] = nomFila('G', 'guany') + K('G0', n(a3)) + O('Gs', '-') + K('Gc', n(cost)) + R('Gr', '=') + K('Gv', n(g3));
    g.afegeix(p.casG, {cursor: {arrossega: frase('k'), fins: 'Gc'}});
  }
  g.files[FILA.b] = nomFila('B', B.nom) + ambNumero('B', B, t) + R('Br', '=') + K('Bv', n(b3));
  g.afegeix(p.casB, {cursor: {arrossega: frase('q'), fins: 'B0'}});
  g.files[FILA.funcio] = nomFila('F', p.f.nom) + K('Fa', n(g3)) + O('Fm', '\\cdot') + K('Fb', n(b3)) + R('Fr', '=') + K('Fv', n(g3.producte(b3)));
  g.afegeix(p.producte, {cursor: {arrossega: P1 + 'v', fins: 'Fa'}});

  /* 4. El mateix amb x: la funció. */
  g.files[FILA.funcio] = '';
  g.files[FILA.cas] = '\\text{Amb qualsevol }' + K('Cx', 'x') + '\\text{:}';
  g.files[FILA.a] = nomFila('A', A.nom) + ambX('A', A);
  g.files[FILA.guany] = '';
  g.files[FILA.b] = '';
  g.afegeix(`Ara fes exactament el mateix, però amb $x$ en lloc de $${n(t)}$.`, {cursor: {clic: 'At'}});
  if (cost) {
    g.files[FILA.guany] = nomFila('G', 'guany') + K('G0', n(A.base)) + O('Gp', A.pas.signe() < 0 ? '-' : '+')
      + (A.pas.abs().igual(1) ? '' : K('G1', n(A.pas.abs()))) + K('Gt', 'x') + O('Gs', '-') + K('Gc', n(cost));
    g.afegeix('El guany és el preu menys el cost.', {cursor: {clic: 'At'}});
    g.files[FILA.guany] = nomFila('G', 'guany') + K('Gb', n(guany.base)) + O('Gp', A.pas.signe() < 0 ? '-' : '+')
      + (A.pas.abs().igual(1) ? '' : K('G1', n(A.pas.abs()))) + K('Gt', 'x');
    g.afegeix(`Calcula: $${n(A.base)} - ${n(cost)} = ${n(guany.base)}$.`, {fusiona: {Gb: ['G0', 'Gc']}, cursor: {clic: 'Gc'}});
  }
  g.files[FILA.b] = nomFila('B', B.nom) + ambX('B', B);
  g.afegeix(`Fes el mateix amb ${p.elB}: $x$ en lloc de $${n(t)}$.`, {cursor: {clic: 'At'}});

  const L = F.membreEsquerre('L', f, 'x');
  const parentesi = (Q, d) => K(Q + 'o', '(') + ambX(Q, d) + K(Q + 'c', ')');
  g.files[FILA.funcio] = L + parentesi('a', guany) + O('Fm', '\\cdot') + parentesi('b', B);
  g.afegeix(`${p.multiplica} Ja tens la funció que has de fer màxima: anomena-la $${f}(x)$.`, {cursor: {arrossega: P1 + 't', fins: 'at'}});

  // Els quatre productes de (a₀ + a₁x)·(b₀ + b₁x).
  const c0 = guany.base.producte(B.base), c1 = guany.base.producte(B.pas), c2 = guany.pas.producte(B.base), c3 = guany.pas.producte(B.pas);
  const terme = (i, c, pot) => O('s' + i, c.signe() < 0 ? '-' : '+') + K('t' + i, (c.abs().igual(1) ? '' : n(c.abs())) + pot);
  g.files[FILA.funcio] = L + K('t0', n(c0)) + terme(1, c1, 'x') + terme(2, c2, 'x') + terme(3, c3, 'x^{2}');
  g.afegeix('Treu els parèntesis: multiplica cada terme del primer per cada terme del segon.', {cursor: {clic: 'Fm'}});
  const termes = M.termes([c0, c1.suma(c2), c3]);
  g.files[FILA.funcio] = L + F.polinomi('p', termes);
  g.afegeix('Suma els dos termes amb $x$ i ordena: és un polinomi de segon grau.',
    {fusiona: {pc2: ['t3'], pc1: ['t1', 't2'], pc0: ['t0']}, cursor: {clic: 't2'}});

  /* 5. El màxim. */
  const d1 = M.derivaTermes(termes);
  const D = F.membreEsquerre('D', f, 'x', 1);
  g.files[FILA.derivada] = D + F.derivadaIndicada('d', termes);
  g.afegeix(`Un màxim relatiu només pot ser on la derivada val $0$. Per tant, deriva $${f}(x)$.`, {cursor: {clic: 'LF'}});
  const feta = F.derivadaDirecta('d', 'q', termes);
  g.files[FILA.derivada] = D + feta.tex;
  g.afegeix(`Deriva terme a terme. ${Dd.reglesDerivada(termes)}`, {fusiona: feta.fusiona, reanomena: feta.reanomena, cursor: {clic: 'dQ'}});
  g.files[FILA.equacio] = F.membreEsquerre('e', f, 'x', 1) + K('ez', '0');
  g.afegeix(`Planteja l'equació $${f}'(x) = 0$.`);
  const [sol] = F.resolEquacio(g, {fila: FILA.equacio, treball: FILA.treball, P: 'e', termes: d1, lila: true,
    text: `Substitueix $${f}'(x)$ per la seva expressió.`, final: s => `La solució és $x = ${M.texNombre(s[0].valor)}$. Encara no és la resposta: falta saber si és un màxim.`});
  const x = sol.valor;
  // El signe de la derivada a cada costat de la solució, com a les pistes i a les pautes oficials (David, 23/12/2026).
  const [tAbans, tDespres] = [x.resta(1), x.suma(1)];
  const signe = (S, t) => {
    const val = M.valorTermes(d1, t);
    return F.membreEsquerre(S, f, n(t), 1) + F.substituit(S, d1, t) + R(S + 'r', '=') + K(S + 'R', n(val)) + R(S + 'w', val.signe() > 0 ? '>' : '<') + K(S + 'z', '0');
  };
  g.files[FILA.abans] = signe('S', tAbans);
  g.afegeix(`Per saber-ho, mira el signe de la derivada abans i després de $x = ${n(x)}$. Abans, tria per exemple $x = ${n(tAbans)}$: surt positiva.`, {cursor: {clic: 'DF'}});
  g.files[FILA.despres] = signe('T', tDespres);
  g.afegeix(`Després, tria per exemple $x = ${n(tDespres)}$: surt negativa.`, {cursor: {clic: 'DF'}});
  g.files[FILA.abans] += '\\quad' + K('Sk', '\\text{creix}');
  g.files[FILA.despres] += '\\quad' + K('Tk', '\\text{decreix}');
  g.afegeix(`Si la derivada és positiva, la funció creix; si és negativa, decreix. Creix fins a $x = ${n(x)}$ i després decreix: en $x = ${n(x)}$ hi ha el màxim.`);

  /* 6. La resposta: es torna a les expressions de l'apartat 4, ara amb la x bona. */
  const ax = valorEn(A, x), gx = valorEn(guany, x), bx = valorEn(B, x), fx = gx.producte(bx);
  g.files[FILA.finalA] = nomFila('U', A.nom) + ambNumero('U', A, x) + R('Ur', '=') + K('Uv', n(ax));
  g.afegeix(`La $x$ encara no és la resposta. Calcula ${p.elA}: substitueix-hi $x = ${n(x)}$.`, {cursor: {arrossega: sol.clau, fins: 'Ut'}});
  if (cost) {
    g.files[FILA.finalG] = nomFila('V', 'guany') + K('V0', n(ax)) + O('Vs', '-') + K('Vc', n(cost)) + R('Vr', '=') + K('Vv', n(gx));
    g.afegeix('El guany és el preu menys el cost.', {cursor: {arrossega: 'Uv', fins: 'V0'}});
  }
  g.files[FILA.finalB] = nomFila('W', B.nom) + ambNumero('W', B, x) + R('Wr', '=') + K('Wv', n(bx));
  g.afegeix(`Fes el mateix amb ${p.elB}.`, {cursor: {arrossega: sol.clau, fins: 'Wt'}});
  g.files[FILA.finalF] = nomFila('R', p.f.nom) + K('Ra', n(gx)) + O('Rm', '\\cdot') + K('Rb', n(bx)) + R('Rr', '=') + K('Rv', n(fx));
  g.afegeix(p.producte, {cursor: {arrossega: (cost ? 'V' : 'U') + 'v', fins: 'Ra'}});
  const [r1, r2] = p.resposta(euros(ax), euros(fx));
  g.files[FILA.resposta] = F.filaText(`${F.frase('Rp', r1, 'pregunta')} ${F.frase('Rf', r2, 'valor')}`);
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`Respon les dues preguntes amb una frase. ${r1} ${r2}`, {cursor: {arrossega: 'Rv', fins: 'Rf'}});
  return g.passos;
}


/* ── 3. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Ingressos = Object.freeze({
  titol: 'Ingressos i beneficis màxims',
  categoria: 'analisi',
  files: N_FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots es resolen igual: un cas amb un número inventat, el mateix amb x, l\'equació f\'(x) = 0 i, al final, la resposta a la pregunta.',
  editor: [],
  PROBLEMES, FILA, INVENTAT,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
