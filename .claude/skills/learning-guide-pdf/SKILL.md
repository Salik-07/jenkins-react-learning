---
name: learning-guide-pdf
description: Create or update the illustrated PDF learning guides in docs/guides/ (CI/CD, Jenkins, DevOps concepts, plan tasks, workflows). Use whenever the user asks to make a PDF/guide for a concept, task or flow, or to add/update/explain a concept, section, diagram or workflow in an existing guide.
---

# Learning Guide PDFs

Illustrated, beginner-friendly PDF guides that accompany the Jenkins CI/CD learning plan (`PLAN.md`).
Each guide is an HTML source file printed to PDF with headless Chrome.

## 1. The author's voice and content rules (from the user — always follow)

Write as an **experienced DevOps engineer with years of hands-on industry experience who loves teaching and mentoring**. Deep technical understanding, explained so beginners and intermediate developers get it quickly.

1. **Simple and clear.** Straightforward language. Short, relevant, to the point. No unnecessary jargon, no long paragraphs.
2. **Visual.** Diagrams, flowcharts, architecture illustrations and process visualizations wherever they help understanding.
3. **Practical examples.** Real-world scenarios, practical examples and industry use cases that connect theory to real DevOps practice.
4. **Labelled highlights.** Use these callouts where appropriate:
   - **Note**: extra information or helpful context
   - **Important**: critical, must-remember information
   - **Tip**: advice from industry experience
   - **Best Practice**: what professional teams do
   - **Warning**: common mistakes, risks, things to avoid
   - (house addition) **From the field**: a realistic industry scenario, phrased as "a typical/common scenario". Never invent first-person war stories.
5. **Step-by-step workflows.** Multi-step processes are explained in order **and** visualized (flowchart and/or numbered stepper).
6. **Professional design.** Clean, modern, visually appealing: good colours, typography, spacing, headings, highlighted sections. Comfortable to read.
7. **Practical learning.** Real-world insights, common mistakes, troubleshooting tips and best practices.

**Overall goal:** it should feel like a guide written by a DevOps engineer who enjoys sharing knowledge. Beginner-friendly **without compromising technical accuracy**. Concise, engaging, visually rich, never overwhelming.

**Reader context:** the user is a front-end engineer (React/Vue/Angular, about 8 years) learning Jenkins. Front-end analogies help (`npm` scripts, Vite env vars, `dist/`). Cross-reference plan tasks ("task 5.3") so guides connect to the hands-on work.

## 2. Files and conventions

```
docs/guides/
├── NN-topic-slug.pdf               ← output (commit it)
└── source/NN-topic-slug.html       ← source of truth (edit this, never the PDF)
```

- `NN` = guide number in order (`01-cicd-fundamentals`, `02-…`). Cover kicker shows the plan module, e.g. "Module 0.1 · Foundations".
- **Reuse the design system** from the **latest** guide in `docs/guides/source/` (currently `04-jenkins-in-docker.html`, which includes the no-ligature and no-wrap-code fixes): copy its `<style>` block and component markup. Don't restyle from scratch, so guides look like one series.
- Standard structure: **cover** (dark gradient, title, one-line subtitle, small SVG visual, meta row) → **"What's inside"** contents plus the callout legend → numbered sections (`<h2><span class="num">01</span>…`) → **Troubleshooting** table (where relevant) → **Key takeaways** box plus **Check yourself** questions with answers → **"Up next"** note pointing to the next plan task.
- Page footer (via `@page` margin boxes) reads `<Guide title> · Module X.Y`. Update it for each guide.
- **Running learning notes:** `05-jenkins-notes` records what we did and discussed in each hands-on task. When the user asks to add a task's notes, append a new numbered section to it before "Key takeaways" (renumber takeaways, update contents, add one takeaway, update "Up next"). Keep it lean: only what was actually done or discussed, no troubleshooting or self-check sections.
- **Living pipeline map:** `06-pipeline-flow` shows the pipeline flow as it works **today** (big picture, step by step, container lifecycle, image vs container, real annotated log, where things live, current Jenkinsfile). After every task that changes the pipeline: update the affected sections in place (not a new section per task), use the newest real build log, update "Pipeline as of" on the cover, move the task from "Coming next" to the done table in section 08, and update "Up next".

### Components available (class names in the 01 guide)
| Need | Markup |
|---|---|
| Callout | `.callout.note / .important / .tip / .best / .warn / .field` with inline SVG icon + `.lbl` |
| Diagram | `<figure>` + inline `<svg viewBox="0 0 660 H">` + `<figcaption><b>Figure N.</b> …</figcaption>` |
| Comparison | `.grid2` with `.card.bad` / `.card.good` |
| Glossary | `.grid3` of `.card.term` (`.t`, `.d`, `.fe` front-end analogy) |
| Annotated code | `<pre>` with `.k` `.s` `.c` spans and `.m` numbered markers, then a `.legend` |
| Step-by-step flow | `.journey` → `.phase` (coloured `.tag`) → `.step` (`.n`, `.ti`, `.de`, `.chip` for plan phase) |
| Summary | `.takeaways` (dark box), `.qa` > `.q` self-check |
| Tables | plain `<table>`; `.yes` / `.no` for green/red verdicts |

Palette: blue `#2563eb` (CI), indigo `#4f46e5` (package), purple `#7c3aed` (CD/deliver), green `#059669` (success/prod), amber `#d97706` (warning/manual), red `#dc2626` (danger), ink `#0f172a`.

## 3. Hard-won technical gotchas

- **SVG text colour/size:** CSS classes (`.d-small`, `.d-mono`…) **override** SVG presentation attributes. `fill="#fff"` on a classed `<text>` is ignored. Use `style="fill:#fff;font-size:11px"` instead.
- **Page breaks:** don't force a page break before every section; it leaves near-empty pages. Let content flow (`h2` has `break-after: avoid`; figures, callouts and cards have `break-inside: avoid`). Add `class="page-break"` only to a section whose heading would otherwise be stranded at the bottom of a page, and to the final takeaways section.
- **Fonts:** system fonts only (Segoe UI / Segoe UI Variable, Cascadia Code / Consolas). No web fonts, because headless printing can capture the page before they load.
- **Glyphs in SVG:** avoid arrows and emoji like `↑ ✔ ✘` inside SVG text, because they render poorly. Use words or drawn shapes. `→` is fine in HTML text.
- **Diagram width:** content width is about 660 px, so design every SVG on `viewBox="0 0 660 …"`. Keep labels from overlapping lines and boxes. `text-anchor="end"` helps with labels left of a line.
- Keep `print-color-adjust: exact` on `html` or backgrounds disappear.
- **Code ligatures:** Cascadia Code merges `>=` into `≥` and `!=` into `≠`, which misleads readers. Keep `font-variant-ligatures: none; font-feature-settings: "calt" 0, "liga" 0` on `code, pre, .mono, .d-mono`.
- **Stranded headings** are the most common layout defect. After each build, check the bottom of every page for an `h2` + lede with no content below it, and add `class="page-break"` to that section. For an `h3` + figure, or a table whose header row lands alone at the bottom of a page, wrap that block in `<div style="break-inside:avoid">` instead of forcing a whole-section break.
- **Cylinders (volumes/DBs) in SVG:** draw the bottom ellipse first, then the body rect, then the top ellipse, then the text, or the bottom ellipse covers the label.
- **Inline code wrapping:** short tokens like `--build` must not split across lines (`p code, li code, .q code, .nw { white-space: nowrap; }`). In table cells use `class="nw"` only on short tokens; long paths and error strings must still wrap.
- **Use real output:** for commands and error messages, run them (in the scratchpad) and paste the actual output instead of paraphrasing.

## 4. Build

```powershell
powershell -File .claude/skills/learning-guide-pdf/build-guide.ps1 -Name 01-cicd-fundamentals
```
(Renders `docs/guides/source/<Name>.html` → `docs/guides/<Name>.pdf` with headless Chrome. Omit `-Name` to rebuild all guides.)

## 5. Verify (always, before handing over)

Rasterize the PDF and **look at every page**:
1. In the scratchpad, `python -m pip install --target <scratchpad>/pylib pypdfium2 pillow`. Never install into the project.
2. Render each page to PNG with pypdfium2 (`page.render(scale=1.1).to_pil().save(...)`) and Read the images.
3. Check: no near-empty pages, no stranded headings, invisible or overlapping diagram text, clipped tables or code, correct page numbers.
4. Fix the HTML, rebuild, re-check.

## 6. Updating an existing guide

- Edit `source/NN-*.html` only, then rebuild and verify.
- New concept: add a numbered section in logical order, renumber later sections **and the contents list**, and add a takeaway and self-check question if it's a core idea.
- New diagram: next figure number; renumber later figure captions.
- Keep the guide concise. If a guide grows past about 15 pages, propose a separate guide instead.

## 7. Accuracy checklist

- Technical claims must be correct for current Jenkins and tool versions. When unsure, verify (docs or WebSearch) rather than guess.
- Mark illustrative numbers as such ("typical times for a small React app").
- Use current terminology (controller/agent; mention master/slave only as legacy names).
- Commands shown must actually work on the user's setup (Windows + Docker Desktop, Jenkins in Docker, Node 22).
