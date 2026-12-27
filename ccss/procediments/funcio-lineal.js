/* ═══════════════════════════════════════════════════════════════════
   funcio-lineal.js — Procediment de CCSS: una funció lineal a partir d'un text
   ───────────────────────────────────────────────────────────────────
   Tres problemes inventats: la recta a partir de dues dades (taxi), dues tarifes que es comparen (gimnas) i el nombre de
   clients segons el preu (teatre). Guió escrit com a dades: vegeu guio-escrit.js. Adreça: funcio-lineal.html?p=taxi
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

const Gr = arrel.Grafiques;
const recta = (m, n) => [{n: 1, c: m}, {n: 0, c: n}];

const PROBLEMES = Object.freeze([
  {
    id: 'taxi', nom: 'Viatges en taxi',
    text: 'El preu d\'un viatge en taxi té una part fixa i una part que depèn dels quilòmetres. [a:Un viatge de 4 km costa 11 €], i [b:un de 10 km, 20 €]. '
      + '[o:Quina funció dona el preu segons els quilòmetres? Quants quilòmetres pots fer amb 35 €]?',
    demanen: 'Dues coses: la funció del preu i els quilòmetres que pots fer amb 35 €.',
    guio: [
      {f: 1, tex: '§$x$: quilòmetres del viatge\n$C(x)$: preu del viatge, en euros', text: 'Posa nom a les dues quantitats. El preu depèn dels quilòmetres. Per tant, $x$ són els quilòmetres.'},
      {f: 2, tex: 'C(x) = mx + n', text: 'Cada quilòmetre val sempre el mateix. Per tant, és una funció lineal: $m$ és el preu d\'un quilòmetre i $n$ és la part fixa.'},
      {f: 3, tex: 'C(4) = 11', frases: ['a'], text: 'Primera dada: per a $x = 4$, el preu és $11$.'},
      {f: 3, tex: ',\\quad C(10) = 20', frases: ['b'], text: 'Segona dada: per a $x = 10$, el preu és $20$.'},
      {f: 4, tex: 'm = \\dfrac{20 - 11}{10 - 4}', text: 'El pendent és el que puja el preu dividit pel que pugen els quilòmetres.'},
      {f: 4, tex: ' = \\dfrac{9}{6} = 1{,}5', text: 'Fan falta $6$ km més perquè el preu pugi $9$ €. Cada quilòmetre val 1,50 €.'},
      {f: 5, tex: '1{,}5 \\cdot 4 + n = 11', eq: true, text: 'Per trobar $n$, substitueix el primer viatge a la funció.'},
      {f: 5, tex: '\\ \\Rightarrow\\ 6 + n = 11\\ \\Rightarrow\\ n = 5', eq: true, text: 'Resol l\'equació. La part fixa són $5$ €.'},
      {f: 6, tex: 'C(x) = 1{,}5x + 5', text: 'Ja tens la funció.'},
      {f: 7, tex: '1{,}5x + 5 = 35', eq: true, text: 'Segona pregunta: ara saps el preu, $35$ €, i busques els quilòmetres.'},
      {f: 7, tex: '\\ \\Rightarrow\\ 1{,}5x = 30\\ \\Rightarrow\\ x = 20', eq: true, text: 'Passa el $5$ a l\'altre costat i divideix per $1{,}5$.'},
    ],
    resposta: 'El preu és C(x) = 1,5x + 5: 5 € fixos i 1,50 € per quilòmetre. Amb 35 € pots fer un viatge de 20 km.',
  },
  {
    id: 'gimnas', nom: 'Dues tarifes d\'un gimnàs',
    text: 'Un gimnàs té dues tarifes. [a:Amb la tarifa A, pagues 20 € al mes i 3 € per cada sessió]. [b:Amb la tarifa B, pagues 8 € per cada sessió, i res més]. '
      + '[o:A partir de quantes sessions al mes surt a compte la tarifa A]?',
    demanen: 'A partir de quantes sessions pagues menys amb la tarifa A.',
    guio: [
      {f: 1, tex: '§$x$: nombre de sessions al mes', text: 'El que pagues depèn del nombre de sessions. Per tant, $x$ és aquest nombre.'},
      {f: 2, tex: 'A(x) = 3x + 20', frases: ['a'], text: 'Escriu la tarifa A. Cada sessió val $3$ €: és el pendent. Els $20$ € els pagues sempre: és el terme independent.'},
      {f: 3, tex: 'B(x) = 8x', frases: ['b'], text: 'Escriu la tarifa B. No hi ha cap part fixa: si no vas cap dia al gimnàs, no pagues res.'},
      {f: 4, tex: '3x + 20 = 8x', eq: true, text: 'Busca on les dues tarifes costen el mateix: iguala les dues funcions.'},
      {f: 4, tex: '\\ \\Rightarrow\\ 20 = 5x\\ \\Rightarrow\\ x = 4', eq: true, text: 'Resol l\'equació. Amb $4$ sessions, les dues tarifes costen igual.'},
      {f: 5, tex: 'A(4) = 3 \\cdot 4 + 20 = 32,\\quad B(4) = 8 \\cdot 4 = 32', text: 'Amb $4$ sessions pagues $32$ € amb qualsevol de les dues. És el punt on es tallen les dues rectes.'},
      {f: 6, tex: Gr.grafica({corbes: [{termes: recta(3, 20), nom: 'A'}, {termes: recta(8, 0), nom: 'B'}], x: [-0.6, 8], marques: [4]}),
        text: 'Mira la gràfica. A l\'esquerra del $4$, la recta de la tarifa B va per sota. A la dreta, va per sota la de la tarifa A, perquè té menys pendent.'},
      {f: 7, tex: 'A(5) = 3 \\cdot 5 + 20 = 35,\\quad B(5) = 8 \\cdot 5 = 40', text: 'El nombre de sessions és un enter. Amb $5$ sessions ja pagues menys amb la tarifa A.'},
    ],
    resposta: 'La tarifa A surt a compte a partir de 5 sessions al mes. Amb 4 sessions, les dues costen el mateix, i amb menys, surt a compte la tarifa B.',
  },
  {
    id: 'teatre', nom: 'Preu i espectadors',
    text: '[a:Si l\'entrada d\'un teatre val 10 €, hi van 300 persones]. [b:Per cada euro que apuja el preu, hi van 20 persones menys]. '
      + '[o:Quina funció dona el nombre d\'espectadors segons el preu? A quin preu ja no hi aniria ningú]?',
    demanen: 'Dues coses: la funció del nombre d\'espectadors, i el preu que fa que valgui 0.',
    guio: [
      {f: 1, tex: '§$x$: preu de l\'entrada, en euros\n$N(x)$: nombre d\'espectadors', text: 'El nombre d\'espectadors depèn del preu. Per tant, $x$ és el preu.'},
      {f: 2, tex: 'N(x) = mx + n', text: 'Cada euro de més sempre fa perdre el mateix nombre d\'espectadors. Per tant, és una funció lineal.'},
      {f: 3, tex: 'm = -20', frases: ['b'], text: 'El pendent és el que canvia $N$ quan $x$ puja $1$ €. Com que hi van $20$ persones menys, és negatiu.'},
      {f: 4, tex: 'N(10) = 300', frases: ['a'], text: 'L\'altra dada: per a $x = 10$ hi van $300$ persones.'},
      {f: 5, tex: '-20 \\cdot 10 + n = 300', eq: true, text: 'Per trobar $n$, substitueix aquesta dada a la funció.'},
      {f: 5, tex: '\\ \\Rightarrow\\ -200 + n = 300\\ \\Rightarrow\\ n = 500', eq: true, text: 'Resol l\'equació.'},
      {f: 6, tex: 'N(x) = -20x + 500', text: 'Ja tens la funció. El $500$ és el nombre d\'espectadors si l\'entrada fos gratuïta.'},
      {f: 7, tex: '-20x + 500 = 0', eq: true, text: 'Segona pregunta: no hi va ningú si $N(x)$ val $0$.'},
      {f: 7, tex: '\\ \\Rightarrow\\ 500 = 20x\\ \\Rightarrow\\ x = 25', eq: true, text: 'Resol l\'equació.'},
    ],
    resposta: 'El nombre d\'espectadors és N(x) = −20x + 500. Si l\'entrada valgués 25 €, ja no hi aniria ningú.',
  },
]);

arrel.FuncioLineal = arrel.GuioEscrit.procediment({
  titol: 'Una funció lineal a partir d\'un text', categoria: 'analisi', files: 9, PROBLEMES,
  notaEditor: 'El pendent diu quant canvia la funció quan la x puja 1. El terme independent és el valor per a x = 0.',
});

})(globalThis);
