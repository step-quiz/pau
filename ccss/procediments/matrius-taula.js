/* ═══════════════════════════════════════════════════════════════════
   matrius-taula.js — Procediment de CCSS: un producte de matrius a partir d'un text
   ───────────────────────────────────────────────────────────────────
   Quatre problemes inventats. L'alumne ha de construir les dues matrius: què va a les files i què a les columnes. La regla:
   les columnes de la primera han de ser les files de la segona. Després, cada nombre del producte (un pas per nombre) i què
   vol dir. Adreça: matrius-taula.html?p=botigues
   Cada problema: A i B {nom, files, columnes, m}; per: el nom de les coses que es comparteixen; vol(i, j): què és cada nombre.
   Claus: A<i><j>, B<i><j>, C<i><j> les matrius (amb els noms de files i columnes); S<i><j> cada suma; Rf la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const {clau: K} = F;
const {Fraccio} = M;
const fr = x => (Number.isInteger(x) ? Fraccio.de(x) : new Fraccio(Math.round(x * 100), 100));
const n = x => M.texDecimal(x);

const PROBLEMES = Object.freeze([
  {
    id: 'botigues', nom: 'Dues botigues de roba',
    text: '[a:Dissabte, la botiga del centre ha venut 10 samarretes i 4 pantalons, i la del barri, 6 samarretes i 5 pantalons]. [b:Una samarreta val 12 € i uns pantalons, 30 €]. '
      + '[o:Quants diners ha ingressat cada botiga]? Fes servir un producte de matrius.',
    demanen: 'Els diners que ha ingressat cada botiga, amb un producte de matrius.',
    A: {nom: 'les vendes', files: ['centre', 'barri'], columnes: ['samarretes', 'pantalons'], m: [[10, 4], [6, 5]]},
    B: {nom: 'els preus', files: ['samarretes', 'pantalons'], columnes: ['preu en euros'], m: [[12], [30]]},
    vol: i => `els diners que ha ingressat la botiga del ${['centre', 'barri'][i]}`,
    resposta: 'La botiga del centre ha ingressat 240 €, i la del barri, 222 €.',
  },
  {
    id: 'restaurants', nom: 'Dos restaurants i dos proveïdors',
    text: '[a:El restaurant Mar necessita 20 kg de patates i 10 kg de tomàquets, i el restaurant Cel, 15 kg de patates i 30 kg de tomàquets]. '
      + '[b:El proveïdor Horta ven les patates a 1 €/kg i els tomàquets a 3 €/kg. El proveïdor Camp ho ven tot a 2 €/kg]. '
      + '[o:A quin proveïdor ha de comprar cada restaurant, per pagar menys]? Fes servir un producte de matrius.',
    demanen: 'El proveïdor més barat per a cada restaurant. Per tant, has de calcular quant pagaria cada restaurant a cada proveïdor.',
    A: {nom: 'els quilos', files: ['Mar', 'Cel'], columnes: ['patates', 'tomàquets'], m: [[20, 10], [15, 30]]},
    B: {nom: 'els preus', files: ['patates', 'tomàquets'], columnes: ['Horta', 'Camp'], m: [[1, 2], [3, 2]]},
    vol: (i, j) => `el que pagaria el restaurant ${['Mar', 'Cel'][i]} al proveïdor ${['Horta', 'Camp'][j]}`,
    resposta: 'El restaurant Mar ha de comprar al proveïdor Horta: 50 € són menys que 60 €. El restaurant Cel ha de comprar al proveïdor Camp: 90 € són menys que 105 €.',
  },
  {
    id: 'musica', nom: 'Escola de música (percentatges)',
    text: '[a:En una escola de música hi ha 80 alumnes de grau elemental i 40 de grau professional]. [b:Dels de grau elemental, el 40 % toca el piano, el 35 % el violí i el 25 % la guitarra. '
      + 'Dels de grau professional, el 30 % toca el piano, el 50 % el violí i el 20 % la guitarra]. [o:Quants alumnes toquen cada instrument]? Fes servir un producte de matrius.',
    demanen: 'El nombre d\'alumnes de cada instrument, amb un producte de matrius.',
    A: {nom: 'els alumnes', files: ['alumnes'], columnes: ['elemental', 'professional'], m: [[80, 40]]},
    B: {nom: 'els percentatges, en forma decimal', files: ['elemental', 'professional'], columnes: ['piano', 'violí', 'guitarra'], m: [[0.4, 0.35, 0.25], [0.3, 0.5, 0.2]]},
    vol: (i, j) => `el nombre d'alumnes que toquen ${['el piano', 'el violí', 'la guitarra'][j]}`,
    resposta: 'Toquen el piano 44 alumnes, el violí 48 i la guitarra 28.',
  },
  {
    id: 'pastisseria', nom: 'Una pastisseria',
    text: '[b:Per fer una coca calen 300 g de farina i 100 g de sucre, i per fer un pastís, 200 g de farina i 150 g de sucre]. [a:Una pastisseria ha de fer 4 coques i 6 pastissos]. '
      + '[o:Quants grams de cada ingredient necessita]? Fes servir un producte de matrius.',
    demanen: 'Els grams de farina i de sucre, amb un producte de matrius.',
    A: {nom: 'les quantitats', files: ['encàrrec'], columnes: ['coques', 'pastissos'], m: [[4, 6]]},
    B: {nom: 'les receptes', files: ['coques', 'pastissos'], columnes: ['farina (g)', 'sucre (g)'], m: [[300, 100], [200, 150]]},
    vol: (i, j) => `els grams ${['de farina', 'de sucre'][j]}`,
    resposta: 'Necessita 2.400 g de farina i 1.300 g de sucre.',
  },
]);

/** Files de la pissarra. */
const FILA = Object.freeze({enunciat: 0, taulaA: 1, taulaB: 2, ordre: 3, producte: 4, sumes: 5, resposta: 6});
const N_FILES = 7;
const PUNTAL = '\\rule[-0.4em]{0pt}{1.35em}';
const ORD = ['primera', 'segona', 'tercera'];

/** Una taula amb els noms de les files i de les columnes. «marca(i, j)»: la marca de cada nombre; amb «vist», només els que ja s'han calculat. */
function taula(P, {files, columnes, m}, marca = () => '', vist = () => true) {
  const nom = t => `\\textbf{${t}}`;
  return `\\begin{array}{r|${'c'.repeat(columnes.length)}} ${PUNTAL} & ${columnes.map(nom).join(' & ')} \\\\ \\hline `
    + `${files.map((f, i) => `${PUNTAL}${nom(f)} & ${m[i].map((x, j) => (vist(i, j) ? K(`${P}${i}${j}`, n(fr(x)), marca(i, j)) : '')).join(' & ')}`).join(' \\\\ ')} \\end{array}`;
}
const llista = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} i ${l[l.length - 1]}` : l[0]);
const producte = ({A, B}) => A.m.map(f => B.m[0].map((_, j) => f.reduce((s, x, k) => s.suma(fr(x).producte(fr(B.m[k][j]))), Fraccio.de(0))));

function passosDe(p) {
  const g = F.guio(N_FILES), {A, B} = p, C = producte(p);
  const matriu = (nom, P, T, o) => K(nom + 'n', nom) + F.rel(nom + 'q', '=') + taula(P, T, o);
  const {pinta, llegeix} = F.lectura(g, FILA.enunciat, p.text, {o: 'objectiu'});
  llegeix([], 'Llegeix l\'enunciat sencer. Després, busca què et demanen.');
  llegeix(['o'], `Què et demanen? ${p.demanen}`);

  pinta(['a'], 'condicio');
  g.files[FILA.taulaA] = matriu('A', 'A', A);
  g.afegeix(`Escriu la matriu $A$, amb ${A.nom}. A les columnes, posa-hi ${llista(A.columnes)}.${A.files.length > 1 ? ` A les files, ${llista(A.files)}.` : ' Té una sola fila.'}`);
  pinta(['b'], 'condicio');
  g.files[FILA.taulaB] = matriu('B', 'B', B);
  g.afegeix(`Escriu la matriu $B$, amb ${B.nom}. Per poder multiplicar, les columnes de la matriu $A$ han de ser les files de la matriu $B$: ${llista(A.columnes)}.`);

  const [a, b, c] = [A.files.length, A.columnes.length, B.columnes.length];
  g.files[FILA.ordre] = F.filaText(`La matriu $A$ és $${a} \\times ${b}$ i la matriu $B$ és $${b} \\times ${c}$. El producte $A \\cdot B$ és $${a} \\times ${c}$.`);
  g.afegeix(`Mira les dimensions. El nombre de columnes de la matriu $A$ i el de files de la matriu $B$ són iguals, $${b}$. Per tant, pots multiplicar.`);

  const R = {files: A.files, columnes: B.columnes, m: C.map(f => f.map(x => x))};
  const texR = (fins, ara) => K('Cn', 'A \\cdot B') + F.rel('Cq', '=') + taulaC(R, fins, ara);
  const linies = [];
  C.forEach((f, i) => f.forEach((x, j) => {
    const fins = i * c + j;
    g.files[FILA.taulaA] = matriu('A', 'A', A, r => (r === i ? 'tria' : ''));
    g.files[FILA.taulaB] = matriu('B', 'B', B, (_, q) => (q === j ? 'tria' : ''));
    g.files[FILA.producte] = texR(fins, fins);
    linies.push(K(`S${i}${j}`, `${A.m[i].map((y, k) => `${n(fr(y))} \\cdot ${n(fr(B.m[k][j]))}`).join(' + ')} = ${n(x)}`));
    g.files[FILA.sumes] = `\\begin{array}{l} ${linies.join(' \\\\[6pt] ')} \\end{array}`;
    const text = `${a > 1 ? `La ${ORD[i]} fila` : 'La fila'} de la matriu $A$ per ${c > 1 ? `la ${ORD[j]} columna` : 'la columna'} de la matriu $B$.`;
    g.afegeix(`${text} Surt $${n(x)}$: ${p.vol(i, j)}.`);
  }));
  g.files[FILA.taulaA] = matriu('A', 'A', A);
  g.files[FILA.taulaB] = matriu('B', 'B', B);
  g.files[FILA.producte] = texR(a * c, -1);
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', p.resposta));
  g.classes[FILA.resposta] = 'resposta-text';
  g.afegeix(`El producte té les files de la matriu $A$ i les columnes de la matriu $B$. Això diu què significa cada nombre.`);
  return g.passos;

  function taulaC(T, fins, ara) {
    const nom = t => `\\textbf{${t}}`;
    return `\\begin{array}{r|${'c'.repeat(c)}} ${PUNTAL} & ${T.columnes.map(nom).join(' & ')} \\\\ \\hline `
      + `${T.files.map((f, i) => `${PUNTAL}${nom(f)} & ${T.m[i].map((x, j) => (i * c + j <= fins ? K(`C${i}${j}`, n(x), i * c + j === ara ? 'actual' : '') : '')).join(' & ')}`).join(' \\\\ ')} \\end{array}`;
  }
}

arrel.MatriusTaula = Object.freeze({...arrel.GuioEscrit.procediment({
  titol: 'Un producte de matrius a partir d\'un text', categoria: 'algebra', files: N_FILES, PROBLEMES, passosDe,
  notaEditor: 'Abans de multiplicar, posa nom a les files i a les columnes. Les columnes de la primera matriu han de ser les files de la segona.',
}), FILA});

})(globalThis);
