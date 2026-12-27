/* ═══════════════════════════════════════════════════════════════════
   sistema-sci.js — Procediment: resoldre un sistema (3 equacions, 3
   incògnites) que és compatible indeterminat, pel mètode de Gauss
   ───────────────────────────────────────────────────────────────────
   Dades: els coeficients i el terme independent de cada equació, per
   files, triats entre els exemples o escrits a l'adreça:
       sistema-sci.html?S=1,1,1,2;1,-1,2,1;2,0,3,3
   (la fila «1,1,1,2» és x + y + z = 2). Només sistemes amb infinites
   solucions que depenen d'un sol paràmetre (a les PAU, mai de dos).
   Mètode (el del David: «Resol» → esglaonar; mai Cramer, i aquí tampoc
   rangs ni Rouché, que són per a «Discuteix»):
     1. la matriu ampliada A′, esglaonada per Gauss (pivots, Fᵢ → a·Fᵢ − b·Fⱼ,
        cada matriu nova amb les operacions al costat);
     2. l'última fila és tota de zeros: 0 = 0, sempre cert. Queden dues
        equacions per a tres incògnites: sistema compatible indeterminat;
     3. s'allibera la incògnita sense pivot (z = t, com a les pistes) i se
        substitueix cap amunt: cada incògnita en funció de t, amb una cadena
        «−2y + t = −1 ⇒ −2y = −1 − t ⇒ y = (1 + t)/2» que es queda escrita;
     4. el conjunt de solucions, (x, y, z) = (f₁(t), f₂(t), t), i escrit
        com l'equació vectorial d'una recta, P + t·v.
   La pissarra s'escriu de dalt a baix i no s'hi esborra res.
   Totes les línies que es veuen són certes: ho comprova proves/comprova.js.
   Claus: Q<i> les equacions; Gn, Gq, G<t>a<i><j> les matrius de Gauss;
   E<i> el sistema esglaonat; C<n><k> els càlculs; V<j> els valors; S…, L…
   les solucions i la recta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const M = arrel.Mates;
const F = arrel.Formules;
const Mt = arrel.Matrius;
const {clau: K, rel: R} = F;
const [ZERO, UN] = [M.Fraccio.de(0), M.Fraccio.de(1)];

/** Files de la pissarra. */
const FILA = Object.freeze({sistema: 0, gauss: 1, esglaonat: 2, calcul: 3, solucio: 4, recta: 5});
const FILES = 6;

const EXEMPLES = Object.freeze([
  '1,1,1,2;1,-1,2,1;2,0,3,3',        // la 3a és la suma de les altres; solucions amb fraccions
  '1,1,0,1;0,1,1,2;1,2,1,3',         // menor 1: solucions enteres
  '2,-1,1,1;1,1,-1,2;3,0,0,3',       // x no depèn de t
  '1,2,1,2;2,4,3,5;3,6,4,7',         // el menor de x i y val 0: el paràmetre és y
  '1,1,1,3;2,2,2,6;1,-1,0,1',        // les dues primeres són proporcionals: es treu la 2a
  '1,1,-1,0;2,-1,1,0;1,-2,2,0',      // homogeni
].map(S => Object.freeze({S})));
const PER_DEFECTE = EXEMPLES[0];

/** El sistema dels valors: S (3 files [a, b, c, d], Fraccio). */
const sistema = v => Mt.nombres(Mt.llegeixMatriu(v.S, 3, 4).A);

function valida(v) {
  let S;
  try {
    const {X} = Mt.llegeixMatriu(v.S, 3, 4);
    if (X) return `Aquí el sistema és de nombres: no hi pot haver cap paràmetre (${X}).`;
    S = sistema(v);
  } catch (e) {
    if (e instanceof M.ErrorLectura) return e.message.replace('La matriu', 'El sistema').replace('elements', 'nombres (els tres coeficients i el terme independent)');
    throw e;
  }
  const rA = Mt.rangN(S.map(f => f.slice(0, 3))), rAm = Mt.rangN(S);
  if (rA === 3) return 'Aquest sistema és compatible determinat (|A| ≠ 0): té una sola solució. Tria un sistema amb infinites solucions.';
  if (rA < rAm) return 'Aquest sistema és incompatible (rang A < rang A′): no té solució. Tria un sistema amb infinites solucions.';
  if (rA < 2) return 'Les solucions d\'aquest sistema depenen de dos paràmetres (rang 1): a les PAU no surt. Tria un sistema de rang 2.';
  return null;
}

function llegeixAdreca(a) {
  if (a.S === undefined) return {valors: Object.assign({}, PER_DEFECTE)};
  try {
    const {A, X} = Mt.llegeixMatriu(a.S, 3, 4);
    const v = {S: Mt.textMatriu(A, X)};
    const error = valida(v);
    return error ? {error: `L'adreça no es pot fer servir. ${error}`} : {valors: v};
  } catch (e) {
    if (e instanceof M.ErrorLectura) return {error: `No entenc el sistema de l'adreça: ${e.message}`};
    throw e;
  }
}
const escriuAdreca = v => ({S: v.S});
const texSistemaNet = S => Mt.texSistema(S).replace(/\\htmlData\{[^}]*\}/g, '');
const enunciat = v => `Resol el sistema $${texSistemaNet(sistema(v))}$ i expressa'n el conjunt de solucions.`;
const resum = v => `\\scriptsize ${texSistemaNet(sistema(v))}`;

function passos(v) {
  const S = sistema(v);
  const g = F.guio(FILES);
  const nom = Mt.INCOGNITES, L = Mt.PARAMETRE, Ap = Mt.AMPLIADA;
  const {passos: gauss, B, pivots} = Mt.passosGauss(S);

  g.files[FILA.sistema] = Mt.texSistema(S);
  g.afegeix('Un sistema de 3 equacions amb 3 incògnites. Per resoldre\'l, esglaona la matriu ampliada pel mètode de Gauss.');

  /* 1. Gauss: cada matriu nova, a sota, amb les operacions al costat de les files que canvien. */
  const cadena = (fins, marca) => { g.files[FILA.gauss] = Mt.texCadenaGauss(S, gauss, {fins, marca}); };
  cadena(0);
  g.afegeix(`La matriu ampliada $${Ap}$ és aquesta.`);
  gauss.forEach((pas, t) => { cadena(t + 1); g.afegeix(pas.text); });

  /* 2. L'última fila: 0 = 0. Sistema compatible indeterminat. */
  cadena(gauss.length, i => (i === 2 ? 'tria' : ''));
  g.files[FILA.esglaonat] = Mt.texSistema(B, {P: 'E', marca: i => (i === 2 ? 'tria' : '')});
  g.afegeix(`La matriu $${Ap}$ ja està esglaonada. Escriu les seves files com a equacions: veuràs que l'última fila és tota de zeros, o sigui que la seva equació és $0 = 0$, que sempre és cert. `
    + 'Queden només dues equacions per a tres incògnites: és un sistema compatible indeterminat (té infinites solucions).');
  cadena(gauss.length);
  g.files[FILA.esglaonat] = Mt.texSistema(B.slice(0, 2), {P: 'E'});
  g.afegeix('L\'equació $0 = 0$ no aporta cap condició, per tant: treu-la.');

  /* 3. S'allibera la incògnita sense pivot, i se substitueix cap amunt: una cadena d'implicacions per a cada incògnita, i no s'esborra res. */
  const f = [0, 1, 2].find(j => !pivots.some(q => q.columna === j));
  // Cada valor trobat, requadrat (David: «quan ja has trobat els valors, els has de requadrar»).
  const caixa = (j, t) => K(`V${j}`, `\\boxed{${t}}`);
  const linies = [caixa(f, `${nom[f]} = ${L}`)];
  const pinta = peces => { g.files[FILA.calcul] = F.liniesSeparades(linies.concat(Mt.liniesImplicacio(peces)), 0.5); };
  pinta([]);
  g.afegeix(`Allibera la incògnita $${nom[f]}$. Pot valer qualsevol nombre: anomena'l $${L}$, és a dir, $${nom[f]} = ${L}$.`);

  const solucio = {[f]: `${nom[f]} = ${L}`}, valor = {[f]: [ZERO, UN]};
  const files = Mt.resolEnrere(B, pivots, {lliure: f, L});
  files.forEach((r, n) => {
    const v_ = nom[r.j], ambL = r.altres.includes(f);
    const ja = r.altres.filter(j => j !== f).map(j => `$${solucio[j]}$`), substitucions = ja.length + (ambL ? 1 : 0);
    // [TeX, text] de cada tros de la cadena; els que es veurien iguals que l'anterior no s'escriuen.
    const trossos = [];
    const tros = (tex, text) => { if (!trossos.length || trossos[trossos.length - 1][0] !== tex) trossos.push([tex, text]); };
    if (r.altres.length) {
      const substitueix = `substitueix-hi ${ja.concat(ambL ? [`$${nom[f]} = ${L}$`] : []).join(' i ')}`;
      tros(r.equacio, r.fila === 1 && substitucions === 1 ? `Ara aïlla la $${v_}$ en funció de $${L}$.`
        : r.fila === 0 && substitucions > 1 ? `Aïlla finalment la $${v_}$, de la primera equació: ${substitueix}.`
          : r.fila === 0 ? `Ara has d'aïllar $${v_}$, de la primera equació: ${substitueix}.`
            : `Ara $${v_}$, de la segona equació: ${substitueix}.`);
      tros(r.aillada, `Deixa sol el terme amb $${v_}$: els altres passen a l'altre costat, canviats de signe.`);
      tros(r.operada, 'Opera el costat de la dreta.');
    } else {
      tros(r.equacio, `La incògnita $${v_}$ ja estava aïllada, en el fons.`);
    }
    tros(r.solucio, r.a.igual(-1) ? 'Canvia el signe dels dos costats.' : `Divideix per $${M.texNombre(r.a)}$.`
      + (r.a.signe() < 0 && /^\w = \\dfrac/.test(r.solucio) ? ' Fixa\'t que la fracció es pot escriure tal com veus, amb un canvi de signes al numerador i al denominador.' : ''));
    trossos.forEach(([, text], k) => {
      const peces = trossos.slice(0, k + 1).map(([tex], q) => (q === trossos.length - 1 ? caixa(r.j, tex) : K(`C${n}${q}`, tex)));
      pinta(peces);
      const acaba = k === trossos.length - 1 && n === files.length - 1 ? ` Ja tens les incògnites en funció del paràmetre $${L}$.` : '';
      g.afegeix(text + acaba);
      if (k === trossos.length - 1) linies.push(...Mt.liniesImplicacio(peces));
    });
    solucio[r.j] = r.solucio;
    valor[r.j] = r.valor;
  });

  /* 4. El conjunt de solucions, i l'equació vectorial d'una recta. */
  const de = fn => [0, 1, 2].map(j => fn(valor[j])).join(',\\ ');
  g.files[FILA.solucio] = K('Sl', '(x,\\ y,\\ z)') + R('Sq', '=') + K('Sv', `\\left(${de(p => Mt.texLinealQ(p, L))}\\right)`) + ',\\quad ' + K('Sp', `${L} \\in \\mathbb{R}`);
  g.classes[FILA.solucio] = 'final';
  g.afegeix(`Resposta: les solucions $(x,\\ y,\\ z)$ depenen del paràmetre $${L}$. Cada valor de $${L}$ dona una solució diferent. Per això n'hi ha infinites.`);
  g.files[FILA.recta] = K('Ll', '(x,\\ y,\\ z)') + R('Lq', '=') + K('Lp', `\\left(${de(p => F.texGran(p[0]))}\\right)`) + ' + ' + K('Lv', `${L} \\left(${de(p => F.texGran(p[1]))}\\right)`);
  g.classes[FILA.recta] = 'final';
  g.afegeix('També pots expressar la solució d\'aquesta altra forma:');
  return g.passos;
}

arrel.SistemaSCI = Object.freeze({
  titol: 'Sistema compatible indeterminat',
  categoria: 'algebra',
  files: FILES,
  pissarraCreix: true,
  perDefecte: PER_DEFECTE,
  exemples: EXEMPLES,
  titolEditor: 'Tria un sistema',
  titolExemples: 'Sistemes:',
  notaEditor: 'També pots escriure el teu sistema a l\'adreça, una equació per fila: sistema-sci.html?S=1,1,1,2;1,-1,2,1;2,0,3,3 '
    + '(la fila «1,1,1,2» és x + y + z = 2). Ha de tenir rang(A) = rang(A′) = 2.',
  editor: [],
  FILA, EXEMPLES,
  valida, llegeixAdreca, escriuAdreca, enunciat, resum, passos,
});

})(globalThis);
