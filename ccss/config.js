/* ═══════════════════════════════════════════════════════════════════
   config.js — Configuració editorial de la web de CCSS
   Edita aquest fitxer per gestionar els exercicis optatius, els vídeos i
   les etiquetes del buscador. La llista d'exercicis és a exercicis.js.
   ═══════════════════════════════════════════════════════════════════ */

/* ── EXERCICIS OPTATIUS ─────────────────────────────────────────────
   IDs dels exercicis que no cal estudiar. Surten a la llista amb la marca
   «optatiu», i en obrir-los s'explica per què (NOTA_OPTATIU).
   Ara: els de programació lineal. Les orientacions oficials de la PAU de
   CCSS (des del 2025) no la inclouen, i cap examen del 2025 ni del 2026
   en porta. */
const OPTATIUS = new Set([
  'alg-23j-q4',
  'alg-23j2-q2',
  'alg-23s-q3',
]);
const NOTA_OPTATIU = 'és de programació lineal, un tema que no surt a les orientacions de la PAU des del 2025.';

/* ── VÍDEOS ─────────────────────────────────────────────────────────
   Exercicis amb vídeo explicatiu de YouTube.
   Clau  → ID de l'exercici
   Valor → ID del vídeo (la part ?v=XXXXX de l'adreça)
   Exemple: https://www.youtube.com/watch?v=dQw4w9WgXcQ
            → 'ana-24j-q1': 'dQw4w9WgXcQ'
   No s'ha d'endevinar mai cap ID: s'han de copiar de l'adreça. */
const VIDEOS = {
  // Vídeos de «Matemàtiques amb Bogdan» (Bogdan Crintea)
  'alg-23s-q1':   '483eACwKi_8',
  'alg-24i-q2':   'IEZKHrCp5OM',
  'alg-24j-q4':   'rbAaXecIRkg',
  'alg-25j-q1':   'vLC_wGEb2H8',
  'ana-25j-q2':   '4rKFx5OZ8NQ',
  'pro-24i-q5':   'HyVcQADf6HQ',
  'pro-24i-q6':   'YODQEFmOF5k',
  'pro-24j-q5':   'NNdpaFFL1ds',
  'pro-24j-q6':   'VCh07YmMyZk',
  'pro-24s-q5':   'K3hVUY5JTXU',
  'pro-24s-q6':   'u2ThJPeXx6s',
  'pro-25j-q3':   'CoPA9NIUrz4',
  'tra-25j-q4a':  'm5A9S5YkZAM',
  'tra-25j-q4b':  'putdOfkEmBY',
};

/* ── ETIQUETES DEL BUSCADOR ─────────────────────────────────────────
   El buscador ja mira el títol, l'any, la convocatòria i l'id. Aquí hi ha
   els temes, que els enunciats de CCSS gairebé mai diuen pel seu nom.
   Clau  → ID de l'exercici
   nota  → el tema de cada apartat; l'alumne el veu a sota del títol
   mots  → paraules extra que només es cerquen (opcional, separades per espais) */
const ETIQUETES = {
  // Àlgebra
  'alg-23j-q2':  {nota: 'Producte de matrius · apartat a)  ·  Sistema d’equacions · apartat b)', mots: 'gauss percentatges'},
  'alg-23j-q3':  {nota: 'Sistema d’equacions', mots: 'gauss mitjana aritmètica compatible indeterminat'},
  'alg-23j-q4':  {nota: 'Programació lineal: regió factible i funció objectiu', mots: 'inequacions restriccions vèrtexs ingressos màxims'},
  'alg-23j2-q2': {nota: 'Programació lineal: regió factible i funció objectiu', mots: 'inequacions restriccions vèrtexs ingressos màxims'},
  'alg-23j2-q3': {nota: 'Sistema compatible indeterminat · apartat a)', mots: 'gauss rouché classificar discutir rang infinites solucions'},
  'alg-23j2-q5': {nota: 'Potència d’una matriu · apartat a)  ·  Equació matricial i matriu inversa · apartat b)', mots: 'identitat paràmetres'},
  'alg-23s-q1':  {nota: 'Sistema d’equacions', mots: 'gauss'},
  'alg-23s-q3':  {nota: 'Programació lineal: regió factible i funció objectiu', mots: 'inequacions restriccions vèrtexs ingressos màxims'},
  'alg-23s-q5':  {nota: 'Potències d’una matriu · matriu inversa', mots: 'identitat'},
  'alg-23s-q6':  {nota: 'Percentatges i equacions', mots: 'descompte tant per cent ampolles aigua'},
  'alg-24i-q2':  {nota: 'Sistema d’equacions', mots: 'gauss percentatge'},
  'alg-24i-q4':  {nota: 'Producte de matrius · apartat a)  ·  Sistema d’equacions · apartat b)', mots: 'gauss'},
  'alg-24j-q2':  {nota: 'Sistema compatible indeterminat · apartat a)  ·  Sistema d’equacions · apartat b)', mots: 'gauss infinites solucions'},
  'alg-24j-q4':  {nota: 'Suma de matrius i producte per un nombre', mots: 'constant màgica edat'},
  'alg-24s-q2':  {nota: 'Sistema d’equacions', mots: 'gauss interès percentatge bitcoin rendiment compatible indeterminat'},
  'alg-24s-q4':  {nota: 'Producte de matrius  ·  Equació · apartat b)', mots: 'pel·lícules'},
  'alg-25i-q1':  {nota: 'Sistema d’equacions', mots: 'gauss percentatges'},
  'alg-25j-q1':  {nota: 'Sistema compatible indeterminat · apartat a)', mots: 'gauss infinites solucions'},
  'alg-25s-q2':  {nota: 'Sistema d’equacions', mots: 'gauss percentatges rebaixes'},
  'alg-26j-q2':  {nota: 'Sistema compatible indeterminat · apartat 2.1', mots: 'gauss infinites solucions preus'},
  'alg-26j2-q1': {nota: 'Sistema compatible indeterminat · apartat 1.1  ·  Sistema d’equacions · apartat 1.2', mots: 'gauss infinites solucions pantans'},
  'alg-26s-q2':  {nota: 'Sistema compatible indeterminat · apartats 2.1 i 2.2  ·  Sistema d’equacions · apartat 2.3', mots: 'gauss infinites solucions Roma Londres'},

  // Anàlisi
  'ana-23j-q1':  {nota: 'Ingressos màxims: el preu baixa i se’n venen més', mots: 'optimització derivada paràbola funció quadràtica'},
  'ana-23j-q5':  {nota: 'Màxims i mínims absoluts · apartat b)', mots: 'extrems creixement decreixement derivada polinomi'},
  'ana-23j-q6':  {nota: 'Funció lineal · apartat a)  ·  Inequacions · apartat b)', mots: 'desigualtats recta'},
  'ana-23j2-q1': {nota: 'Continuïtat, taxa de variació mitjana i límit · apartat a)  ·  Recta tangent · apartat b)', mots: 'asímptota horitzontal decreixement funció racional derivada'},
  'ana-23j2-q4': {nota: 'Funció a trossos: continuïtat i gràfica', mots: 'paràbola vèrtex màxim límits laterals'},
  'ana-23j2-q6': {nota: 'Talls amb l’eix · apartat a)  ·  Màxim relatiu · apartat b)', mots: 'extrems derivada polinomi arrels'},
  'ana-23s-q2':  {nota: 'Inequació de segon grau · apartat a)  ·  Benefici màxim · apartat b)', mots: 'optimització derivada paràbola costos ingressos'},
  'ana-23s-q4':  {nota: 'Límit a l’infinit · apartat a)  ·  Màxim · apartat b)', mots: 'asímptota horitzontal derivada extrems optimització'},
  'ana-24i-q1':  {nota: 'Funció a trossos i continuïtat · apartat a)', mots: 'límits laterals discontinuïtat antiimatge'},
  'ana-24i-q3':  {nota: 'Benefici màxim: el preu puja i se’n lloguen menys', mots: 'optimització derivada ingressos costos paràbola'},
  'ana-24j-q1':  {nota: 'Funcions lineal i quadràtica  ·  Diferència màxima · apartat b)', mots: 'optimització derivada màxim equació de segon grau'},
  'ana-24j-q3':  {nota: 'Cost mínim · apartat b)', mots: 'optimització derivada mínim funció racional'},
  'ana-24s-q1':  {nota: 'Benefici màxim i inequació de segon grau · apartat b)', mots: 'optimització derivada paràbola'},
  'ana-24s-q3':  {nota: 'Optimització amb una condició: el volum', mots: 'mínim derivada superfície àrea'},
  'ana-25i-q3':  {nota: 'Màxim · apartat a)  ·  Límit a l’infinit · apartat b)', mots: 'asímptota horitzontal derivada funció racional'},
  'ana-25j-q2':  {nota: 'Màxims i mínims absoluts en un interval', mots: 'extrems creixement decreixement derivada polinomi'},
  'ana-25s-q1':  {nota: 'Producció màxima: més arbres i menys fruita per arbre', mots: 'optimització derivada paràbola'},
  'ana-26j-q1':  {nota: 'Creixement, extrems i gràfica · apartat 1.1', mots: 'decreixement màxims mínims absoluts monotonia derivada polinomi'},
  'ana-26j2-q3': {nota: 'Funció lineal · apartat 3.1  ·  Ingressos màxims · apartat 3.3', mots: 'optimització derivada paràbola'},
  'ana-26s-q1':  {nota: 'Ingressos màxims · apartat 1.1  ·  Derivada i elasticitat · apartat 1.2', mots: 'optimització polinomi'},

  // Probabilitat i estadística
  'pro-24i-q5':  {nota: 'Probabilitat total · apartat a)  ·  Teorema de Bayes · apartat b)', mots: 'arbre condicionada'},
  'pro-24i-q6':  {nota: 'Interval de confiança d’una mitjana', mots: 'nivell mostra desviació típica inferència estadística'},
  'pro-24j-q5':  {nota: 'Unió i intersecció · apartat a)  ·  Probabilitat condicionada · apartat b)', mots: 'taula de contingència'},
  'pro-24j-q6':  {nota: 'Estimació puntual · apartat a)  ·  Interval de confiança d’una proporció · apartat b)', mots: 'percentatge mostra inferència estadística'},
  'pro-24s-q5':  {nota: 'Probabilitat total · apartat a)  ·  Teorema de Bayes · apartat b)', mots: 'arbre condicionada'},
  'pro-24s-q6':  {nota: 'Interval de confiança d’una mitjana', mots: 'mostra normal desviació típica inferència estadística autobús'},
  'pro-25i-q2':  {nota: 'Probabilitat total i Bayes · apartat a)  ·  Interval de confiança d’una proporció · apartat b)', mots: 'arbre condicionada inferència estadística'},
  'pro-25j-q3':  {nota: 'Distribució normal · apartat a)  ·  Interval de confiança d’una mitjana · apartat b)', mots: 'tipificar inferència estadística'},
  'pro-25s-q3':  {nota: 'Probabilitat total i Bayes · apartat a)  ·  Interval de confiança d’una mitjana · apartat b)', mots: 'arbre condicionada inferència estadística'},
  'pro-26j-q3':  {nota: 'Binomial aproximada per la normal · apartat 3.1  ·  Interval de confiança d’una mitjana · apartat 3.2', mots: 'tipificar distribució inferència estadística'},
  'pro-26j2-q2': {nota: 'Probabilitat total i Bayes · apartat 2.1  ·  Interval de confiança d’una mitjana · apartat 2.2', mots: 'arbre condicionada inferència estadística tren autobús'},
  'pro-26s-q3':  {nota: 'Probabilitat total i Bayes · apartat 3.1  ·  Interval de confiança d’una proporció · apartat 3.2', mots: 'arbre condicionada inferència estadística'},

  // Exercici 4 (transversals)
  'tra-25i-q4a':  {nota: 'Producte de matrius · apartat a)  ·  Benefici màxim · apartat b)', mots: 'optimització derivada'},
  'tra-25i-q4b':  {nota: 'Sistema d’equacions · apartat a)  ·  Interval de confiança d’una mitjana · apartat b)', mots: 'gauss percentatge inferència estadística'},
  'tra-25j-q4a':  {nota: 'Probabilitat total i Bayes · apartat a)  ·  Sistema d’equacions · apartat b)', mots: 'arbre condicionada gauss percentatges'},
  'tra-25j-q4b':  {nota: 'Producte de matrius · apartat a)  ·  Ingressos màxims · apartat b)', mots: 'optimització derivada hotel'},
  'tra-25s-q4a':  {nota: 'Producte de matrius i Bayes · apartat a)  ·  Funcions lineals · apartat b)', mots: 'arbre condicionada vehicles'},
  'tra-25s-q4b':  {nota: 'Equació i Bayes · apartat a)  ·  Funcions lineals · apartat b)', mots: 'arbre condicionada vehicles'},
  'tra-26j-q4a':  {nota: 'Taula de contingència · apartat 4.1  ·  Producte de matrius · apartat 4.2', mots: 'laplace condicionada matrícules'},
  'tra-26j-q4b':  {nota: 'Taula de contingència · apartat 4.1  ·  Sistema d’equacions · apartat 4.2', mots: 'laplace condicionada gauss beques'},
  'tra-26j2-q4a': {nota: 'Sistema d’equacions · apartat 4.1  ·  Inequacions de segon grau · apartat 4.2', mots: 'beneficis'},
  'tra-26j2-q4b': {nota: 'Benefici màxim · apartat 4.1  ·  Teorema de Bayes · apartat 4.2', mots: 'optimització derivada arbre probabilitat total condicionada'},
  'tra-26s-q4a':  {nota: 'Distribució binomial i valor esperat · apartat 4.1  ·  Sistema d’equacions · apartat 4.2', mots: 'esperança gauss'},
  'tra-26s-q4b':  {nota: 'Equació i màxim · apartat 4.1  ·  Producte de matrius · apartat 4.2', mots: 'optimització derivada'},
};
