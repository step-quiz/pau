/* ═══════════════════════════════════════════════════════════════════
   tres-plans.js — Procediment: posició relativa de tres plans
   ───────────────────────────────────────────────────────────────────
   Sis problemes fixos, un per posició. Dels rangs de la matriu dels coeficients i de l'ampliada (per Gauss, com a
   esglaonar.js) i dels vectors normals (quins són proporcionals) surt la posició, amb un esquema.
   Adreça: tres-plans.html?p=prisma
     punt         rangs 3 i 3
     recta        2 i 2, cap parella de normals proporcionals
     coincidents  2 i 2, dos plans coincidents
     prisma       2 i 3, cap parella de normals proporcionals: es tallen dos a dos
     paralels     2 i 3, dos plans paral·lels
     tres-paralels 1 i 2
   Claus: E… el sistema, G… la cadena de Gauss, N1 N2 N3 els vectors normals, Rf la resposta.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const F = arrel.Formules;
const Dd = arrel.Dades;
const Mt = arrel.Matrius;
const M = arrel.Mates;
const {clau: K} = F;

const PROBLEMES = Object.freeze([
  {id: 'punt', nom: 'Primer cas', S: [[1, 1, 1, 6], [1, -1, 1, 2], [2, 1, -1, 1]],
    resposta: 'Els tres plans es tallen en un punt.'},
  {id: 'recta', nom: 'Segon cas', S: [[1, 1, 1, 3], [1, -1, 2, 2], [2, 0, 3, 5]],
    resposta: 'Els tres plans són diferents i es tallen en una recta.'},
  {id: 'prisma', nom: 'Tercer cas', S: [[1, 1, 1, 3], [1, -1, 2, 2], [2, 0, 3, 8]],
    resposta: 'Els plans es tallen dos a dos en tres rectes paral·leles, i no hi ha cap punt comú a tots tres.'},
  {id: 'paralels', nom: 'Quart cas', S: [[1, 1, -1, 1], [2, 2, -2, 5], [1, -1, 1, 0]],
    resposta: 'Els dos primers plans són paral·lels, i el tercer els talla en dues rectes paral·leles.'},
  {id: 'coincidents', nom: 'Cinquè cas', S: [[1, 1, -1, 1], [2, 2, -2, 2], [1, -1, 1, 0]],
    resposta: 'Els dos primers plans són coincidents, i el tercer els talla en una recta.'},
  {id: 'tres-paralels', nom: 'Sisè cas', S: [[1, -1, 2, 1], [2, -2, 4, 3], [-1, 1, -2, 2]],
    resposta: 'Els tres plans són paral·lels i diferents.'},
]);
const FIXOS = Dd.problemesFixos(PROBLEMES);

const FILA = Object.freeze({sistema: 0, gauss: 1, rangs: 2, normals: 3, esquema: 4, resposta: 5});
const FILES = 6;
const PLA = ['\\pi_1', '\\pi_2', '\\pi_3'];

/** Les parelles de files proporcionals (n: només els coeficients, 3 columnes; o tota l'equació, 4). */
function parelles(S, n) {
  return [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => {
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (S[i][a] * S[j][b] !== S[i][b] * S[j][a]) return false;
    return true;
  });
}

/* ── L'ESQUEMA ─────────────────────────────────────────────────────── */

const COLOR = ['#7c5cbf', '#b45309', '#0f766e'];
/** Un pla: el paral·lelogram de centre c i costats 2a i 2b; el rètol, a «lloc». */
const pla = (i, [cx, cy], [ax, ay], [bx, by]) => `<path d="M${cx - ax - bx} ${cy - ay - by}L${cx + ax - bx} ${cy + ay - by}L${cx + ax + bx} ${cy + ay + by}L${cx - ax + bx} ${cy - ay + by}Z" fill="${COLOR[i]}" fill-opacity="0.2" stroke="${COLOR[i]}" stroke-width="1.4"/>`;
const retol = (i, x, y, text = `π<tspan class="sub" dy="4">${i + 1}</tspan>`) => `<text x="${x}" y="${y}" style="fill:${COLOR[i]}">${text}</text>`;
const comuna = (x, y, [bx, by], gruix = 3) => `<line x1="${x - bx}" y1="${y - by}" x2="${x + bx}" y2="${y + by}" stroke="#0f172a" stroke-width="${gruix}"/>`;
const E = [48, -26];
const ESQUEMES = {
  punt: () => pla(2, [170, 108], [98, 0], [34, -26]) + pla(0, [170, 108], [70, 20], [0, -72]) + pla(1, [170, 108], [70, -20], [0, -72]) + '<circle cx="170" cy="108" r="5" fill="#0f172a"/>'
    + retol(0, 82, 30) + retol(1, 244, 30) + retol(2, 296, 104),
  recta: () => pla(0, [165, 108], [78, 10], E) + pla(1, [165, 108], [34, -62], E) + pla(2, [165, 108], [-40, -58], E) + comuna(165, 108, E)
    + retol(0, 288, 92) + retol(1, 250, 22) + retol(2, 58, 74),
  prisma: () => pla(0, [160, 138], [92, 0], E) + pla(1, [137, 101], [46, -74], E) + pla(2, [183, 101], [-46, -74], E)
    + comuna(114, 138, E, 2.2) + comuna(206, 138, E, 2.2) + comuna(160, 64, E, 2.2) + retol(0, 304, 116) + retol(1, 236, 14) + retol(2, 72, 40),
  paralels: () => pla(0, [160, 70], [82, 0], E) + pla(1, [160, 142], [82, 0], E) + pla(2, [160, 106], [30, -72], E) + comuna(175, 70, E, 2.2) + comuna(145, 142, E, 2.2)
    + retol(0, 294, 46) + retol(1, 294, 118) + retol(2, 244, 14),
  coincidents: () => pla(0, [160, 106], [88, 0], E) + pla(1, [160, 109], [88, 0], E) + pla(2, [160, 106], [30, -66], E) + comuna(160, 106, E)
    + retol(0, 300, 78) + '<text x="318" y="78">=</text>' + retol(1, 331, 78) + retol(2, 244, 18),
  'tres-paralels': () => [0, 1, 2].map(i => pla(i, [160, 48 + 56 * i], [82, 0], E) + retol(i, 294, 24 + 56 * i)).join(''),
};
const esquema = id => `<svg viewBox="0 0 355 205" xmlns="http://www.w3.org/2000/svg" role="img">${ESQUEMES[id]()}</svg>`;

/* ── PASSOS ────────────────────────────────────────────────────────── */

function passos(v) {
  const p = FIXOS.perId(v.p), S = p.S.map(f => f.map(M.Fraccio.de)), g = F.guio(FILES);
  const Ap = Mt.AMPLIADA, r = Mt.rangN(S.map(f => f.slice(0, 3))), rA = Mt.rangN(S);
  const {passos: gauss} = Mt.passosGauss(S);
  g.files[FILA.sistema] = Mt.texSistema(S);
  g.afegeix('Els punts comuns als tres plans són les solucions del sistema format per les tres equacions. Cada equació és un pla: $\\pi_1$, $\\pi_2$ i $\\pi_3$.');
  const cadena = fins => { g.files[FILA.gauss] = Mt.texCadenaGauss(S, gauss, {fins}); };
  cadena(0);
  g.afegeix(`Escriu la matriu ampliada $${Ap}$, i esglaona-la pel mètode de Gauss.`);
  gauss.forEach((pas, t) => { cadena(t + 1); g.afegeix(pas.text); });
  g.files[FILA.rangs] = K('Ra', `\\text{rang } A = ${r}`) + ',\\quad ' + K('Rb', `\\text{rang } ${Ap} = ${rA}`);
  g.afegeix('Els rangs: compta les files que no són tot zeros. Per a la matriu $A$, no miris l\'última columna. '
    + (r === 3 ? 'Són iguals, i també ho són al nombre d\'incògnites, $3$: el sistema té una sola solució.'
      : r === rA ? 'Són iguals, però més petits que $3$: el sistema té infinites solucions.' : 'Són diferents: el sistema no té solució, i no hi ha cap punt comú als tres plans.'));

  if (r < 3) {
    const pr = parelles(p.S, 3), iguals_ = parelles(p.S, 4), marcats = new Set(pr.flat());
    g.files[FILA.normals] = [0, 1, 2].map(i => K(`N${i + 1}`, `\\vec{n}_${i + 1} = (${p.S[i].slice(0, 3).map(x => M.texNombre(M.Fraccio.de(x))).join(',\\ ')})`, marcats.has(i) ? 'tria' : '')).join(',\\quad ');
    g.afegeix('Encara hi ha més d\'una posició possible. Per decidir, mira els vectors normals: són els coeficients de $x$, $y$ i $z$. Si dos són proporcionals, els plans són paral·lels o coincidents. '
      + (!pr.length ? 'Aquí no n\'hi ha cap parella.' : pr.length === 3 ? 'Aquí ho són tots tres.' : `Aquí ho són $\\vec{n}_1$ i $\\vec{n}_2$.`));
    if (pr.length) {
      g.files[FILA.normals] = g.files[FILA.normals].replace(/,marca=tria/g, '');
      const [i, j] = pr[0], k = p.S[j].slice(0, 3).map((x, c) => [x, p.S[i][c]]).find(([, y]) => y);
      const factor = k[0] / k[1];
      const linia = pr.length === 3 ? `2 \\cdot 1 \\ne 3,\\quad -1 \\cdot 1 \\ne 2` : `${factor} \\cdot ${p.S[i][3]} ${iguals_.length ? '=' : '\\ne'} ${p.S[j][3]}`;
      g.files[FILA.normals] += `\\qquad ${K('Nt', linia)}`;
      g.afegeix(pr.length === 3 ? 'Mira també els termes independents. El vector $\\vec{n}_2$ és $2$ vegades $\\vec{n}_1$, i $\\vec{n}_3$ és $-1$ vegada $\\vec{n}_1$, però els termes independents no ho compleixen. Per tant, són paral·lels i diferents.'
        : `Mira també els termes independents: $${p.S[i][3]}$ i $${p.S[j][3]}$. El vector $\\vec{n}_2$ és $${factor}$ vegades $\\vec{n}_1$. ` + (iguals_.length
          ? 'El terme independent també. Per tant, són coincidents: les dues equacions són del mateix pla.' : 'El terme independent, no. Per tant, són paral·lels i diferents.'));
    }
  }
  g.files[FILA.esquema] = esquema(p.id);
  g.afegeix({punt: 'La solució del sistema és un punt: l\'únic que és dels tres plans alhora.',
    recta: 'Cada parella de plans es talla en una recta. Com que hi ha infinits punts comuns, la recta és la mateixa per a totes tres parelles.',
    prisma: 'Cada parella de plans es talla en una recta. Com que no hi ha cap punt comú als tres plans, són tres rectes diferents, i són paral·leles.',
    paralels: 'El tercer plans no és paral·lel als altres dos. Per tant, talla cadascun en una recta.'.replace('tercer plans', 'tercer pla'),
    coincidents: 'El tercer pla no és paral·lel als altres dos. Per tant, els talla en una recta: són els infinits punts comuns.',
    'tres-paralels': 'Cap parella de plans té punts comuns.'}[p.id]);
  g.files[FILA.resposta] = F.filaText(F.frase('Rf', p.resposta));
  g.classes[FILA.resposta] = 'final';
  g.afegeix('Respon amb una frase: digues la posició dels tres plans.');
  return g.passos;
}

const texSistemaNet = v => Mt.texSistema(FIXOS.perId(v.p).S.map(f => f.map(M.Fraccio.de))).replace(/\\htmlData\{[^}]*\}/g, '');
arrel.TresPlans = Object.freeze({
  titol: 'Posició relativa de tres plans', categoria: 'geometria', files: FILES, pissarraCreix: true,
  perDefecte: FIXOS.perDefecte, exemples: FIXOS.exemples, titolEditor: 'Tria un problema', titolExemples: 'Problemes:',
  notaEditor: 'Primer, els rangs: diuen quants punts comuns hi ha. Després, si cal, els vectors normals: diuen si hi ha plans paral·lels o coincidents.',
  editor: [], problemes: PROBLEMES, FILA, parelles,
  valida: FIXOS.valida, llegeixAdreca: FIXOS.llegeixAdreca, escriuAdreca: FIXOS.escriuAdreca,
  enunciat: v => `Estudia la posició relativa dels tres plans $${texSistemaNet(v)}$.`,
  resum: v => `\\scriptsize ${texSistemaNet(v)}`, nomExemple: FIXOS.nomExemple, passos,
});

})(globalThis);
