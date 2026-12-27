/* ═══════════════════════════════════════════════════════════════════
   equacio-matricial.js — Procediment: una equació matricial
   ───────────────────────────────────────────────────────────────────
   Sis problemes fixos (matrius 2×2), amb formes diferents: AX = B,
   XA = B, AX + B = 2C, XA − B = C, AX + X = B i XA − 2X = B.
   Adreça: equacio-matricial.html?p=ax (ax, xa, axb, xab, axx, xa2x)
   Passos:
     1. amb lletres (com amb nombres, però amb compte amb l'ordre): passar B a
        l'altre costat i treure X factor comú (X = I · X, i X queda al mateix
        costat), fins que X només va multiplicada per una matriu M;
     2. el determinant de la matriu M (A, A + I, A − 2I…): si no és 0, té
        inversa. Abans de fer-la servir, no després (David, 27/12/2026);
     3. multiplicar per la inversa pel costat on és la matriu (l'esquerra o la
        dreta); M⁻¹M = I i I · X = X (sempre amb el punt: «IX» semblaria un nombre romà);
     4. calcular: la matriu de l'altre costat; la inversa, amb els passos de
        classe (Matrius.passosInversa: transposada, adjunta i dividir pel
        determinant; mai la regla ràpida de les 2×2); el producte, en l'ordre
        bo, files per columnes.
   La pissarra s'escriu de dalt a baix i no s'esborra res.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: q… l'equació fins que hi ha una sola matriu, i r… després (A, X, c el
   terme amb X sola i després I, B, e «=», C, L i R les inverses, I); D, N, G, R,
   P, S les files dels càlculs; i… la inversa.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Mt = arrel.Matrius;
const {Fraccio} = M;
const {clau: K, rel: R} = F;

/**
 * Els problemes: la forma (costat 'e' si és A·X, 'd' si és X·A; c, el coeficient de la X sola;
 * beta, el signe de B a l'esquerra, 0 si no hi és; kappa, el nombre davant de la matriu de la dreta)
 * i les matrius (text, per files).
 */
const PROBLEMES = Object.freeze([
  {id: 'ax', nom: 'AX = B', costat: 'e', c: 0, beta: 0, kappa: 1, A: '1,-1;-1,2', B: '0,-3;-2,4'},
  {id: 'xa', nom: 'XA = B', costat: 'd', c: 0, beta: 0, kappa: 1, A: '3,-2;-2,1', B: '-1,1;-2,1'},
  {id: 'axb', nom: 'AX + B = 2C', costat: 'e', c: 0, beta: 1, kappa: 2, A: '1,0;1,-1', B: '0,-1;-1,3', C: '1,-1;-1,0'},
  {id: 'xab', nom: 'XA − B = C', costat: 'd', c: 0, beta: -1, kappa: 1, A: '1,1;0,2', B: '-1,3;1,-2', C: '1,-7;-2,7'},
  {id: 'axx', nom: 'AX + X = B', costat: 'e', c: 1, beta: 0, kappa: 1, A: '1,1;3,0', B: '-4,4;-6,5'},
  {id: 'xa2x', nom: 'XA − 2X = B', costat: 'd', c: -2, beta: 0, kappa: 1, A: '1,0;-1,1', B: '0,2;-1,-1'},
].map(p => Object.freeze(p)));
const FIXOS = arrel.Dades.problemesFixos(PROBLEMES);
const {perId} = FIXOS;

/** Files de la pissarra. */
const FILA = Object.freeze({equacio: 0, dades: 1, coef: 2, det: 3, aillada: 4, dreta: 5, transposada: 6, adjunta: 7, inversa: 8, producte: 9, resposta: 10});
const FILES = 11;

/* ── Matrius 2×2 de nombres ────────────────────────────────────────── */

const fr = (a, b = 1) => new Fraccio(a, b);
const llegeix = t => Mt.nombres(Mt.llegeixMatriu(t, 2, 2).A);
const I2 = [[fr(1), fr(0)], [fr(0), fr(1)]];
const suma = (P, Q, k = 1) => P.map((f, i) => f.map((x, j) => x.suma(Q[i][j].producte(k))));
const escala = (P, k) => P.map(f => f.map(x => x.producte(k)));
const producte = (P, Q) => P.map((f, i) => Q[0].map((_, j) => f.reduce((s, x, k) => s.suma(x.producte(Q[k][j])), fr(0))));
const det = P => P[0][0].producte(P[1][1]).resta(P[0][1].producte(P[1][0]));
const texM = (P, f = x => M.texNombre(x)) => {
  const files = P.map((fl, i) => fl.map((x, j) => f(x, i, j)).join(' & '));
  return `\\begin{pmatrix} ${files.join(files.some(x => x.includes('\\frac')) ? ' \\\\[6pt] ' : ' \\\\ ')} \\end{pmatrix}`;
};
const par = x => M.texEntreParentesis(x);

/** Totes les dades d'un problema: les matrius, M (el coeficient de X), la dreta R i la solució. */
function dades(p) {
  const A = llegeix(p.A), B = llegeix(p.B), C = p.C ? llegeix(p.C) : null;
  const Mm = p.c ? suma(A, I2, p.c) : A;
  const D = p.beta ? C : B;                                  // la matriu de la dreta
  const Rm = p.beta ? suma(escala(D, p.kappa), B, -p.beta) : escala(D, p.kappa);
  const d = det(Mm);
  const inv = escala([[Mm[1][1], Mm[0][1].oposada()], [Mm[1][0].oposada(), Mm[0][0]]], fr(1).quocient(d));
  const X = p.costat === 'e' ? producte(inv, Rm) : producte(Rm, inv);
  return {A, B, C, Mm, D, Rm, d, inv, X};
}

/* ── Noms ──────────────────────────────────────────────────────────── */

const nomDreta = p => (p.beta ? 'C' : 'B');
const texKappa = p => (p.kappa === 1 ? '' : String(p.kappa));
/** «A», «A + I», «A - 2I». */
const nomM = p => (p.c ? `A ${p.c > 0 ? '+' : '-'} ${Math.abs(p.c) === 1 ? '' : Math.abs(p.c)}I` : 'A');
const nomMp = p => (p.c ? `(${nomM(p)})` : 'A');
/** «2C - B», «C + B», «B». */
const texR = p => `${texKappa(p)}${nomDreta(p)}${p.beta ? (p.beta > 0 ? ' - B' : ' + B') : ''}`;
const texRp = p => (p.beta ? `(${texR(p)})` : texR(p));

function passos(valors) {
  const p = perId(valors.p);
  const dd = dades(p);
  const g = F.guio(FILES);
  const e = p.costat === 'e';
  const mes = p.c > 0 ? '+' : '-', cops = Math.abs(p.c) === 1 ? '' : Math.abs(p.c);
  const nM = nomM(p), nMp = nomMp(p);                        // «A + I» i «(A + I)»; «A» i «A»

  /*
   * L'equació, amb lletres. Es fa en dues files: a la primera (claus q…), fins que X només va multiplicada per una matriu; a la segona
   * (claus r…), un cop se sap que aquesta matriu té inversa, fins a X sola.
   */
  const lletres = Q => {
    const termeB = dreta => K(Q + 'B', (p.beta > 0) !== dreta ? ' + B' : ' - B');
    const X = K(Q + 'X', 'X'), dretaC = K(Q + 'C', `${texKappa(p)}${nomDreta(p)}`);
    return {X, A: K(Q + 'A', 'A'), termeX: K(Q + 'c', ` ${mes} ${cops}X`), dretaC, esquerraB: p.beta ? termeB(false) : '', dreta: dretaC + (p.beta ? termeB(true) : ''),
      eq: (fila, esq, dre) => { g.files[fila] = esq + R(Q + 'e', '=') + dre; }};
  };

  /* 1. X, multiplicada per una sola matriu. */
  const q = lletres('q'), AX = e ? q.A + q.X : q.X + q.A;
  q.eq(FILA.equacio, AX + (p.c ? q.termeX : '') + q.esquerraB, q.dretaC);
  g.afegeix(`L'equació és $${p.nom.replace('−', '-')}$. Has d'aïllar $X$ com si fos una equació de nombres; però amb compte: `
    + 'el producte de matrius no és commutatiu.');
  if (p.beta) {
    q.eq(FILA.equacio, AX + (p.c ? q.termeX : ''), q.dreta);
    g.afegeix(p.beta > 0 ? 'Passa $B$ a l\'altre costat (restant, com quan tens una equació amb nombres).' : 'Passa $B$ a l\'altre costat.');
  }
  if (p.c) {
    const Mx = `(${q.A}${K('qc', ` ${mes} ${cops}I`)})`;
    q.eq(FILA.equacio, e ? Mx + q.X : q.X + Mx, q.dreta);
    g.afegeix('Treu $X$ factor comú: ' + (e ? `$AX ${mes} ${cops}I \\cdot X = (${nM})X$.` : `$XA ${mes} ${cops}X \\cdot I = X(${nM})$.`));
  }

  /* 2. La matriu que multiplica X té inversa? Primer, el determinant (David, 27/12/2026). */
  const mats = [['A', dd.A], ['B', dd.B]].concat(dd.C ? [['C', dd.C]] : []);
  g.files[FILA.dades] = F.enLinies('', mats.map(([n, P], i) => (i ? '\\quad ' : '') + K(`D${n}`, `${n} = ${texM(P)}`) + (i < mats.length - 1 ? ',' : '')));
  g.afegeix(`Per deixar $X$ sola, necessites la inversa de la matriu $${nM}$. Només existeix si el seu determinant no és $0$, i això s'ha de mirar abans. Escriu les matrius de l'enunciat.`);
  if (p.c) {
    g.files[FILA.coef] = F.enLinies('', [K('Nn', nM), ' = ' + K('Ne', texM(dd.A) + (p.c > 0 ? ' + ' : ' - ') + cops + texM(I2)), ' = ' + K('Nv', texM(dd.Mm))]);
    g.afegeix(`Calcula $${nM}$.`);
  }
  const [a, b, c, d] = [dd.Mm[0][0], dd.Mm[0][1], dd.Mm[1][0], dd.Mm[1][1]], D = M.texNombre(dd.d);
  g.files[FILA.det] = K('Gn', `|${nM}|`) + R('Gq', '=') + K('Gp', `${par(a)} \\cdot ${par(d)} - ${par(b)} \\cdot ${par(c)}`) + R('Gr', '=') + K('Gv', D) + ' \\neq 0';
  g.afegeix(`Calcula el determinant de la matriu $${nM}$. Dona $${D}$: com que no és $0$, la matriu té inversa.`);

  /* 3. X sola. */
  const r = lletres('r'), inv = k => K(k, `${nMp}^{-1}`), Mr = p.c ? `(${r.A}${K('rc', ` ${mes} ${cops}I`)})` : r.A;
  const dretaP = p.beta ? `(${r.dreta})` : r.dreta;
  // Els parèntesis del membre de la dreta, destacats el primer cop: molts alumnes se'ls obliden.
  const dretaMarcada = p.beta ? `${F.marca('(', 'tria')}${r.dreta}${F.marca(')', 'tria')}` : r.dreta;
  r.eq(FILA.aillada, e ? inv('rL') + Mr + r.X : r.X + Mr + inv('rL'), e ? inv('rR') + dretaMarcada : dretaMarcada + inv('rR'));
  g.afegeix((e ? `Ara ja pots multiplicar els dos costats per $${nMp}^{-1}$, per l'esquerra.`
    : `Ara ja pots multiplicar els dos costats per $${nMp}^{-1}$${p.beta ? ', per la dreta.' : ' (atenció, per la dreta).'}`)
    + (p.beta ? ` Compte amb els parèntesis: la inversa multiplica tot el membre de la dreta, $${texR(p)}$, i no només $${texKappa(p)}${nomDreta(p)}$.` : ''));
  const fusio = {rI: ['rL', 'rA'].concat(p.c ? ['rc'] : [])};
  r.eq(FILA.aillada, e ? K('rI', 'I') + ' \\cdot ' + r.X : r.X + ' \\cdot ' + K('rI', 'I'), e ? inv('rR') + dretaP : dretaP + inv('rR'));
  g.afegeix(`$${e ? `${nMp}^{-1}${nMp}` : `${nMp}${nMp}^{-1}`} = I$, la matriu identitat.`, {fusiona: fusio});
  r.eq(FILA.aillada, r.X, e ? inv('rR') + dretaP : dretaP + inv('rR'));
  const formula = e ? `${nMp}^{-1}${texRp(p)}` : `${texRp(p)}${nMp}^{-1}`;
  g.afegeix(`$${e ? 'I \\cdot X' : 'X \\cdot I'} = X$. Per tant, $X = ${formula}$. Falta calcular-ho.`);

  /* 4. Els càlculs. */
  if (p.beta || p.kappa !== 1) {
    const parts = [K('Rn', texR(p)), ' = ' + K('Re', (p.kappa !== 1 ? texKappa(p) : '') + texM(dd.D) + (p.beta ? (p.beta > 0 ? ' - ' : ' + ') + texM(dd.B) : ''))];
    parts.push(' = ' + K('Rv', texM(dd.Rm)));
    g.files[FILA.dreta] = F.enLinies('', parts);
    g.afegeix(p.kappa !== 1 ? `Calcula la matriu $${texR(p)}$.` : `Calcula la matriu $${texR(p)}$: ${p.beta > 0 ? 'resta' : 'suma'} element a element.`);
  }
  Mt.passosInversa(g, {N: dd.Mm, d: dd.d, nom: nMp, P: 'i', files: FILA, clauDet: 'Gv', inici: 'Ara, la inversa. Primer, escriu'});   // com a inversa.js
  const [P1, P2] = e ? [dd.inv, dd.Rm] : [dd.Rm, dd.inv];
  const sumes = P1.map((f, i) => P2[0].map((_, j) => `${par(f[0])} \\cdot ${par(P2[0][j])} + ${par(f[1])} \\cdot ${par(P2[1][j])}`));
  g.files[FILA.producte] = F.enLinies('', [K('Pn', 'X'), ' = ' + K('Pf', formula), ' = ' + K('Pm', texM(P1) + texM(P2))]);
  g.afegeix(`Ara el producte, en aquest ordre: $X = ${formula}$.`);
  // Les sumes, a la pissarra si hi caben (al mòbil); si no, al text, i a la pissarra el resultat.
  const texSumes = texM(sumes.map(f => f.map(() => null)), (x, i, j) => sumes[i][j]);
  const caben = F.ampleTex(texSumes) <= 460;
  g.files[FILA.producte] = F.enLinies('', [K('Pn', 'X'), ' = ' + K('Pf', formula), ' = ' + K('Pm', texM(P1) + texM(P2)), ' = ' + K('Ps', caben ? texSumes : texM(dd.X))]);
  g.afegeix('Files per columnes: cada element del resultat és una fila de la primera matriu per una columna de la segona'
    + (caben ? '.' : `: ${sumes.flatMap((f, i) => f.map((t, j) => `$x_{${i + 1}${j + 1}} = ${t} = ${M.texNombre(dd.X[i][j])}$`)).join(', ')}.`));
  g.files[FILA.resposta] = K('Sn', 'X') + R('Sq', '=') + K('Sv', texM(dd.X));
  g.classes[FILA.resposta] = 'final';
  g.afegeix(`Resposta: $X = ${texM(dd.X)}$.`, {cursor: {arrossega: 'Ps', fins: 'Sv'}});
  return g.passos;
}

arrel.EquacioMatricial = Object.freeze({
  titol: 'Equació matricial',
  categoria: 'algebra',
  files: FILES,
  pissarraCreix: true,
  perDefecte: FIXOS.perDefecte,
  exemples: FIXOS.exemples,
  titolEditor: 'Tria una equació',
  titolExemples: 'Equacions:',
  notaEditor: 'Totes es resolen igual: aïllar X amb lletres (amb compte amb l\'ordre) i després calcular.',
  editor: [],
  problemes: PROBLEMES,
  FILA, dades,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: v => {
    const p = perId(v.p), dd = dades(p);
    const mats = [['A', dd.A], ['B', dd.B]].concat(dd.C ? [['C', dd.C]] : []);
    return `Resol l'equació matricial $${p.nom.replace('−', '-')}$, on ${mats.map(([n, P]) => `$${n} = ${texM(P)}$`).join(p.C ? ', ' : ' i ').replace(/, ([^,]*)$/, ' i $1')}.`;
  },
  resum: FIXOS.resum, nomExemple: FIXOS.nomExemple,
  passos,
});

})(globalThis);
