# procediments/ — INSIGHTS for a cold-start AI

Read this **before** touching anything in `procediments/`. `README.md` (same folder) is the *reference* (every file, field, key and test). This file is the *know-how*: why it is built this way, what was learned the hard way, and how to turn a request from David into the right change quickly.

Reading order for a new session: `../CLAUDE.md` (house rules) → this file → `README.md` §1–§5 → the procedure you will touch → its section in `proves/comprova.js`.
To build the same kind of pages for another subject, start from `graspable-formulae.md` (the engine explained for reuse).

---

## 0. What exists (October 2026)

- 37 animated step-by-step pages ("procediments") in the style of Graspable Math, all four categories complete: Àlgebra 9 («Regla de Ruffini», Dec 2026: factorising a degree 3–4 polynomial to the end, linked from the Step Quiz portal; diagonalisation replaced by «Esglaonar», Oct 2026; «Operacions amb matrius», 29 Oct 2026), Geometria 9 («Equacions de la recta», 29 Oct 2026), Anàlisi 16 (incl. «Tècnica de derivació», «Domini d'una funció», Oct 2026, 25 fixed problems (√(x² − 5x + 6) and √(−x² + 4x) added Nov 2026) with interval notation, a real-line SVG and sign tables;  5 on integrals/areas and «Gràfica d'una funció», Oct 2026; «Integrals immediates», 29 Oct 2026), Probabilitat 3.
- Linked from the site home (`../index.html`): each category card has a **DEMO** button → dialog listing that category's pages (object `DEMOS` in `../exercicis.js`). The CCSS site (`../ccss/`) links 15 of them with `#ccss` and has its own in `../ccss/procediments/`. All of them are orange there and blue here (David, 23/12/2026: nobody may revise on the wrong site by mistake; `../comu/README.md` §2).
- ~10 000 lines of vanilla JS, no build step, no dependencies except KaTeX 0.16.9 from cdnjs.
- Tests: `node procediments/proves/comprova.js` → «Tot correcte: ~15.2 M comprovacions» (~4 min). Plus mutation scripts and Playwright browser tests (§6).

## 1. The mental model (the one idea that makes everything work)

**A procedure is a pure function `data → list of board states`. The engine animates the *difference* between consecutive states, using keys as symbol identities.**

- A board state = N rows of TeX (or text, or an SVG sketch). Every symbol that must be *followed* across steps is wrapped `\htmlData{k=KEY}{…}`.
- From state A to state B, the engine (`motor.js`, `creaPissarra`) matches symbols by key: same key → the symbol travels (and cross-fades if its content changed); `fusiona` → several symbols fly into one; `reanomena` → a key changes name but is the same symbol; unmatched → fade out / fade in. Positions are measured on the **real KaTeX DOM**, so any TeX layout works and nothing is positioned by hand.
- Therefore a procedure author never thinks about animation. They only write *what the blackboard looks like after each step*, as a teacher would, and choose keys well. That is why 30 procedures were possible in ~2 days with one engine.

Consequences you must respect:
1. **Keys are identities, not labels.** If the "same" 6 must travel from row 2 to row 4, it needs the same key in both states. If two different symbols share a key in one state → broken animation (the lint catches it).
2. **Key uniqueness is per step across ALL rows.** The #1 source of bugs was prefix collisions between helpers (`Vd` of a vector row vs `V…` of `passosProducteVectorial`; Barrow's `Bq` vs `membreEsquerre('B')`; `D…` data vs distance row). Before choosing a prefix, grep the helpers you call for the prefixes they use. `comprovaGuio` reports duplicates with step and row.
3. **`Formules.guio(n)` drops a step whose board is identical to the previous one.** So optional steps need no `if`: write them unconditionally; if nothing changed they vanish. Use `g.completa(text)` to append a sentence without a new step.
4. **Rows not used by any step are hidden** (`motor.js`, set `usades` in `ajusta`). Branch-dependent rows (e.g. the Ruffini row only when a cubic needs it) leave no gap. Pages may reuse a row index for a later phase once its earlier content is no longer needed (`area-eix.js`: `FILA.signes = FILA.prova`).

## 2. Architecture decisions and why

| Decision | Why |
|---|---|
| One shared engine (`motor.js`) + one shared style (`estil.css`) + per procedure one `.js` (pure data/logic) + one tiny `.html` | David chose "Option B": any improvement to look/timing/behaviour reaches all pages at once (DRY). |
| Classic IIFE scripts, each setting **one frozen global** (`Mates`, `Formules`, `Dades`, `Matrius`, `Geometria`, `Grafiques`, `Arbres`, `Motor`, one per procedure) | Works from any static host (Cloudflare Pages), no bundler, and the *pure* files load in Node via `vm` for the tests. ES modules would break both `file://` previews and the Node loader. |
| Layers: maths (`mates.js`, exact `Fraccio`) → keyed TeX writers (`formules.js`) → domain helpers (`dades.js`, `matrius.js`, `geometria.js`, `grafiques.js`, `arbres.js`) → procedure → engine (only file touching the DOM) | Pure layers are testable and reusable; a helper written for one procedure is promoted to the shared layer as soon as a second one could use it (e.g. `passosArrels` from determinant reused by discussion, diagonalisation, two area pages). |
| **Exact rational arithmetic everywhere** (`Fraccio`; BigInt in binomial) | "Strict-truth maths": a displayed `0,333…` that is really `1/3` is a lie. Floats only for drawing graphs. |
| Data in the address (`?f=x^3-4x&a=-2&b=2`, `?S=…`, `?p=<id>`), read raw from `location.search` | David shares links with students. A literal `+` must mean plus (URLSearchParams would turn it into a space); `^ / , ;` are kept readable when the engine rewrites the address. |
| Two kinds of procedures: **editor** (arrows change integer data, `valida` rejects bad cases) and **fixed problems** (`editor: []`, `Dades.problemesFixos`, chips choose `?p=id`) | Editors when the method is uniform over a data family; fixed problems when each case needs its own story (optimisation, distances, projections, a parameter from an area). |
| `valida` **rejects** cases the method cannot show exactly (irrational roots, cubic without integer root, parallel lines for the common perpendicular, …) with a Catalan sentence | Better to refuse than to show an approximate or incomplete procedure. |
| Light theme only, site palette, category colour via `body[data-categoria]` | Matches the site (`../comu/repas.css`; no dark mode). |

## 3. Pedagogical design rules (David's, distilled)

These came from David's feedback during development. Apply them by default.

1. **One idea per step**, the way it would be written on a blackboard. If a step does two things (substitute *and* simplify), split it. If a caption needs two sentences to say what happened, the step is probably two steps.
2. **Every line shown is a true statement** (identity, equivalent equation, true value). No "= ?" placeholders, no wrong intermediate forms "to be fixed later". The checker enforces this (§6).
3. The caption says **what is done and why**, short, in Catalan, with `$TeX$`. The *how* is visible on the board.
   **Grammatical person: second person singular**, imperative when it is an instruction («Calcula», «Fes», «Troba», «Has de calcular», «Comença pel primer»), as in the hints (`pistes/ESTIL.md`). Never first person plural («Calcularem», «Fem», «Volem trobar», «ja tenim», «Esborrem»). David sometimes writes it, or mixes both in one caption: convert it **automatically, without asking** (David, 27/10/2026), keeping his meaning, and tell him in one line. (In October 2026 about 58 older captions still had «ja tenim», «ja sabem», «Esborrem… ja no ens calen»: they go to second person singular with the next batch of caption changes.)
4. **Reading phase** for word problems: the statement is a text row; phrases are marked (yellow = objective/warning, green = data/condition, «×2» badge = a phrase that hides two conditions), then *dragged* into the formulas (`Formules.enunciatMarcat`, `frase`, cursor `arrossega`). David considers this the most important skill.
5. **Colour marks inside formulas** (`clau(k, tex, 'mes'|'menys'|'tria')`): green = positive / chosen / non-zero minor, red = negative / removed, yellow = added / the one being checked. Keep these meanings. Added Oct 2026: `cami0/1/2` (blue, pink, cyan) = one colour per tree path, on the path's product and on its term in the sum (David: «where does 0,01 come from?»); `actual` (lilac) = the piece being computed now, in every place it appears (binomial: `P(X = 4)` in the question and in its own line). `Formules.marca(tex, m)` colours a piece without a key (inside a keyed symbol).
5c. **Àlgebra conventions (David, Oct 2026)**: every 3×3 determinant by Sarrus written `[… + … + …] − [… + … + …]` (`passosSarrus`, `texSarrusN`); before the polynomial equation, the bare `|A| = 0` (`passosArrels({nom})`); Ruffini with one vertical line only; the solutions found, in lilac; never the abbreviations SCD/SCI/SI (nor AV/AH/AO): full words; `I · X`, never `IX`; no `A·A⁻¹ = I` check on the board; a result («= 0») never alone on a new line (`enLinies` keeps `final` on the last line).
5d. **Systems (David, Oct 2026, insisted)**: never Cramer, anywhere. «Resol» a system → reduce the augmented matrix by Gauss (`Matrius.passosGauss`), free the unknown without a pivot (`z = λ`), back-substitute, give `(x, y, z) = (f₁(λ), f₂(λ), λ)` and the line `P + λv`. «Discuteix» / «Classifica» → `rang(A)`, `rang(A*)` and Rouché–Frobenius. Gauss is a fixed algorithm, never shortcuts: pivot = first non-zero element from the current row down (swap only if 0), `F_i → p·F_i + (−e)·F_j` (always a sum, never fractions, never divide by a gcd, never «swap to get a 1»), big numbers are fine. Do not offer him variants of this (he said so explicitly).
5f. **No checks, ever (David, Oct 2026: «NORMA GENERAL»)**: do only the mechanical computation; when the solution is found, it is over. No «comprovació» rows (plane at the points, A·A⁻¹ = I, F(x₀) = y₀, the point in both planes…). Only checks that are part of the method stay (f''(a) > 0 for an extremum).
5g. **Geometry conventions (David, Oct 2026)**: every 3×3 determinant by Sarrus, also the plane `|x − a …| = 0` and the cross product `|i j k; u; v|` (symbols in the products); 2×2 systems by the **reduction method** of 4t ESO, no matrices (`Geometria.passosReduccio2`: smallest multipliers, never «· 1», rule over the sum); before equating two lines, their parametric equations; the third equation of two lines highlighted «(es compleix!)»; before the normals, the planes π₁, π₂; generic point of a line as «Sabem que P ∈ r: P_r = (…)» and «Si volem que P ∈ π, cal que compleixi l'equació del pla»; substitutions without «1 ·» (`texSubstitucio`); a formula in a statement must never break across lines (`.enunciat .katex {white-space: nowrap}`); sketches at least 400 px wide, a second plane in another colour (`pla2`).
5h. **Names and answers (David, Oct 2026)**: never the letter X for a point, not even an unknown one (intersection of two lines → R; generic point of a plane → G = (x, y, z); generic point of a line in projections → R_λ). The projection of a point (onto a plane or a line), and the foot of the perpendicular in distances, is **Q**, never H. The final answer of a relative position is a **sentence** («Les rectes r i s es tallen en el punt R», «La recta r és paral·lela al pla π»), never set notation (r ∩ s = {R}, ∅, ⊂: too complicated for 2n Batxillerat). A sketch shows only what the problem asks (no P′ when only the projection is asked).
5i. **Reduction and formulas (David, Oct 2026)**: in every 2×2 reduction, each equation of the system has «(EQ.n)» on its right in another colour, the lines say «(EQ.2) · (−2):», and the values found are `\boxed`. Formulas use words: «Àrea = ½|AB × AC|», «Volum = ⅙|det(AB, AC, AD)|» (never S, V, [AB, AC, AD]). When a problem has two solutions, draw both (two tetrahedra).
5e. Diagonalisation is not PAU (David's design mistake): the page was replaced by «Esglaonar una matriu» (3×4, no parameters, varied ranks, easy and long examples).
5b. **Never write a symbol before saying what it means** (David: «has escrit P(F|D) sense dir qui és F ni D»). Event legends are full sentences, one tree level per line («V₁: la primera bola és vermella», never «V₁, B₁: la primera és vermella, blava»), and come before the first formula that uses them. Data rows carry their meaning beside them in grey (binomial: `n = 5   nombre de repeticions`).
6. **Methods are the ones taught in Catalan Batxillerat / PAU**: Sarrus (never Laplace on screen), rank by bordering minors (orlar), Rouché, Gauss (never Cramer, see 5d), reduction for 2×2 systems, adjoints for the inverse, generic point `P_λ` of a line for anything with "a point of the line such that…", plane by `|x−a y−b z−c; v₁; v₂| = 0`, cross product written as `|i j k; u; v|` and expanded, Barrow `F(b) − F(a)`, area = Σ|Iₖ| piece by piece (with the caption showing that ∫ₐᵇ alone is not the area).
7. **Edge cases are taught, not hidden**: distance 0 when objects intersect; "Bolzano does not apply" when same sign (and that it does not mean there is no root); `0 = c` ends a system; normal line vertical when f'(x₀) = 0; complement when it has fewer cases (binomial).
8. **Small sketches** (SVG, `Geometria.esquema(nom)`, `Grafiques.grafica`) to give the idea (normal ⟂ plane, shaded area pieces), never as proof. Tests check values, not drawings.
9. Catalan notation: decimal comma, **a dot for the thousands always and everywhere** (David, 23/12/2026: «escriu el punt dels milers SEMPRE i A TOT ARREU»: 1.250, also in formulas, graphs, editor fields and hints; not in years or addresses; the checkers reject a number without it), `;` between interval endpoints (a comma when both are whole, as in the exam: `[0, 12]`), `\iff` (⟺), `ℝ`, `λ, μ` for line parameters, `Dom f = ℝ − {…}`, full words instead of `AV/AH/AO`, `màx/mín`, answers with units and %.
10. Target devices: **Chromebooks (students) and Lenovo laptops (teachers)**, i.e. small landscape screens (~1280–1366 × 600–700 CSS px, often with zoom). The play controls and the step text must be visible without scrolling there (the engine's height fit does this, §4). Touch devices: a one-finger swipe right → left = next step, left → right = previous step (David, Nov 2026; `motor.js`, details in README §5). Phones are secondary: David said (Oct 2026) it is not worth a big effort; the growth table (intervals + `x = a` columns) is wider than a phone on purpose, at his request. Still avoid gratuitous horizontal overflow.

5j. **Derivative of a polynomial in ONE animation (David, Nov 2026)**: «per derivar un polinomi, directament posa la seva derivada en una sola animació». Never the sum rule term by term, never `(a·xⁿ)′ = a·(xⁿ)′`, never the intermediate `2·2x − 3` + «Multiplica». Board: `f′(x) = (P)′` → `f′(x) = P′` (each monomial flies to its derivative). Shared writer `Formules.derivadaDirecta` (recta-tangent, extrems, creixement; grafica-funcio already did it); in tecnica-derivacio a polynomial subtree is a basic derivative (`coefsPolinomi`), also inside other rules ((3x² − 1)⁴ → chain rule, then `(3x² − 1)′ = 6x` at once).

5k. **Granularity for the graph page (David, 21/11/2026)**: students using «Gràfica d'una funció» already know the basics, so routine sub-procedures are one step each: solving an equation («Resol l'equació: les solucions són …»), each limit of a polynomial / equal-degree rational at ±∞, each f(a), each interval of a sign table, the table header with its zeros. He kept as separate steps: factoring + «un producte val 0», «Substitueix f(x)…» after the named equation, lateral limits, theory reminders after the tables, simplifying the numerator of a derivative. Implemented page-locally as a post-processing of the step list (`simplifica` in `grafica-funcio.js`), not in the shared builders, so other pages are unchanged. Reviewed in the artifact «Simplificar passos — Gràfica d'una funció» (`frases/simplifica-passos/`).

5l. **Final summary of the graph page (David, 24/11/2026, artifact «Pas final de la gràfica»)**: after section G the board is erased (only `f(x) = …` stays) and the sketch is rebuilt in four steps: curve + asymptotes («Equació: y = x − 1»), growth in green/red with a legend of intervals, concavity as blue ∪ / amber ∩ bands (amber, not strong orange: «pot semblar vermell») with a legend, then extrema and intercepts as **pure black** dots with labels. He rejected drawing inflection points («massa informació») and the two extra table points; kept 420 × 300 («la pissarra respira»). Sections are lettered A–G, not numbered. `resumFinal` in `grafica-funcio.js`; checker `comprovaResumGrafica`.

### 3b. Rules generalised to every page (audit, Oct 2026)
David asked that an improvement made in one place be applied everywhere it fits. Already applied:
- Points without «=»: `P(3, -5)`, `A(0, 3, -1)` (statements, board, captions); vectors written with their value directly, never «B − A».
- Equations: write the bare named equation first («f'(x) = 0», «A'(x) = 0», «f'(x) = m», «f(x) = 0», «f(x) − g(x) = 0», «|A| = 0»), then substitute. While it is solved the equation stays on its row and the work goes to a working row below (`Formules.resolEquacio`, `Matrius.passosArrels`); products with «·» (`x · (x − 2) = 0`, also `2 · (x − 1)` in plane equations, `2 · (1 + λ)` in substitutions, `m · (x − x₀)` in the tangent line; matrix products stay juxtaposed except `I · X`); lilac only on the solutions; solutions outside the domain crossed out in red (optimisation, increase/decrease, integral parameter).
- Two planes in a sketch: the second one only has an outline of another colour (no fill): one plane never covers the other.
- Board labels in words: «Àrea =», «Volum =», «màxim»/«mínim» in tables; table headers in bold.
- A result such as «= 0» never alone on a new line (`enLinies` orphan rule).
- No Cramer anywhere; no optional checks after the answer (f''(a) tests of an extremum the statement requires are not optional); no abbreviations (SCD/SCI/SI, AV/AH/AO).
- Systems everywhere by the reduction method in David's format (`Matrius.passosReduccio2`, `passosCombina`, shared by geometry and calculus): «(EQ.n)» labels, «(EQ.2) · (−2):», rule over the sum, values found boxed (also `polinomi-condicions` and the values of `sistema-sci`); never isolate one unknown in terms of another.
- Board font fixed at 24 px on large screens (`MIDA.fixa`, David 28/10/2026); a too-wide row shrinks alone; the board scrolls if a step is taller.
- The checker section «regles generals de totes les pàgines» enforces these rules on every page (see README §7); `muta-regles.py` proves it bites. When David gives a new general rule, add it there.
- KaTeX must render every formula without errors: the pages use `throwOnError: false`, so an error is not an exception but red text on the board. A Catalan «l·l» inside `\text{}` is the classic case (`\text{paral}\mathord{\cdotp}\text{lela}`). The section «regles generals: KaTeX dibuixa totes les fórmules» needs `KATEX=<katex/dist>`.

## 4. Layout insights (phone, fonts, sketches)

- Board font: 24 px everywhere on large screens; only on phones the widest TeX row of the whole procedure sets the size (22 px, min 12). A row wider than the board shrinks by itself — still better to split long rows.
- Height (Oct 2026): first a font-lowering height fit (Bolzano's play button was below a laptop screen); replaced on 28/10/2026 by the two-column layout on screens ≥ 1000 px: the board takes the whole window height and the player sits in the right column, so nothing is pushed off screen and the font stays fixed.
- Width budget: **300 px at phone size**. `Formules.ampleTex(tex)` estimates width (calibrated on KaTeX; matrices/arrays by widest row; `\dfrac` by max of numerator/denominator; strips `\displaystyle`). `Formules.enLinies(inici, peces, {ample: 300})` wraps a sum into an `array` of lines. Use it for any row that can grow with the data (binomial sums, long substitutions, Barrow lines).
- Text rows (`§…`) wrap and keep a fixed font; they do not take part in the fit. A keyed phrase that wraps over two lines gets **no ghost** (class `sense-fantasma`) — a single-line ghost would be drawn over other text. This bug was found by David on his phone; `navegador/prova-partides.js` guards it by sampling mid-transition at 432/375/330 px.
- SVG rows (start with `<svg`) are inserted as-is, cross-fade, are skipped by the font fit, and are sized `width:max(14em, 260px); max-width:100%` (14em alone was too small on phones).
- `\displaystyle\int` — the text-style ∫ looked tiny. The checker's TeX→text converter (`textPla`) strips `\displaystyle`.
- Vector names in sketches: drawn over-arrows (the combining U+20D7 left a gap). Subscripts via `tspan.sub` (regex `/_([^_]+)$/` so `D_λ` works).
- Fraction matrices / tables need extra row spacing `\\[6pt]`.
- Ghost size bug (found by David, Oct 2026): KaTeX may put a relative sizing class on the keyed element itself (`sizing reset-size3 size6` from `\textstyle` inside `\xrightarrow`). The ghost copy re-applied it outside its context → fractions on tree arrows flew at ~2× size. Fix in `fantasma`: the copy gets the element's computed `font-size` inline. If a ghost looks bigger/smaller than its symbol, look at the classes on the keyed element.
- Board scroll (Oct 2026, David: «the board should have its own slider, not the window's»): `ajusta` sets `.escenari { max-height }` so the board + controls fit the window (min 260 px) and `.escenari` has `overflow-y: auto`. Ghost/effects coordinates stay valid because `.efectes` scrolls with the content and nothing scrolls during an animation: `fesVisible` scrolls *before* positions are measured, to the lowest row whose HTML or class changes (a row that only becomes `final` changes its class, not its HTML). Line width for laptops: `Formules.AMPLE_LINIA` = 460.
- Text rows (`§…`) accept `\n` as a line break (`<br>`), e.g. one tree level per legend line.
- Board as a teacher writes it (David, 18/11/2026: «un professor humà mai disposaria la informació a la pissarra d'aquesta manera»): rows must appear top-down in titled blocks, with no reserved empty rows, no row re-used for a different kind of content while still meaningful, and work erased only when it is summarised (solutions beside the equation). Colour only a few words; questions are colour-coded and the answers reuse those colours. See README, optimitzacio.js.
- Optimisation sketches (David, 17/11/2026, review artifact «Esquemes d'optimització»): one SVG per problem, big when the letters are named, then small next to the statement, and to scale with the solution at the end. He rejected equations (`tanca: 2x + y = 40`) and prices written inside sketches, and wants hidden edges of solids dashed. Mobile layout is not a priority for him: his targets are Lenovo laptops, Chromebooks, iPads and Android tablets.
- Statement rewritten at every step (David's video, 17/11/2026: «mareja»): unchanged rows must not cross-fade. The engine now detects still rows (same HTML, same box) and leaves them untouched; mark changes in a text row are applied in place. The idle cursor fades out after `TEMPS.repos`. See README §4.
- Overlapping ghosts (David's video, Oct 2026: «two shifted determinants on top of each other, weird for a human»): when a keyed piece is replaced by a different one with the same key (cross-fade), the new one must travel along the **same path and easing** as the old one and only appear late (opacity 0 until 38 % of the transition). Otherwise both copies are visible at different positions halfway through.
- Formulas in text never break across lines (David: «an equation of a plane split over two lines must never happen»), nor part from what touches them: unit, punctuation, bracket (David, 23/12/2026: «24 €» must stay together). `textAmbFormules` puts each formula with its neighbours in `.junts` (`display:inline-block; max-width:100%`), which jumps whole to the next line. Do not go back to `white-space`: `nowrap` on `.katex` made the page scroll sideways, and `normal`, the way out in the two-column layout, broke 827 of the 24,649 formulas at 1280 px. A no-break space after a KaTeX formula does nothing. The few steps with a formula wider than its column (1 at 1280 px, 16 at 1000 px) still break it inside, at `=` or `+`. The browser test of both sites (`miraPassos`) looks for exceptions.
- The strip kept for the board's scrollbar (`scrollbar-gutter: stable`) shows the page background when the only background layer is `background-attachment: local`; invisible on blue-white, a band on orange. Hence the second layer, `scroll`, with image `none`.
- A coloured result right before `=`, `<` or `>`: write `{}` between the two (`K(…, 'actual') + '{}' + R('<')`), or KaTeX puts the space of the relation inside the coloured box and it looks lopsided.
- Screenshots for review: take them of the **viewport** (`fullPage: false`). A full-page screenshot resizes the window, the height fit runs again and the board's own scroll is lost, so the last rows look missing when they are not.

## 5. How a procedure is written (pattern to copy)

```js
(function (arrel) {               // «arrel» = globalThis: never reuse this name inside
  'use strict';
  const M = arrel.Mates, F = arrel.Formules, Dd = arrel.Dades;   // + Matrius/Geometria/Grafiques
  const FILA = Object.freeze({dades: 0, grafica: 1, …});      // named row indices
  function valida(v) { … return null | 'Frase en català.'; }
  function passos(v) {
    const g = F.guio(N);
    g.files[FILA.dades] = …keyed TeX…;  g.afegeix('Caption amb $TeX$.');
    // shared multi-step helpers append their own steps:
    const sols = F.resolPolinomi(g, FILA.equacio, 'e', termes, 'Resolem…');
    …
    return g.passos;
  }
  arrel.NomProcediment = Object.freeze({titol, categoria, files: N, perDefecte, exemples, editor, valida,
                                       llegeixAdreca, escriuAdreca, enunciat, resum, passos, FILA});
})(globalThis);
```

Shared multi-step builders you should reach for before writing new code: `Formules.resolPolinomi` (degree ≤ 2 equation), `Matrius.passosArrels` (degree ≤ 3 with Ruffini), `Matrius.passosSarrus`, `Formules.passosIntegral`, `Formules.substituit/avaluat/resultat` (evaluate a polynomial at a point), `Geometria.passosProducteVectorial`, `passosReduccio2`, `passosPuntGenericAlPla`, `passosPlaDeterminant`, `Formules.marcat` (compact keyed notation for hand-written scripts), `Dades.problemesFixos`, `Dades.campsFuncio/campsPolinomi`.

Naming trap: every IIFE receives `globalThis` as the parameter `arrel` (Catalan for *root*, which is also «square root»). Never name a helper `arrel`: it shadowed the parameter and broke `geometria.js`; the square-root helper is `arrelQuadrada`.

## 6. Testing philosophy (why there are no bugs in 14 M checks)

1. **Independent model.** Each section of `comprova.js` recomputes the answer by a *different* method from the procedure (determinant by Laplace vs Sarrus on screen; rank by Gauss vs minors; inverse by Gauss–Jordan vs adjoints; two lines by u×v and det(PQ,u,v) vs generic points). Never import the procedure's own helpers to compute the expected value.
2. **Every displayed line is parsed and checked.** `textPla(tex)` converts keyed TeX to plain text (it knows `\dfrac`, `\begin{array}`, `\iff`, `\underset`, `\xrightarrow`, `|…|`, roots…); `Mates.llegeix` parses it; exact `Fraccio` arithmetic evaluates it. Identities in x are checked at enough points to be a proof for the degree involved (4 points for degree ≤ 3; π treated as indeterminate by checking at 3 and 22/7; radicals by an exact `q·√r` evaluator `valorRadical`). Equation rows must have exactly the right solution set.
3. **Structural lint** `comprovaGuio`: unique valid keys, `fusiona`/`reanomena`/`cursor` refer to keys present in the right state.
4. **Big grids**: all examples + thousands of seeded random cases, built to cover every branch (e.g. ~400 cases for each of the 4 relative positions of two lines). Address round trip `escriuAdreca → llegeixAdreca` for every case.
5. **Mutation testing** (`proves/mutacions/muta-*.py`): each script injects 6–18 realistic bugs one at a time into a temp copy and requires the checker to fail. If a mutation survives, the checker is too weak — strengthen it before shipping. Run: `python3 procediments/proves/mutacions/muta-barrow.py` → `6/6`.
6. **Browser tests** (`proves/navegador/prova-*.js`, Playwright + local HTTP server; KaTeX from a local `katex/dist`): every animated step ends on exactly the expected DOM, phone width without overflow, addresses, editor arrows, examples, console clean. Run: `node procediments/proves/navegador/prova-barrow.js . <path>/katex/dist /tmp/shots`. In the Claude cloud sandbox: `require('playwright')` works and KaTeX is at `/opt/npm-tools/node_modules/katex/dist` (else `npm i katex@0.16.9`).
7. Section filter while iterating: `node procediments/proves/comprova.js Barrow` (substring of section name). Full run before every delivery.

Checker parsing gotchas: `\text{a}` reads as «a»; new LaTeX commands in a procedure need support in `textPla` (prefer `\iff` which it knows over `\Leftrightarrow`); `grupsAmbClau` must skip escaped braces (`\left\{`); `Fraccio.de(s, 1000)` ignores its 2nd argument (use `new Fraccio(s, 1000)`); `Fraccio.de(f)` on a Fraccio is fine, `fr(f)` was not.

## 6b. Caption changes from the artifact «Frases dels procediments»

David reviews the captions (the step texts) in a Claude artifact that shows every step of every DEMO example with its board, and saves the changes he wants in the artifact's database (collection `canvis`). How to build it, read his changes and mark them done: `frases/EDITOR-FRASES.md`. A change with `abast: 'tot'` means «change the line of code that writes this caption» (every place where it appears); `abast: 'aqui'` means only that step (usually a condition in the code). Always regenerate the artifact after applying changes, so that he sees the new captions.

## 7. Playbook: turning David's comments into changes

David writes short comments in Catalan, often from his phone, sometimes with a screenshot: «vull que això ho canviïs d'aquesta manera». Protocol:

**Step 1 — Classify the request (decides the layer):**

| David says (examples) | Layer / file | Typical change |
|---|---|---|
| «massa ràpid / lent», «que s'aturi més» | `motor.js` `TEMPS` | one constant; affects all pages |
| «aquest color», «la lletra és petita», «el dibuix és petit al mòbil» | `estil.css` (tokens, `.fila.figura`, marks) or `MIDA` in `motor.js`; the base colours of CCSS, `../comu/paleta-ccss.css` | CSS only |
| «a totes les pàgines…» (buttons, player, header, editor behaviour) | `motor.js` | engine; rerun **all** browser tests |
| «aquest pas sobra / fes-lo en dos / canvia l'ordre» | the procedure's `passos` | move/split `g.afegeix`; keep keys consistent |
| «no posis parèntesis», «escriu-ho com …» (notation used by several pages) | the shared writer in `formules.js` / `matrius.js` / `geometria.js` | check every caller (grep) |
| «el text del pas diu…» | caption string in the procedure | Catalan; captions are not truth-checked unless they state a value — some are (e.g. final answers), see the section |
| «afegeix un exemple», «aquest exemple no m'agrada» | `exemples` array (editor) or the problem data object (fixed problems) | checker picks examples up automatically in most sections |
| «vull un procediment nou de …» | new `nom.js` + `nom.html` + checker section + mutations + browser test + `DEMOS` + docs (README §6) | propose the plan and the order first, wait for «endavant» |
| «una variant d'aquest» (e.g. normal line inside tangent) | `modes` in the same procedure, not a new page | David asked for this explicitly once |
| «enllaça-ho / afegeix-ho al menú» | `DEMOS` in `../exercicis.js` | `../comu/proves/comprova-web.js` |
| «al mòbil se superposa / surt de la pantalla» | `enLinies`/`ampleTex`, row split, or engine ghosts | reproduce at 375 and 330 px with Playwright first |

**Step 2 — Locate fast.** `grep -n` the visible Catalan text (captions and labels are literal in the procedure file), or the TeX fragment, or the key. Each procedure exports `FILA` with named rows. The README table §1 says which helper owns which notation.

**Step 3 — Change at the right level, minimally.** If the same improvement would help another procedure, put it in the shared layer and make both use it (DRY is a stated principle). Don't add options nobody asked for.

**Step 4 — Keep truth and keys valid.** If the change alters what a row *means* (a new kind of line, a new LaTeX command), update the checker section in the same go. If it alters keys, run the section: the lint will tell you what broke.

**Step 5 — Verify in this order:** section filter → mutation script of that procedure → its browser test (and `prova-partides.js` if text rows/marks changed) → full checker → look at a screenshot at phone width yourself.

**Step 6 — Show and deliver:** build a preview artifact with `proves/eines/empaqueta.py` (inlines the page's local scripts and KaTeX CSS/fonts; set `LC_ALL=C.UTF-8` for accented titles) and publish it; give David a ZIP with **only the changed files** (or the whole folder if many), root = repo root.

If the request is ambiguous *and* expensive (a new procedure, a change in all pages), ask one short question with 2–3 concrete options. If cheap, do the most reasonable reading and say which one you took.

## 8. Working with David (process lessons)

- Talk Catalan; docs for AIs in English. He is a mathematician: be precise, no hand-waving; he notices pedagogy issues more than code issues.
- He prefers to **confirm a plan** (list of procedures, order, method) before a category is built, then says «endavant»/«tot bé». Then build the whole list without stopping, delivering by stages.
- **Delivery (David, 02/12/2026, replaces the old «never connect, deliver ZIPs» rule):** when the session has this repository attached, Claude commits, pushes a branch, opens a pull request and merges it into `main` itself, once the tests pass. Without access, deliver ZIPs as before. He uploads the **ZIP itself** to `_uploads/` (GitHub web → *Add file* → *Upload files*); the workflow `unzip-upload.yml` extracts it at the root, commits and deletes the ZIP. Do not tell him to extract it (that mistake was made once). Paths inside the ZIP start at the repo root.
- Commit messages: Catalan, never `[skip ci]`, `[ci skip]`, `[cf-pages-skip]`.
- He has a limited token quota and sometimes warns («estàs al 98%»): deliver cumulative save-point ZIPs often, keep a handoff note, keep messages short. When he says «dona'm el zip ARA», send the ZIP immediately and report pending checks afterwards.
- To verify his repo state he sends a ZIP of `main`: diff it against your working copy (`diff -rq`) and check `_uploads/` is empty (a ZIP still there = workflow not run yet → *Actions* tab).
- Student-facing text must be correct Catalan (accents, apostrophes `d’una` in titles, decimal comma).
- **Deliver before the tests finish** (David, Oct 2026: «dona'm els arxius inclús abans d'haver superat tots els tests i continua fent els tests en background»): once the section checks pass, send the ZIP, then run the full checker, mutations and browser tests in the background and report the result (and a follow-up ZIP if something fails).
- When he gives a rule («mai Cramer», «mai comprovacions», «sempre Sarrus»), apply it to **every** page at once, not only to the one in his screenshot, and write it in §3.

## 8b. Default answers (do not ask David these)

A cold-start session tends to ask the same questions before starting. The answers:

1. **"Is the ZIP you sent the current `main`?"** Assume yes. To be safe anyway, deliver **only the files you changed**, never the whole repo, so a stale base cannot overwrite his later work. If the change touches a file he may have edited since (rare: he does not edit code), say so in the delivery message.
2. **"One page or all pages?"** Not a binary. Three levels:
   - look/behaviour of the page frame (speed, colours, font size, player, buttons, editor) → shared (`estil.css`, `TEMPS`/`MIDA`, `motor.js`): all pages change;
   - **notation produced by a shared writer** (how a polynomial, a fraction, an integral, a matrix, a Sarrus product, a root is written) → the shared writer, so every page using it stays consistent — grep its callers and look at each one;
   - content of one procedure (a step, a caption, the order, an example, a sketch choice) → only that page.
   If a request about one page would be better as a shared change, do the shared change and say so in one line.
3. **"Does DEMO include the menu of the home page?"** Yes: the `DEMOS` object (`../exercicis.js`), the button and the dialog (`../comu/repas.js`) are part of it. The rest (`EXERS`, PDFs) is the exercise system — out of scope unless asked.
4. **"What if a request breaks strict truth?"** Do not ask first: implement the closest *true* version that gives the same pedagogical effect — the question goes in the caption, or the unknown gets a name on the board (`I = \int_0^2 …` first, `I = 4` later); an approximation is written with `≈` beside the exact value. If the checker does not understand the new form, extend `textPla` / that section; never weaken or skip a check. Explain the choice in one line. Ask only if no true version exists.
5. **Stale docs you notice** (README paragraphs, counts): just fix them in the same delivery; the house rule says docs follow the code.

## 9. Known limits / ideas not done

- Polynomials up to degree 3 with small integer coefficients; irrational roots are rejected rather than shown with radicals (except distances, which have exact `c·√m`).
- The PAU trapezium optimisation model was skipped (optimum 5√2, needs radicals in the optimisation pipeline).
- Graphs are pictures (not checked) and only for polynomials.
- No dark mode (the site has none).

### Àlgebra captions reviewed by David (27/10/2026)
What he changed in Determinant, Rang and Inversa, and what was carried to the other four Àlgebra pages: mechanical steps get short captions (Sarrus «Segon producte.», adjoints «$A_{13}$.», Gauss explains the rule only the first time); say *why* before a step («Com que és una equació de tercer grau, comença…», «Com que $m = 1$ és una arrel, divideix…»); end with an explicit conclusion («Per tant, $\text{rang}(A) = 2$»); «és no nul / és nul» instead of «no val 0 / val 0»; no method in the statement when the title already says it; always 2nd person singular. Shared code (`formules.js`, `passosArrels`) takes `algebra: true` so the other categories keep their wording until he reviews them (his decision).

## Demo audit, 2026-12-27: decisions and pending work

David approved the 40 points of the audit. Conventions now in force (most are enforced by «regles generals» in `proves/comprova.js`):

- Augmented matrix is `A'` (`Matrius.AMPLIADA`); free parameter of a system is `t` (`Matrius.PARAMETRE`).
- The board is written top-down and nothing is erased; checked with `comprovaCreix(passos, nom)`.
- Coefficients 1 and -1 are not written; no `a = b = b`; final fractions use `\dfrac`; real gaps with `F.liniesSeparades`.
- Every page with an editor defines `atzar(s, valors)` («Un altre exemple»); `editorOcult(v)` hides the editor for fixed problems.
- `proc.web = {ccss: {...}, ct: {...}}` overrides a shared page per site (hash `#ccss` / `#ct`). CCSS: no oblique asymptotes, no ranks when row-reducing.
- Bolzano: integers first, then tenths (no bisection). No L'Hopital: «creix molt mes de pressa».
- `config.js`: `demos` lists the demo ids of each exercise (menu search); every id must exist in `DEMOS`. Checked by `comu/proves/comprova-web.js`.
- `proves/llegeix-esbos.js` reads a sketch SVG back to numbers, to check the drawn curve and asymptotes.

Built afterwards: `tres-plans`, `matrius-taula`, `funcio-lineal`, `funcio-racional`, `continuitat?p=parametre`, 2x3 problems in `sistema-text`
(shared data-driven script: `ccss/procediments/guio-escrit.js`). «Pensa-ho abans» prototype: `proc.pensa` + step option `pregunta` (`esglaonar`).
Pending: adapt the per-page scripts in `proves/navegador/` and `proves/mutacions/` to the new boards.

Also pending (2026-12-27):
- `procediments/README.md` and `ccss/README.md`: not updated (page tables, `atzar`, `proc.web`, `editorOcult`, `proc.pensa`, `guio-escrit.js`, `llegeix-esbos.js`).
- Portal repo `step-quiz/operacions`, `js/resolucio/pau.js`: hand copy of the CT `DEMOS`; add `tres-plans`, `continuitat` and `extrems-interval`, and rename Bolzano to «Teorema de Bolzano».
- Review artifact «Auditoria de les DEMO pissarra» (https://claude.ai/artifact/Ck7sQCbxy2d1VEHD55GLMw): the 40 `repliques/<id>` are not written.
- All student texts added or rewritten in this audit are drafts until David reads them.
