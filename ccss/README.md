# ccss/ — PAU revision site for «Matemàtiques Aplicades a les Ciències Socials» (CCSS)

Twin of the root site (*Matemàtiques*, científic-tecnològic), published at `https://pau.step-quiz.net/ccss/` by the same Cloudflare Pages project (static, no build). Cold start: read `../CLAUDE.md` first, then this file. Student-facing text, commit messages and replies to David are in Catalan; Markdown is in English.

66 exercises (22 algebra, 20 analysis, 12 probability and statistics, 12 cross-topic), June 2023 – September 2026, 12 exam series.

## 1. Layout

```
ccss/index.html            shell: header, <main>, footer, scripts. No data, no logic
ccss/exercicis.js          CATEGORIES, EXERS, DEMOS and WEB (the object given to Repas.inicia). Single source of the exercise list
ccss/config.js             OPTATIUS + NOTA_OPTATIU, VIDEOS, ETIQUETES (search tags)
ccss/data/<id>-e|p|s.pdf   statement (official crop) | hint (generated) | marking guide (official crop)
ccss/eines/retalla.py      official PDFs -> -e.pdf and -s.pdf. Table EXAMENS: which pages, which category
ccss/pistes/src/<id>.tex   hint sources; pistaccss.sty = ../../pistes/src/pista.sty + CCSS header, tighter layout, \formulesinterval
ccss/pistes/build.py       thin wrapper of ../../pistes/build.py (other folders, TEXINPUTS). Same options and warnings
ccss/pistes/REVISIO.md     review tracker, one row per hint
ccss/procediments/         animated procedures that only make sense for CCSS (§7); the engine is ../procediments/
ccss/proves/comprova-web.js     data coherence + hint lint + search box (plain Node, < 1 s)
ccss/proves/comprova-procediments.js  the two CCSS procedures: step lint, truth of every line, results against an independent model
ccss/proves/prova-navegador.js  Playwright: desktop, phone, phone without CDN, every DEMO
comu/repas.js, repas.css   the web app itself, data-driven and shared (today only ccss/ uses it)
```

Do not duplicate what is shared: the hint style guide is `../pistes/ESTIL.md`, the procedure engine is `../procediments/`, the hint compiler is `../pistes/build.py`.

## 2. Differences with the root site

| | root `index.html` | `ccss/` + `comu/repas.js` |
|---|---|---|
| Code | one file, data inside | data in `exercicis.js`, app in `comu/` |
| Address | none; browser «back» leaves the site | hash routes `#/`, `#/<category>`, `#/<id>`, `#/<id>/pistes\|solucio\|video`; back button and scroll position work; links can be shared |
| PDF on phone/iPad | pdf.js, one page at a time | pdf.js 3.11.174 loaded on demand; every page stacked; redrawn on rotation (`ResizeObserver`); `tanca()` destroys the worker; `isEvalSupported: false`; if the CDN fails, a link to the PDF and the rest of the site still works |
| PDF on desktop | iframe, all three PDFs requested at once | iframe, only the open tab is requested |
| Marks «Fet» | `localStorage['pau-done']` | `localStorage['pau-ccss-done']` (same origin: never share the key) |
| Exercise 4 | classified by topic | own category `transversal` (`tra-`): it mixes blocks on purpose |

`Repas.inicia(WEB)` documents every configuration field in its JSDoc. `Repas.Cerca` is DOM-free (used by the tests).

## 3. Exercise id

`<cat>-<yy><session>-q<n>[a|b]` with `cat` in `alg ana pro tra`. Sessions: `j` June, `j2` June series 5, `i` *incidències*, `s` September. Up to 2024 the exam had six *qüestions* (`q1`…`q6`); since 2025, four *exercicis*, the fourth with options A and B (`q4a`, `q4b`).

| code | series | code | series | code | series | code | series |
|---|---|---|---|---|---|---|---|
| 23j | 1 | 24j | 1 | 25j | 1 | 26j | 1 |
| 23j2 | 5 | 24i | 5 | 25i | 4 | 26j2 | 5 |
| 23s | 2 | 24s | 3 | 25s | 3 | 26s | 2 |

## 4. Syllabus (official *Orientacions PAU 2025*, CCSS)

- Algebra: matrix operations, 2×2 matrix equations, systems **without** parameters, word problems.
- Analysis: polynomial, exponential, logarithmic and piecewise functions, limits of rational functions with vertical and horizontal asymptotes, derivatives, continuity, extrema, optimisation. **No integrals.**
- Probability and statistics: conditional probability, independence, trees, contingency tables, Bayes, binomial, normal, normal approximation of the binomial; point estimation and confidence intervals (one proportion, one mean).
- **Linear programming is out** since 2025. The three 2023 exercises about it are kept but marked optional (`OPTATIUS`).

## 5. Official PDFs

Source: Canal Universitats → *PAU* → *Models d'exàmens d'anys anteriors* → *Matemàtiques Aplicades a les Ciències Socials*. The cloud sandbox cannot reach gencat.cat; in December 2026 a one-off GitHub Action on an orphan branch downloaded them. **Never commit the full PDFs to `main`.**

`python3 ccss/eines/retalla.py <folder> [id…]` rebuilds the crops. It only selects pages and sets MediaBox/CropBox: blank margins on the four sides, answer space, the «Espai per a la correcció» grid, and, for exercise 1, the general exam instructions. Content is never edited. All pages of a crop have the same width, so the text keeps one scale; the side margins are cut because the text is then 17 % larger on a phone. Needs `pypdf`, `numpy`, `poppler`, `qpdf`.

After cropping, look at every page (`pdftoppm -r 70 -png`), above all option B of exercise 4 (common introduction + option B, sometimes continued on page 9: `OPCIO_B_CONTINUA`).

## 6. Hints

Rules: `../pistes/ESTIL.md` (binding). CCSS specifics:

- The preamble is `\usepackage{pistaccss}`. Statements are longer than in *Matemàtiques*, hence the smaller margins and list spacing. The page is 17.8 cm wide instead of A4, with the usual 16.4 cm line: without side margins the text is 18 % larger on a phone. One page, no warnings.
- `\formulesinterval` prints the official formula block (normal quantiles and the three confidence intervals) that every exam since 2025 includes. Older exams print a *Nota* instead: copy it verbatim.
- Recurring moves, worded the same way everywhere: price/quantity models («Prova-ho en primer lloc amb un número inventat»: work out one invented number, then «fes el mateix amb $x$»); «triple/doble» equations (invented number to place the factor); confidence intervals (meaning of each letter, choose the formula, then «si és a dins… / si és a fora…»); total probability and Bayes (tree, words in the fraction, theorem named last); closed intervals (compare with the endpoints).
- All 66 hints were drafted by Claude in December 2026 and are **pending David's review** (`pistes/REVISIO.md`). Statements were compared word by word with the official PDFs.
- `pistes.yml` must compile them too: see §8.

## 7. Animated procedures (DEMO)

`DEMOS` in `exercicis.js` lists the address and title of each one. Read `../procediments/INSIGHTS.md` (David's rules) before touching any.

- **Shared** (15): they stay in `../procediments/` and are linked with the hash `#ccss`. `motor.js` then points «← Repàs PAU» to `../ccss/index.html`; the hash survives address rewrites.
- **Own** (`ccss/procediments/`): same engine, scripts loaded from `../../procediments/`; `../index.html` is already the CCSS home.

| Page | Content |
|---|---|
| `ingressos.html?p=teatre` | Maximum income, profit or production when price and quantity change linearly. Six fixed problems with invented statements (`teatre`, `samarretes`, `cotxes`, `cirerers`, `bicicletes`, `cafe`; the last two with a unit cost). Reading phase with marked phrases; what $x$ is; one case with the invented number 3; the same rows with $x$ (the 3 morphs into $x$); product, polynomial, `f' = 0` with `Formules.resolEquacio`, `f'' < 0`; price, quantity and income for the solution in new rows at the bottom; answer in two sentences with the colours of the questions. Data as `Fraccio`; captions per problem, never assembled from articles. |
| `interval.html?cas=sigma&n=36&m=495&d=12&c=95&r=500` | Confidence interval: `cas` = `sigma` (mean, σ known), `s` (mean, large sample) or `p` (proportion: `k` instead of `m` and `d`). Data with the meaning of each letter, $z_\gamma$ from the exam's probabilities, which formula and why, margin of error, interval, sentence, and whether an old value `r` is inside (number line, conclusion). $\hat p$ and the margin are rounded to four decimals and the endpoints use the rounded values, as by hand, so every «=» is exact. `valida` rejects small samples, groups under 5 and intervals that reach impossible values. |

Next ones, if David agrees: normal distribution (standardising), from a text to a system of equations, probabilities from a contingency table.

## 8. Tests and publishing

```bash
node ccss/proves/comprova-web.js                                  # always
KATEX=<katex>/dist node ccss/proves/comprova-procediments.js      # after touching ccss/procediments/ or the shared maths/formula modules
node ccss/proves/prova-navegador.js <node_modules> [screenshots]  # after touching comu/, index.html or a DEMO; needs playwright; <node_modules> with pdfjs-dist@3.11.174 and katex@0.16.9
python3 ccss/pistes/build.py                                      # after touching pistaccss.sty or pista.sty: every line «OK», no «avís»
```

`.github/workflows/pistes.yml` recompiles the hints on `main`. It only covers `pistes/src/` until David pastes the version that also runs `ccss/pistes/build.py` (a ZIP cannot change `.github/`). Until then, always include the compiled `ccss/data/*-p.pdf`.

GitHub's web upload takes files up to 25 MB. `ccss/data/` is about 37 MB: split it into two ZIPs.

## 9. Adding an exam session

1. Get the official PDFs (exam and marking guide of each series) and add one line per series to `EXAMENS` in `retalla.py`: page offset, marking-guide pages per exercise, category per exercise. Run it with the new ids and look at every crop.
2. `exercicis.js`: one `EXERS` entry per id, in chronological order. `config.js`: one `ETIQUETES` entry per id; `nota` names the topic of each part, because CCSS statements almost never do.
3. Write `pistes/src/<id>.tex` (copy a recent one), compile with `--png`, look at the image, check every claim against the marking guide, add the row to `REVISIO.md`.
4. Update the counts in this file, `../README.md` and `../CLAUDE.md`; run the tests.
