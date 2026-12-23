# ccss/ — PAU revision site for «Matemàtiques Aplicades a les Ciències Socials» (CCSS)

Twin of the root site (*Matemàtiques*, científic-tecnològic), published at `https://pau.step-quiz.net/ccss/` by the same Cloudflare Pages project (static, no build). Cold start: read `../CLAUDE.md` first, then this file; `ADAPTATION.md` tells how and why it was built. Student-facing text, commit messages and replies to David are in Catalan; Markdown is in English.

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
ccss/pistes/editor/        the artifact where David reviews the hints sentence by sentence, and the script that applies his changes
ccss/procediments/         animated procedures that only make sense for CCSS (§7); the engine is ../procediments/. frases/ builds the artifact with their captions
ccss/proves/comprova-procediments.js  the CCSS procedures: step lint, truth of every line, results against an independent model
comu/                      the web app of both sites, its tests and the cropping module (../comu/README.md)
```

Do not duplicate what is shared: the hint style guide is `../pistes/ESTIL.md`, the procedure engine is `../procediments/`, the hint compiler is `../pistes/build.py`.

## 2. What it shares with the root site

Both sites run the same app, `../comu/` (`../comu/README.md`: configuration, addresses, PDF viewer, search, tests). Particular to CCSS: its data files, its base colours (orange; *Matemàtiques* is blue, so that nobody revises on the wrong site: `../comu/paleta-ccss.css`), the `localStorage` key `pau-ccss-done`, the category `transversal` for exercise 4 (`tra-`, because it mixes blocks on purpose; the root site files exercise 4 by topic), and the note that explains the optional exercises (`NOTA_OPTATIU`).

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

`python3 ccss/eines/retalla.py <folder> [id…]` rebuilds the crops. It selects the pages and leaves the cropping to `../comu/eines/retalls.py`, which only sets MediaBox/CropBox: blank margins on the four sides, answer space, the «Espai per a la correcció» grid, and, for exercise 1, the general exam instructions. Content is never edited. All pages of a crop have the same width, so the text keeps one scale; the side margins are cut because the text is then 17 % larger on a phone. Needs `pypdf`, `numpy`, `poppler`, `qpdf`.

After cropping, look at every page (`pdftoppm -r 70 -png`), above all option B of exercise 4 (common introduction + option B, sometimes continued on page 9: `OPCIO_B_CONTINUA`).

## 6. Hints

Rules: `../pistes/ESTIL.md` (binding). CCSS specifics:

- The preamble is `\usepackage{pistaccss}`. Statements are longer than in *Matemàtiques*, hence the smaller margins and list spacing. The page is 17.8 cm wide instead of A4, with the usual 16.4 cm line: without side margins the text is 18 % larger on a phone. One page, no warnings.
- `\formulesinterval` prints the official formula block (normal quantiles and the three confidence intervals) that every exam since 2025 includes. Older exams print a *Nota* instead: copy it verbatim.
- Recurring moves, worded the same way everywhere: price/quantity models («Prova-ho en primer lloc amb un número inventat»: work out one invented number, then «fes el mateix amb $x$»); «triple/doble» equations (invented number to place the factor); confidence intervals (meaning of each letter, choose the formula, then «si és a dins… / si és a fora…»); total probability and Bayes (tree, words in the fraction, theorem named last); closed intervals (compare with the endpoints).
- All 66 hints were drafted by Claude in December 2026 and **reviewed by David** sentence by sentence (`pistes/REVISIO.md`; how: `pistes/editor/EDITOR-FRASES-PISTES.md`). Statements were compared word by word with the official PDFs.

## 7. Animated procedures (DEMO)

`DEMOS` in `exercicis.js` lists the address and title of each one. Read `../procediments/INSIGHTS.md` (David's rules) before touching any.

- **Shared** (15): they stay in `../procediments/` and are linked with the hash `#ccss`. `motor.js` then points «← Repàs PAU» to `../ccss/index.html` and paints the page with the CCSS base colours; the hash survives address rewrites.
- **Own** (`ccss/procediments/`): same engine, scripts loaded from `../../procediments/`; `../index.html` is already the CCSS home. The ones with `?p=<id>` have fixed problems (`Dades.problemesFixos`): invented statements, never the numbers of an exam, with the marked phrases written as `[id:phrase]`.
- **Captions:** David reviews them on an artifact built by `procediments/frases/frases.js` (`pistes/editor/EDITOR-FRASES-PISTES.md`, §7).
- **Checker** (`ccss/proves/comprova-procediments.js`): one section per page (`PROVES.<page>`), with its own model read from the statement by hand. The pages are read from the folder (`../comu/proves/pagines.js`, also used by the browser test and the captions tool), so a page without a section is an error, and so is a problem without its row in the model.
- **New page:** copy `ingressos.html` and the frame of its JS (`Dades.problemesFixos`, `Formules.lectura` for the marked statement, `pissarraCreix: true`, `editor: []`), add its section to `PROVES` and its line to `DEMOS`. The board has no gaps: a row for passing work goes *below* what it feeds, with the class `plega` (empty, it takes no space); work that must stand *above* something already written goes in the same row, inside one `array`, because the board only scrolls to the row that changes and what is pushed down falls out of sight. The checker rejects an empty row in the middle without `plega`.

| Page | Content |
|---|---|
| `continuitat.html?p=taronges` | Piecewise functions and continuity. Four fixed problems: `taronges` (jump: 15 and 10), `aigua` and `accio` (continuous; the second with a parabola), `aparcament` (three pieces, continuous at 3 and not at 10). Only the points where the formula changes; at each one, the two lateral limits and the value of the function; then the graph piece by piece (`Grafiques.esbos` with `obert` points and `alt: 240`, so the function stays in sight) and the answer. With two points, the work of the first is erased once a sentence sums it up. |
| `extrems-interval.html?p=gimnas` | Absolute maximum and minimum of a polynomial on a closed interval. The board states the two places where they can be: `f' = 0` or the endpoints. Four fixed problems: `gimnas` (the maximum is at an endpoint), `publicitat` (the interval is hidden in a sentence, and one solution falls outside), `muntanya` (a parabola), `diposit` (the maximum is reached twice). Table of values with the solutions first and the endpoints after, each value computed below it, and the two answers in the colours of the two questions. |
| `inequacio.html?p=cadires` | «For which values are there no losses?»: second-degree inequalities. Five fixed problems: `cadires`, `llums` (the profit comes from a price and a cost), `ampolles` (starts at 0: two pieces), `comerc` (`B(x) ≥ 20`), `obra` (`C(x) ≤ 36`: the piece with «−» is the good one). Question as an inequality, solutions of the equation, a line (own SVG, class `signes`) split by them, the sign of each piece by trying one value, the green piece as an interval, and the answer. |
| `ingressos.html?p=teatre` | Maximum income, profit or production when price and quantity change linearly. Six fixed problems with invented statements (`teatre`, `samarretes`, `cotxes`, `cirerers`, `bicicletes`, `cafe`; the last two with a unit cost). Reading phase with marked phrases; what $x$ is; one case with the invented number 3; the same rows with $x$ (the 3 morphs into $x$); product, polynomial, `f' = 0` with `Formules.resolEquacio`; the maximum justified by the sign of the derivative at a whole number before and another after the solution (as in the hints; David, 23/12/2026); price, quantity and income for the solution in new rows at the bottom; answer in two sentences with the colours of the questions. Data as `Fraccio`; captions per problem, never assembled from articles. |
| `interval.html?cas=sigma&n=36&m=495&d=12&c=95&r=500` | Confidence interval: `cas` = `sigma` (mean, σ known), `s` (mean, large sample) or `p` (proportion: `k` instead of `m` and `d`). Data with the meaning of each letter, $z_\gamma$ from the exam's probabilities, which formula and why, margin of error, interval, sentence, and whether an old value `r` is inside (number line, conclusion). $\hat p$ and the margin are rounded to four decimals, and the margin and the endpoints use the rounded values, as by hand: what the board shows can be redone with a calculator (David, 23/12/2026). `valida` rejects small samples, groups under 5 and intervals that reach impossible values. |
| `normal.html?p=bateries` | Normal distribution with the only two probabilities the exam prints: P(−1.96 ≤ Z ≤ 1.96) = 0.95 and P(−2.58 ≤ Z ≤ 2.58) = 0.99. Six fixed problems, one per shape of the region: between two values (`bateries`, `taronges`), one tail (`autobus` right, `arros` left), everything but one tail (`prova`), and a binomial approximated by a normal (`moneda`). Standardises each end, rewrites the probability with Z, paints the region under the bell (SVG), and gets a tail as half of 1 − 0.95. A new problem must have ends that standardise exactly to ±1.96 or ±2.58. |
| `sistema-text.html?p=entrades` | From a text to a linear system. Five fixed problems (`entrades`, `forns`, `rebaixes`, `entrepans`: 3×3 by Gauss; `motxilles`: 2×2 by elimination), with the phrases the exam repeats: a total, an amount of money, «el doble», «tants com els altres dos junts», «10 més que», percentages, discounts. A phrase that compares two quantities is first tried with an invented number, so the factor goes on the right side. `traduccio` holds the reading steps; the solving comes from `Matrius.passosGauss` / `passosReduccio2`. The notes (invented number, price calculation) live inside the `array` of the system. Back-substitution takes one row: the calculation above, and the boxed values found so far below it, as in `../procediments/sistema-sci.js` (David, 23/12/2026). |
| `taula.html?p=esport` | Probabilities from a two-way table. Four fixed problems: `esport` and `cotxe` (counts, table filled from the text by subtraction; in `cotxe` the text gives «neither»), `idiomes` (3×3 table already given), `cinema` (probabilities, total 1). Each question paints the cells that count (green) and the total they are divided by (yellow); in a conditional probability the total is that of a row or a column. Also union, «one but not the other» and independence (one case true, one false). |

## 8. Tests and publishing

```bash
node comu/proves/comprova-web.js                                  # always (both sites)
KATEX=<katex>/dist node ccss/proves/comprova-procediments.js      # after touching ccss/procediments/ or the shared maths/formula modules (~20 s; with a page name, only that page)
node comu/proves/prova-navegador.js <node_modules> [screenshots]  # after touching comu/, index.html or a DEMO (both sites; see ../comu/README.md)
python3 ccss/pistes/build.py                                      # after touching pistaccss.sty or pista.sty: every line «OK», no «avís»
```

`.github/workflows/pistes.yml` recompiles the hints of both sites on `main`, also after a ZIP. Still, include the compiled `ccss/data/*-p.pdf` in the ZIP, so the site is right before the workflow ends.

To compile by hand in VS Code or Codespaces: *Terminal → Run Task…* → «Pista oberta» (the open `.tex`, of either site) or «Totes les pistes de CCSS».

GitHub's web upload takes files up to 25 MB. `ccss/data/` is about 37 MB: split it into two ZIPs.

## 9. Adding an exam session

1. Get the official PDFs (exam and marking guide of each series) and add one line per series to `EXAMENS` in `retalla.py`: page offset, marking-guide pages per exercise, category per exercise. Run it with the new ids and look at every crop.
2. `exercicis.js`: one `EXERS` entry per id, in chronological order. `config.js`: one `ETIQUETES` entry per id; `nota` names the topic of each part, because CCSS statements almost never do.
   `VIDEOS` maps ids to YouTube ids, copied from the address and never guessed. The 14 there are by «Matemàtiques amb Bogdan» (<https://matematiquesambogdan.wordpress.com/2n-btx-matematiques-social/>, YouTube playlist `PLO1YturLBcHP4O4gpssVtNzPkS5ZYnexW`), matched by the title of each video; in December 2026 the playlist had none of 2026.
3. Write `pistes/src/<id>.tex` (copy a recent one), compile with `--png`, look at the image, check every claim against the marking guide, add the row to `REVISIO.md`.
4. Update the counts in this file, `../README.md` and `../CLAUDE.md`; run the tests.
