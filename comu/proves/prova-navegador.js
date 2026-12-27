// Proves de navegador de les dues webs (Matemàtiques i CCSS, totes dues amb repas.js), a l'ordinador i al mòbil.
// Ús:  node comu/proves/prova-navegador.js [node_modules amb pdfjs-dist@3.11.174 i katex@0.16.9] [carpeta per a les captures] [mates|ccss]
// Cal Playwright amb Chromium. Sense pdfjs-dist no es comprova el visor del mòbil, i sense katex no s'obre cap DEMO (es diu).
// No surt mai a Internet: el servidor és local, i pdf.js i KaTeX es llegeixen de la carpeta.
'use strict';
const {chromium, devices} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const {carregaPagines, adreces} = require('./pagines.js');

const ARREL = path.resolve(__dirname, '..', '..');

/** Els colors de base que diu un full d'estil: el fons de la pàgina i la capçalera. */
const colorsDe = (full, capcalera = full) => [['bg', full], ['hd-bg', capcalera]].map(([v, f]) => fs.readFileSync(path.join(ARREL, f), 'utf8').match(new RegExp(`--${v}:\\s*(#[0-9a-f]{6})`))[1]).join(' i ');

/** Què es prova a cada web. */
const WEBS = {
  mates: {
    base: '/', torna: '/index.html', clauFets: 'pau-done', altraClau: 'pau-ccss-done',
    colors: {web: colorsDe('comu/repas.css'), demo: colorsDe('procediments/estil.css')},
    pistes: 'pro-25j-q3', solucio: ['alg-24j-q2', 'Sistema'], fet: ['alg-24j-q2', 'algebra'],
    video: ['ana-24j-q1', 'bW5Cz1lC4TA'], senseVideo: 'ana-24j-q5',
    cerques: [['bayes', 5], ['bayess', 5], ['bolzano', 4], ['integral', 12], ['rang', 10], ['gauss', 10], ['2024', 15], ['binomial', 5], ['optimització', 10], ['asímptota', 3]],
    llarg: ['ana-24s-q3', 3], sis: ['ana-24j-q1', 'geo-24j-q6', 'alg-24j-q2', 'pro-24j-q4', 'ana-25j-q1'],
    propis: [],
    editor: {adreca: 'procediments/recta-tangent.html', conserva: 1, carrega: {mode: 2, text: /pendent/},
      avis: {mode: 0, tecles: [['coeficient de x al quadrat', 'ArrowDown', 2], ['coeficient de x', 'ArrowUp', 3]], text: /ha de dependre de x.*la pissarra continua amb les dades d'abans/}},
  },
  ccss: {
    base: '/ccss/', torna: '/ccss/index.html', clauFets: 'pau-ccss-done', altraClau: 'pau-done',
    colors: {web: colorsDe('comu/paleta-ccss.css', 'comu/repas.css'), demo: colorsDe('comu/paleta-ccss.css', 'procediments/estil.css')},
    pistes: 'pro-25j-q3', solucio: ['alg-24j-q2', 'Sofàs'], fet: ['alg-24j-q2', 'algebra'],
    video: ['pro-25j-q3', 'CoPA9NIUrz4'], senseVideo: 'ana-24j-q1',
    cerques: [['bayes', 10], ['bayess', 10], ['interval de confiança', 8], ['ingressos', 8], ['matrius', 8], ['gauss', 10], ['2024', 15], ['binomial', 2], ['programació lineal', 3], ['optimització', 5], ['asímptota', 2]],
    llarg: ['tra-26s-q4b', 3], sis: ['ana-24j-q1', 'ana-24j-q3', 'alg-24j-q2', 'pro-24j-q5', 'pro-24j-q6'],
    // els procediments que només són de CCSS, amb tots els seus exemples (llegits de la carpeta): també es miren al mòbil
    propis: carregaPagines(path.join(ARREL, 'ccss/procediments')).flatMap(adreces),
    editor: {adreca: 'procediments/interval.html', carrega: {mode: 1, text: /minuts/},
      avis: {mode: 1, tecles: [['mitjana de la mostra', 'ArrowDown', 23]], text: /nombres negatius.*la pissarra continua amb les dades d'abans/}},
  },
};
const local = (paquet, fitxer) => process.argv[2] && fs.existsSync(path.join(process.argv[2], paquet, fitxer)) ? path.join(process.argv[2], paquet) : null;
const PDFJS = local('pdfjs-dist', 'build/pdf.min.js');
const KATEX = local('katex', 'dist/katex.min.js');
const CAPTURES = process.argv[3] || null;
if (CAPTURES) fs.mkdirSync(CAPTURES, {recursive: true});
let nomWeb = '';

let errors = 0, fetes = 0;
function espera(cond, text) { fetes++; if (!cond) { errors++; console.log(`  MALAMENT (${nomWeb}):`, text); } }

const TIPUS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.pdf': 'application/pdf', '.png': 'image/png'};
const peticions = [];
const servidor = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  peticions.push(p);
  const f = path.join(ARREL, p);
  if (!f.startsWith(ARREL) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, {'content-type': TIPUS[path.extname(f)] || 'application/octet-stream'});
  r.end(fs.readFileSync(f));
});

/** Pàgina nova sense Internet; pdf.js surt de la carpeta (o de cap lloc, per provar que la web no es trenca). */
async function pagina(context, {pdfjs = true} = {}) {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => {
    const serveix = f => r.fulfill({path: f, headers: {'access-control-allow-origin': '*'}});
    let m = r.request().url().match(/pdf\.js\/3\.11\.174\/(.+)$/);
    if (m && pdfjs && PDFJS) return serveix(path.join(PDFJS, 'build', m[1]));
    m = r.request().url().match(/KaTeX\/0\.16\.9\/([^?]+)/);
    if (m && KATEX) return serveix(path.join(KATEX, 'dist', m[1]));
    return r.abort();
  });
  const p = await context.newPage();
  p.on('pageerror', e => espera(false, 'error de JavaScript: ' + e.message));
  return p;
}
/**
 * L'editor d'un DEMO amb variants (David, 27/12/2026): en canviar de variant, les dades es conserven si hi lliguen i, si no, es carrega
 * el primer exemple de la nova; «Un altre exemple» dona sempre dades noves que valen; i l'avís de les que no valen es veu sense
 * desplaçar la pàgina, i no mou l'editor.
 */
async function provaEditor(p, adreca, {conserva, carrega, avis}) {
  const valors = () => p.evaluate(() => procediment.valors), enunciat = () => p.locator('.enunciat').textContent();     // al pas 0 no es veu
  const llest = () => p.waitForTimeout(350);
  await p.goto(adreca);
  const inicials = await valors();
  if (conserva !== undefined) {
    await p.locator('.exemple').nth(1).click(); await llest();
    const abans = await valors();
    await p.locator('.mode').nth(conserva).click(); await llest();
    const ara = await valors();
    espera(Object.keys(abans).filter(k => abans[k] !== ara[k]).length === 1, 'dues variants amb les mateixes dades les conserven: ' + JSON.stringify(ara));
  }
  await p.locator('.mode').nth(carrega.mode).click(); await llest();
  espera(await p.locator('.exemple[aria-pressed="true"]').count() === 1 && carrega.text.test(await enunciat()), 'una variant amb unes altres dades carrega el seu primer exemple: ' + await enunciat());
  const vistes = new Set();
  for (let i = 0; i < 6; i++) {
    await p.getByRole('button', {name: 'Un altre exemple'}).click(); await llest();
    vistes.add(JSON.stringify(await valors()));
    espera(carrega.text.test(await enunciat()) && await p.locator('.error-editor').isHidden() && await p.evaluate(() => procediment.total > 5), '«Un altre exemple» dona dades que valen, de la mateixa variant');
  }
  espera(vistes.size >= 5, `«Un altre exemple» repeteix dades (${vistes.size} de 6)`);
  await p.locator('.mode').nth(0).click(); await llest();
  espera(JSON.stringify(await valors()) === JSON.stringify(inicials), 'en tornar a la primera variant, el primer exemple');
  const lloc = () => p.locator('.fletxa:visible').last().evaluate(b => b.getBoundingClientRect().top + scrollY);
  await p.locator('.mode').nth(avis.mode).click(); await llest();
  const y = await lloc();
  for (const [nom, tecla, cops] of avis.tecles) for (let i = 0; i < cops; i++) await p.getByRole('spinbutton', {name: nom, exact: true}).press(tecla);
  await p.evaluate(() => scrollTo(0, 0)); await llest();
  const {visible, tapa} = await p.locator('.error-editor').evaluate(e => { const a = e.getBoundingClientRect(), b = document.querySelector('.enunciat').getBoundingClientRect();
    return {visible: !e.hidden && a.top >= 0 && a.bottom <= innerHeight, tapa: a.top <= b.top + 2 && a.bottom > b.top + 20}; });
  espera(visible && tapa && avis.text.test(await text(p, '.error-editor')), 'l\'avís es veu a dalt, a sobre de l\'enunciat: ' + await text(p, '.error-editor'));
  espera(Math.abs(await lloc() - y) < 1, 'l\'avís no mou les fletxes');
  await p.locator('.exemple').nth(0).click(); await llest();
  espera(await p.locator('.error-editor').isHidden(), 'un exemple treu l\'avís');
}

/**
 * Repassa tots els passos d'un DEMO obert (s'executa a la pàgina) i torna què hi ha malament: fórmules que KaTeX no dibuixa, coses
 * que surten per la dreta, caselles de l'editor buides, unitats o signes de puntuació que podrien quedar sols a la línia de sota, i
 * fórmules d'un text partides en dues línies tot i que hi caben senceres.
 */
function miraPassos() {
  const UNITAT = '(?:€|%|k?g|[ck]?m[²³]?|h|minuts?|hores?|dies|anys|punts?|euros|litres?)(?![\\p{L}\\d])';
  const separada = new RegExp(`\\d ${UNITAT}`, 'u'), capAqui = new RegExp(`^(?: ${UNITAT}|[.,;:?!)»])`, 'u'), mal = [];
  const diu = (que, el) => mal.push(`${que}: «${el.textContent.trim().slice(0, 60)}»`);
  procediment.senseInici();
  for (let i = 0; i < procediment.total; i++) {
    procediment.salta(i);
    const abans = mal.length;
    document.querySelectorAll('.katex-error').forEach(e => diu('KaTeX no dibuixa', e));
    if (document.documentElement.scrollWidth > innerWidth) mal.push(`${document.documentElement.scrollWidth - innerWidth} px surten per la dreta`);
    for (const e of document.querySelectorAll('[role=spinbutton]')) if (e.offsetParent && !e.textContent.trim()) mal.push(`casella buida: ${e.getAttribute('aria-label')}`);
    const textos = document.createTreeWalker(document.getElementById('procediment'), NodeFilter.SHOW_TEXT);
    for (let n = textos.nextNode(); n; n = textos.nextNode()) {
      if (n.parentElement.closest('.katex, svg, select, .junts') || getComputedStyle(n.parentElement).whiteSpace === 'nowrap') continue;
      const formula = n.previousSibling && n.previousSibling.classList && n.previousSibling.classList.contains('katex');
      if (separada.test(n.data) || (formula && capAqui.test(n.data))) diu('es pot separar', n.parentElement);
    }
    for (const f of document.querySelectorAll('.text-pas .katex, .enunciat .katex, .fila.text .katex, .nota .katex, .resum .katex, .avis .katex')) {
      const trossos = [...f.querySelectorAll('.base')].map(t => t.getBoundingClientRect());
      if (!f.offsetParent || Math.max(...trossos.map(t => t.top)) < Math.min(...trossos.map(t => t.bottom)) - 1) continue;   // tota en una línia
      let columna = f.parentElement;
      while (getComputedStyle(columna).display.startsWith('inline')) columna = columna.parentElement;
      const e = getComputedStyle(columna), lloc = columna.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight);
      if (trossos.reduce((s, t) => s + t.width, 0) < lloc) diu('fórmula partida en dues línies', f);
    }
    if (mal.length > abans) return [`pas ${i + 1}: ${mal.slice(abans).join(' · ')}`];
  }
  return mal;
}
const captura = (p, nom) => (CAPTURES ? p.screenshot({path: path.join(CAPTURES, `${nomWeb}-${nom}.png`)}) : null);
const text = (p, sel) => p.locator(sel).first().innerText();
/** Els colors de base que es veuen de debò a la pàgina oberta, escrits com colorsDe. */
const colorsBase = p => p.evaluate(() => [document.body, document.querySelector('.capcalera')].map(e =>
  '#' + getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).map(x => Number(x).toString(16).padStart(2, '0')).join('')).join(' i '));

async function prova(b, nom) {
  nomWeb = nom;
  const web = WEBS[nom], URL_WEB = `http://127.0.0.1:${servidor.address().port}${web.base}`;

  console.log(`${nom}: ordinador`);
  {
    const c = await b.newContext({viewport: {width: 1280, height: 720}});
    // El Chromium sense finestra diu que no sap mostrar PDF; un d'ordinador sí que en sap.
    await c.addInitScript(() => Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', {get: () => true}));
    const p = await pagina(c);
    await p.goto(URL_WEB);
    espera(await p.locator('.targeta').count() === 4, 'quatre targetes');
    const colors = await p.$$eval('.targeta h2', hs => hs.map(h => getComputedStyle(h).color));
    espera(new Set(colors).size === 4, 'cada categoria té el títol del seu color: ' + colors);
    espera(await colorsBase(p) === web.colors.web, `els colors de base són els d'aquesta web: ${await colorsBase(p)}, i no ${web.colors.web}`);
    const n = await p.evaluate(() => Object.values(EXERS).map(l => l.length));
    const recomptes = await p.$$eval('.recompte', rs => rs.map(r => parseInt(r.textContent, 10)));
    espera(String(n) === String(recomptes), `recomptes ${recomptes}, exercicis ${n}`);
    await captura(p, 'inici');

    // llista → exercici → enrere: l'adreça canvia, es comença a dalt i en tornar es recupera la posició
    await p.getByRole('link', {name: 'Problemes: Anàlisi'}).click();
    espera(p.url().endsWith('#/analisi'), 'adreça de la llista');
    await p.waitForSelector('.exercici');
    espera(await p.locator('.exercici').count() === await p.evaluate(() => EXERS.analisi.length), 'hi són tots els exercicis d\'anàlisi');
    await captura(p, 'llista');
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(80);
    const y = await p.evaluate(() => scrollY);
    espera(y > 100, 'la llista és llarga');
    peticions.length = 0;
    await p.locator('.exercici a').last().click();
    await p.waitForTimeout(250);
    espera(await p.evaluate(() => scrollY) === 0, 'en obrir un exercici es comença a dalt');
    espera(await p.evaluate(() => document.querySelector('h2').getBoundingClientRect().top >= 0), 'es veu el títol de l\'exercici');
    const pdfs = peticions.filter(q => q.endsWith('.pdf'));
    espera(pdfs.length === 1 && pdfs[0].endsWith('-e.pdf'), 'només es demana el PDF de l\'enunciat: ' + pdfs);
    espera(!await p.evaluate(() => 'pdfjsLib' in window), 'a l\'ordinador no es carrega pdf.js');
    await captura(p, 'exercici');
    await p.goBack();
    await p.waitForTimeout(120);
    espera(Math.abs(await p.evaluate(() => scrollY) - y) < 3, 'amb «enrere» es torna on s\'havia deixat');
    await p.locator('.exercici a').last().click();
    await p.waitForTimeout(80);
    await p.getByRole('link', {name: '← Torna a la llista'}).click();
    await p.waitForTimeout(150);
    espera(Math.abs(await p.evaluate(() => scrollY) - y) < 3, 'amb «Torna a la llista», també');
    espera(p.url().endsWith('#/analisi'), 'i l\'adreça és la de la llista');

    // pestanyes: amb el ratolí i amb les fletxes; l'adreça porta la pestanya
    await p.goto(URL_WEB + '#/' + web.pistes);
    await p.waitForTimeout(120);
    await p.getByRole('tab', {name: /Pistes/}).click();
    espera(p.url().endsWith(`#/${web.pistes}/pistes`), 'adreça de les pistes: ' + p.url());
    espera((await p.locator('#panell-pistes iframe').getAttribute('src')).startsWith(`data/${web.pistes}-p.pdf`), 'PDF de la pista');
    await p.keyboard.press('ArrowRight');
    espera(await p.getByRole('tab', {name: /Solució/}).getAttribute('aria-selected') === 'true', 'les fletxes canvien de pestanya');
    espera(await p.locator('#panell-pistes').isHidden() && await p.locator('#panell-solucio').isVisible(), 'només es veu un panell');

    // enllaç directe a una pestanya; adreça desconeguda → inici
    await p.goto('about:blank');
    await p.goto(URL_WEB + `#/${web.solucio[0]}/solucio`);
    await p.waitForTimeout(120);
    espera(await p.locator('#panell-solucio').isVisible(), 'enllaç directe a la solució');
    espera((await p.title()).startsWith(web.solucio[1]), 'títol de la pestanya del navegador: ' + await p.title());
    await p.goto('about:blank');
    await p.goto(URL_WEB + '#/no-existeix');
    espera(await p.locator('.targeta').count() === 4, 'una adreça desconeguda porta a l\'inici');

    // vídeo: la pestanya només hi és si l'exercici en té
    if (web.video) {
      await p.goto('about:blank');
      await p.goto(URL_WEB + '#/' + web.video[0]);
      await p.getByRole('tab', {name: /Vídeo/}).click();
      espera((await p.locator('#panell-video iframe').getAttribute('src')).includes('/embed/' + web.video[1]), 'el vídeo és el de config.js');
      espera(p.url().endsWith(`#/${web.video[0]}/video`), 'adreça del vídeo');
    }
    await p.goto('about:blank');
    await p.goto(URL_WEB + '#/' + web.senseVideo);
    await p.waitForTimeout(80);
    espera(await p.getByRole('tab', {name: /Vídeo/}).count() === 0, 'sense vídeo no hi ha pestanya');

    // «Fet»: es marca, es veu a la llista i a la targeta, i es recorda
    await p.goto('about:blank');
    await p.goto(URL_WEB + '#/' + web.fet[0]);
    await p.getByRole('button', {name: 'Marca com a fet'}).click();
    espera(await text(p, '.boto-fet') === '✓ Fet', 'el botó diu «✓ Fet»');
    await p.reload();
    await p.goto(URL_WEB + '#/' + web.fet[1]);
    await p.waitForTimeout(80);
    espera(await p.locator('.exercici.es-fet').count() === 1, 'la llista ho recorda');
    await p.goto(URL_WEB + '#/');
    await p.waitForTimeout(80);
    espera(/1 fet/.test(await text(p, '.recompte')), 'la targeta compta els fets');
    espera(await p.evaluate(k => localStorage.getItem(k), web.clauFets) === JSON.stringify([web.fet[0]]), 'els «Fet» es desen on toca');
    espera(await p.evaluate(k => localStorage.getItem(k), web.altraClau) === null, 'no toca els «Fet» de l\'altra web');

    // buscador
    const camp = p.getByRole('searchbox');
    const EXERCICI = '.exercici:not(.es-demo)';
    const cerca = async q => { await camp.fill(q); return p.locator(EXERCICI).count(); };
    for (const [q, minim] of web.cerques) {
      const k = await cerca(q);
      espera(k >= minim, `«${q}»: ${k} resultats (n'esperava ${minim} o més)`);
    }
    espera(await cerca('xyzxyz') === 0 && /Cap exercici/.test(await text(p, '.resum-cerca')), 'cerca sense resultats');
    await cerca('bayes');
    await captura(p, 'cerca');
    espera(await p.locator('.targetes').isHidden(), 'cercant, no es veuen les targetes');
    // les DEMO surten primer, amb el nombre al resum, i porten a la seva pàgina
    espera(await p.locator('.es-demo').count() >= 1 && /^\d+ DEMO i \d+ exercicis amb «bayes»$/.test(await text(p, '.resum-cerca')), 'el cercador troba les DEMO: ' + await text(p, '.resum-cerca'));
    espera(await p.locator('.exercici').first().evaluate(e => e.classList.contains('es-demo')) && /bayes\.html/.test(await p.locator('.es-demo a').first().getAttribute('href')), 'la DEMO de Bayes, la primera');
    await p.locator(EXERCICI + ' a').first().click();
    await p.waitForTimeout(80);
    // la fitxa de l'exercici enllaça les DEMO de les seves tècniques
    const enllacos = await p.$$eval('.demos-exercici a', as => as.map(a => a.pathname));
    espera(enllacos.some(a => a.endsWith('/bayes.html')) && enllacos.every(a => fs.existsSync(path.join(ARREL, a))), 'la fitxa enllaça les seves DEMO: ' + enllacos);
    await p.getByRole('link', {name: '← Torna a la cerca'}).click();
    await p.waitForTimeout(80);
    espera(await camp.inputValue() === 'bayes' && await p.locator(EXERCICI).count() >= 5, 'en tornar, la cerca hi és');
    await camp.press('Escape');
    espera(await p.locator('.targeta').count() === 4 && await p.locator('.targetes').isVisible(), 'Escape esborra la cerca');

    // DEMO: tots els enllaços existeixen; Escape i un clic a fora tanquen el quadre
    for (const boto of await p.getByRole('button', {name: /^Demo:/}).all()) {
      const fons = () => boto.evaluate(e => getComputedStyle(e).backgroundColor);
      const abans = await fons();
      await boto.hover();
      await p.waitForTimeout(250);
      espera(await fons() !== abans, 'el botó DEMO canvia quan hi passa el ratolí');
      await boto.click();
      espera(await p.locator('dialog').evaluate(d => d.open), 'el quadre DEMO s\'obre');
      for (const href of await p.$$eval('dialog a', as => as.map(a => a.getAttribute('href')))) {
        const f = path.join(ARREL, web.base, href.split(/[?#]/)[0]);
        espera(fs.existsSync(f), 'existeix ' + href);
      }
      await captura(p, 'demo');
      await p.keyboard.press('Escape');
      espera(!await p.locator('dialog').evaluate(d => d.open), 'Escape tanca el quadre');
    }
    await p.getByRole('button', {name: /^Demo:/}).first().click();
    await p.mouse.click(4, 4);
    espera(!await p.locator('dialog').evaluate(d => d.open), 'un clic a fora tanca el quadre');

    // clicar la targeta, fora dels botons, no fa res
    await p.locator('.targeta h2').first().click();
    espera(!await p.locator('dialog').evaluate(d => d.open) && await p.locator('.targeta').count() === 4, 'la targeta, sola, no obre res');

    // cada DEMO arrenca, tots els passos es veuen bé, i el botó «← Repàs PAU» torna a la seva web
    if (KATEX) {
      for (const href of await p.evaluate(() => Object.values(DEMOS).flat().map(d => d[0]))) {
        await p.goto(URL_WEB + href);
        espera(await p.evaluate(() => typeof procediment === 'object' && procediment.total > 0), href + ' arrenca');
        espera(await p.locator('.avis').evaluate(a => !a.textContent.trim()).catch(() => true), href + ' no dona cap avís');
        espera(await p.locator('a.torna').evaluate(a => a.pathname) === web.torna, `${href} torna a ${web.torna}`);
        espera(await colorsBase(p) === web.colors.demo, `${href} té els colors de l'altra web: ${await colorsBase(p)}, i no ${web.colors.demo}`);
        const mal = await p.evaluate(miraPassos);
        espera(!mal.length, `${href}, ${mal}`);
      }
      await provaEditor(p, URL_WEB + web.editor.adreca, web.editor);
    } else console.log('  (sense katex: no s\'obre cap DEMO)');
    await c.close();

    // els procediments propis, amb tots els exemples, a l'ordinador i al mòbil (alhora)
    if (KATEX) await Promise.all([{width: 1280, height: 680}, {width: 390, height: 780}].map(async viewport => {
      const d = await b.newContext({viewport}), pag = await pagina(d);
      for (const a of web.propis) {
        await pag.goto(URL_WEB + 'procediments/' + a);
        const mal = await pag.evaluate(miraPassos);
        espera(!mal.length, `${a} (${viewport.width} px), ${mal}`);
      }
      await d.close();
    }));
  }

  console.log(`${nom}: mòbil` + (PDFJS ? '' : ' (sense pdfjs-dist: el visor no es comprova)'));
  {
    const c = await b.newContext({...devices['Pixel 7']});
    const p = await pagina(c);
    await p.goto(URL_WEB);
    espera(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'l\'inici no surt per la dreta');
    await captura(p, 'mobil-inici');
    await p.getByRole('link', {name: 'Problemes: Probabilitat'}).click();
    espera(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'la llista no surt per la dreta');
    await captura(p, 'mobil-llista');
    if (PDFJS) {
      const treballadors = new Set();
      p.on('worker', w => { treballadors.add(w); w.on('close', () => treballadors.delete(w)); });
      const obre = async id => { await p.evaluate(h => { location.hash = h; }, '#/' + id); await p.waitForSelector('.panell:not([hidden]) canvas', {timeout: 15000}); };
      await obre(web.llarg[0]);
      const fulls = await p.locator('#panell-enunciat canvas').count();
      espera(fulls === web.llarg[1], `es veuen tots els fulls de l'enunciat, un sota l'altre (${fulls})`);
      const proporcio = () => p.$$eval('#panell-enunciat canvas', cs => cs.map(k => (k.clientWidth / k.clientHeight) / (k.width / k.height)));
      espera((await proporcio()).every(x => Math.abs(x - 1) < 0.02), 'els fulls no es deformen');
      await captura(p, 'mobil-exercici');
      const {width, height} = p.viewportSize();
      const ampleAbans = await p.locator('canvas').first().evaluate(k => k.clientWidth);
      await p.setViewportSize({width: height, height: width});
      await p.waitForFunction(a => document.querySelector('canvas').clientWidth > a * 1.3, ampleAbans, {timeout: 8000}).catch(() => espera(false, 'en girar el mòbil, el full s\'eixampla'));
      await p.waitForTimeout(300);
      espera((await proporcio()).every(x => Math.abs(x - 1) < 0.02), 'en girar el mòbil, tampoc no es deformen');
      await p.setViewportSize({width, height});
      for (const id of web.sis) await obre(id);
      await p.waitForTimeout(400);
      espera(treballadors.size <= 1, `queden ${treballadors.size} treballadors de pdf.js oberts`);
      await p.getByRole('tab', {name: /Solució/}).click();
      await p.waitForSelector('#panell-solucio canvas');
      espera(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'l\'exercici no surt per la dreta');
    }
    await c.close();
  }

  if (PDFJS) {                                                               // l'iPad diu que és un Mac i que sap mostrar PDF, però en un iframe només n'ensenya el primer full
    console.log(`${nom}: iPad (simulat)`);
    const c = await b.newContext({viewport: {width: 1180, height: 820}, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'});
    await c.addInitScript(() => { for (const [k, v] of [['maxTouchPoints', 5], ['pdfViewerEnabled', true]]) Object.defineProperty(Navigator.prototype, k, {get: () => v}); });
    const p = await pagina(c);
    await p.goto(URL_WEB + '#/' + web.llarg[0]);
    await p.waitForSelector('#panell-enunciat canvas', {timeout: 15000}).catch(() => {});
    espera(await p.locator('#panell-enunciat canvas').count() === web.llarg[1] && !await p.locator('iframe').count(), 'a l\'iPad es veuen tots els fulls');
    await captura(p, 'ipad');
    await c.close();
  }

  console.log(`${nom}: mòbil sense pdf.js (el CDN no respon)`);
  {
    const c = await b.newContext({...devices['Pixel 7']});
    const p = await pagina(c, {pdfjs: false});
    await p.goto(URL_WEB + '#/ana-24j-q1');
    await p.waitForSelector('.estat.error');
    espera(await p.locator('.accions a').first().getAttribute('href') === 'data/ana-24j-q1-e.pdf', 'queda l\'enllaç per obrir el PDF');
    await p.getByRole('link', {name: '← Torna a la llista'}).click();
    await p.waitForSelector('.exercici', {timeout: 5000}).catch(() => espera(false, 'la resta de la web funciona'));
    await c.close();
  }
}

(async () => {
  await new Promise(fet => servidor.listen(0, '127.0.0.1', fet));
  const b = await chromium.launch();
  for (const nom of process.argv[4] ? [process.argv[4]] : Object.keys(WEBS)) await prova(b, nom);
  await b.close();
  servidor.close();
  console.log(errors ? `${errors} errors de ${fetes} comprovacions` : `Tot correcte: ${fetes} comprovacions`);
  process.exit(errors ? 1 : 0);
})();
