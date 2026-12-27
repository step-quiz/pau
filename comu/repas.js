/* ═══════════════════════════════════════════════════════════════════
   repas.js — Una web de repàs de la PAU: inici, buscador, llistes,
   exercicis (enunciat, pistes, solució, vídeo) i visor de PDF
   ───────────────────────────────────────────────────────────────────
   És el mateix codi per a qualsevol matèria: les dades (exercicis,
   categories, procediments DEMO, colors…) arriben a la configuració.
     Repas.inicia(configuració)      munta la web dins de <main>
     Repas.Cerca                     el buscador, sense DOM (per a les proves)
   La fan servir la web de Matemàtiques (index.html i exercicis.js, a l'arrel) i la
   de CCSS (ccss/).

   Adreces (el botó «enrere» del navegador funciona, i es poden compartir):
     #/                    inici
     #/algebra             la llista d'una categoria
     #/alg-24j-q2          un exercici
     #/alg-24j-q2/pistes   un exercici, a la pestanya de pistes (o solucio, video)

   Depèn de repas.css. pdf.js només es carrega si el navegador no sap
   mostrar un PDF dins de la pàgina (mòbils, iPad).
   ═══════════════════════════════════════════════════════════════════ */
(function (arrel) {
'use strict';

/* ── 1. BUSCADOR (pur: no toca la pàgina) ──────────────────────────────
   Cerca a títol, any, convocatòria, id, categoria i etiquetes (config.js).
   Sense accents ni majúscules; si hi ha diverses paraules, han de sortir
   totes. Tolera faltes d'escriptura («bolzaano», «rectas tangent»): una
   paraula cercada també coincideix amb una de l'exercici si es diferencien
   en 1 lletra (paraules de 4 o 5 lletres) o 2 (de 6 o més). Les de 3 lletres
   o menys i les que porten xifres (2024) són exactes. */
const Cerca = (function () {
  const PARAULES = /[\p{L}\p{N}]+/gu;

  /** Minúscules i sense accents, caràcter a caràcter: la longitud no canvia (cal per ressaltar). */
  const normalitza = s => s.split('').map(c => c.normalize('NFD')[0].toLowerCase()[0]).join('');

  /** Paraules de la consulta. Els articles apostrofats (l', d') no compten: «punt d'inflexió» → punt, inflexio. */
  function termes(consulta) {
    const tots = normalitza(consulta).match(PARAULES) || [];
    const llargs = tots.filter(t => t.length > 1 || /\d/.test(t));
    return llargs.length ? llargs : tots;
  }

  /** Distància de Levenshtein entre dues paraules. */
  function distancia(a, b) {
    let anterior = Array.from({length: b.length + 1}, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const fila = [i];
      for (let j = 1; j <= b.length; j++) {
        fila[j] = a[i - 1] === b[j - 1] ? anterior[j - 1] : 1 + Math.min(anterior[j], fila[j - 1], anterior[j - 1]);
      }
      anterior = fila;
    }
    return anterior[b.length];
  }

  const llindar = t => (/\d/.test(t) || t.length <= 3 ? 0 : t.length <= 5 ? 1 : 2);
  function semblant(t, paraula) {
    const l = llindar(t);
    return l > 0 && Math.abs(paraula.length - t.length) <= l && distancia(t, paraula) <= l;
  }

  /**
   * Fitxes [{text, …}] que contenen totes les paraules de la consulta: primer les coincidències
   * exactes i, dins de cada grup, els anys més nous (fitxa.any). «text» ja ha d'estar normalitzat.
   */
  function cerca(fitxes, consulta) {
    const paraulesCercades = termes(consulta);
    if (!paraulesCercades.length) return [];
    const trobades = [];
    for (const fitxa of fitxes) {
      const paraules = fitxa.text.match(PARAULES) || [];
      let aproximades = 0;
      const totes = paraulesCercades.every(t => {
        if (fitxa.text.includes(t)) return true;
        if (paraules.some(p => semblant(t, p))) { aproximades++; return true; }
        return false;
      });
      if (totes) trobades.push({fitxa, aproximades});
    }
    return trobades
      .sort((a, b) => a.aproximades - b.aproximades || b.fitxa.any - a.fitxa.any)
      .map(t => t.fitxa);
  }

  /** Talla el text en trossos [{text, marcat}], amb les paraules cercades marcades. */
  function ressalta(text, consulta) {
    const n = normalitza(text);
    const marcat = new Array(text.length).fill(false);
    const marca = (des, fins) => marcat.fill(true, des, fins);
    for (const t of termes(consulta)) {
      let i = n.indexOf(t);
      if (i < 0) for (const m of n.matchAll(PARAULES)) { if (semblant(t, m[0])) marca(m.index, m.index + m[0].length); }
      for (; i >= 0; i = n.indexOf(t, i + 1)) marca(i, i + t.length);
    }
    const trossos = [];
    for (let i = 0; i < text.length; i++) {
      const ultim = trossos[trossos.length - 1];
      if (ultim && ultim.marcat === marcat[i]) ultim.text += text[i];
      else trossos.push({text: text[i], marcat: marcat[i]});
    }
    return trossos;
  }

  return Object.freeze({normalitza, termes, distancia, cerca, ressalta});
})();


/* ── 2. UTILITATS ──────────────────────────────────────────────────── */

/** Crea un element: element('a', {class: 'x', href: '#', text: 'Hola'}, [fills]). */
function element(etiqueta, atributs = {}, fills = []) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'cat') e.style.setProperty('--cat', v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...[].concat(fills).filter(Boolean));
  return e;
}

const plural = (n, un, molts) => `${n} ${n === 1 ? un : molts}`;

/** Un conjunt d'ids desat al navegador (els exercicis fets). Si no es pot desar, dura fins que es tanca la pàgina. */
function conjuntDesat(clau) {
  let conjunt = new Set();
  const llegeix = () => {
    try { conjunt = new Set(JSON.parse(localStorage.getItem(clau) || '[]')); } catch (e) { /* sense emmagatzematge, o malmès */ }
  };
  llegeix();
  addEventListener('storage', e => { if (e.key === clau) llegeix(); });      // canvis fets en una altra pestanya
  return {
    te: id => conjunt.has(id),
    commuta(id) {
      if (!conjunt.delete(id)) conjunt.add(id);
      try { localStorage.setItem(clau, JSON.stringify([...conjunt])); } catch (e) { /* mode privat */ }
      return conjunt.has(id);
    },
  };
}


/* ── 3. VISOR DE PDF ───────────────────────────────────────────────── */

const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

/**
 * El navegador sap mostrar un PDF dins d'un iframe? Els mòbils Android, no; l'iPhone i l'iPad només n'ensenyen
 * el primer full (i l'iPad es presenta com un Mac: es reconeix perquè la pantalla és tàctil).
 */
function teVisorPropi() {
  const agent = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  return !apple && !/Android/.test(agent) && navigator.pdfViewerEnabled !== false;
}

let promesaPdfjs = null;
/** Carrega pdf.js, un sol cop i només quan cal. Si falla, la propera vegada ho torna a provar. */
function carregaPdfjs() {
  if (!promesaPdfjs) {
    promesaPdfjs = new Promise((fet, error) => {
      document.head.append(element('script', {
        src: PDFJS + 'pdf.min.js',
        onload: () => { pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; fet(pdfjsLib); },
        onerror: () => { promesaPdfjs = null; error(new Error('No s\'ha pogut carregar pdf.js')); },
      }));
    });
  }
  return promesaPdfjs;
}

/** Visor d'un PDF. Torna {el, tanca}: «tanca» allibera la memòria i s'ha de cridar en canviar d'exercici. */
function creaVisor(url, titol) {
  const fitxer = url.split('/').pop();
  const accions = element('div', {class: 'accions'}, [
    element('span', {text: fitxer}),
    element('a', {class: 'enllac', href: url, target: '_blank', rel: 'noopener', text: 'Obre en una pestanya nova ↗'}),
  ]);
  if (teVisorPropi()) {
    const marc = element('iframe', {src: url + '#pagemode=none&navpanes=0&view=FitH', title: `${titol} (PDF)`});
    return {el: element('div', {class: 'visor'}, [marc, accions]), tanca() {}};
  }

  const estat = element('p', {class: 'estat', role: 'status', text: 'Carregant el PDF…'});
  const fulls = element('div', {class: 'fulls'}, [estat]);
  let doc = null, tasca = null, tancat = false, torn = 0, ampleDibuixat = 0;

  /** Dibuixa tots els fulls, un sota l'altre, a l'amplada que hi ha ara. */
  async function dibuixa() {
    const ample = fulls.clientWidth - 16;
    if (!doc || ample <= 0 || Math.abs(ample - ampleDibuixat) < 2) return;      // amagat, o ja dibuixat a aquesta mida
    ampleDibuixat = ample;
    const meu = ++torn;
    const densitat = Math.min(devicePixelRatio || 1, 3);
    const llencos = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const full = await doc.getPage(n);
      const vista = full.getViewport({scale: ample * densitat / full.getViewport({scale: 1}).width});
      const llenc = element('canvas', {role: 'img', 'aria-label': `${titol}, full ${n} de ${doc.numPages}`});
      llenc.width = Math.floor(vista.width);
      llenc.height = Math.floor(vista.height);
      await full.render({canvasContext: llenc.getContext('2d'), viewport: vista}).promise;
      if (tancat || meu !== torn) return;                                      // mentrestant s'ha tancat, o la mida ha canviat
      llencos.push(llenc);
    }
    fulls.replaceChildren(...llencos);
  }

  const falla = () => {
    if (tancat) return;
    estat.className = 'estat error';
    estat.textContent = 'No s\'ha pogut mostrar el PDF aquí. Obre\'l en una pestanya nova amb el botó de sota.';
    fulls.replaceChildren(estat);
  };
  const observador = new ResizeObserver(() => dibuixa().catch(falla));         // girar el mòbil, tornar a una pestanya…
  carregaPdfjs()
    .then(pdfjs => {
      if (tancat) return null;
      tasca = pdfjs.getDocument({url, isEvalSupported: false});
      return tasca.promise;
    })
    .then(d => {
      if (!d) return;
      doc = d;
      observador.observe(fulls);
      dibuixa().catch(falla);
    })
    .catch(falla);

  return {
    el: element('div', {class: 'visor'}, [fulls, accions]),
    tanca() {
      tancat = true;
      observador.disconnect();
      if (tasca) tasca.destroy();                                              // atura també el «worker»
    },
  };
}


/* ── 4. LA WEB ─────────────────────────────────────────────────────── */

const PESTANYES = [
  {id: 'enunciat', text: '📄 Enunciat', sufix: 'e'},
  {id: 'pistes',   text: '💡 Pistes',   sufix: 'p'},
  {id: 'solucio',  text: '✅ Solució',  sufix: 's'},
  {id: 'video',    text: '🎥 Vídeo'},
];

/**
 * Munta la web. Configuració:
 *   nom           nom de la web (capçalera i títol de la pestanya)
 *   categories    {clau: {nom, color, temes}}, en l'ordre de les targetes
 *   exercicis     {clau: [{id, any, conv, ref, titol}, …]}
 *   demos         {clau: [[adreça, títol, mots], …]} (una categoria sense DEMO no té botó); mots: paraules extra que només es cerquen
 *   optatius      Set d'ids; notaOptatiu: per què ho són (text per a l'alumnat)
 *   videos        {id: id del vídeo de YouTube}
 *   etiquetes     {id: {nota, mots, demos}}: temes que el títol no diu (nota es veu als resultats; mots només es cerca), i les DEMO que
 *                 ensenyen la tècnica de l'exercici (els noms de les pàgines, sense «.html», separats per espais)
 *   dades         carpeta dels PDF: <dades><id>-e.pdf, -p.pdf i -s.pdf
 *   clauFets      clau de localStorage dels exercicis fets (diferent a cada web del mateix domini)
 *   exempleCerca  text del buscador buit
 *   altraWeb      opcional: {text, enllac, url}, a sota de les targetes
 */
function inicia(conf) {
  const lloc = document.querySelector('main');
  const cami = document.getElementById('cami');
  const fets = conjuntDesat(conf.clauFets);
  const etiqueta = id => conf.etiquetes[id] || {};

  /** Tots els exercicis, amb la categoria i el text on es cerca. */
  const fitxes = [];
  for (const [cat, llista] of Object.entries(conf.exercicis)) {
    for (const ex of llista) {
      const {nota = '', mots = ''} = etiqueta(ex.id);
      fitxes.push({
        ...ex, cat, nota,
        text: Cerca.normalitza([ex.titol, ex.any, ex.conv, ex.ref, ex.id, conf.categories[cat].nom, nota, mots].join(' ')),
      });
    }
  }
  const perId = new Map(fitxes.map(f => [f.id, f]));

  /** El nom d'una pàgina DEMO, a partir de la seva adreça: «../procediments/asimptotes.html?f=…#ccss» → «asimptotes». */
  const nomDemo = href => href.split(/[?#]/)[0].split('/').pop().replace('.html', '');
  /** Les DEMO, amb el text on es cerquen: el títol i els mots. (El nom de la categoria, no: «anàlisi» les trobaria totes.) */
  const demos = Object.entries(conf.demos).flatMap(([cat, llista]) => llista.map(([href, titol, mots = '']) => (
    {cat, href, titol, any: 0, nom: nomDemo(href), text: Cerca.normalitza(`${titol} ${mots}`)})));
  const demoPerNom = new Map(demos.map(d => [d.nom, d]));

  /* ── 4.1 Peces comunes ── */

  /** Un text amb les paraules cercades ressaltades. */
  const ressaltat = (text, consulta) => Cerca.ressalta(text, consulta).map(t => (t.marcat ? element('mark', {text: t.text}) : t.text));

  /** Una línia d'una llista d'exercicis. «consulta»: es ve del buscador (es ressalta, i es diu l'any i la categoria). */
  function liniaExercici(f, consulta = '') {
    const optatiu = conf.optatius.has(f.id), fet = fets.te(f.id);
    const trossos = text => ressaltat(text, consulta);
    return element('li', {class: 'exercici' + (optatiu ? ' es-optatiu' : '') + (fet ? ' es-fet' : ''), cat: conf.categories[f.cat].color}, [
      element('a', {href: '#/' + f.id}, [
        element('span', {class: 'etiqueta-conv', text: consulta ? `${f.any} · ${f.conv}` : f.conv}),
        element('span', {class: 'info'}, [
          element('span', {class: 'titol'}, trossos(f.titol)),
          element('span', {class: 'sub', text: consulta ? `${f.id} · ${conf.categories[f.cat].nom}` : f.id}),
          consulta && f.nota ? element('span', {class: 'nota'}, trossos(f.nota)) : null,
        ]),
        optatiu ? element('span', {class: 'xip optatiu', text: 'optatiu'}) : null,
        fet ? element('span', {class: 'xip fet', text: '✓ Fet'}) : null,
        element('span', {class: 'fletxa', 'aria-hidden': 'true', text: '→'}),
      ]),
    ]);
  }

  /** Una DEMO que ha trobat el buscador. */
  const liniaDemo = (d, consulta) => element('li', {class: 'exercici es-demo', cat: conf.categories[d.cat].color}, [
    element('a', {href: d.href}, [
      element('span', {class: 'etiqueta-conv', text: 'DEMO'}),
      element('span', {class: 'info'}, [
        element('span', {class: 'titol'}, ressaltat(d.titol, consulta)),
        element('span', {class: 'sub', text: 'Procediment pas a pas · ' + conf.categories[d.cat].nom}),
      ]),
      element('span', {class: 'fletxa', 'aria-hidden': 'true', text: '→'}),
    ]),
  ]);

  const botoTorna = (href, text) => element('a', {class: 'torna', href, 'data-torna': true, text: '← ' + text});

  /* ── 4.2 Inici: buscador i targetes ── */

  const camp = element('input', {type: 'search', autocomplete: 'off', spellcheck: 'false',
    placeholder: conf.exempleCerca, 'aria-label': 'Cerca exercicis i DEMO per tema o paraula'});
  const resultats = element('div', {'aria-live': 'polite'});
  const targetes = element('div', {class: 'targetes'});
  const altraWeb = conf.altraWeb
    ? element('p', {class: 'altra-web'}, [conf.altraWeb.text + ' ', element('a', {href: conf.altraWeb.url, text: conf.altraWeb.enllac})]) : null;
  const inici = element('section', {class: 'vista'}, [element('div', {class: 'cerca', role: 'search'}, [camp]), resultats, targetes, altraWeb]);

  const cercant = () => camp.value.trim().length >= 2;

  function pintaTargetes() {
    targetes.replaceChildren(...Object.entries(conf.categories).map(([cat, c]) => {
      const llista = conf.exercicis[cat];
      const anys = llista.map(ex => Number(ex.any));
      const rang = [...new Set([Math.min(...anys), Math.max(...anys)])].join('–');
      const nFets = llista.filter(ex => fets.te(ex.id)).length;
      const recompte = [plural(llista.length, 'exercici', 'exercicis'), rang, nFets ? plural(nFets, 'fet', 'fets') : ''].filter(Boolean);
      return element('div', {class: 'targeta', cat: c.color}, [
        element('div', {class: 'recompte'}, recompte.flatMap((tros, i) => [i ? ' · ' : '', element('span', {text: tros})])),
        element('h2', {text: c.nom}),
        element('p', {text: c.temes}),
        element('div', {class: 'botons'}, [
          element('a', {class: 'boto-cat', href: '#/' + cat, 'aria-label': 'Problemes: ' + c.nom, text: 'PROBLEMES'}),
          (conf.demos[cat] || []).length
            ? element('button', {class: 'boto-cat', type: 'button', 'aria-label': 'Demo: ' + c.nom, text: 'DEMO', onclick: () => obreDemos(cat)}) : null,
        ]),
      ]);
    }));
  }

  function pintaCerca() {
    const actiu = cercant(), consulta = camp.value.trim();
    targetes.hidden = actiu;
    if (altraWeb) altraWeb.hidden = actiu;
    if (!actiu) { resultats.replaceChildren(); return; }
    const trobats = Cerca.cerca(fitxes, consulta), pasAPas = Cerca.cerca(demos, consulta);
    const recompte = [pasAPas.length ? `${pasAPas.length} DEMO` : '', trobats.length ? plural(trobats.length, 'exercici', 'exercicis') : ''].filter(Boolean);
    resultats.replaceChildren(
      element('p', {class: 'resum-cerca', text: recompte.length
        ? `${recompte.join(' i ')} amb «${consulta}»` : `Cap exercici ni cap DEMO coincideix amb «${consulta}».`}),
      element('ul', {class: 'exercicis'}, [...pasAPas.map(d => liniaDemo(d, consulta)), ...trobats.map(f => liniaExercici(f, consulta))]));
  }
  camp.addEventListener('input', pintaCerca);
  camp.addEventListener('keydown', e => { if (e.key === 'Escape') { camp.value = ''; pintaCerca(); } });

  /* ── 4.3 DEMO: els procediments d'una categoria ── */

  const dialeg = element('dialog', {class: 'dialeg', 'aria-labelledby': 'titol-demo'});
  dialeg.addEventListener('click', e => {          // clic al fons enfosquit, fora del quadre
    const r = dialeg.getBoundingClientRect();
    if (e.target === dialeg && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialeg.close();
  });
  document.body.append(dialeg);

  function obreDemos(cat) {
    dialeg.style.setProperty('--cat', conf.categories[cat].color);
    dialeg.replaceChildren(
      element('button', {class: 'tanca', type: 'button', 'aria-label': 'Tanca', text: '✕', onclick: () => dialeg.close()}),
      element('h2', {id: 'titol-demo', text: 'DEMO · ' + conf.categories[cat].nom}),
      element('p', {text: 'Procediments animats pas a pas. Cada pàgina porta exemples i permet canviar les dades o el problema.'}),
      element('ul', {class: 'demos'}, conf.demos[cat].map(([href, titol], i) => element('li', {}, [
        element('a', {href}, [element('span', {class: 'num', text: String(i + 1).padStart(2, '0')}), titol]),
      ]))));
    dialeg.showModal();
  }

  /* ── 4.4 Llista d'una categoria ── */

  function vistaLlista(cat) {
    const c = conf.categories[cat];
    const anys = [...new Set(conf.exercicis[cat].map(ex => ex.any))].sort((a, b) => b - a);
    return element('section', {class: 'vista', cat: c.color}, [
      botoTorna('#/', 'Torna a les categories'),
      element('h2', {class: 'titol-llista', tabindex: '-1', text: c.nom}),
      ...anys.map(any => {
        const seus = fitxes.filter(f => f.cat === cat && f.any === any);
        return element('section', {class: 'any'}, [
          element('header', {}, [element('h3', {text: any}), element('span', {text: plural(seus.length, 'exercici', 'exercicis')})]),
          element('ul', {class: 'exercicis'}, seus.map(f => liniaExercici(f))),
        ]);
      }),
    ]);
  }

  /* ── 4.5 Un exercici ── */

  let visors = [];                                 // els visors oberts de l'exercici que es veu

  function vistaExercici(f, inicial) {
    const c = conf.categories[f.cat];
    const video = conf.videos[f.id];
    const deLaCerca = anterior === '#/' && cercant();
    const pestanyes = PESTANYES.filter(p => p.sufix || video);
    const seves = (etiqueta(f.id).demos || '').split(' ').map(nom => demoPerNom.get(nom)).filter(Boolean);   // les DEMO de les seves tècniques
    const botoFet = element('button', {class: 'boto-fet', type: 'button', onclick: () => { fets.commuta(f.id); pintaFet(); }});
    const pintaFet = () => {
      botoFet.setAttribute('aria-pressed', String(fets.te(f.id)));
      botoFet.textContent = fets.te(f.id) ? '✓ Fet' : 'Marca com a fet';
    };
    pintaFet();

    const panells = new Map(pestanyes.map(p => [p.id, element('div', {class: 'panell', id: 'panell-' + p.id, role: 'tabpanel', 'aria-labelledby': 'pestanya-' + p.id, hidden: true})]));
    const botons = new Map(pestanyes.map(p => [p.id, element('button', {class: 'pestanya', type: 'button', id: 'pestanya-' + p.id, role: 'tab',
      'aria-controls': 'panell-' + p.id, text: p.text, onclick: () => tria(p.id, true)})]));

    /** Mostra una pestanya. El seu PDF no es demana fins que s'obre. */
    function tria(id, escriu = false) {
      for (const [k, b] of botons) {
        b.setAttribute('aria-selected', String(k === id));
        b.tabIndex = k === id ? 0 : -1;
        panells.get(k).hidden = k !== id;
      }
      const panell = panells.get(id), p = pestanyes.find(q => q.id === id);
      if (!panell.hasChildNodes()) {
        if (p.sufix) {
          const visor = creaVisor(`${conf.dades}${f.id}-${p.sufix}.pdf`, `${p.text.replace(/^\S+ /, '')}: ${f.titol}`);
          visors.push(visor);
          panell.append(visor.el);
        } else panell.append(pecaVideo(video));
      }
      if (escriu) history.replaceState(null, '', '#/' + f.id + (id === 'enunciat' ? '' : '/' + id));   // no afegeix cap pas al botó «enrere»
    }
    const llistaPestanyes = element('div', {class: 'pestanyes', role: 'tablist', 'aria-label': 'Parts de l\'exercici'}, [...botons.values()]);
    llistaPestanyes.addEventListener('keydown', e => {
      const d = {ArrowRight: 1, ArrowLeft: -1}[e.key];
      if (!d) return;
      e.preventDefault();
      const ids = [...botons.keys()], ara = ids.findIndex(k => botons.get(k).tabIndex === 0);
      const nova = ids[(ara + d + ids.length) % ids.length];
      tria(nova, true);
      botons.get(nova).focus();
    });
    // El panell ha de ser a la pàgina abans de mesurar-hi res: es tria la pestanya quan la vista ja hi és.
    queueMicrotask(() => tria(panells.has(inicial) ? inicial : 'enunciat'));

    return element('section', {class: 'vista', cat: c.color}, [
      deLaCerca ? botoTorna('#/', 'Torna a la cerca') : botoTorna('#/' + f.cat, 'Torna a la llista'),
      element('header', {class: 'cap-exercici'}, [
        element('h2', {tabindex: '-1', text: f.titol}),
        element('p', {text: [c.nom, f.any, f.conv, f.ref.toUpperCase(), f.id].join('  ·  ')}),
        conf.optatius.has(f.id) && conf.notaOptatiu ? element('p', {class: 'avis-optatiu', text: 'Optatiu: ' + conf.notaOptatiu}) : null,
      ]),
      seves.length ? element('nav', {class: 'demos-exercici', 'aria-label': 'DEMO de les tècniques d\'aquest exercici'}, [
        element('span', {text: 'La tècnica, pas a pas:'}),
        ...seves.map(d => element('a', {href: d.href, cat: conf.categories[d.cat].color}, [element('b', {text: 'DEMO'}), ' ' + d.titol])),
      ]) : null,
      botoFet,
      llistaPestanyes,
      ...panells.values(),
    ]);
  }

  const pecaVideo = id => element('div', {}, [
    element('div', {class: 'accions'}, [element('span', {text: 'YouTube'}),
      element('a', {class: 'enllac', href: 'https://www.youtube.com/watch?v=' + id, target: '_blank', rel: 'noopener', text: 'Obre a YouTube ↗'})]),
    element('div', {class: 'video'}, [element('iframe', {src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, title: 'Vídeo explicatiu',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture', allowfullscreen: true})]),
  ]);

  /* ── 4.6 Adreça, botó «enrere» i desplaçament ── */

  let actual = null;                               // adreça (sense la pestanya) de la vista que es veu
  let anterior = null;                             // d'on s'hi ha arribat clicant un enllaç; null si ha estat amb «enrere» o d'entrada
  let perEnllac = false;
  const desplacament = new Map();                  // adreça → posició on s'havia deixat
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function llegeixAdreca() {
    const [id = '', pestanya] = decodeURIComponent(location.hash).replace(/^#\/?/, '').split('/');
    if (conf.categories[id]) return {clau: '#/' + id, cat: id};
    if (perId.has(id)) return {clau: '#/' + id, exercici: perId.get(id), pestanya};
    return {clau: '#/'};
  }

  function mostra() {
    const a = llegeixAdreca();
    if (a.clau === actual) return;
    if (actual !== null) desplacament.set(actual, scrollY);
    anterior = perEnllac ? actual : null;
    visors.forEach(v => v.tanca());
    visors = [];
    if (dialeg.open) dialeg.close();

    const f = a.exercici;
    let vista;
    if (f) vista = vistaExercici(f, a.pestanya);
    else if (a.cat) vista = vistaLlista(a.cat);
    else { pintaTargetes(); pintaCerca(); vista = inici; }
    lloc.replaceChildren(vista);
    cami.textContent = f ? `${conf.categories[f.cat].nom} › ${f.any} ${f.conv} ${f.ref.toUpperCase()}` : a.cat ? conf.categories[a.cat].nom : '';
    document.title = (f ? f.titol + ' · ' : a.cat ? conf.categories[a.cat].nom + ' · ' : '') + conf.nom;
    const eraLaPrimera = actual === null;
    actual = a.clau;
    // Clicant un enllaç, la vista nova es comença a llegir des de dalt; tornant enrere, on s'havia deixat.
    scrollTo(0, perEnllac ? 0 : desplacament.get(actual) || 0);
    perEnllac = false;
    const titol = vista.querySelector('h2[tabindex]');
    if (titol && !eraLaPrimera) titol.focus({preventScroll: true});
  }

  addEventListener('click', e => {
    const enllac = e.target.closest ? e.target.closest('a[href^="#/"]') : null;
    if (!enllac || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (enllac.dataset.torna !== undefined) {      // «Torna a…»: si es ve d'allà, és el mateix que el botó «enrere»
      if (enllac.getAttribute('href') === anterior) { e.preventDefault(); history.back(); }
      return;
    }
    perEnllac = true;
  });
  addEventListener('hashchange', mostra);
  mostra();

  /* La icona de Step Quiz fa una sacsejada al cap de 5 segons. */
  setTimeout(() => { const icona = document.querySelector('.enllac-stepquiz img'); if (icona) icona.classList.add('sacseja'); }, 5000);
}

arrel.Repas = Object.freeze({inicia, Cerca});

})(globalThis);
