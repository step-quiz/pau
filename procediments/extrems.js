/* ═══════════════════════════════════════════════════════════════════
   extrems.js — Procediment: màxims i mínims relatius
   ───────────────────────────────────────────────────────────────────
   Dades: f(x), un polinomi de grau 3 com a màxim amb coeficients enters
   entre −9 i 9, amb punts crítics racionals.
   Adreça: extrems.html?f=x^3-3x^2+1

   Mètode, com a classe:
     1. els únics candidats són els punts crítics, on f'(x) = 0;
     2. el signe de f''(x) en cada candidat diu què és:
        f'' < 0 → màxim relatiu; f'' > 0 → mínim relatiu;
        f'' = 0 → el criteri no decideix (en un polinomi de grau 3, vol
        dir que f' no canvia de signe: no és ni màxim ni mínim);
     3. la segona coordenada del punt és f(x).

   La pissarra s'escriu de dalt a baix i no s'esborra res (David, 27/12/2026). FILA:
     funcio    f(x)
     derivada  f'(x)
     equacio   f'(x) = 0
     treball   la resolució; els punts crítics, en lila
     segona    f''(x)
     punts[i]  per a cada punt crític a: signe, f''(a) = … < 0; valor, f(a) = …; resultat, «Màxim relatiu: (a, f(a))»
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.

   Claus: L, p la funció; D/d/q f'(x); e l'equació; C/r/t f''(x); H<i>/h<i> f''(a); G<i>/g<i> f(a); K…<i> el resultat.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Dd = arrel.Dades;
const {Fraccio, texNombre, texPolinomi} = M;
const {clau: K, rel: R, calcula, trossosValor} = F;


/* ── 1. DADES ──────────────────────────────────────────────────────── */

const MAX_COEF = 9;
const MAX_GRAU = 3;

const PER_DEFECTE = Object.freeze({a3: 1, a2: -3, a1: 0, a0: 1});

const EXEMPLES = Object.freeze([
  PER_DEFECTE,                                  // factor comú: un màxim i un mínim
  {a3: 1, a2: -3, a1: -9, a0: 1},               // fórmula de segon grau
  {a3: 0, a2: -1, a1: 4, a0: -1},               // paràbola: un màxim
  {a3: 1, a2: 0, a1: -3, a0: 2},                // x² = 1
  {a3: 1, a2: 0, a1: 0, a0: 0},                 // f''(0) = 0: el criteri no decideix
  {a3: 1, a2: 0, a1: 3, a0: 0},                 // cap punt crític
]);

/** Text d'error si els valors no són vàlids; si ho són, null. */
function valida(v) {
  const error = Dd.validaFuncio(v, MAX_COEF);
  if (error) return error;
  if (M.arrelsRacionals(M.derivaTermes(Dd.termesDe(v))).irracionals) {
    return 'Amb aquests coeficients, els punts crítics són irracionals (surten arrels no exactes). '
      + 'De moment, tria coeficients que donin punts crítics racionals, com els dels exemples.';
  }
  return null;
}


/** «Un altre exemple»: els punts crítics, enters. */
const atzar = s => Dd.atzarExtrems(s);


/* ── 2. ADREÇA ─────────────────────────────────────────────────────── */

/** Llegeix {f: 'x^3-3x^2+1'}. Torna {valors} o {error}. */
function llegeixAdreca(p) {
  const v = Object.assign({}, PER_DEFECTE);
  try {
    if (p.f !== undefined) {
      const error = Dd.llegeixFuncio(p.f, v, MAX_GRAU);
      if (error) return {error};
    }
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc l'adreça: ${e.message}`};
    throw e;
  }
  const error = valida(v);
  return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
}

const escriuAdreca = v => ({f: Dd.textFuncio(v)});


/* ── 3. TEXTOS ─────────────────────────────────────────────────────── */

const enunciat = v => `Troba els màxims i els mínims relatius de la funció $f(x) = ${texPolinomi(Dd.termesDe(v))}$.`;
const resum = v => `f(x) = ${texPolinomi(Dd.termesDe(v))}`;

/** «(x − 2)», «(x + 1)», «x»: per escriure c·(x − a)². */
const xMenys = a => (a.esZero() ? 'x' : `(x ${a.signe() < 0 ? '+' : '-'} ${texNombre(a.abs())})`);



/* ── 4. PASSOS ─────────────────────────────────────────────────────── */

const FILA = Object.freeze({funcio: 0, derivada: 1, equacio: 2, treball: 3, segona: 4,
  punts: Object.freeze([{signe: 5, valor: 6, resultat: 7}, {signe: 8, valor: 9, resultat: 10}].map(Object.freeze))});
const FILES = 11;

function passos(v) {
  const f = Dd.termesDe(v);
  const d1 = M.derivaTermes(f);
  const d2 = M.derivaTermes(d1);
  const g = F.guio(FILES);

  /* 1. La funció i la derivada. */
  g.files[FILA.funcio] = F.membreEsquerre('L', 'f', 'x') + F.polinomi('p', f);
  g.afegeix('Escriu la funció. Un màxim o un mínim relatiu només pot ser en un punt crític, és a dir, on $f\'(x) = 0$.');
  const D1 = F.membreEsquerre('D', 'f', 'x', 1);
  g.files[FILA.derivada] = D1 + F.derivadaIndicada('d', f);
  g.afegeix('Per trobar els punts crítics, calcula la derivada, $f\'(x)$.');
  const feta1 = F.derivadaDirecta('d', 'q', f);      // en una sola animació (David, nov. 2026)
  g.files[FILA.derivada] = D1 + feta1.tex;
  g.afegeix(`Deriva terme a terme. ${Dd.reglesDerivada(f)}`, {fusiona: feta1.fusiona, reanomena: feta1.reanomena, cursor: {clic: 'dQ'}});

  /* 2. Els punts crítics: primer l'equació tal com es planteja, f'(x) = 0; després, amb l'expressió de f'(x). */
  g.files[FILA.equacio] = F.membreEsquerre('e', 'f', 'x', 1) + K('ez', '0');
  g.afegeix('Els punts crítics són les solucions de l\'equació $f\'(x) = 0$.');
  const solucions = F.resolEquacio(g, {fila: FILA.equacio, treball: FILA.treball, P: 'e', termes: d1, text: 'Substitueix $f\'(x)$ per la seva expressió.', lila: true,
    final: sol => (sol.length > 1 ? `Els punts crítics són ${sol.map(s => `$x = ${texNombre(s.valor)}$`).join(' i ')}. Ara cal saber què és cadascun.`
      : `L'únic punt crític és $x = ${texNombre(sol[0].valor)}$. Ara cal saber què és.`)});
  if (!solucions.length) {
    g.files[FILA.segona] = K('Kn', '\\text{No hi ha punts crítics, i per tant no hi ha extrems relatius}');
    g.classes[FILA.segona] = 'final';
    g.afegeix('Com que $f\'(x)$ no val mai $0$, no hi ha cap candidat: $f$ no té ni màxims ni mínims relatius.');
    return g.passos;
  }

  /* 3. La segona derivada. */
  const D2 = F.membreEsquerre('C', 'f', 'x', 2);
  g.files[FILA.segona] = D2 + F.derivadaIndicada('r', d1);
  g.afegeix('Per decidir-ho, fes servir la segona derivada: deriva $f\'(x)$.');
  const feta2 = F.derivadaDirecta('r', 't', d1);
  g.files[FILA.segona] = D2 + feta2.tex;
  g.afegeix(`Deriva terme a terme. ${Dd.reglesDerivada(d1)}`, {fusiona: feta2.fusiona, reanomena: feta2.reanomena, cursor: {clic: 'rQ'}});

  /* 4. Cada punt crític: el signe de f''(a) i, si és un extrem, f(a). */
  const resultats = [];
  solucions.forEach((s, i) => {
    const files = FILA.punts[i], a = s.valor, A = texNombre(a), segona = M.valorTermes(d2, a);
    const quin = solucions.length > 1 ? (i ? 'Ara, el segon punt' : 'Comença pel primer punt') + `, $x = ${A}$. Calcula` : 'Calcula';
    calcula(g, files.signe, F.membreEsquerre('H' + i, 'f', A, 2), 'h' + i, trossosValor('h' + i, d2, a, {
      inici: `${quin} $f''(${A})$: substitueix la $x$ per $${A}$ a la segona derivada.`, cursor: {arrossega: s.clau, fins: `H${i}X`},
      final: `Obtens $f''(${A}) = ${texNombre(segona)}$.` + (segona.esZero() ? ' Compte: aquí $f\'\'$ val $0$, i aquest criteri no decideix.' : '')}));

    const posa = (tex, text, opcions) => { g.files[files.resultat] = tex; g.classes[files.resultat] = 'final'; g.afegeix(text, opcions); };
    const ultim = i === solucions.length - 1, conclou = () => (ultim && resultats.length > 1 ? ` Resultat: ${resultats.join(' i ')}.` : '');
    if (segona.esZero()) {
      const c = Fraccio.de(d1[0].c);                       // f'(x) = c·(x − a)², amb c = 3·a3
      resultats.push(`en $x = ${A}$ no hi ha ni màxim ni mínim`);
      posa('\\text{Ni màxim ni mínim en }' + K('Kx' + i, 'x') + R('Kq' + i, '=') + K('Kv' + i, texNombre(a)),
        `Fixa't que $f'(x) = ${texNombre(c)}${xMenys(a)}^2$ no canvia de signe a banda i banda de $x = ${A}$: `
        + `la funció ${c.signe() > 0 ? 'creix' : 'decreix'} als dos costats. Per tant, en $x = ${A}$ no hi ha ni màxim ni mínim.`);
      return;
    }
    const maxim = segona.signe() < 0, tipus = maxim ? 'màxim' : 'mínim';
    g.files[files.signe] += R('Sw' + i, maxim ? '<' : '>') + K('Sz' + i, '0');
    g.afegeix(`Com que $f''(${A}) ${maxim ? '<' : '>'} 0$, la gràfica té forma de ${maxim ? '∩' : '∪'} en aquest punt. `
      + `Per tant, en $x = ${A}$ hi ha un ${tipus} relatiu.`);

    const y = M.valorTermes(f, a), Y = texNombre(y);
    calcula(g, files.valor, F.membreEsquerre('G' + i, 'f', A), 'g' + i, trossosValor('g' + i, f, a, {
      inici: `Falta la segona coordenada del punt. Calcula $f(${A})$: ara, substitueix la $x$ per $${A}$ a la funció $f(x)$.`, final: `Obtens $f(${A}) = ${Y}$.`}));
    resultats.push(`un ${tipus} relatiu a $(${A},\\ ${Y})$`);
    posa(`\\text{${maxim ? 'Màxim' : 'Mínim'} relatiu: }` + K('Kl' + i, '(') + K('Kv' + i, A) + ',\\ ' + K('Ky' + i, Y) + K('Kr' + i, ')'),
      `El ${tipus} relatiu és el punt $(${A},\\ ${Y})$.${conclou()}`, {cursor: {arrossega: `g${i}V`, fins: 'Ky' + i}});
  });
  return g.passos;
}


/* ── 5. DEFINICIÓ DEL PROCEDIMENT ──────────────────────────────────── */

arrel.Extrems = Object.freeze({
  titol: 'Màxims i mínims relatius',
  categoria: 'analisi',
  files: FILES,
  pissarraCreix: true,
  FILA,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Canvia la funció',
  notaEditor: `Els coeficients van de −${MAX_COEF} a ${MAX_COEF}.`,
  editor: [Dd.campsFuncio(MAX_COEF)],
  valida, atzar, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
