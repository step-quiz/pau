# comu/ — the web app shared by both PAU sites

Cold start: read `../CLAUDE.md` first. Both sites (*Matemàtiques*, repository root; *CCSS*, `ccss/`) are the same static app with different data. There is no build step.

```
comu/repas.js              the app: home page, search box, exercise lists, exercise view, PDF viewer, address and scroll
comu/repas.css             its style; the base colours are those of *Matemàtiques* (blue, the step-quiz.net palette). Category colours come from the data, as the CSS variable --cat
comu/paleta-ccss.css       the base colours of the CCSS site (orange). Imported by repas.css and by ../procediments/estil.css (§2)
comu/proves/comprova-web.js      data coherence, hint lint, search box and base colours of both sites (plain Node, < 1 s)
comu/proves/prova-navegador.js   both sites in Chromium: desktop, phone, simulated iPad, phone without CDN, every step of every DEMO (Playwright, ~25 s per site)
comu/proves/pagines.js           the procedure pages of a folder and the address of every example, read from the folder: no tool keeps its own list
comu/eines/retalls.py      removes the blank space of the official PDFs (module and command)
```

## 1. A site = one shell page + two data files

| | Matemàtiques | CCSS |
|---|---|---|
| Shell (header, `<main>`, footer, scripts) | `index.html` | `ccss/index.html` |
| `exercicis.js`: `CATEGORIES`, `EXERS`, `DEMOS`, `WEB` | root | `ccss/` |
| `config.js`: `OPTATIUS`, `VIDEOS`, `ETIQUETES` | root | `ccss/` (also `NOTA_OPTATIU`) |
| PDFs | `data/` | `ccss/data/` |
| Marks «Fet» in `localStorage` | `pau-done` | `pau-ccss-done` |
| Base colours | blue: `:root` in `comu/repas.css` (DEMO pages: in `procediments/estil.css`) | orange: `comu/paleta-ccss.css` |

The shell ends with `Repas.inicia(WEB)`. Every field of `WEB` is documented in the JSDoc of `inicia` (`repas.js`, section 4). `localStorage` keys are per site because both live on the same origin; **never rename them**: students would lose their marks.

Script order matters: `config.js`, `exercicis.js`, `comu/repas.js`. They are classic scripts that share globals, so the pages also work from `file://`.

`exercicis.js` is read by other tools: `procediments/frases/genera-editor-frases.js` (`const DEMOS = {…}` up to a line `};`) and `pistes/editor/wysiwyg/genera-wysiwyg.js` (`const EXERS = {` … `}; // fi EXERS`). Keep those markers.

## 2. Behaviour worth knowing before changing it

- **Base colours** (David, 23/12/2026: no student may revise on the wrong site by mistake): *Matemàtiques* is blue, CCSS orange: page background, borders, text, links, footer. The switch is `<html data-web="ccss">`, written in `ccss/index.html` and set by `motor.js` on the DEMO pages, **also on the shared ones when they are opened with `#ccss`**. To try other colours, edit only `paleta-ccss.css`. The page background must be enough to tell the sites apart: the header is the same on both (David, 23/12/2026: he tried an orange one and wants it common). Never recolour what has a meaning: the category colours (same on both sites) and the marks, hand and drawings of the DEMOs. A new base colour in `repas.css` needs its pair in `paleta-ccss.css`.
- **Addresses**: `#/`, `#/<category>`, `#/<id>`, `#/<id>/pistes|solucio|video`. The back button works, links can be shared, an unknown address goes home. Changing tab replaces the address (no extra history entry).
- **Scroll**: a new view starts at the top; going back restores the position.
- **PDF**: if the browser can show a PDF inside the page (`navigator.pdfViewerEnabled`, not a phone or an iPad), an `<iframe>`; otherwise pdf.js 3.11.174, loaded on demand from cdnjs, with every page stacked and redrawn on rotation (`ResizeObserver`). `tanca()` destroys the worker when the exercise changes. If the CDN fails, the link to the PDF and the rest of the site still work. Only the PDF of the open tab is requested.
- **Search** (`Repas.Cerca`, no DOM): title, year, session, id, category and `ETIQUETES`; no accents or capitals; typos allowed (Levenshtein 1 or 2 depending on the length; digits and words of up to 3 letters must match). `nota` is shown in the results, `mots` is only searched. Every exercise needs a `nota`: the topic of each part.
- **Accessibility**: tabs follow the ARIA pattern (arrow keys), text contrast is at least 4.5:1, the footer only sticks to the bottom on large screens.

## 3. Tests

```bash
node comu/proves/comprova-web.js [mates|ccss]
node comu/proves/prova-navegador.js <node_modules> [screenshots] [mates|ccss]   # <node_modules> with pdfjs-dist@3.11.174 and katex@0.16.9
```

`comprova-web.js` checks, for each site: ids, years and sessions agree; `EXERS` ↔ `data/` ↔ `pistes/src/` ↔ `config.js`; the format of every hint source; `DEMOS` lists every page of the site's `procediments/`; the search box. The format rules of the hints include the dot of the thousands and `\text{\euro}` inside a formula. It also checks the base colours: each one has its CCSS pair, the header is not recoloured, the backgrounds of the two sites are clearly different (ΔE in Lab), and every text reaches its contrast. What is particular to each site is in the table `WEBS` at the top of both files.

`prova-navegador.js` walks every step of every DEMO (`miraPassos`): formulas KaTeX cannot draw, anything wider than the window, empty fields in the editor, a unit or a punctuation mark that could be left alone on the next line, and a formula of a text broken in two lines although it fits in one. Every page must also show the base colours of its site. The CCSS-only pages are tried with all their examples, also at phone width. Run the two sites at the same time (`… mates` and `… ccss`) to halve the wait.

`.github/workflows/proves.yml` runs the calculation tests on every change of `main` and the browser tests once a week.

## 4. Cropping official PDFs

`python3 comu/eines/retalls.py <pdf…>` rewrites `-e.pdf` and `-s.pdf` files in place. **Content is never edited**: it only sets MediaBox/CropBox. Statements lose the answer space (a gap of more than 90 pt splits the page in two), the «Espai per a la correcció» grid and the page number; solutions keep the whole page down to the last line; side margins go, so the text is about 17 % larger on a phone. Safe to repeat. `ccss/eines/retalla.py` imports it and also chooses the pages of each exercise from the full official PDFs. Needs `pypdf`, `numpy`, `poppler`, `qpdf`.
