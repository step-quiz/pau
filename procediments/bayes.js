/* ═══════════════════════════════════════════════════════════════════
   bayes.js — Procediment: teorema de Bayes
   ───────────────────────────────────────────────────────────────────
   Sis problemes fixos (sense editor): els d'arbres.js, amb la pregunta
   «al revés». Sempre igual:
     1. llegir la pregunta: què ja se sap (la condició) i què ens
        demanen: P(A | B). A l'arbre hi ha P(B | A), que és al revés;
     2. l'arbre, complet (com a la pàgina de la probabilitat total);
     3. la definició: P(A | B) = P(A ∩ B) / P(B);
     4. el numerador: el camí A → B (un producte);
     5. el denominador: tots els camins que acaben en B (la
        probabilitat total);
     6. la divisió, i la resposta (també en %).
   Adreça: bayes.html?p=peces (peces, dau, prova, correu, maquines, bossa)

   La pissarra té set files (FILA), s'escriu de dalt a baix i no s'hi esborra res
   (David, 27/12/2026); l'arbre és un dibuix, i es va completant:
     fila 0  l'enunciat, amb la pregunta marcada
     fila 1  la llegenda dels esdeveniments
     fila 2  què demanen, amb símbols: P(A | B)
     fila 3  l'arbre (vegeu arbres.js)
     fila 4  la fórmula, P(A | B) = P(A ∩ B) / P(B)
     fila 5  el denominador (la suma dels camins)
     fila 6  la fórmula amb els valors: el resultat és la resposta
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: Eq1 la pregunta; Dm què demanen; Bl, Bq, Bn, Bd la fórmula; Tl Tq
   Tr Tv la suma, i S<i> els seus termes; Vl Vq Vn Vd Vr Vv el resultat.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const A = arrel.Arbres;
const {clau: K, rel: R} = F;

const PROBLEMES = A.PROBLEMES;
const FIXOS = arrel.Dades.problemesFixos(PROBLEMES);
const {perId} = FIXOS;

/** Files de la pissarra. */
const FILA = Object.freeze({enunciat: 0, llegenda: 1, demanat: 2, arbre: 3, formula: 4, total: 5, resposta: 6});
const FILES = 7;

/** El resultat d'una divisió: exacte si es pot escriure bé; si no, arrodonit a 4 decimals. {tex, aprox}. */
function resultat(p, v) {
  if (p.format === 'fraccio') {
    const d = M.formaDecimal(v, 4, 4);
    return {tex: `${A.texFraccio(v)}${v.esEnter() ? '' : ` ${d.aprox ? '\\approx' : '='} ${d.tex}`}`, aprox: false, decimal: d};
  }
  const d = M.formaDecimal(v, 4, 4);
  return {tex: d.tex, aprox: d.aprox, decimal: d};
}

function passos(valors) {
  const p = perId(valors.p);
  const b = p.bayes;
  const t = A.arbre(p);
  const g = F.guio(FILES);
  const [fa, fj] = b.fulla;
  const camins = b.objectiu || p.objectiu;
  const condicio = t.fills[fa][fj].e, demanat = t.primer[fa].e;
  const marques = {}, productes = {}, etiquetes = {};
  let ambArbre = false, marcaPregunta = '', ambDades = false;
  const marca = id => (id === 'q' ? marcaPregunta : ambDades ? 'condicio' : '');
  const enunciat = () => F.enunciatMarcat(`${p.text} [q:${b.frase}]`, marca);
  const dibuixa = () => {
    g.files[FILA.enunciat] = enunciat().tex;
    g.files[FILA.arbre] = ambArbre ? A.texArbre(p, etiquetes, productes, marques) : '';
  };
  const pas = (text, opcions) => { dibuixa(); g.afegeix(text, opcions); };

  /* 1. La lectura de la pregunta. */
  pas('Llegeix l\'enunciat, i sobretot la pregunta.');
  // Primer els noms dels esdeveniments: així, quan s'escrigui P(A | B), ja se sap què vol dir cada lletra.
  g.files[FILA.llegenda] = A.texLlegenda(p);
  pas('Assigna una lletra diferent a cadascun dels esdeveniments que poden passar.');
  marcaPregunta = 'objectiu';
  g.files[FILA.demanat] = F.filaText(`Et demanen ${F.frase('Dm', `$${b.tex}$`)}: la probabilitat ${b.text}.`);
  pas(`La pregunta ja diu una cosa que saps: $${condicio}$ (és la condició, va darrere de la barra). I demana $${demanat}$. Per tant, has de trobar $${b.tex}$.`,
    {cursor: {arrossega: 'Eq1', fins: 'Dm'}});

  /* 2. L'arbre complet, com a la pàgina de la probabilitat total. */
  ambArbre = true;
  ambDades = true;
  t.primer.forEach((x, a) => {
    etiquetes[`Bl${a}`] = x.tex;
    t.fills[a].forEach((y, j) => { etiquetes[`Bl${a}${j}`] = y.tex; });
  });
  pas(`Dibuixa l'arbre amb les dades de l'enunciat. Compte: a l'arbre hi ha $P(${condicio} \\mid ${demanat})$, l'inrevés del que et demanen. Necessites aplicar el teorema de Bayes.`);

  /* 3. La definició de la probabilitat condicionada. */
  g.files[FILA.formula] = K('Bl', b.tex) + R('Bq', '=') + `\\dfrac{${K('Bn', A.texCami(t, fa, fj))}}{${K('Bd', `P(${condicio})`)}}`;
  pas(`Probabilitat condicionada: de tots els casos on passa $${condicio}$ (el denominador), quina part són també de $${demanat}$ (el numerador)?`);

  /* 4. El numerador: el camí demanat → condició. */
  // Cada camí que acaba en la condició té el seu color: el del numerador també.
  const colorDe = (a, j) => A.marcaCami(camins.findIndex(([x, y]) => x === a && y === j));
  marques[`${fa}${fj}`] = true;
  productes[`${fa}${fj}`] = A.texProducte(p, t, fa, fj, colorDe(fa, fj));
  const numerador = t.primer[fa].v.producte(t.fills[fa][fj].v);
  pas(`El numerador és el camí $${demanat} \\to ${condicio}$: multiplica les seves branques. $${A.texCami(t, fa, fj)} = ${A.texValor(p, numerador)}$.`,
    {cursor: {clic: `Bl${fa}${fj}`}});

  /* 5. El denominador: tots els camins que acaben en la condició (la probabilitat total). */
  const termes = [];
  for (const [a, j] of camins) {
    const v = t.primer[a].v.producte(t.fills[a][j].v);
    termes.push(v);
    if (a === fa && j === fj) continue;
    marques[`${a}${j}`] = true;
    productes[`${a}${j}`] = A.texProducte(p, t, a, j, colorDe(a, j));
    pas(`El denominador és $P(${condicio})$: tots els camins que acaben en $${condicio}$. Un altre camí: $${A.texCami(t, a, j)} = ${A.texValor(p, v)}$.`,
      {cursor: {clic: `Bl${a}${j}`}});
  }
  const total = termes.reduce((s, v) => s.suma(v));
  const pregunta = b.pregunta || p.pregunta.tex;
  g.files[FILA.total] = K('Tl', pregunta) + R('Tq', '=') + termes.map((v, i) => K(`S${i}`, A.texValor(p, v), A.marcaCami(i))).join(' + ')
    + R('Tr', '=') + K('Tv', A.texValor(p, total));
  pas(`Suma els camins (teorema de la probabilitat total): $${pregunta} = ${A.texValor(p, total)}$. Cada terme té el color del seu camí.`);

  /* 6. La divisió, a sota de tot, i la resposta. */
  const v = numerador.quocient(total);
  const r = resultat(p, v), igual = r.aprox ? '\\approx' : '=';
  // En un castell de fraccions, la ratlla principal és més llarga i les fraccions no s'hi enganxen.
  const [ample, dalt, baix] = p.format === 'fraccio' ? ['\\ \\ ', '\\rule[-1em]{0pt}{0pt}', '\\rule{0pt}{1.4em}'] : ['', '', ''];
  const quocient = K('Vl', b.tex) + R('Vq', '=') + `\\dfrac{${ample + K('Vn', A.texValor(p, numerador), colorDe(fa, fj)) + ample + dalt}}{${K('Vd', A.texValor(p, total)) + baix}}`;
  g.files[FILA.resposta] = quocient;
  pas(`Substitueix-ho a la fórmula: el numerador és $${A.texValor(p, numerador)}$ i el denominador, $${A.texValor(p, total)}$.`, {cursor: {arrossega: 'Tv', fins: 'Vd'}});
  g.files[FILA.resposta] = quocient + R('Vr', igual) + K('Vv', r.tex);
  pas(`Divideix: $${b.tex} ${igual} ${r.tex}$${r.aprox ? ' (arrodonit a quatre decimals)' : ''}.`);
  g.classes[FILA.resposta] = 'final';
  const percent = M.formaDecimal(v.producte(100), 2, 2);
  pas(`Resposta: ${b.resposta || `la probabilitat ${b.text}`} és ${r.aprox ? 'aproximadament ' : ''}$${r.tex}$, és a dir, ${percent.aprox ? 'aproximadament ' : ''}un $${percent.tex}\\,\\%$.`);
  return g.passos;
}

arrel.Bayes = Object.freeze({
  titol: 'Teorema de Bayes',
  categoria: 'probabilitat',
  files: FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria un problema',
  notaEditor: 'Tots es resolen igual: P(A | B) és el camí A → B dividit per tots els camins que acaben en B.',
  editor: [],
  problemes: PROBLEMES,
  FILA,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: FIXOS.enunciat, resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
