/* ═══════════════════════════════════════════════════════════════════
   inversa.js — Procediment: la matriu inversa 3×3, per adjunts
   ───────────────────────────────────────────────────────────────────
   Dades: una matriu 3×3 de nombres enters amb |A| ≠ 0, triada entre els
   exemples o escrita a l'adreça:
       inversa.html?A=1,0,1;0,1,1;1,1,1
   Passos: A⁻¹ = (1/|A|) · Adj(Aᵗ), en l'ordre de les pistes (David, 27/12/2026):
     1. |A| per Sarrus: si no és 0, A és invertible;
     2. la transposada: cada fila passa a ser una columna (del mateix color);
     3. l'adjunta de la transposada: a Aᵗ, la fila i la columna de cada
        element es tapen (vermell) i queda el menor (verd), que s'escriu,
        amb el seu signe, al seu lloc de la matriu; al costat, el valor;
     4. dividir-ho tot per |A|.
   Els passos 2, 3 i 4 són de matrius.js (passosInversa). La pissarra s'escriu de dalt a baix i no s'esborra res.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: Mn, Mq, a<i><j> la matriu; D… el determinant; la resta, les de passosInversa.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Mt = arrel.Matrius;
const {Fraccio} = M;
const {clau: K, rel: R} = F;

/** Files de la pissarra. */
const FILA = Object.freeze({matriu: 0, det: 1, transposada: 2, adjunta: 3, inversa: 4});

const EXEMPLES = Object.freeze([
  '1,0,1;0,1,1;1,1,1',       // |A| = −1: la inversa és de nombres enters
  '2,1,0;1,1,1;0,1,3',       // |A| = 1
  '1,2,0;0,1,1;2,0,1',       // |A| = 5: fraccions
  '1,1,0;1,0,1;0,1,1',       // |A| = −2
  '3,0,1;1,2,0;0,1,1',       // |A| = 7
  '1,-1,2;0,1,-1;2,0,1',     // |A| = −1, amb negatius
].map(A => Object.freeze({A})));
const PER_DEFECTE = EXEMPLES[0];

const matriu = v => Mt.nombres(Mt.llegeixMatriu(v.A, 3, 3).A);

function valida(v) {
  try {
    const {A, X} = Mt.llegeixMatriu(v.A, 3, 3);
    if (X) return `Aquí la matriu és de nombres: no hi pot haver cap paràmetre (${X}).`;
    if (Mt.det3N(Mt.nombres(A)).esZero()) return '|A| = 0: aquesta matriu no té inversa. Tria una matriu amb determinant diferent de 0.';
  } catch (e) {
    if (e instanceof M.ErrorLectura) return e.message;
    throw e;
  }
  return null;
}
function llegeixAdreca(a) {
  if (a.A === undefined) return {valors: Object.assign({}, PER_DEFECTE)};
  try {
    const {A, X} = Mt.llegeixMatriu(a.A, 3, 3);
    const v = {A: Mt.textMatriu(A, X)};
    const error = valida(v);
    return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc la matriu de l'adreça: ${e.message}`};
    throw e;
  }
}
const escriuAdreca = v => ({A: v.A});
const texNet = N => `\\begin{pmatrix} ${N.map(f => f.map(c => M.texNombre(c)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
const enunciat = v => `Calcula la inversa de la matriu $A = ${texNet(matriu(v))}$ pel mètode dels adjunts.`;
const resum = v => `A = ${Mt.texMatriuPetita(Mt.llegeixMatriu(v.A, 3, 3).A, null)}`;

function passos(v) {
  const N = matriu(v);
  const g = F.guio(5);
  const d = Mt.det3N(N);
  const pinta = marca => {
    g.files[FILA.matriu] = K('Mn', 'A') + R('Mq', '=') + Mt.texMatriu(N.map(f => f.map(c => (c.esZero() ? [] : [c]))), null, {marca});
  };
  pinta(() => '');
  g.afegeix('La matriu inversa és $A^{-1} = \\dfrac{1}{|A|} \\cdot \\text{Adj}(A^t)$. Primer, el determinant: només hi ha inversa si no és $0$.');

  g.files[FILA.det] = F.enLinies(K('Dl', '|A|') + R('Dq', '='), [K('Dp', Mt.texSarrusN(N))],
    {final: R('Dr', '=') + K('Dv', M.texNombre(d)) + ' \\neq 0'});
  g.afegeix(`Per Sarrus, $|A| = ${M.texNombre(d)}$. Com que no és $0$, la matriu $A$ té inversa.`);

  Mt.passosInversa(g, {N, d, files: FILA, clauDet: 'Dv', pinta});

  /* El resultat, destacat. (Sense escriure la comprovació A · A⁻¹ = I: el David no la vol a la pissarra.) */
  g.classes[FILA.inversa] = 'final';
  g.afegeix('Aquesta és la matriu inversa, $A^{-1}$.');
  return g.passos;
}

arrel.Inversa = Object.freeze({
  titol: 'Matriu inversa 3×3 (adjunts)',
  categoria: 'algebra',
  files: 5,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Tria una matriu',
  titolExemples: 'Matrius:',
  notaEditor: 'També pots escriure la teva matriu a l\'adreça, per files: inversa.html?A=1,0,1;0,1,1;1,1,1 '
    + '(files separades per «;» i elements per «,»). Ha de tenir |A| ≠ 0.',
  editor: [],
  FILA, EXEMPLES,
  valida, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
