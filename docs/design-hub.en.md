# Design: HFA Hub

**Status:** the start page is built (2026-11-17) in [hfa-hub](https://github.com/larswpettersson/hfa-hub). Projects and the source library are a planned extension (decided 2026-11-18, aligned with Bowtie's project mode 2026-12-10), not built or drawn. Swedish version: [design-hub.md](design-hub.md).

The general rules are in the design principles ([4.9 Pill](design-principles.md), [4.10 the title bar](design-principles.md), [3.3 surface layers](design-principles.md), [5.3 indication](design-principles.md) and [1.8 traceability](design-principles.md)). This document describes what applies to the hub. The same pattern as [design-stpa.en.md](design-stpa.en.md), [design-hta.en.md](design-hta.en.md) and [design-bowtie.en.md](design-bowtie.en.md).

## 1. Goal

The hub is the way into the HFA tools: a page that shows which tools exist and opens them. In time it also becomes the place where a project's source material is collected, so that what the AI panel brings into several models can be traced back to the same sources (1.8).

## 2. The start page (built)

1. **One file.** `index.html` holds the markup, the CSS and a few lines of script for the theme. No build step and no requests to the network.
2. **One card per tool:** name, method, a sentence about what the tool does and a *Pill* with its status. The whole card opens the tool. The button *One-file version* opens the standalone offline file.
3. **RBD is shown without a link** with the status *Not runnable yet*, until the tool runs.
4. **Relative links** (`../hfa-hta/HTA.html` and so on), so the page works on GitHub Pages and from `file://` when the repositories lie in folders next to each other.
5. **The title bar** has only the application name and Theme. The hub has no document to create, open, save or undo (the exception in 4.10).
6. **Surfaces and indication.** The page is `background.base`, the title bar and the cards `background.elevated` with a border. A card under the mouse gets `shadow.hovered`, and a card with keyboard focus gets `shadow.selected`.
7. **The only thing stored** is the chosen theme (`localStorage`, key `hfa-hub:theme`).

The colours are hand-written copies of `tokens.json`, as in the other tools. The tests in `tests/hub/` and `tests/shared/` check the page.

## 3. Projects and the source library (planned)

The hub is extended so that it can open a project. It stays a page without a server (the architecture, section 1).

**Decisions (2026-12-10).** Projects follow the same rules as Bowtie's project mode, which come as chapter 6 of the design principles (*Projects and links between analyses*):

1. **A project is a folder** of analysis files (JSON). Every tool can open the folder itself; the hub opens the same folder. There is no separate project file.
2. **The models are separate files** (decided 2026-11-18), so each model can be opened and used in its own tool without the hub, also as a single file. Links between them are loose references: the target file's name in the folder and the target element's stable id (`uid`).
3. **The source library is a file in the folder**, `kallor.json`, the same way as Bowtie's barrier library `bibliotek.json`. Each source is added once and can be used by every model in the project.
4. **The project's default level** for new sources, *line* or *paragraph*, is in `kallor.json`. The panel suggests it when a source is added, and the user can choose the other (1.8).
5. **The tools read the source library themselves** when the project is open. Traceability therefore does not need the hub.
6. **The hub is the exception to the rule that one analysis is shown at a time.** The tools show one analysis at a time with links between them. The hub is where the project is seen as a whole:
    - the project's analyses and sources in an overview,
    - a source with highlights on the places the models build on,
    - reverse lookup: select text in a source and see which elements in all the project's analyses build on it, with a link to the element in its tool.

The hub does not change the analyses. It reads the folder and opens the tool for the analysis to be changed.

**To do when chapter 6 is merged:** the point on what is not included (6.7, *no overview of several analyses at once*) gets a sentence saying that the overview is in the hub, not in the tools. The source library `kallor.json` is added next to `bibliotek.json` in 6.1.

**Open:** what the hub looks like with a project open. It is drawn in Penpot before anything is built.
