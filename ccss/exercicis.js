/* ═══════════════════════════════════════════════════════════════════
   exercicis.js — Les dades de la web de CCSS: categories, exercicis i
   procediments DEMO
   ───────────────────────────────────────────────────────────────────
   És l'única font de la llista d'exercicis: els recomptes i els anys de
   les targetes se'n calculen sols. Cada exercici <id> ha de tenir tres PDF
   a data/ (-e, -p i -s) i la font de la pista a pistes/src/<id>.tex; ho
   comprova proves/comprova-web.js.

   id = <categoria>-<any><convocatòria>-q<número>[opció]
     categoria     alg · ana · pro · tra (transversal: l'exercici 4)
     convocatòria  j juny · j2 juny, sèrie 5 · i incidències · s setembre
   Els optatius, els vídeos i les etiquetes del buscador són a config.js.
   ═══════════════════════════════════════════════════════════════════ */

const CATEGORIES = {
  algebra:      {nom: 'Àlgebra',                     color: '#b33c3c', temes: 'Matrius, sistemes d’equacions, percentatges'},
  analisi:      {nom: 'Anàlisi / Càlcul',            color: '#7c5cbf', temes: 'Funcions, ingressos i beneficis màxims, optimització, límits'},
  probabilitat: {nom: 'Probabilitat i estadística',  color: '#9a5b16', temes: 'Arbres, Bayes, distribució normal, intervals de confiança'},
  transversal:  {nom: 'Exercici 4: transversals',    color: '#0f766e', temes: 'Les opcions A i B de l’últim exercici, que barregen blocs (des del 2025)'},
};

const EXERS = {

algebra: [
  {id: 'alg-23j-q2',  any: '2023', conv: 'Juny',           ref: 'q2',  titol: 'Cursos d’un centre cívic: producte de matrius i sistema'},
  {id: 'alg-23j-q3',  any: '2023', conv: 'Juny',           ref: 'q3',  titol: 'Les tres notes d’en Robert: sistema amb mitjanes'},
  {id: 'alg-23j-q4',  any: '2023', conv: 'Juny',           ref: 'q4',  titol: 'Programació lineal: submarinisme i excursions en barca'},
  {id: 'alg-23j2-q2', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q2',  titol: 'Programació lineal: coques de Sant Joan'},
  {id: 'alg-23j2-q3', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q3',  titol: 'Paquets per a farmàcies: sistema amb infinites solucions'},
  {id: 'alg-23j2-q5', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q5',  titol: 'Matrius 2×2: A²−2A=B i equació matricial 2A=AX+B'},
  {id: 'alg-23s-q1',  any: '2023', conv: 'Setembre',       ref: 'q1',  titol: 'Esports aquàtics: sistema de tres equacions'},
  {id: 'alg-23s-q3',  any: '2023', conv: 'Setembre',       ref: 'q3',  titol: 'Programació lineal: caixes de taronges i mandarines'},
  {id: 'alg-23s-q5',  any: '2023', conv: 'Setembre',       ref: 'q5',  titol: 'Potències d’una matriu: A²=I, A⁻¹ i A²³'},
  {id: 'alg-23s-q6',  any: '2023', conv: 'Setembre',       ref: 'q6',  titol: 'Oferta de 4×3 o descompte en tant per cent'},
  {id: 'alg-24i-q2',  any: '2024', conv: 'Juny (inc.)',    ref: 'q2',  titol: 'Preu de tres maletes: sistema amb un descompte'},
  {id: 'alg-24i-q4',  any: '2024', conv: 'Juny (inc.)',    ref: 'q4',  titol: 'Artesania de fusta: matriu de vendes i preus'},
  {id: 'alg-24j-q2',  any: '2024', conv: 'Juny',           ref: 'q2',  titol: 'Sofàs de tres fàbriques: sistema amb percentatges'},
  {id: 'alg-24j-q4',  any: '2024', conv: 'Juny',           ref: 'q4',  titol: 'Matrius màgiques: suma de matrius i equació'},
  {id: 'alg-24s-q2',  any: '2024', conv: 'Setembre',       ref: 'q2',  titol: 'Inversió en tres criptomonedes: sistema amb interessos'},
  {id: 'alg-24s-q4',  any: '2024', conv: 'Setembre',       ref: 'q4',  titol: 'Entrades de cinema: producte de matrius i ingressos'},
  {id: 'alg-25i-q1',  any: '2025', conv: 'Juny (inc.)',    ref: 'q1',  titol: 'Dues rebaixes d’una botiga en línia: sistema de l’estalvi'},
  {id: 'alg-25j-q1',  any: '2025', conv: 'Juny',           ref: 'q1',  titol: 'Habitacions d’hotel: preus en funció d’un altre preu'},
  {id: 'alg-25s-q2',  any: '2025', conv: 'Setembre',       ref: 'q2',  titol: 'Sabates al preu original, al 20 % i al 50 % de descompte'},
  {id: 'alg-26j-q2',  any: '2026', conv: 'Juny',           ref: 'q2',  titol: 'Caixes de fruita: dues equacions i tres incògnites'},
  {id: 'alg-26j2-q1', any: '2026', conv: 'Juny (Sèrie 5)', ref: 'q1',  titol: 'Aigua de tres embassaments: sistema amb percentatges'},
  {id: 'alg-26s-q2',  any: '2026', conv: 'Setembre',       ref: 'q2',  titol: 'Viatges de fi de curs: sistema en funció d’una incògnita'},
],

analisi: [
  {id: 'ana-23j-q1',  any: '2023', conv: 'Juny',           ref: 'q1',  titol: 'Vols a Islàndia: preu que fa màxims els ingressos'},
  {id: 'ana-23j-q5',  any: '2023', conv: 'Juny',           ref: 'q5',  titol: 'Menjar d’un alberg d’animals: màxims i mínims en un interval'},
  {id: 'ana-23j-q6',  any: '2023', conv: 'Juny',           ref: 'q6',  titol: 'Esglaons d’una escala: funció lineal i inequacions'},
  {id: 'ana-23j2-q1', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q1',  titol: 'Vendes de gel hidroalcohòlic: límit, creixement i recta tangent'},
  {id: 'ana-23j2-q4', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q4',  titol: 'Cost de la neteja: funció a trossos, continuïtat i gràfica'},
  {id: 'ana-23j2-q6', any: '2023', conv: 'Juny (Sèrie 5)', ref: 'q6',  titol: 'Una baldufa: talls amb l’eix i màxim de f(x)=−x³+2x²'},
  {id: 'ana-23s-q2',  any: '2023', conv: 'Setembre',       ref: 'q2',  titol: 'Vehicles elèctrics: producció sense pèrdues i benefici màxim'},
  {id: 'ana-23s-q4',  any: '2023', conv: 'Setembre',       ref: 'q4',  titol: 'Infectats per una malaltia: límit i màxim d’una funció racional'},
  {id: 'ana-24i-q1',  any: '2024', conv: 'Juny (inc.)',    ref: 'q1',  titol: 'Tarifes de paqueteria: funció a trossos i continuïtat'},
  {id: 'ana-24i-q3',  any: '2024', conv: 'Juny (inc.)',    ref: 'q3',  titol: 'Lloguer de vehicles: preu que fa màxim el benefici'},
  {id: 'ana-24j-q1',  any: '2024', conv: 'Juny',           ref: 'q1',  titol: 'Dues tarifes de taxi: quan coincideixen i diferència màxima'},
  {id: 'ana-24j-q3',  any: '2024', conv: 'Juny',           ref: 'q3',  titol: 'Viatge amb tractor: velocitat que fa mínim el cost'},
  {id: 'ana-24s-q1',  any: '2024', conv: 'Setembre',       ref: 'q1',  titol: 'Beneficis d’una empresa nova: màxim i dies sense pèrdues'},
  {id: 'ana-24s-q3',  any: '2024', conv: 'Setembre',       ref: 'q3',  titol: 'Optimització: capsa sense tapa amb el mínim de cartró'},
  {id: 'ana-25i-q3',  any: '2025', conv: 'Juny (inc.)',    ref: 'q3',  titol: 'Microorganismes: paràmetre k, màxim i límit a l’infinit'},
  {id: 'ana-25j-q2',  any: '2025', conv: 'Juny',           ref: 'q2',  titol: 'Fons d’inversió: màxim i mínim absoluts en 24 hores'},
  {id: 'ana-25s-q1',  any: '2025', conv: 'Setembre',       ref: 'q1',  titol: 'Pereres per hectàrea: producció màxima'},
  {id: 'ana-26j-q1',  any: '2026', conv: 'Juny',           ref: 'q1',  titol: 'Seguidors a les xarxes: creixement, extrems i gràfica'},
  {id: 'ana-26j2-q3', any: '2026', conv: 'Juny (Sèrie 5)', ref: 'q3',  titol: 'Entrades d’un local: funció lineal i ingressos màxims'},
  {id: 'ana-26s-q1',  any: '2026', conv: 'Setembre',       ref: 'q1',  titol: 'Preu i demanda: ingrés màxim i elasticitat'},
],

probabilitat: [
  {id: 'pro-24i-q5',  any: '2024', conv: 'Juny (inc.)',    ref: 'q5',  titol: 'Menú, plat combinat i cafè: prob. total i Bayes'},
  {id: 'pro-24i-q6',  any: '2024', conv: 'Juny (inc.)',    ref: 'q6',  titol: 'Temps a una xarxa social: intervals del 95 % i del 99 %'},
  {id: 'pro-24j-q5',  any: '2024', conv: 'Juny',           ref: 'q5',  titol: 'Pel·lícules vistes: unió, intersecció i prob. condicionada'},
  {id: 'pro-24j-q6',  any: '2024', conv: 'Juny',           ref: 'q6',  titol: 'Enquesta del poliesportiu: interval de confiança d’una proporció'},
  {id: 'pro-24s-q5',  any: '2024', conv: 'Setembre',       ref: 'q5',  titol: 'Piscina o gimnàs, matí o tarda: prob. total i Bayes'},
  {id: 'pro-24s-q6',  any: '2024', conv: 'Setembre',       ref: 'q6',  titol: 'Trajecte de l’aeroport: interval de confiança d’una mitjana'},
  {id: 'pro-25i-q2',  any: '2025', conv: 'Juny (inc.)',    ref: 'q2',  titol: 'Revisió de bicicletes: Bayes i interval d’una proporció'},
  {id: 'pro-25j-q3',  any: '2025', conv: 'Juny',           ref: 'q3',  titol: 'Pes de les vaques: distribució normal i interval d’una mitjana'},
  {id: 'pro-25s-q3',  any: '2025', conv: 'Setembre',       ref: 'q3',  titol: 'Visitants d’un parc natural: Bayes i interval d’una mitjana'},
  {id: 'pro-26j-q3',  any: '2026', conv: 'Juny',           ref: 'q3',  titol: 'Pàgines web eficients: binomial, normal i interval d’una mitjana'},
  {id: 'pro-26j2-q2', any: '2026', conv: 'Juny (Sèrie 5)', ref: 'q2',  titol: 'Arribar al campus amb la T-jove: Bayes i interval d’una mitjana'},
  {id: 'pro-26s-q3',  any: '2026', conv: 'Setembre',       ref: 'q3',  titol: 'Aprovats d’un màster: Bayes i interval d’una proporció'},
],

transversal: [
  {id: 'tra-25i-q4a',  any: '2025', conv: 'Juny (inc.)',    ref: 'q4a', titol: 'Fàbrica de pasta: producte de matrius i benefici màxim'},
  {id: 'tra-25i-q4b',  any: '2025', conv: 'Juny (inc.)',    ref: 'q4b', titol: 'Fàbrica de pasta: sistema i interval de confiança'},
  {id: 'tra-25j-q4a',  any: '2025', conv: 'Juny',           ref: 'q4a', titol: 'Congrés de matemàtiques: prob. total, Bayes i sistema'},
  {id: 'tra-25j-q4b',  any: '2025', conv: 'Juny',           ref: 'q4b', titol: 'Congrés de matemàtiques: producte de matrius i ingressos màxims'},
  {id: 'tra-25s-q4a',  any: '2025', conv: 'Setembre',       ref: 'q4a', titol: 'Cotxes elèctrics o de combustió: matrius, Bayes i despeses'},
  {id: 'tra-25s-q4b',  any: '2025', conv: 'Setembre',       ref: 'q4b', titol: 'Cotxes elèctrics o de combustió: equació, Bayes i despeses'},
  {id: 'tra-26j-q4a',  any: '2026', conv: 'Juny',           ref: 'q4a', titol: 'Estudiants d’una universitat: probabilitats d’una taula i matrius'},
  {id: 'tra-26j-q4b',  any: '2026', conv: 'Juny',           ref: 'q4b', titol: 'Estudiants d’una universitat: probabilitats d’una taula i sistema'},
  {id: 'tra-26j2-q4a', any: '2026', conv: 'Juny (Sèrie 5)', ref: 'q4a', titol: 'Fàbrica de paraigües: sistema i producció sense pèrdues'},
  {id: 'tra-26j2-q4b', any: '2026', conv: 'Juny (Sèrie 5)', ref: 'q4b', titol: 'Fàbrica de paraigües: beneficis màxims i Bayes'},
  {id: 'tra-26s-q4a',  any: '2026', conv: 'Setembre',       ref: 'q4a', titol: 'Associació de tres amics: distribució binomial i sistema'},
  {id: 'tra-26s-q4b',  any: '2026', conv: 'Setembre',       ref: 'q4b', titol: 'Associació de tres amics: màxim d’una funció racional i matrius'},
],

}; // fi EXERS

/* ── DEMO: procediments pas a pas ──────────────────────────────────────
   [adreça, títol, mots]: els mots només es cerquen al buscador. Els que també serveixen per a Matemàtiques són a
   ../procediments/ (amb «#ccss», perquè el botó per tornar porti aquí);
   els que només són de CCSS, a procediments/. */
const DEMOS = {
  algebra: [
    ['../procediments/operacions-matrius.html#ccss', 'Operacions amb matrius', 'suma resta producte transposada potència'],
    ['../procediments/equacio-matricial.html#ccss',  'Equació matricial 2×2', 'inversa 2x2'],
    ['procediments/matrius-taula.html',              'Un producte de matrius a partir d’un text', 'taula preus percentatges files columnes'],
    ['procediments/sistema-text.html',               'D’un text a un sistema d’equacions', 'gauss problema incògnites'],
    ['../procediments/esglaonar.html#ccss',          'Esglaonar una matriu (Gauss)', 'mètode sistema equacions rang ampliada compatible determinat solució única'],
    ['../procediments/sistema-sci.html#ccss',        'Sistema amb infinites solucions', 'equacions infinites solucions gauss rouché frobenius paràmetre'],
  ],
  analisi: [
    ['../procediments/tecnica-derivacio.html#ccss',  'Tècnica de derivació', 'derivada derivades regla de la cadena producte quocient logaritme exponencial sinus cosinus'],
    ['../procediments/recta-tangent.html#ccss',      'Recta tangent', 'normal pendent derivada'],
    ['../procediments/creixement.html#ccss',         'Creixement i decreixement', 'monotonia derivada intervals creixent decreixent'],
    ['../procediments/extrems.html#ccss',            'Màxims i mínims relatius', 'màxim mínim derivada segona'],
    ['procediments/extrems-interval.html',           'Màxim i mínim en un interval tancat', 'màxims absoluts derivada'],
    ['procediments/ingressos.html',                  'Ingressos i beneficis màxims', 'optimització derivada paràbola preu'],
    ['procediments/funcio-lineal.html',              'Una funció lineal a partir d’un text', 'recta pendent tarifa cost fix'],
    ['procediments/funcio-racional.html',            'Una funció racional en context', 'màxim derivada límit infinit llarg termini'],
    ['procediments/inequacio.html',                  'Sense pèrdues: inequacions de segon grau', 'desigualtat equació benefici'],
    ['../procediments/optimitzacio.html#ccss',       'Optimització (problemes geomètrics)', 'màxim mínim cost àrea volum derivada'],
    ['../procediments/asimptotes.html?f=(2x+1)/(x-3)#ccss', 'Límits i asímptotes d’una funció racional', 'vertical horitzontal'],
    ['procediments/continuitat.html',                'Funcions a trossos i continuïtat', 'límits laterals paràmetre'],
    ['../procediments/grafica-funcio.html#ccss',     'Gràfica d’una funció', 'representació esbós asímptotes extrems inflexió concavitat'],
    ['../procediments/domini.html#ccss',             'Domini d’una funció', 'arrel logaritme denominador'],
  ],
  probabilitat: [
    ['procediments/taula.html',                      'Probabilitats amb una taula', 'taula de contingència unió intersecció condicionada laplace'],
    ['../procediments/probabilitat-total.html#ccss', 'Arbre de probabilitats i probabilitat total', 'condicionada'],
    ['../procediments/bayes.html#ccss',              'Teorema de Bayes', 'arbre condicionada'],
    ['../procediments/binomial.html#ccss',           'Distribució binomial', 'èxit nombres combinatoris'],
    ['procediments/normal.html',                     'Distribució normal', 'tipificar gauss desviació típica'],
    ['procediments/interval.html',                   'Interval de confiança', 'mitjana proporció mostra inferència estadística'],
  ],
};

/** La configuració de la web (vegeu ../comu/repas.js). */
const WEB = {
  nom: 'PAU Matemàtiques Aplicades a les CCSS',
  categories: CATEGORIES,
  exercicis: EXERS,
  demos: DEMOS,
  optatius: OPTATIUS,
  notaOptatiu: NOTA_OPTATIU,
  videos: VIDEOS,
  etiquetes: ETIQUETES,
  dades: 'data/',
  clauFets: 'pau-ccss-done',        // la web de Matemàtiques, al mateix domini, fa servir «pau-done»
  exempleCerca: 'Cerca un tema o una paraula: ingressos, matrius, Bayes, interval…',
  altraWeb: {text: 'Fas Matemàtiques, al batxillerat científic i tecnològic?', enllac: 'Ves a l’altra web de repàs →', url: '../'},
};
