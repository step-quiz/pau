/* ═══════════════════════════════════════════════════════════════════
   guio-escrit.js — Peça comuna: problemes de text amb el guió escrit com a dades
   ───────────────────────────────────────────────────────────────────
   Un problema és {id, nom, text, guio, resposta}. «text» porta les frases marcables ([o:…] la pregunta, i les dades: [a:…]).
   Cada pas del guió és {f, tex | mes, text, frases}:
     f       la fila de la pissarra (la 0 és l'enunciat; l'última, la resposta)
     tex     el primer tros de la fila; «mes», un tros més, a la dreta: no s'esborra res. Pot ser una llista, si toca més d'una fila:
             files: [[f, tros], …]. Una fila que comença amb «§» és text, i amb «<svg», un dibuix (els dos se substitueixen sencers)
     frases  les frases de l'enunciat que es pinten en aquest pas
     eq      (per a les proves) la línia no és una identitat: només és certa per a la solució
   Claus: r<fila>p<tros>; Rf la resposta. Global: GuioEscrit.
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const F = arrel.Formules;
const Dd = arrel.Dades;

function passos(p, nFiles) {
  const g = F.guio(nFiles), trossos = Array.from({length: nFiles}, () => []);
  const {pinta, llegeix} = F.lectura(g, 0, p.text, {o: 'objectiu'});
  llegeix([], 'Llegeix l\'enunciat sencer. Després, busca què et demanen.');
  llegeix(['o'], `Què et demanen? ${p.demanen}`);
  for (const pas of p.guio) {
    if (pas.frases) pinta(pas.frases, 'condicio');
    for (const [f, tros] of pas.files || [[pas.f, pas.tex]]) {
      if (/^(§|<svg)/.test(tros)) { g.files[f] = tros.startsWith('§') ? F.filaText(tros.slice(1)) : tros; continue; }
      trossos[f].push(F.clau(`r${f}p${trossos[f].length}`, tros));
      g.files[f] = F.enLinies(trossos[f][0], trossos[f].slice(1), {ample: 720, espai: '8pt'});
    }
    g.afegeix(pas.text);
  }
  g.files[nFiles - 1] = F.filaText(F.frase('Rf', p.resposta));
  g.classes[nFiles - 1] = 'resposta-text';
  g.afegeix(`Respon la pregunta amb una frase${/\. [A-ZÀ-Ú]/.test(p.resposta) ? ' per a cada cosa que demanen' : ''}.`);
  return g.passos;
}

/** Un procediment sencer fet de problemes d'aquests. «dades»: titol, categoria, files, notaEditor, PROBLEMES. */
function procediment({titol, categoria, files, notaEditor, PROBLEMES, passosDe = p => passos(p, files)}) {
  const X = Dd.problemesFixos(PROBLEMES);
  return Object.freeze({titol, categoria, files, notaEditor, PROBLEMES, pissarraCreix: true, titolEditor: 'Tria un problema', editor: [],
    perDefecte: X.perDefecte, exemples: X.exemples, valida: X.valida, llegeixAdreca: X.llegeixAdreca, escriuAdreca: X.escriuAdreca,
    enunciat: X.enunciat, resum: X.resum, nomExemple: X.nomExemple, passos: v => passosDe(X.perId(v.p))});
}

arrel.GuioEscrit = Object.freeze({passos, procediment});

})(globalThis);
