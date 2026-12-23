/* ═══════════════════════════════════════════════════════════════════
   exercicis.js — Les dades de la web de Matemàtiques: categories,
   exercicis i procediments DEMO
   ───────────────────────────────────────────────────────────────────
   És l'única font de la llista d'exercicis: els recomptes i els anys de
   les targetes se'n calculen sols. Cada exercici <id> ha de tenir tres PDF
   a data/ (-e, -p i -s) i la font de la pista a pistes/src/<id>.tex; ho
   comprova comu/proves/comprova-web.js.

   id = <categoria>-<any><convocatòria>-q<número>[opció]
     categoria     alg · geo · ana · pro
     convocatòria  j juny · j2 juny, sèrie 5 · i incidències · s setembre
   Els optatius, els vídeos i les etiquetes del buscador són a config.js.
   L'aplicació és comu/repas.js, la mateixa que fa servir la web de CCSS.
   ═══════════════════════════════════════════════════════════════════ */

const CATEGORIES = {
  algebra:      {nom: 'Àlgebra',                 color: '#b33c3c', temes: 'Matrius, sistemes lineals amb paràmetre'},
  geometria:    {nom: 'Geometria afí i mètrica', color: '#0f766e', temes: 'Rectes i plans, distàncies, perpendiculars'},
  analisi:      {nom: 'Anàlisi / Càlcul',        color: '#7c5cbf', temes: 'Funcions, Bolzano, tangents, integrals, optimització'},
  probabilitat: {nom: 'Probabilitat',            color: '#9a5b16', temes: 'Probabilitat total, Bayes, binomial B(n,p)'},
};

const EXERS = {
  algebra: [
    {id:'alg-23j-q2',   any:'2023', conv:'Juny',        ref:'q2',   titol:'Producte de matrius A·B i propietat idempotent'},
    {id:'alg-23j-q4',   any:'2023', conv:'Juny',        ref:'q4',   titol:'Sistema lineal amb paràmetre λ'},
    {id:'alg-23j2-q2',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q2', titol:'Sistema lineal amb paràmetre k'},
    {id:'alg-23j2-q5',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q5', titol:'Família de matrius 2×2 amb a, b ∈ ℝ'},
    {id:'alg-23s-q1',   any:'2023', conv:'Setembre',    ref:'q1',   titol:'Matriu inversa via (A−2I)²=3I'},
    {id:'alg-23s-q3',   any:'2023', conv:'Setembre',    ref:'q3',   titol:'Sistema lineal amb paràmetre m'},
    {id:'alg-24i-q2',   any:'2024', conv:'Juny (inc.)', ref:'q2',   titol:'Matriu invertible i equació matricial PX+Q=2R'},
    {id:'alg-24j-q2',   any:'2024', conv:'Juny',        ref:'q2',   titol:'Sistema lineal amb paràmetre k'},
    {id:'alg-24s-q2',   any:'2024', conv:'Setembre',    ref:'q2',   titol:'Sistema lineal amb paràmetre m'},
    {id:'alg-25i-q2',   any:'2025', conv:'Juny (inc.)', ref:'q2',   titol:'Sistema amb plans π₁,π₂,π₃ (paràmetre a)'},
    {id:'alg-25i-q4b',  any:'2025', conv:'Juny (inc.)', ref:'q4b',  titol:'Matrius que commuten; invertibilitat; A⁻¹=A'},
    {id:'alg-25j-q2',   any:'2025', conv:'Juny',        ref:'q2',   titol:'Sistema lineal amb paràmetre p'},
    {id:'alg-25s-q2',   any:'2025', conv:'Setembre',    ref:'q2',   titol:'Sistema lineal amb paràmetre m'},
    {id:'alg-26j-q2',   any:'2026', conv:'Juny',        ref:'q2',   titol:'Sistema de tres plans amb paràmetre m'},
    {id:'alg-26j2-q2',  any:'2026', conv:'Juny (Sèrie 5)', ref:'q2', titol:'Matrius M, N: invertibilitat de MN i NM'},
    {id:'alg-26s-q2',   any:'2026', conv:'Setembre',    ref:'q2',   titol:'Sistema lineal amb paràmetre k: solució que no depèn de k'},
  ],

  geometria: [
    {id:'geo-23j-q6',   any:'2023', conv:'Juny',        ref:'q6',   titol:'Plans perpendiculars i punt més proper a una recta'},
    {id:'geo-23j2-q3',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q3', titol:'Posició relativa de rectes a l’espai segons m i distància'},
    {id:'geo-23s-q5',   any:'2023', conv:'Setembre',    ref:'q5',   titol:'Perpendicular comuna de dues rectes i distància'},
    {id:'geo-24i-q6',   any:'2024', conv:'Juny (inc.)', ref:'q6',   titol:'Posició relativa de rectes i perpendicular comuna'},
    {id:'geo-24j-q6',   any:'2024', conv:'Juny',        ref:'q6',   titol:'Pla mediador i triangle isòsceles'},
    {id:'geo-24s-q6',   any:'2024', conv:'Setembre',    ref:'q6',   titol:'Recta perpendicular a un pla i plans paral·lels'},
    {id:'geo-25j-q4b',  any:'2025', conv:'Juny',        ref:'q4b',  titol:'Pla perpendicular a x+y=0 i recta mediadora'},
    {id:'geo-25s-q4b',  any:'2025', conv:'Setembre',    ref:'q4b',  titol:'Plans paral·lels a 2x−y+z=5 i distàncies'},
    {id:'geo-26j-q4b',  any:'2026', conv:'Juny',        ref:'q4b',  titol:'Pla PQR, àrea del triangle i tetraedre de volum 1'},
    {id:'geo-26j2-q4b', any:'2026', conv:'Juny (Sèrie 5)', ref:'q4b', titol:'Braç robòtic: distància, pla i punt de xoc'},
    {id:'geo-26s-q4b',  any:'2026', conv:'Setembre',    ref:'q4b',  titol:'Capsa en 3D: quart vèrtex, alçària i projecció sobre un pla'},
  ],

  analisi: [
    {id:'ana-23j-q1',   any:'2023', conv:'Juny',        ref:'q1',   titol:'Polinomi cúbic determinat per condicions sobre f, f\', f\'\''},
    {id:'ana-23j-q3',   any:'2023', conv:'Juny',        ref:'q3',   titol:'Funció f\'(x) per trams i recta tangent a f\''},
    {id:'ana-23j-q5',   any:'2023', conv:'Juny',        ref:'q5',   titol:'Optimització: jardí rectangular adossat a un mur'},
    {id:'ana-23j2-q1',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q1', titol:'Àrea de la regió delimitada per f(x)=−x²+x+6 i g(x)=−9x+3x²'},
    {id:'ana-23j2-q4',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q4', titol:'Optimització: torre de comunicacions i cost del cablejat'},
    {id:'ana-23j2-q6',  any:'2023', conv:'Juny (Sèrie 5)', ref:'q6', titol:'Funció racional: paràmetres a, b per extrem relatiu'},
    {id:'ana-23s-q2',   any:'2023', conv:'Setembre',    ref:'q2',   titol:'f(x)=1/x: tangent i triangle d’àrea constant'},
    {id:'ana-23s-q4',   any:'2023', conv:'Setembre',    ref:'q4',   titol:'Bolzano i àrea entre f(x) i h(x)'},
    {id:'ana-23s-q6',   any:'2023', conv:'Setembre',    ref:'q6',   titol:'Optimització: trapezi isòsceles d’àrea màxima'},
    {id:'ana-24i-q1',   any:'2024', conv:'Juny (inc.)', ref:'q1',   titol:'f(x)=−2+10(x−1)·ln(x): Bolzano, monotonia, límits'},
    {id:'ana-24i-q3',   any:'2024', conv:'Juny (inc.)', ref:'q3',   titol:'Paràboles f_a: tangent i àrea entre corbes'},
    {id:'ana-24i-q5',   any:'2024', conv:'Juny (inc.)', ref:'q5',   titol:'Optimització: decorat rectangle + semicercles'},
    {id:'ana-24j-q1',   any:'2024', conv:'Juny',        ref:'q1',   titol:'f(x)=2·ln(x)/x: extrems, asímptotes, tangent'},
    {id:'ana-24j-q3',   any:'2024', conv:'Juny',        ref:'q3',   titol:'Àrea d’un terreny: cúbica i recta PR'},
    {id:'ana-24j-q5',   any:'2024', conv:'Juny',        ref:'q5',   titol:'Optimització: cobert de fusta adossat a una paret'},
    {id:'ana-24s-q1',   any:'2024', conv:'Setembre',    ref:'q1',   titol:'f(x)=3x¹³+5x³+2: Bolzano i monotonia'},
    {id:'ana-24s-q3',   any:'2024', conv:'Setembre',    ref:'q3',   titol:'Àrees del logotip: cúbica i paràbola'},
    {id:'ana-24s-q5',   any:'2024', conv:'Setembre',    ref:'q5',   titol:'Rectangle inscrit en y=e^(−2x): àrea màxima i tangent'},
    {id:'ana-25i-q1',   any:'2025', conv:'Juny (inc.)', ref:'q1',   titol:'f(x)=√(1+x³): domini, derivada, tangent'},
    {id:'ana-25i-q4a',  any:'2025', conv:'Juny (inc.)', ref:'q4a',  titol:'Optimització: ampolla cilindre + mitja esfera'},
    {id:'ana-25j-q1',   any:'2025', conv:'Juny',        ref:'q1',   titol:'f(x)=(x²−2x)/(x−1): asímptotes, tangents, pendent'},
    {id:'ana-25j-q4a',  any:'2025', conv:'Juny',        ref:'q4a',  titol:'Vela semiparabòlica: cost del material'},
    {id:'ana-25s-q1',   any:'2025', conv:'Setembre',    ref:'q1',   titol:'Optimització: terreny triangular A(m) mínim'},
    {id:'ana-25s-q3c',  any:'2025', conv:'Setembre',    ref:'q3c',  titol:'Trobar a, b, c de f(x)=ax³+bx²+cx per condicions'},
    {id:'ana-25s-q4a',  any:'2025', conv:'Setembre',    ref:'q4a',  titol:'Vitrall Sagrada Família: sin(x/4) i cos(x/4)'},
    {id:'ana-26j-q1',   any:'2026', conv:'Juny',        ref:'q1',   titol:'Funció a trossos amb exponencial i paràbola: continuïtat i àrea'},
    {id:'ana-26j-q4a',  any:'2026', conv:'Juny',        ref:'q4a',  titol:'Optimització: barana circular i quadrada de 10 m'},
    {id:'ana-26j2-q1',  any:'2026', conv:'Juny (Sèrie 5)', ref:'q1', titol:'Paràbola i hipèrbola: punts de tall i àrea entre corbes'},
    {id:'ana-26j2-q4a', any:'2026', conv:'Juny (Sèrie 5)', ref:'q4a', titol:'f(x) a partir de la gràfica de f\'(x): tangent, extrems, àrea'},
    {id:'ana-26s-q1',   any:'2026', conv:'Setembre',    ref:'q1',   titol:'f(x)=5x/(x²+1): monotonia, asímptotes i recta normal'},
    {id:'ana-26s-q4a',  any:'2026', conv:'Setembre',    ref:'q4a',  titol:'Optimització: capsa de cartró de volum màxim'},
  ],

  probabilitat: [
    {id:'pro-24i-q4',   any:'2024', conv:'Juny (inc.)', ref:'q4',   titol:'La Rut i els problemes: prob. total, Bayes, binomial'},
    {id:'pro-24j-q4',   any:'2024', conv:'Juny',        ref:'q4',   titol:'Boles B,A,Y,E,S,F,A,N,S: sense i amb reemplaçament'},
    {id:'pro-24s-q4',   any:'2024', conv:'Setembre',    ref:'q4',   titol:'Arrítmia i monitor Holter: prob. total i Bayes'},
    {id:'pro-25i-q3',   any:'2025', conv:'Juny (inc.)', ref:'q3',   titol:'Filtre de correu brossa: prob. total, Bayes i integral'},
    {id:'pro-25j-q3',   any:'2025', conv:'Juny',        ref:'q3',   titol:'Peces ferro/acer: prob. total, binomial i màxim f(p)'},
    {id:'pro-25s-q3ab', any:'2025', conv:'Setembre',    ref:'q3ab', titol:'Sesamoïditis: probabilitat total i Bayes'},
    {id:'pro-26j-q3',   any:'2026', conv:'Juny',        ref:'q3',   titol:'Entrades de concert: sorteig i web; Bolzano amb decibels'},
    {id:'pro-26j2-q3',  any:'2026', conv:'Juny (Sèrie 5)', ref:'q3', titol:'Lectura i esport: prob. total, Bayes i extrems de f(x)'},
    {id:'pro-26s-q3',   any:'2026', conv:'Setembre',    ref:'q3',   titol:'Parc eòlic: distribució binomial i àrea entre corbes'},
  ],
}; // fi EXERS

/* ── DEMO: procediments pas a pas (carpeta procediments/) ──────────────
   [adreça, títol]. En afegir un procediment nou, afegiu-lo aquí i a js/resolucio/pau.js del
   repositori step-quiz/operacions (el portal de step-quiz.net/resolucio.html en fa una còpia). */
const DEMOS = {
  algebra: [
    ['procediments/operacions-matrius.html',      'Operacions amb matrius'],
    ['procediments/determinant.html',             'Determinant 3×3 amb un paràmetre (Sarrus)'],
    ['procediments/rang.html',                    'Rang d’una matriu (orlant menors)'],
    ['procediments/inversa.html',                 'Matriu inversa 3×3 (adjunts)'],
    ['procediments/equacio-matricial.html',       'Equació matricial'],
    ['procediments/discussio.html',               'Discussió d’un sistema amb un paràmetre'],
    ['procediments/sistema-sci.html',             'Sistema compatible indeterminat'],
    ['procediments/esglaonar.html',               'Esglaonar una matriu (Gauss)'],
    ['procediments/ruffini.html',                 'Regla de Ruffini'],
  ],
  geometria: [
    ['procediments/equacions-recta.html',         'Equacions de la recta'],
    ['procediments/pla.html',                     'Equació d’un pla'],
    ['procediments/recta-plans.html',             'Recta donada per dos plans'],
    ['procediments/recta-pla.html',               'Posició relativa d’una recta i un pla'],
    ['procediments/dues-rectes.html',             'Posició relativa de dues rectes'],
    ['procediments/distancies.html',              'Distàncies'],
    ['procediments/projeccions.html',             'Projeccions i simètrics'],
    ['procediments/area-volum.html',              'Àrea i volum'],
    ['procediments/perpendicular-comuna.html',    'Perpendicular comuna'],
  ],
  analisi: [
    ['procediments/domini.html',                  'Domini d’una funció'],
    ['procediments/tecnica-derivacio.html',       'Tècnica de derivació'],
    ['procediments/recta-tangent.html',           'Recta tangent'],
    ['procediments/creixement.html',              'Creixement i decreixement'],
    ['procediments/extrems.html',                 'Màxims i mínims relatius'],
    ['procediments/polinomi-condicions.html',     'Polinomi de grau 3 a partir de condicions'],
    ['procediments/optimitzacio.html',            'Optimització'],
    ['procediments/asimptotes.html',              'Asímptotes d’una funció racional'],
    ['procediments/grafica-funcio.html',          'Gràfica d’una funció'],
    ['procediments/bolzano.html',                 'Teorema de Bolzano i bisecció'],
    ['procediments/primitiva.html',               'Primitiva amb una condició'],
    ['procediments/barrow.html',                  'Regla de Barrow'],
    ['procediments/integrals-immediates.html',    'Integrals immediates'],
    ['procediments/area-eix.html',                'Àrea entre una corba i l’eix OX'],
    ['procediments/area-corbes.html',             'Àrea entre dues corbes'],
    ['procediments/area-parametre.html',          'Paràmetre a partir d’una integral'],
  ],
  probabilitat: [
    ['procediments/probabilitat-total.html',      'Arbre de probabilitats i probabilitat total'],
    ['procediments/bayes.html',                   'Teorema de Bayes'],
    ['procediments/binomial.html',                'Distribució binomial'],
  ],
};

/** La configuració de la web (vegeu comu/repas.js). */
const WEB = {
  nom: 'PAU Matemàtiques',
  categories: CATEGORIES,
  exercicis: EXERS,
  demos: DEMOS,
  optatius: OPTATIUS,
  videos: VIDEOS,
  etiquetes: ETIQUETES,
  dades: 'data/',
  clauFets: 'pau-done',             // no es pot canviar: és on l'alumnat ja té desats els seus «Fet»
  exempleCerca: 'Cerca un tema o una paraula: tangent, Bolzano, Bayes, distància, àrea, optimització…',
  altraWeb: {text: 'Fas Matemàtiques Aplicades a les Ciències Socials?', enllac: 'Ves a l’altra web de repàs →', url: 'ccss/'},
};
