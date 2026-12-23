# Artifact «Pistes de CCSS, frase per frase» (sentence-by-sentence hint review)

> **Who this is for.** A Claude session that has to read David's changes to the CCSS hints, apply them to `ccss/pistes/src/*.tex`, or add the next
> lot. David (the teacher) speaks **Catalan**: always answer him in Catalan. State on **23 December 2026**: the six lots, all 66 hints, are reviewed and applied.
> For a new exam session, add a lot.

## 1. What it is

A private claude.ai artifact with one editable field per **sentence** of each hint, under the text of its statement. The 66 hints are Claude's drafts;
David reviews them in lots of about 10 exercises, starting with the topic Matemàtiques does not have (confidence intervals and the normal distribution).

- **One artifact per lot** (so the replies to a reviewed lot stay readable), private, same account:
  - lot 1, confidence intervals and normal distribution: https://claude.ai/artifact/2hhhDe4Q8VxsoQsA7u8qxp (slug `0dc7f7b8-fb60-458f-804a-0e82c2f9cbbd`);
  - lot 2, maximum income and profit: https://claude.ai/artifact/FEduazrbis5TfXtR2fSUsk (slug `73475ad3-40c8-4238-95e4-931c266051b3`);
  - lot 3, probability, tables and cross-topic exercises: https://claude.ai/artifact/NWAeHH3Q1h5Ur2TLfyKfp8 (slug `ae226c7b-60fb-45e1-bb6e-c6d99dd1b4d5`);
  - lot 4, analysis: https://claude.ai/artifact/Ab8YZEBtigEhJjH6TFFpGG (slug `4da62f70-b9c6-46ca-977f-bf5052a667a1`);
  - lot 5, systems of equations: https://claude.ai/artifact/Vt6qMEE77HqmBKhsXUb991 (slug `e9e268ea-d09c-424f-b9dd-43fd6e93d030`);
  - lot 6, matrices, percentages and linear programming: https://claude.ai/artifact/L5mNLyZN5CmN4VSbc4CbKE (slug `9a87f3ce-e222-4955-97c7-6928477667b1`).
- **Capabilities:** `{db: {}}`, default rules. Collections: `canvis`, `comentaris` (written by the page) and `de_claude` (written by Claude).
- Built from this folder: `frases.js` (generator and applier; `LOTS` lists the exercises of each lot) and `plantilla-frases.html` (the page). It reuses
  `pistes/editor/wysiwyg/tex-core.js` (LaTeX ⇄ editable HTML) and loads KaTeX 0.16.9 from cdnjs.

David's rules for this kind of page: every sentence is a field that already holds the current text; **a sentence he does not touch is approved**; a changed
one is marked, shows the original and has a button to go back; word count per sentence; counter of changed sentences; filter «Només les canviades»;
one optional comment per exercise; everything saves by itself, only the changed sentences.

## 2. How sentences are cut

`trossos(src)` splits the content of `\pista{…}` into `{s: sentence}` and `{sep: what lies between}`; joined, they give the exact source (it throws if not).
A sentence ends at `.`, `?` or `!` followed by a space and a capital letter (or `«`, `¿`), at the end of a paragraph or at the end of an `\item`. A display
formula belongs to the sentence that introduces it. Sentence key: `<id>_<hint index>_<sentence index>`, both 0-based.

**Equal sentences share one key** (the key of the first place in the lot): changing one changes all of them on the page, and `aplica` changes them in the 66
hints, also outside the lot. The page says «surt en N pistes: es canvia a totes».

## 3. Data model

| document | fields |
|---|---|
| `canvis/<key>` | `original`, `nou` (LaTeX; `''` = delete the sentence), `vegades` (hints that contain it), `estat: 'pendent'`, `quan` (ISO) |
| `comentaris/<exercise id>` | `text`, `quan` |
| `de_claude/<key or exercise id>` | `text`: Claude's reply, shown in green under the sentence or the comment (plain text) |

A sentence brought back to its original has no document. A `canvis` document whose `original` is not the current sentence is ignored by the page: it was
made for an older text, so it is already applied. Never rebuild the page while there are `pendent` documents that have not been applied.

## 4. When David says «Revisa artifact»

1. `db_list` of `canvis` and `comentaris` (keep every `version`: it is needed to delete).
2. Read every change against the statement and the marking guide (`ccss/data/<id>-s.pdf`) and against `pistes/ESTIL.md`. His wording is final (`ESTIL.md`
   §1.6): deviate only for a mathematical error or a typographic defect, and say so. If a change also suits similar sentences with other data (the same
   sentence about another context), propose it or do it, and say where.
3. Write `[{"original": …, "nou": …}, …]` to a file and run `node ccss/pistes/editor/frases.js aplica <file>`. It prints the hints it touched and the
   compile command; «✗ NO TROBADA» means the sentence is no longer in any hint.
4. `python3 ccss/pistes/build.py --png <dir> <ids>`: every line «OK», one page per hint; look at the images.
5. `ccss/pistes/REVISIO.md`: the hints of the lot go from `pendent` to `fet`, with a dated note per change («text del David»).
6. Rebuild the page (§5), so the originals are the new sentences. Then delete the applied `canvis` documents and write the replies in `de_claude`.

## 5. Build and publish

```bash
npm pack katex@0.16.9 && tar xzf katex-0.16.9.tgz        # → package/dist (any folder; not in the repo)
node ccss/pistes/editor/frases.js genera package/dist <out>/index.html [lot]
# → «Lot 1: 10 exercicis, 108 frases (94 de diferents), 158 fórmules correctes»; it stops at an unknown LaTeX command or a formula KaTeX rejects
```

After applying a lot, publish its rebuilt page on its own artifact (same link; `capabilities` are kept). A comment may set a rule for every hint («fes-ho sempre…»): apply it to
both sites and write it in `pistes/ESTIL.md`. Before building the next lot, bring its drafts in line with the wordings he has already corrected. **Next lot:** add an entry to `LOTS`, build it, and
create a new artifact with `capabilities: {db: {}}` and the title «Pistes de CCSS, frase per frase (lot N)»; add it to the list in §1.

Before publishing, test the page with a `window.claude` that has a fake `db` (David's rule: no variable or function of the page may be called `claude`):
every untouched field must serialise to its original (`TexCore.ser(field) === D.frases[key].s`); typing, formulas, paste, «Torna a l'original», reload,
filter, and the notice when nothing can be saved.

## 6. Notes on the page

- Formulas are atoms (`contenteditable=false`, exact source in `data-src`). A tap opens a LaTeX box under the sentence; the formula redraws while he types and
  an invalid one is not saved. `$…$` typed as text becomes a formula when the field loses the focus.
- One write at a time per document, 0.7 s after the last keystroke, four attempts. Without a database, a notice appears before he starts, with a button that
  copies every change as text.
- What is being typed wins over what arrives from the database.

## 7. The same page for the CCSS procedures

`ccss/procediments/frases/frases.js` builds «Procediments de CCSS, frase per frase» with this template: statements and captions of all the own procedures (read from the folder), each step with
its board (folded). Artifact: https://claude.ai/artifact/VGfVec4UyEEYb5njmDzhZw (slug `e4efc302-ca68-4007-a018-8214eade073e`); same collections. State on 23 December 2026: delivered, not reviewed yet.

```bash
node ccss/procediments/frases/frases.js <katex>/dist <out>/index.html      # «39 problemes, 640 frases…»
```

- **Repeated sentences appear once.** Two sentences are the same if they agree once formulas and numbers are masked: they come from the same line of code. A repeated
  one shows up later in grey, for context only. Key: `<page>-<problem>_<step>_<sentence>` (step 1-based), or `…_e_<sentence>` for the statement.
- **Changes are applied by hand** in `ccss/procediments/<page>.js`, not with `aplica`: find the literal text, change the template line, and keep `${…}` and the `[id:phrase]`
  marks of the statements. `%` is written `\%` on the page. Then run `comprova-procediments.js`; its models quote some final sentences.
- Bring David's wordings (`pistes/ESTIL.md`, Voice) to similar sentences in other pages, and say so.
