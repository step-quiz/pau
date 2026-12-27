/* ═══════════════════════════════════════════════════════════════════
   config.js — Configuració editorial del repàs PAU
   Edita aquest fitxer per gestionar els exercicis optatius, els vídeos i
   les etiquetes del buscador. La llista d'exercicis és a exercicis.js.
   ═══════════════════════════════════════════════════════════════════ */

/* ── EXERCICIS OPTATIUS ─────────────────────────────────────────────
   IDs dels exercicis que no cal estudiar obligatòriament aquest curs.
   Apareixen a la llista amb la marca "optatiu" però no desapareixen.
   L'ID és el nom base del fitxer sense el sufix -e/-p/-s.pdf        */
const OPTATIUS = new Set([
  // 'alg-23j-q2',
  // 'ana-24j-q1',
   'alg-24i-q2',
   'alg-23s-q1'
]);

/* ── VÍDEOS ─────────────────────────────────────────────────────────
   Exercicis amb vídeo explicatiu de YouTube.
   Clau  → ID de l'exercici (igual que a OPTATIUS)
   Valor → ID del vídeo YouTube (la part ?v=XXXXX de l'URL)

   Exemple: https://www.youtube.com/watch?v=dQw4w9WgXcQ
            → 'alg-23j-q2': 'dQw4w9WgXcQ'                          */
const VIDEOS = {
  // 'alg-23j-q2': 'XXXXXXXXXXX',
  // 'ana-24j-q1': 'YYYYYYYYYYY',
   // Vídeos de «Matemàtiques amb Bogdan» (Bogdan Crintea)
   'ana-23j-q1':'NVQeKEQMhmw',
   'ana-24j-q1':'bW5Cz1lC4TA',
   'ana-24s-q1':'lB4Q0zkDgiA',
   'ana-24j-q3':'z8l7bqoaAZs',
   'pro-24j-q4':'cBUZsq_4bWM',
   'ana-25j-q1':'RDymPAwtR9k',
   'alg-25j-q2':'1WGgbloeAio',
   'pro-25j-q3':'u1RTaehUGCM',
   'ana-25j-q4a':'W0JjPG41UY0',
   'geo-25j-q4b':'U-sItqNaRzM'
};

/* ── ETIQUETES DEL BUSCADOR ─────────────────────────────────────────
   El buscador ja mira el títol, l'any, la convocatòria i l'id. Aquí hi ha
   el tema de cada apartat, perquè els enunciats oficials gairebé mai no el
   diuen (per ex., «Justifiqueu que té una solució a l'interval…» és Bolzano).
   Tots els exercicis n'han de tenir una (ho comprova comu/proves/comprova-web.js).
   Clau  → ID de l'exercici
   nota  → el tema de cada apartat; l'alumne el veu a sota del títol, als resultats
   mots  → paraules extra que només es cerquen (opcional, separades per espais)
   demos → les DEMO que n'ensenyen les tècniques, en l'ordre dels apartats: el nom de cada pàgina, sense «.html»
           (les de la llista DEMOS d'exercicis.js), separats per espais. L'alumne les veu a la fitxa de l'exercici. '' si no n'hi ha cap */
const ETIQUETES = {
  // Àlgebra
  'alg-23j-q2':   {nota: 'Producte de matrius · apartat a)  ·  Matrius idempotents · apartat b)', mots: 'potència propietats', demos: 'operacions-matrius'},
  'alg-23j-q4':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució i interpretació geomètrica · apartat b)', mots: 'rang determinant gauss cramer paràmetre plans', demos: 'discussio sistema-sci tres-plans'},
  'alg-23j2-q2':  {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució d’un sistema · apartat b)', mots: 'rang determinant gauss cramer paràmetre compatible indeterminat incompatible', demos: 'discussio esglaonar sistema-sci'},
  'alg-23j2-q5':  {nota: 'Matriu inversa i producte · apartat a)  ·  Equació amb matrius, A² = I · apartat b)', mots: 'potència identitat', demos: 'inversa operacions-matrius'},
  'alg-23s-q1':   {nota: 'Operacions amb matrius · apartat a)  ·  Matriu inversa · apartat b)  ·  Equació matricial · apartat c)', mots: 'potència identitat', demos: 'operacions-matrius equacio-matricial'},
  'alg-23s-q3':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució d’un sistema · apartat b)', mots: 'rang determinant gauss cramer paràmetre', demos: 'discussio esglaonar'},
  'alg-24i-q2':   {nota: 'Determinant i matriu inversa · apartat a)  ·  Equació matricial · apartat b)', mots: 'adjunts gauss invertible', demos: 'inversa equacio-matricial'},
  'alg-24j-q2':   {nota: 'Discussió i resolució d’un sistema (Rouché-Frobenius) · apartats a) i b)  ·  Sistema incompatible · apartat c)', mots: 'rang determinant gauss cramer paràmetre compatible indeterminat', demos: 'discussio esglaonar sistema-sci'},
  'alg-24s-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució d’un sistema · apartats b) i c)', mots: 'rang determinant gauss cramer paràmetre compatible indeterminat', demos: 'discussio esglaonar sistema-sci'},
  'alg-25i-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Posició relativa de tres plans · apartat b)  ·  Recta intersecció de plans · apartat c)', mots: 'rang determinant gauss paràmetre vector director geometria', demos: 'discussio tres-plans sistema-sci'},
  'alg-25i-q4b':  {nota: 'Matrius que commuten · apartat a)  ·  Determinant i matriu invertible · apartat b)  ·  Matriu inversa · apartat c)', mots: 'producte paràmetre', demos: 'operacions-matrius determinant inversa'},
  'alg-25j-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució d’un sistema · apartat b)  ·  Equació de segon grau · apartat c)', mots: 'rang determinant gauss paràmetre compatible indeterminat', demos: 'discussio sistema-sci'},
  'alg-25s-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat a)  ·  Resolució d’un sistema · apartats b) i c)', mots: 'rang determinant gauss cramer paràmetre compatible indeterminat', demos: 'discussio esglaonar sistema-sci'},
  'alg-26j-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat 2.1  ·  Interpretació geomètrica i resolució · apartat 2.2  ·  Sistema compatible determinat · apartat 2.3', mots: 'rang determinant gauss paràmetre indeterminat posició relativa plans', demos: 'discussio tres-plans sistema-sci'},
  'alg-26j2-q2':  {nota: 'Producte de matrius i determinant · apartats 2.1 i 2.2  ·  Sistema compatible indeterminat (Rouché-Frobenius) · apartat 2.3', mots: 'rang invertible inversa paràmetre', demos: 'operacions-matrius determinant sistema-sci'},
  'alg-26s-q2':   {nota: 'Discussió d’un sistema (Rouché-Frobenius) · apartat 2.1  ·  Resolució d’un sistema · apartat 2.2  ·  Interpretació geomètrica · apartat 2.3', mots: 'rang determinant gauss cramer paràmetre compatible indeterminat plans posició relativa', demos: 'discussio esglaonar sistema-sci tres-plans'},

  // Geometria
  'geo-23j-q6':   {nota: 'Pla perpendicular a dos plans · apartat a)  ·  Recta intersecció de dos plans · apartat b)  ·  Projecció d’un punt sobre una recta · apartat c)', mots: 'producte vectorial equació vectorial distància', demos: 'pla recta-plans projeccions'},
  'geo-23j2-q3':  {nota: 'Posició relativa de dues rectes · apartat a)  ·  Distància entre dues rectes · apartat b)', mots: 'paral·leles vector director paràmetre', demos: 'dues-rectes distancies'},
  'geo-23s-q5':   {nota: 'Perpendicular comuna · apartat a)  ·  Distància entre dues rectes que es creuen · apartat b)', mots: 'equació paramètrica producte vectorial mixt', demos: 'perpendicular-comuna distancies'},
  'geo-24i-q6':   {nota: 'Posició relativa de dues rectes i pla paral·lel · apartat a)  ·  Perpendicular comuna · apartat b)', mots: 'es creuen equació implícita producte vectorial', demos: 'dues-rectes pla perpendicular-comuna'},
  'geo-24j-q6':   {nota: 'Pla mediador · apartat a)  ·  Distància d’un punt a un pla · apartat b)  ·  Àrea d’un triangle · apartat c)', mots: 'punt mitjà equidistants perpendicular producte vectorial', demos: 'pla distancies area-volum'},
  'geo-24s-q6':   {nota: 'Recta perpendicular a un pla i intersecció · apartat a)  ·  Distància d’un punt a un pla · apartat b)  ·  Pla paral·lel · apartat c)', mots: 'projecció', demos: 'projeccions distancies pla'},
  'geo-25j-q4b':  {nota: 'Pla perpendicular a un altre pla · apartat a)  ·  Pla mediador i recta intersecció de dos plans · apartat b)', mots: 'equació paramètrica equidistants punt mitjà', demos: 'pla recta-plans'},
  'geo-25s-q4b':  {nota: 'Distància d’un punt a un pla · apartat a)  ·  Plans paral·lels i distància entre plans · apartats b) i c)', mots: 'equació general', demos: 'distancies pla'},
  'geo-26j-q4b':  {nota: 'Pla que passa per tres punts · apartat 4.1  ·  Àrea d’un triangle · apartat 4.2  ·  Volum d’un tetraedre · apartat 4.3', mots: 'producte vectorial mixt determinant', demos: 'pla area-volum'},
  'geo-26j2-q4b': {nota: 'Distància entre dos punts · apartat 4.1  ·  Distància d’un punt a un pla · apartat 4.2  ·  Intersecció d’una recta i un pla · apartat 4.3', mots: 'mòdul equació', demos: 'distancies recta-pla'},
  'geo-26s-q4b':  {nota: 'Vectors i longituds · apartat 4.1  ·  Projecció d’un punt sobre un pla i distància · apartat 4.2', mots: 'mòdul recta perpendicular intersecció', demos: 'distancies projeccions'},

  // Anàlisi
  'ana-23j-q1':   {nota: 'Polinomi a partir de condicions: recta tangent, punt d’inflexió i extrem relatiu', mots: 'derivada coeficients sistema', demos: 'polinomi-condicions'},
  'ana-23j-q3':   {nota: 'Primitiva d’una funció a trossos · apartat a)  ·  Recta tangent · apartat b)', mots: 'integral logaritme continuïtat derivada', demos: 'primitiva integrals-immediates recta-tangent'},
  'ana-23j-q5':   {nota: 'Optimització: cost mínim · apartats a) i b)', mots: 'derivada', demos: 'optimitzacio'},
  'ana-23j2-q1':  {nota: 'Àrea entre dues corbes · apartat a)  ·  Recta tangent i gràfica · apartat b)', mots: 'integral barrow paràbola derivada', demos: 'area-corbes recta-tangent'},
  'ana-23j2-q4':  {nota: 'Optimització: preu mínim', mots: 'derivada pitàgores distància', demos: 'optimitzacio'},
  'ana-23j2-q6':  {nota: 'Funció a partir de condicions · apartat a)  ·  Màxims i mínims relatius · apartat b)', mots: 'derivada paràmetres funció racional extrem', demos: 'polinomi-condicions creixement'},
  'ana-23s-q2':   {nota: 'Recta tangent · apartats a) i b)  ·  Àrea d’un triangle · apartat c)', mots: 'derivada', demos: 'recta-tangent'},
  'ana-23s-q4':   {nota: 'Teorema de Bolzano · apartat a)  ·  Àrea entre dues corbes · apartat b)', mots: 'arrel continuïtat integral barrow exponencial', demos: 'bolzano area-corbes'},
  'ana-23s-q6':   {nota: 'Teorema de Pitàgores · apartat a)  ·  Optimització: àrea màxima · apartat b)', mots: 'derivada', demos: 'optimitzacio'},
  'ana-24i-q1':   {nota: 'Teorema de Bolzano · apartat a)  ·  Creixement i decreixement · apartat b)  ·  Límits i gràfica · apartat c)', mots: 'arrel monotonia màxims mínims derivada logaritme', demos: 'bolzano creixement grafica-funcio'},
  'ana-24i-q3':   {nota: 'Recta tangent amb un paràmetre · apartat a)  ·  Punts de tall de dues paràboles · apartat b)  ·  Àrea entre dues corbes · apartat c)', mots: 'integral barrow derivada', demos: 'recta-tangent area-corbes'},
  'ana-24i-q5':   {nota: 'Perímetre i àrea d’una figura · apartat a)  ·  Optimització: àrea màxima · apartat b)', mots: 'derivada cercle', demos: 'optimitzacio'},
  'ana-24j-q1':   {nota: 'Creixement i decreixement, màxims i mínims · apartat a)  ·  Asímptotes i gràfica · apartat b)  ·  Recta tangent · apartat c)', mots: 'monotonia extrems derivada logaritme límits', demos: 'creixement grafica-funcio recta-tangent'},
  'ana-24j-q3':   {nota: 'Punts d’una corba i equació d’una recta · apartat a)  ·  Àrea entre una corba i una recta · apartat b)', mots: 'integral barrow', demos: 'area-corbes'},
  'ana-24j-q5':   {nota: 'Funció del cost · apartat a)  ·  Optimització: cost mínim · apartat b)', mots: 'derivada volum', demos: 'optimitzacio'},
  'ana-24s-q1':   {nota: 'Teorema de Bolzano · apartat a)  ·  Creixement i decreixement, màxims i mínims · apartat b)', mots: 'arrel monotonia derivada polinomi', demos: 'bolzano creixement'},
  'ana-24s-q3':   {nota: 'Punts de tall amb els eixos · apartat a)  ·  Àrea entre dues corbes · apartats b) i c)', mots: 'integral barrow', demos: 'area-corbes'},
  'ana-24s-q5':   {nota: 'Optimització: àrea màxima · apartat a)  ·  Recta tangent · apartat b)', mots: 'derivada exponencial', demos: 'optimitzacio recta-tangent'},
  'ana-25i-q1':   {nota: 'Domini i punts de tall · apartat a)  ·  Creixement i decreixement, màxims i mínims · apartat b)  ·  Recta tangent · apartat c)', mots: 'monotonia derivada extrems', demos: 'domini creixement recta-tangent'},
  'ana-25i-q4a':  {nota: 'Superfície en funció del radi · apartat a)  ·  Optimització: superfície mínima · apartat b)', mots: 'derivada volum cilindre esfera', demos: 'optimitzacio'},
  'ana-25j-q1':   {nota: 'Punts de tall i asímptotes · apartat a)  ·  Recta tangent · apartats b) i c)', mots: 'límits derivada obliqua vertical funció racional', demos: 'asimptotes recta-tangent'},
  'ana-25j-q4a':  {nota: 'Àrea sota una corba, per calcular el cost d’un material', mots: 'integral barrow paràbola', demos: 'area-eix area-corbes'},
  'ana-25s-q1':   {nota: 'Equació d’una recta i àrea en funció del pendent · apartat a)  ·  Optimització: àrea mínima · apartat b)', mots: 'derivada', demos: 'optimitzacio'},
  'ana-25s-q3c':  {nota: 'Polinomi a partir de condicions: màxim i punt d’inflexió · apartat c)', mots: 'derivada coeficients sistema', demos: 'polinomi-condicions'},
  'ana-25s-q4a':  {nota: 'Funcions sinus i cosinus · apartat a)  ·  Àrea entre dues corbes · apartat b)', mots: 'integral barrow trigonometria punts de tall', demos: 'area-corbes'},
  'ana-26j-q1':   {nota: 'Continuïtat d’una funció a trossos · apartat 1.1  ·  Gràfica i àrea sota una corba · apartat 1.2  ·  Recta tangent · apartat 1.3', mots: 'límits integral barrow exponencial derivada', demos: 'continuitat area-eix recta-tangent'},
  'ana-26j-q4a':  {nota: 'Optimització: superfície mínima', mots: 'derivada cercle quadrat', demos: 'optimitzacio'},
  'ana-26j2-q1':  {nota: 'Punts de tall de dues corbes · apartat 1.1  ·  Àrea entre dues corbes · apartat 1.2  ·  Paràbola a partir de condicions · apartat 1.3', mots: 'integral barrow logaritme vèrtex', demos: 'area-corbes polinomi-condicions'},
  'ana-26j2-q4a': {nota: 'Recta tangent · apartat 4.1  ·  Punts crítics a partir de la gràfica de la derivada · apartat 4.2  ·  Àrea i regla de Barrow · apartat 4.3', mots: 'màxims mínims inflexió integral', demos: 'recta-tangent creixement barrow'},
  'ana-26s-q1':   {nota: 'Domini, creixement i decreixement, màxims i mínims · apartat 1.1  ·  Asímptotes i gràfica · apartat 1.2  ·  Recta normal · apartat 1.3', mots: 'monotonia extrems derivada límits', demos: 'creixement asimptotes grafica-funcio recta-tangent'},
  'ana-26s-q4a':  {nota: 'Volum d’una capsa · apartat 4.1  ·  Optimització: volum màxim · apartat 4.2', mots: 'derivada polinomi', demos: 'optimitzacio'},

  // Probabilitat
  'pro-24i-q4':   {nota: 'Probabilitat total · apartat a)  ·  Teorema de Bayes · apartat b)  ·  Distribució binomial · apartat c)', mots: 'arbre condicionada', demos: 'probabilitat-total bayes binomial'},
  'pro-24j-q4':   {nota: 'Regla de Laplace, sense reemplaçament · apartat a)  ·  Distribució binomial · apartat b)', mots: 'arbre succés contrari', demos: 'binomial'},
  'pro-24s-q4':   {nota: 'Distribució binomial i succés contrari · apartat a)  ·  Probabilitat total · apartat b)  ·  Teorema de Bayes · apartat c)', mots: 'arbre condicionada', demos: 'binomial probabilitat-total bayes'},
  'pro-25i-q3':   {nota: 'Probabilitat total · apartat a)  ·  Teorema de Bayes · apartat b)  ·  Paràmetre a partir d’una integral · apartat c)', mots: 'arbre condicionada barrow exponencial', demos: 'probabilitat-total bayes area-parametre'},
  'pro-25j-q3':   {nota: 'Probabilitat total · apartat a)  ·  Distribució binomial · apartat b)  ·  Màxim d’una funció · apartat c)', mots: 'arbre derivada optimització', demos: 'probabilitat-total binomial extrems'},
  'pro-25s-q3ab': {nota: 'Probabilitat total · apartat a)  ·  Teorema de Bayes · apartat b)', mots: 'arbre condicionada', demos: 'probabilitat-total bayes'},
  'pro-26j-q3':   {nota: 'Probabilitat total · apartat 3.1  ·  Teorema de Bayes · apartat 3.2  ·  Teorema de Bolzano · apartat 3.3', mots: 'arbre condicionada arrel', demos: 'probabilitat-total bayes bolzano'},
  'pro-26j2-q3':  {nota: 'Probabilitat total · apartat 3.1  ·  Teorema de Bayes · apartat 3.2  ·  Màxim i mínim en un interval · apartat 3.3', mots: 'arbre condicionada derivada logaritme absoluts', demos: 'probabilitat-total bayes extrems-interval'},
  'pro-26s-q3':   {nota: 'Distribució binomial · apartats 3.1 i 3.2  ·  Àrea entre dues corbes · apartat 3.3', mots: 'succés contrari integral barrow', demos: 'binomial area-corbes'},
};
