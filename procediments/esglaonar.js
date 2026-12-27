/* ═══════════════════════════════════════════════════════════════════
   esglaonar.js — Procediment: esglaonar una matriu 3×4 pel mètode de Gauss
   i, si el sistema té una sola solució, resoldre'l
   ───────────────────────────────────────────────────────────────────
   La tècnica per resoldre sistemes: la matriu ampliada A′ (3 files, 4
   columnes, nombres enters, sense paràmetres) es converteix en una
   matriu esglaonada, sempre amb el mateix algorisme (Matrius.passosGauss):
     · a cada columna, el pivot és el primer element no nul a partir de la
       fila que toca (només es canvien files si aquest element és 0);
     · per fer un zero a sota del pivot p (element e de la fila i):
       Fᵢ → p·Fᵢ + (−e)·Fⱼ, sempre una suma, sense fraccions ni dreceres
       (els nombres poden créixer: és igual);
     · les files de zeros, al final.
   Al final, els pivots (verd) i el que es llegeix de la forma esglaonada:
   rang(A) (files no nul·les de les tres primeres columnes) i rang(A′). Si
   els dos són 3, les files s'escriuen com a equacions i es resol cap amunt
   (Matrius.passosSolucioUnica): z, y, x (David, 27/12/2026).
   Des de la web de CCSS («#ccss», web.ccss), es parteix del sistema i s'acaba
   dient quina solució té, sense rangs.
   Adreça: esglaonar.html?A=1,1,1,6;2,-1,1,3;1,2,-1,2 (una fila per «;»).
   La pissarra s'escriu de dalt a baix i no s'hi esborra res.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: Gn, Gq, G<t>a<i><j> les matrius (vegeu matrius.js); Rr els rangs;
   E<i> les equacions; C<j>a, C<j>b, V<j> els càlculs i els valors; S… la
   solució; Rf la resposta amb una frase.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Mt = arrel.Matrius;
const {clau: K, rel: R} = F;

/** Files de la pissarra. */
const FILA = Object.freeze({gauss: 0, rangs: 1, sistema: 2, calcul: 3, solucio: 4});
const FILES = 5;

// Fàcils (pivots 1, nombres petits) i llargues (pivots que no són 1); rang(A) 3, 2 o 1; i A′ amb el mateix rang o un més.
const EXEMPLES = Object.freeze([
  '1,1,1,6;2,-1,1,3;1,2,-1,2',       // fàcil: rang(A) = rang(A′) = 3
  '1,2,-1,3;2,1,1,4;3,3,0,7',        // fàcil: la 3a fila és la suma de les altres: rang 2 i 2
  '1,-1,2,1;2,1,1,3;3,0,3,5',        // fàcil: els coeficients sí, el terme independent no: rang 2 i 3
  '0,2,1,3;1,1,1,2;2,3,1,1',         // el primer element és 0: cal canviar files
  '2,3,-1,4;3,-2,4,1;5,4,2,7',       // llarga: rang 3
  '3,2,5,1;2,-3,4,2;4,7,6,0',        // llarga: rang 2 i 2
  '2,-3,4,5;3,1,-2,4;7,-5,6,9',      // llarga: rang 2 i 3
  '1,2,3,4;2,4,6,8;3,6,9,1',         // rang(A) = 1 i rang(A′) = 2: una fila de zeros al mig, va al final
].map(A => Object.freeze({A})));
const PER_DEFECTE = EXEMPLES[0];

const matriu = v => Mt.nombres(Mt.llegeixMatriu(v.A, 3, 4).A);

function valida(v) {
  let N;
  try {
    const {X} = Mt.llegeixMatriu(v.A, 3, 4);
    if (X) return `Aquí la matriu és de nombres: no hi pot haver cap paràmetre (${X}).`;
    N = matriu(v);
  } catch (e) {
    if (e instanceof M.ErrorLectura) return e.message;
    throw e;
  }
  if (N.every(f => f.slice(0, 3).every(c => c.esZero()))) return 'Totes les incògnites tenen coeficient 0. Tria una altra matriu.';
  return null;
}

function llegeixAdreca(a) {
  if (a.A === undefined) return {valors: Object.assign({}, PER_DEFECTE)};
  try {
    const {A, X} = Mt.llegeixMatriu(String(a.A).replace(/\s+/g, ''), 3, 4);
    const v = {A: Mt.textMatriu(A, X)};
    const error = valida(v);
    return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc la matriu de l'adreça: ${e.message}`};
    throw e;
  }
}
const escriuAdreca = v => ({A: v.A});
const texNet = N => Mt.texAmpliada(N).replace(/\\htmlData\{[^}]*\}/g, '');
const texSistemaNet = N => Mt.texSistema(N).replace(/\\htmlData\{[^}]*\}/g, '');
const enunciat = v => `Esglaona la matriu ampliada $${Mt.AMPLIADA} = ${texNet(matriu(v))}$, sense fer servir fraccions. Troba els rangs i, si el sistema té una sola solució, resol-lo.`;
const resum = v => `${Mt.AMPLIADA} = ${Mt.texMatriuPetita(Mt.llegeixMatriu(v.A, 3, 4).A, null)}`;

/**
 * «ccss»: la mateixa tècnica, però es parteix del sistema i s'acaba dient quina solució té, sense rangs, que no són al temari de
 * Matemàtiques aplicades a les CCSS (David, 27/12/2026).
 */
function fesPassos(v, ccss) {
  const N = matriu(v);
  const g = F.guio(FILES);
  const Ap = Mt.AMPLIADA;
  const {passos: gauss, B, pivots} = Mt.passosGauss(N);
  const cadena = (fins, marca) => { g.files[FILA.gauss] = Mt.texCadenaGauss(N, gauss, {fins, marca}); };

  cadena(0);
  g.afegeix((ccss ? `Escriu la matriu ampliada $${Ap}$ del sistema: els coeficients i, a l'última columna, els termes independents. ` : '')
    + 'Esglaonar: aconseguir zeros a sota de la diagonal, columna per columna, amb operacions entre files.');
  gauss.forEach((pas, t) => { cadena(t + 1); g.afegeix(pas.text, t ? {} : {pregunta: 'Què has de fer per obtenir zeros a la primera columna, a sota de la primera fila?'}); });

  /* La forma esglaonada: els pivots, i el que s'hi llegeix. */
  const esPivot = (i, j) => pivots.some(p => p.fila === i && p.columna === j);
  cadena(gauss.length, (i, j) => (esPivot(i, j) ? 'mes' : ''));
  const zeroA = f => f.slice(0, 3).every(c => c.esZero());
  const rA = B.filter(f => !zeroA(f)).length, rAm = B.filter(f => !f.every(c => c.esZero())).length;
  const files = [];
  B.forEach((f, i) => {
    if (!zeroA(f)) return;
    files.push(f[3].esZero() ? `la fila ${i + 1} és tota de zeros (una equació $0 = 0$)`
      : `la fila ${i + 1} té zeros a $A$ però no a l'última columna (una equació $0 = ${M.texNombre(f[3])}$, impossible)`);
  });
  g.afegeix('La matriu ja està esglaonada.' + (!ccss && files.length > 1 ? ` Fixa't: ${files.join('; a més, ')}.` : ''), {pregunta: 'Mira l\'última fila de la matriu. Quantes solucions té el sistema?'});

  const una = rA === 3;                                          // una sola solució: llavors rang(A′) també és 3
  if (!ccss) {
    g.files[FILA.rangs] = K('Rr', `\\text{rang}(A) = ${rA},\\quad \\text{rang}(${Ap}) = ${rAm}`);
    const files0 = n => (n === 1 ? '1 fila no nul·la' : `${n} files no nul·les`);
    const rangs = rA === rAm ? `$\\text{rang}(A) = \\text{rang}(${Ap}) = ${rA}$` : `$\\text{rang}(A) = ${rA}$ i $\\text{rang}(${Ap}) = ${rAm}$`;
    if (!una) g.classes[FILA.rangs] = 'final';
    g.afegeix(una
      ? `Si una matriu està en forma esglaonada, és molt fàcil trobar el seu rang: és el nombre de files que no siguin nul·les. Per tant, ${rangs}.`
      : rA === rAm
        ? `La matriu està esglaonada. En aquest cas, és molt senzill determinar el rang, perquè és el nombre de files no nul·les. Per tant, ${rangs}.`
        : `La matriu ja està esglaonada. A la part de la matriu $A$ hi ha ${files0(rA)}: $\\text{rang}(A) = ${rA}$. A tota la matriu ampliada n'hi ha ${rAm}: $\\text{rang}(${Ap}) = ${rAm}$.`);
    if (!una) return g.passos;
  }

  /* El sistema: les files de l'última matriu, com a equacions. */
  g.files[FILA.sistema] = Mt.texSistema(B, {P: 'E'});
  g.afegeix(ccss ? 'Escriu les files de l\'última matriu com a equacions.'
    : 'Els dos rangs són iguals al nombre d\'incògnites, que és $3$. Per tant, el sistema té una sola solució. Per trobar-la, escriu les files de l\'última matriu com a equacions.');
  if (una) {
    const valors = Mt.passosSolucioUnica(g, {B, pivots, fila: FILA.calcul});
    g.files[FILA.solucio] = K('Sl', '(x,\\ y,\\ z)') + R('Sq', '=') + K('Sv', `\\left(${valors.map(F.texGran).join(',\\ ')}\\right)`);
    g.classes[FILA.solucio] = 'final';
    g.afegeix(`Resposta: la solució del sistema és $x = ${M.texNombre(valors[0])}$, $y = ${M.texNombre(valors[1])}$ i $z = ${M.texNombre(valors[2])}$.`);
    return g.passos;
  }
  /* Sense rangs: una equació impossible, o 0 = 0. */
  const quina = B.findIndex(f => zeroA(f) && (rA === rAm || !f[3].esZero()));
  g.files[FILA.sistema] = Mt.texSistema(B, {P: 'E', marca: i => (i === quina ? 'tria' : '')});
  const resposta = rA < rAm ? 'El sistema no té cap solució.' : 'El sistema té infinites solucions.';
  g.files[FILA.solucio] = F.filaText(F.frase('Rf', resposta));
  g.classes[FILA.solucio] = 'resposta-text';
  g.afegeix(rA < rAm ? `L'equació $0 = ${M.texNombre(B[quina][3])}$ és impossible. Per tant, el sistema no té cap solució.`
    : `L'equació $0 = 0$ sempre és certa: no dona cap condició. ${rA === 2 ? 'Queden dues equacions' : 'Queda una sola equació'} per a tres incògnites. Per tant, el sistema té infinites solucions.`);
  return g.passos;
}

arrel.Esglaonar = Object.freeze({
  titol: 'Esglaonar una matriu (Gauss)',
  categoria: 'algebra',
  files: FILES,
  pissarraCreix: true,
  pensa: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Tria una matriu',
  titolExemples: 'Matrius:',
  notaEditor: 'També pots escriure la teva matriu a l\'adreça, per files: esglaonar.html?A=1,1,1,6;2,-1,1,3;1,2,-1,2 '
    + '(3 files separades per «;», amb 4 nombres enters de −9 a 9 cadascuna).',
  editor: [],
  FILA, EXEMPLES,
  valida, llegeixAdreca, escriuAdreca, enunciat, resum,
  passos: v => fesPassos(v, false),
  // Des de la web de CCSS (el motor posa aquestes propietats en lloc de les de dalt).
  web: Object.freeze({
    ccss: Object.freeze({
      titolEditor: 'Tria un sistema',
      titolExemples: 'Sistemes:',
      notaEditor: 'També pots escriure el teu sistema a l\'adreça, una equació per fila: esglaonar.html?A=1,1,1,6;2,-1,1,3;1,2,-1,2 '
        + '(la fila «1,1,1,6» és x + y + z = 6), amb nombres enters de −9 a 9.',
      enunciat: v => `Resol aquest sistema pel mètode de Gauss: $${texSistemaNet(matriu(v))}$`,
      resum: v => `\\scriptsize ${texSistemaNet(matriu(v))}`,
      passos: v => fesPassos(v, true),
    }),
  }),
});

})(globalThis);
