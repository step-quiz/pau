# ADAPTATION.md — how the CCSS site was built out of the Matemàtiques site

> **Who this is for.** A Claude session with no context that must understand the CCSS site, extend it, or repeat the operation for another subject.
> **What it is not.** The reference for daily work is `ccss/README.md` (layout, ids, crops, hints, procedures, tests) and `comu/README.md` (the app). This file
> tells what was changed, in which order, why, and what went wrong. If it disagrees with the code or with those files, they win.
> State on **23 December 2026**. The owner, David, speaks **Catalan**: answer him in Catalan.

## 1. Starting point and goal

- **Before:** `pau.step-quiz.net` (repository `step-quiz/pau`, static, Cloudflare Pages, no build) had 67 PAU exercises of *Matemàtiques* (scientific-technological
  track, "CT"), each with statement, hint and marking guide as PDF, and 37 animated procedures. The whole app was one `index.html` of 1149 lines: style, data and code.
- **Request:** review that project, and build a "twin" site for *Matemàtiques Aplicades a les Ciències Socials* (2nd year of Batxillerat, "CCSS").
- **David's decisions:** address `pau.step-quiz.net/ccss` (same repository); official PDFs downloaded by a GitHub Action; Claude writes every hint; delivery by ZIP to `_uploads/`.
- **Result:** 66 exercises, 66 hints (132 parts), 15 procedures shared with CT, 5 new ones, 14 videos.

## 2. The central decision: share the machine, separate the content

| Piece | Treatment | Where |
|---|---|---|
| Web app (lists, exercise view, PDF viewer, search, DEMO dialog, «Fet») | **Rewritten** as a data-driven app that knows nothing about the subject | `comu/repas.js`, `comu/repas.css` |
| Page shell | New, 43 lines | `ccss/index.html` |
| Exercise list, categories, DEMO menu, optional exercises, videos, search tags | New data | `ccss/exercicis.js`, `ccss/config.js` |
| Statements and marking guides | New crops of the official PDFs | `ccss/eines/retalla.py`, `ccss/data/` |
| Hint compiler | Reused: a wrapper that changes folders and `TEXINPUTS` | `ccss/pistes/build.py` |
| Hint preamble | Extended: `pistaccss.sty` loads `pista.sty` and adds only the differences | `ccss/pistes/src/` |
| Hint style guide | Reused, not copied | `pistes/ESTIL.md` |
| Procedure engine and maths modules | Reused | `procediments/` |
| Procedures that also suit CCSS | Linked, not copied | `procediments/*.html#ccss` |
| Procedures only for CCSS | New pages on the same engine | `ccss/procediments/` |

Rejected: copying `index.html` and changing the data. It would have duplicated its bugs and every later fix.

**Two steps, in this order.** (1) `comu/` was written for CCSS alone, so CT ran no risk. (2) Once David had seen it live and approved it, CT moved to the same app: `index.html` went
from 1149 to 43 lines and its data to `exercicis.js`. The 67 exercises and 37 DEMO entries were compared before and after, and are identical.

## 3. What differs between the two subjects

| | CT (root) | CCSS |
|---|---|---|
| Categories | algebra, geometria, analisi, probabilitat | algebra, analisi, probabilitat, **transversal** |
| Exercise 4 (since 2025, options A and B) | filed under its topic | own category `tra-`: CCSS mixes blocks on purpose (e.g. matrices + Bayes) |
| Geometry, integrals | yes | not in the syllabus |
| Confidence intervals, normal distribution | not in the syllabus | in almost every exam |
| Linear programming | – | out since 2025; the three 2023 exercises stay, marked optional with a reason (`OPTATIUS`, `NOTA_OPTATIU`) |
| Statements | short, mathematical | long, in context; they almost never name the topic, so **every** exercise needs an `ETIQUETES` entry for the search box |
| `localStorage` key of «Fet» | `pau-done` | `pau-ccss-done` |

Both sites share an origin, so the storage keys must differ, and **neither may ever be renamed**: students would lose their marks.

## 4. The app (`comu/`)

The page calls `Repas.inicia(WEB)`; `WEB` (end of `exercicis.js`) carries everything particular to a site. Defects of the old app that the rewrite removes, and that must not come back:

- no addresses, so «back» left the site → hash routes `#/`, `#/<category>`, `#/<id>[/pistes|solucio|video]`;
- opening an exercise kept the scroll of the list → start at the top, restore on return;
- mobile viewer: wrong page after two quick taps, distorted page after rotation, one pdf.js worker leaked per PDF → stacked pages, `ResizeObserver`, `tanca()`;
- pdf.js loaded at start, so a blocked CDN killed the page → loaded on demand, and only on devices that need it;
- iPad treated as a computer (its iframe shows only the first page) → detected as "Macintosh" with a touch screen (tested only on a simulated iPad);
- the three PDFs requested at once → one per opened tab.

Search tolerates typos (Levenshtein) over title, year, session, id, category and tags. `nota` is visible in the results; `mots` is only searched.

## 5. Official PDFs

1. **Download.** The sandbox cannot reach `gencat.cat`. A GitHub Action on an **orphan branch** read a list of names and URLs, ran `curl`, checked the `%PDF-` header and committed the
   files to that branch, which was deleted afterwards. The full PDFs never touch `main`. URL pattern (`<yyyy>` year; `ord` June, `ext` September):
   `https://universitats.gencat.cat/web/.content/06_pau/models-examen-anys-anteriors/examens-<yyyy>/matematiques-aplicades-cc/<ord|ext>/pau_<name>.pdf`

   | Year | Names |
   |---|---|
   | 2023–2025 | `macs<yy>jl`, `macs<yy>sl` (exams) and `macs<yy>jp`, `macs<yy>sp` (guides); in 2024 and 2025 also `macs<yy>jl_tei`, `macs<yy>jp_tei` (*incidències*) |
   | 2026 | `macs26o`, `macs26o_tei`, `macs26e` (exam and guide in one file) |

   For 2023 the `_tei` files do not exist: series 5 is inside `macs23jl` (page offset 16).
2. **Crop.** `retalla.py` has one line per series in `EXAMENS` (file, offset, guide pages, category per exercise). It only sets MediaBox/CropBox: **official content is never edited**. It drops the
   answer space, the correction grid, side margins and, in exercise 1, the general instructions. Exercise 4 option B = common introduction + option B.
3. The generic part later became `comu/eines/retalls.py` and was applied to the 134 CT crops (there the general instructions were kept).

## 6. Hints

Method for each one: read the statement and the marking guide → solve the exercise → find the obstacle → write the hint by `pistes/ESTIL.md` → compile → look at the page → compare the statement word by word with the
official PDF → check every claim against the scored steps. A hint never gives the function, the system or the result: it works out **one invented number** and asks for the same with $x$.

Layout: statements are longer, but the rule «one page per hint» stands, so `pistaccss.sty` has smaller margins and tighter lists, and a page 17.8 cm wide with the usual 16.4 cm line (text 18 % larger on a phone).
`\formulesinterval` prints the formula block that every exam includes since 2025. If a hint overflows by a line, lower `\geometry{bottom=…}` in that file only (`pro-26j-q3`).

**Status: drafts until David reviews them.** He does it in lots of about 10, on artifacts where every sentence is an editable field: `pistes/editor/EDITOR-FRASES-PISTES.md`; tracker in `pistes/REVISIO.md`.
Lots 1 (intervals, normal), 2 (income and profit), 3 (probability, tables) and 4 (analysis) are applied; lots 5 and 6 (algebra) are open.

## 7. Animated procedures

- **Shared (15):** linked as `../procediments/<page>.html#ccss`. The hash makes `motor.js` point «← Repàs PAU» at the CCSS home. It is the only change the engine needed.
- **New (5):** `ingressos` (maximum income), `interval` (confidence interval), `normal`, `sistema-text` (from a text to a system), `taula` (two-way table). Chosen by how often the topic appears in the exams and because no CT
  procedure covered it. Statements are **invented**, never the numbers of an exam.
- Rules in `procediments/INSIGHTS.md`. The ones that caused rework: say what a symbol means before writing it (`P(T | E)`, `E ∪ T`); one idea per step; every line on the board is true; no empty rows in the middle.
- David has not reviewed the captions of the five yet.

## 8. Verification

| Check | Covers |
|---|---|
| `comu/proves/comprova-web.js` | both sites: ids ↔ PDFs ↔ `.tex` ↔ config, hint format, DEMO menus, search |
| `ccss/proves/comprova-procediments.js` | every line of every step, against a model read from the statement by hand; the normal distribution by numerical integration |
| `comu/proves/prova-navegador.js` | both sites in Chromium: desktop, phone, simulated iPad, CDN down; CCSS procedures step by step |

The procedure checker was itself tested with mutations: 28 small bugs injected in the three newest pages. Two survived at first (the shaded area of the bell, a phrase not highlighted), and the checker was extended.
`.github/workflows/proves.yml` runs the calculation tests on every change of `main` and the browser tests weekly. Rehearse every ZIP on a clean clone.

## 9. Delivery constraints learned

- A ZIP in `_uploads/` cannot delete files nor change `.github/`: those go in a separate commit, with David's approval.
- 25 MB per uploaded file: the marking guides need a ZIP of their own.
- A commit made by an Action triggers no other workflow; `unzip-upload.yml` launches `pistes.yml` explicitly.
- Never `[skip ci]`, `[ci skip]` or `[cf-pages-skip]`: Cloudflare would not publish.
- Never guess a YouTube id. The 14 were matched by reading each video's title.

## 10. Recipe for another subject

1. Settle with David: address, categories, sources, who writes the hints, how to deliver.
2. Read the official *Orientacions* of the subject; list what is in, what is out, and which old exercises become optional.
3. Create `<site>/` with `index.html`, `exercicis.js`, `config.js` (copy the CCSS ones). Choose a **new** `clauFets` and set `altraWeb`.
4. Add the site to the table `WEBS` at the top of `comprova-web.js` and `prova-navegador.js`. Let the failing checks guide the rest.
5. Download the PDFs through an orphan branch, fill the crop table, look at every page.
6. Write one hint of each kind, show them to David, and only then write the rest.
7. Link the procedures that fit. `#ccss` is hard-coded in `motor.js`: generalise it to a list of sites before adding a third one.
8. Build the missing procedures, the most frequent topics first; each with its section in a checker.
9. Update `README.md`, `CLAUDE.md`, `UPDATING.md`; add the new hint folder to `pistes.yml` and `unzip-upload.yml`.

## 11. Open points

- Review of hint lots 5 and 6, and of the captions of the five CCSS procedures.
- The iPad viewer has not been tried on a real iPad.
- 2026 exercises have no video.
