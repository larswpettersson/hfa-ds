# Design principles: HFA family

*Swedish version: [designprinciper.md](designprinciper.md)*

Design decisions shared by all HFA tools (hfa-hta, hfa-bowtie, hfa-stpa, hfa-rbd), the start page hfa-hub and the **HFA DS** Penpot file. [ARCHITECTURE.md](ARCHITECTURE.md) describes how the repositories fit together. This document describes what the tools are for, how they should look, and why.

## 1. Purpose and simplicity

### 1.1 What the tools are for

The tools are used in two situations:

- **Analysis:** an analyst or a working group builds an STPA, HTA, bowtie, RBD or cause-consequence diagram (FETA).
- **Meetings:** the status of safety-related sequences of events is presented and discussed, often on a projector and with participants who do not use the tool themselves.

Both situations require a tool that can be understood at once, without an introduction.

### 1.2 Principles

1. **As simple as possible.** Every feature has to earn its place. A few features that are obvious are better than many that need explaining.
2. **Intuitive.** What is on the screen can be used without reading the help. The help dialog and keyboard shortcuts are an addition, not a requirement.
3. **The user does the analysis.** The tool supports the method and makes the structure visible. The conclusions belong to the analyst and the group.
4. **AI is optional support, not the engine.** The tools are fully usable without a model. A model may review, suggest or phrase, but it does not solve the analysis for the user or take up much of the interface. Suggestions are shown in the diagram and accepted by the user (see 1.3).
5. **Works in meetings.** Diagrams and status can be read at a distance and understood by people who did not build the analysis: clear hierarchy, few colours and no clutter.
6. **The same thing looks the same in every tool.** Shared components and tokens from HFA DS.
7. **One file, no build step.** Each tool is a self-contained HTML file that can be read, changed and run without a network (see 2.2).

A new feature is tested against one question: *does it make the tool easier to use in an analysis or in a meeting?* If the answer is no, the feature does not belong in the tool.

### 1.3 Vision: an AI suggestion shows in the diagram

An AI suggestion should be *visible* before it is accepted: how it changes the HTA tree, the bowtie or the STPA control structure. The suggestion is shown in the same diagram as the analysis, not as JSON or text the user has to translate. The same view works in meetings, where the group compares the current state with the suggestion.

*Direction for future implementation.* None of this is built yet (2026-10-31). New code that shows AI suggestions follows the direction below, and departures from it need a reason.

- **Before / After / Difference.** A suggestion opens a review view with a three-way switch. *Before* shows the analysis as it is and *After* as it would be. *Difference* shows both in one diagram with the changes marked. The view closes with **Accept** or **Reject**.
- **Changes are marked by shape and symbol, not by colour alone** (colour blindness, projectors):

  | Change | Marking |
  |---|---|
  | Added | Dashed outline and a **+** badge |
  | Removed | Faded, with struck-through text and a **−** badge. It stays in place so the group sees what goes. |
  | Changed | Outline and a **~** badge. The old value is struck through under the new one. |
  | Unchanged | As usual, slightly dimmed in *Difference* |

  The colours are the semantic success, error and warning tokens. The marking must still read in greyscale.
- **Per tool:**
  - **HTA:** new tasks are dashed in the tree. Removed ones stay, faded. A moved task leaves a ghost at its old place. Changed TTA cells show the old and the new value. Only content is marked, not id renumbering.
  - **Bowtie:** new and removed causes, consequences and barriers are marked as above. A changed status or strength shows old → new on the barrier. New links are drawn dashed, and removed links dotted and faded.
  - **STPA:** new and removed blocks, control actions and feedback are marked the same way. A type switch (e.g. actuator → controlled process) gets a badge. Changed rows in the loss, hazard, UCA and constraint tables are marked.
- **Implementation: one shared way to compute the difference.** The suggestion is applied to a copy, and the copy is compared with the current state by id. The diagram is drawn from "after" plus the removed elements, with one CSS class per kind of change. There is no separate view to maintain.

### 1.4 Consequences for work in progress (2026-10-31)

- **hfa-stpa:** the workbench has become complex. Chat, several model providers, MCP and patches have grown in, and the AI model solves much of the work for the user. It is to be reviewed against the principles above: what is needed in analysis and in meetings, and what can be removed or hidden?
- **AI in hfa-hta and hfa-bowtie** (branch `claude/ai-assistant`) and the **Hugging Face configuration** in hfa-ds have not been test-run. They are reviewed against the principles before anything is merged.

### 1.5 Scenario: HTA workshop with AI as scribe

The scenario shows how the vision in 1.3 is used in a typical workshop where an HTA and its TTA are worked out in detail. The AI acts as a **technical writer**: it summarises what was said and proposes changes, but does not do analysis of its own. The changes show in the tree and the table before the group accepts them.

**Participants:** Anna (human factors specialist and facilitator, runs the tool on the projector), Erik (train driver), Maria (wagon inspector) and Johan (safety coordinator). The AI scribe gets the discussion as Anna's notes or as a transcript.

#### Phase 1: the hierarchy takes shape

Anna has prepared a rough tree: *1 Carry out brake test before departure* with 1.1 Prepare test, 1.2 Charge brake pipe, 1.3 Check brakes and 1.4 Report result.

> **Maria:** "Check brakes" is really three things. The driver applies them, I walk the train and look at each wagon, and then I signal back.
>
> **Erik:** And then the brakes are released and checked again. Analyses often forget that.
>
> **Johan:** Reporting, is that really a task of its own? It happens in the same conversation.
>
> **Maria:** No, we do it in writing. It should stay.

Anna asks the scribe for a summary. The suggestion shows in the tree in *Difference* view: 1.3.1 Apply brakes from the cab, 1.3.2 Walk the train and check each wagon's brake, 1.3.3 Signal "brakes on" to the driver and 1.4 Release brakes and check show as added (dashed outline and +). "Report result" moving from 1.4 to 1.5 is not marked, because its content is the same.

The scribe also records an **open question**: should reporting be a task of its own? Johan was doubtful and Maria wants to keep it. Nothing is changed.

The group sees at once that 1.4 "Release brakes" should be split the same way as 1.3. Anna accepts 1.3.1–1.3.3, rejects 1.4 in this form and asks for a new breakdown. The open question goes into the minutes.

#### Phase 2: TTA, one leaf at a time

Anna selects the leaf *1.3.2 Walk the train and check each wagon's brake*. Discussion and suggestions now cover that leaf only.

> **Maria:** The most common thing is skipping a wagon. Darkness, rain, being in a hurry.
>
> **Erik:** Sometimes people only walk half the train because they "know" the rest is fine.
>
> **Johan:** Both happen. The first is a lapse, the second a shortcut.
>
> **Erik:** Then a wagon with its brake cut out leaves, and braking is weaker than the driver thinks. It might show in a hard brake application, and then it is too late.

The scribe proposes two TTA rows. New rows and filled-in cells are marked in the table:

| Column | Row 1 | Row 2 |
|---|---|---|
| External Error Mode | Omission (a wagon is skipped) | Omission (part of the train is not checked) |
| Human Error Type | Lapse | Violation (shortcut) |
| Consequence | A wagon with its brake cut out leaves; braking is weaker than the driver thinks | same |
| Recovery | *No reliable recovery identified (Erik: "maybe in a hard brake application")* | same |
| PSFs | Darkness, weather, time pressure | Time pressure, routine |
| Comments | Johan: checklist and head torch should be looked at as a measure | Johan: happens, extent unknown |

The missing recovery is stated explicitly. The scribe adds no measures of its own; the one in Comments is Johan's and carries his name. The group accepts the rows and moves to the next leaf.

#### Phase 3: wrap-up

The scribe compiles the minutes: accepted and rejected changes to the hierarchy, the TTA rows filled in, open questions, and proposed measures with who raised them. The group reviews the minutes on screen. The analysis in the tool is already up to date and is the starting point for the next workshop.

#### What the scenario requires of the tool

1. **The AI is a scribe, not an analyst.** It only phrases what was said, marks disagreement and uncertainty, and leaves cells empty when the group reached no conclusion.
2. **Changes show in both tree and table**, in Before / After / Difference view (1.3).
3. **Each change is accepted or rejected on its own**, not only the suggestion as a whole.
4. **Open questions are kept as a list** and do not change the analysis.
5. **Focus on one leaf** limits discussion and suggestions to the selected task.
6. **The minutes can be exported**, with changes, decisions and open questions.
7. **Input and privacy are decided later.** The discussion can come in as notes, a transcript or both. A meeting recording sent to a cloud model is sensitive; a local model, or notes only, may be required.

#### Visualisation

The visualisation is made in Penpot (HFA DS), in the HTA tool's own layout, and linked here like this:

- **Image in the document:** boards are exported as SVG or PNG to `docs/img/` and shown with `![…](img/…)`. The image links to the prototype.
- **Link to the prototype:** a share link from Penpot's View mode (*Share → Get link*), which opens without a Penpot account. *The link is added when the prototype exists.*

### 1.6 Images in the AI support (planned)

The user should be able to give the AI an image along with the question: a photo of the whiteboard from a workshop, a screenshot of an instruction or a regulation, or a sketch of a bowtie from an earlier meeting. This fits the AI as scribe in 1.5: it phrases what the group has already worked out, for example an HTA tree drawn on the board.

- **Easy to add.** Paste a screenshot (Ctrl/⌘+V) or drag an image file into the question field. A small thumbnail with ✕ shows what will be sent.
- **Images from outside.** The tool's own structure is already sent as data, so an image of the tool's own diagram adds little.
- **The suggestion is shown and accepted like any other** (1.3). The AI interprets the image, but the group decides what goes into the analysis.
- **The image does not stay.** It is not saved in the tool or in the export, and it is not sent again with follow-up questions.
- **Clear about what leaves the computer.** A screenshot can contain more than intended. With a cloud provider this is stated at the attachment; confidential analyses require a local model that reads images.

None of this is built yet (2026-11-03). **It is part of the build of STPA Workbench (decided 2026-11-10):** the function is built in the shared AI panel (`ai-assist.js`, 4.7), so that HTA and Bowtie get it at the same time. The requirements for STPA are in [design-stpa.en.md](design-stpa.en.md) (*STPA-AI-IMG*). The technical solution is described in [ARCHITECTURE.md](ARCHITECTURE.md), section 7.

### 1.7 Customisable TTA columns

The TTA table in HTA serves different purposes: for example error identification with HEI (HRA, e.g. SHERPA, HEART or Railway Action Reliability Assessment), but also, for example, as input to an STPA, where it can support building the control structure with columns such as *Description of the task*, *Controller*, *Control and feedback* and *Related Hazards*. The columns must therefore be customisable, and the AI support must follow them.

- **The columns belong to the analysis.** Their names and meaning are saved in the analysis file and travel with it. There is only one place where the columns are described; the AI support has no column list of its own.
- **Each column has a short description** of what it means and how to fill it in. The description helps both people (as a tooltip on the header) and the AI.
- **The user changes the columns in the table.**
  - Click a header, or pick the column in the *Columns* panel, to change its name and description. The description shows as a tooltip on the header.
  - **+ Column** adds a column. All columns are equal and can be renamed or removed, except *Task Step*, the link to the task in the HTA tree. A new analysis starts with the HEI columns, and **Reset** brings them back.
  - Changes can be undone and are included when the analysis is exported.
- **Templates as a starting point.** A choice such as "HEI (HRA)" or "Input to STPA" fills in the columns at once. The template is only a start; the analysis can be changed afterwards.
- **The AI can also change the columns (decided 2026-12-18).** By default it phrases content in the columns that exist. When the user asks, or the purpose of the analysis calls for it, it proposes changes to the columns themselves: name, description, type and options, order, hidden or shown, new columns and removed ones. The proposal is a patch with `"columns"`; it is shown and applied like any other suggestion: nothing changes until the user presses *Apply to editor*, and *Revert* or Ctrl/⌘+Z undoes it. *Task Step* cannot be changed or removed. **The user is told** in the AI panel's welcome text, by the quick action *Suggest columns*, in the help dialog (*?*) and in the *Columns* panel. A Before/After/Difference view of column changes (1.3) comes later.

**Current state (2026-12-18):** the columns are in `meta.columns` with descriptions, they can be edited in the table, the AI follows them and can change them (`HTA-AI-COL-1` to `8` in `design-hta.en.md`). Templates are not built. The technical solution is described in [ARCHITECTURE.md](ARCHITECTURE.md), section 8.

### 1.8 Traceability to the source material (planned)

What the AI panel brings into a model must be traceable back to its source, for example an accident investigation or a requirements document pasted into the panel. From an element in HTA, Bowtie, STPA or FETA, one should be able to go to the exact paragraph or line the information came from.

- **Every change carries its sources.** For each change it proposes, the AI states which place in the source it builds on, with a verbatim quote. The panel checks that the quote is in the source and otherwise flags or rejects the proposal.
- **The user chooses the reference level per source:** *line* for requirements documents with one requirement per line (for example ERA's CSM Monitoring and CSM RA) or *paragraph* for running text (for example accident investigations). The panel asks when the source is added, preset to the project's default, and only then is the source sent to the AI. The question is an ordinary function of the panel, not a tool call to the model, so it works the same with every provider, local models included.
- **An element can have many source references**, from several parts of one or more documents.
- **AI-suggested and verified look different.** The user verifies each source reference on its own. An element counts as verified when all its references are, and the difference shows in the diagram by shape or symbol, not only colour (as in 1.3).
- **A click on an element** shows the quote and the source, with a button that jumps to the place in the source. **Selected text in the source** shows which elements build on it. In a project that covers all the project's analyses, and the hub shows them at once ([design-hub.en.md](design-hub.en.md)).
- **The same panel everywhere.** Traceability is built in the shared AI panel (`ai-assist.js`, 4.7) and works the same in every tool and in the hub. The only difference is where the sources are stored: in the model file when a single file is open, and in the project folder's source library when a project is open.

**Decisions (2026-11-18):**

1. **The reference level is locked when the source is first used.** Whoever wants another level adds the source again with that level. The panel then moves the references by searching for their quotes.
2. **A new version of a source becomes a new source** that points to the one it replaces. References whose quote is still there unchanged are moved when the user approves; the others are flagged. The old version stays, so it remains clear what an older reference was based on.
3. **Verification is per source reference**, not per element (the point above).

**Open:** whether an approved proposal (1.3) also verifies its source references, or whether verification is a step of its own. The question stays open until it has been tried in the design in Penpot.

None of this is built or drawn yet (2026-11-18); the interface is to be sketched in Penpot. The technical solution is described in [ARCHITECTURE.md](ARCHITECTURE.md), section 11.

## 2. Typography

### 2.1 Basis: typographic simplicity

- **The tools use Open Sans**, in two weights only: **Regular** and **Bold**.
- Keep the **number of weights and sizes as low as possible**.
- Avoid **underlined and italic** text. Use other weights only in exceptional cases.
- **Uppercase** text is acceptable in short headings when the context requires it, but never in longer headings.
- Text follows WCAG AA, including on images and coloured plates: contrast of at least 4.5:1, or 3:1 for large text (at least 24 px, or 18.7 px bold). White text on coloured plates reads better with a larger size or bold weight.

### 2.2 Font stack: no embedding

```css
--font-sans: "Open Sans", Arial, sans-serif;
--font-mono: ui-monospace, Consolas, "Courier New", monospace;
```

Each tool is a single self-contained HTML file that must stay **easy to read and update**, and must run **air-gapped**. The font is therefore referenced by name only. There is no `@font-face`, no base64 font data and no build step.

| Machine | Rendered font |
|---|---|
| Open Sans installed | Open Sans |
| Open Sans not installed | Arial, which ships with Windows and has similar metrics |

**Trade-off:** rendering differs slightly between machines. Arial is a little narrower, so line breaks can move. This is accepted in exchange for simple files.

**Why not Source Sans 3:** the tools previously listed `"Source Sans 3"` first. Like Open Sans, it is not preinstalled on Windows. In practice most users therefore saw the fallback, Segoe UI.

**Future option:** if identical rendering everywhere becomes a requirement, embed Open Sans (Regular and Bold, Latin subset including å/ä/ö, about 25–35 kB per weight as WOFF2) only in the `*_offline.html` files, in a clearly marked block at the end of the file. The editable source files stay clean. Both Open Sans and Source Sans 3 are licensed under the SIL Open Font License, which allows embedding.

### 2.3 Type scale

Six sizes, two weights. The names match the tokens in the `mode/light` and `mode/dark` sets in Penpot **HFA DS**.

| Token | Size | Weight | Line height | Use in the tools |
|---|---|---|---|---|
| `font.size.xs` / `typography.caption`, `caption-bold` | 12 px | Regular / Bold | 1.35 | Secondary text: IDs, metadata, chips, pills, legend, hints, table headers, diagram sub-labels |
| `font.size.sm` / `typography.small` | 14 px | Regular | 1.5 | **Default UI text**: body, buttons, forms, tables, panels, status messages, diagram labels |
| `font.size.md` / `typography.body`, `body-bold` | 16 px | Regular / Bold | 1.5 | Panel and section headings (Bold), longer reading text such as help dialogs |
| `font.size.lg` / `typography.heading-3` | 20 px | Bold | 1.3 | Application title |
| `font.size.xl` / `typography.heading-2` | 24 px | Bold | 1.25 | Page headings in reports and exports |
| `font.size.2xl` / `typography.heading-1` | 32 px | Bold | 1.25 | Web and reports only, not used in the tools |

Rules:

1. **14 px is the base size in every tool.** The tools are dense work interfaces with tables, diagrams and forms. STPA and RBD already use 14 px, and so does the existing `size.normal` token.
2. **12 px is the minimum.** Do not use 10, 10.5 or 11 px. 12 px text must meet a contrast of at least 4.5:1.
3. **Only whole sizes from the scale.** Round 12.5 and 13 to 12 (secondary) or 14 (primary), and round 15 and 18 to 16.
4. **Only weights 400 and 700.** Replace 600 (semibold) with 700, and 500 with 400. There are three reasons:
   - The manual specifies two weights, Regular and Bold, and Open Sans Bold is 700.
   - The fallback font, Arial, only has 400 and 700, so on machines without Open Sans, 600 already renders as 700. Using 700 makes the tools look the same on every machine.
   - The Penpot tokens only define `font.weight.regular` and `font.weight.bold`, so design and code match.
5. **Separate hierarchy levels by weight before size.** For example, a 16 px Bold section heading over 14 px Regular text.
6. **Uppercase** is allowed only for short labels such as panel headings. Uppercase labels use 12 px Bold.
7. **Monospace** is used only for code and JSON, at 12 px.

### 2.4 CSS custom properties in the tools

Each tool declares the same variables in `:root`, named after the tokens. RBD already uses this pattern.

```css
:root {
  --font-sans: "Open Sans", Arial, sans-serif;
  --font-mono: ui-monospace, Consolas, "Courier New", monospace;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-md: 16px;
  --font-size-lg: 20px;
  --font-size-xl: 24px;
  --font-weight-regular: 400;
  --font-weight-bold: 700;
}
body { font: var(--font-size-sm)/1.5 var(--font-sans); }
```

Rules reference the variables, not literal pixel values, for example `font-size: var(--font-size-xs)`.

### 2.5 Current state and proposed changes per tool

Survey of the main files, 2026-10-26. Unchanged values are not listed.

**All tools:**

- Change the font stack from Source Sans 3 to `"Open Sans", Arial, sans-serif`.
- Change `font-weight: 600` to 700. It is used for headings and bold text in all four tools.
- Change `font-weight: 500` to 400. It is used once each in HTA and RBD.

**hfa-hta** (`HTA.html`; `hta-editor.html` and `hta-editor2.html` follow the same pattern)

| Element | Today | Proposed |
|---|---|---|
| `body` | 16 | 14 |
| `.help-dialog`, `.help-dialog h3` | 13 | 14 (h3 Bold) |
| `.tta-table`, `.column-picker`, `.status-message` | 13 | 14 |
| `.tta-table th` | 11 | 12 Bold |
| `.task-id` | 10 | 12 |
| Editor title (`hta-editor.html`) | 24 | 20 |

**hfa-bowtie** (`Bowtie.html`)

| Element | Today | Proposed |
|---|---|---|
| `body` | 16 | 14 |
| `.desc-text` | 16 | 14 |
| `.id-tag` | 16 | 12 |
| `.legend-row` | 14 | 12 |
| `.help-dialog`, `.help-dialog h3` | 13 | 14 (h3 Bold) |

**hfa-stpa** (`workbench/index.html`)

| Element | Today | Proposed |
|---|---|---|
| `header h1` | 16 | 20 Bold |
| `.panel > .bar h2` (uppercase) | 13 | 12 Bold |
| `#issues`, `.msg table`, `#drawer label` | 13 | 14 |
| `#safetyCaseWrap summary` | 13 / 600 | 14 / 700 |
| `#safetyCaseWrap table` | 12.5 | 14 |
| `#drawer h2` | 15 | 16 Bold |
| `#diagram text` | 12 | 14 (check the diagram layout) |
| `#diagram .sub` | 10.5 | 12 |
| `.lbl-ca`, `.lbl-fb`, `.chip`, `.pill`, `.msg .meta` | 11 | 12 |
| Code view (`font: 12.5px … mono`) | 12.5 | 12 |
| Penpot text scaling, `clamp(…, 8, 22)` | 8–22 | 12–20 |

**hfa-rbd** (`styles/rbd.css`, whose size variables already match the scale)

| Element | Today | Proposed |
|---|---|---|
| `h1` | 24 | 20 |
| `.panel-heading` | 18 | 16 Bold |
| `.stack-caption` | 13 | 12 |
| `.analysis-detail` | 13 | 14 |

**Note:** going from 16 to 14 px base text in HTA and Bowtie, and from 12 to 14 px diagram text in STPA, changes the layout. Check node sizes, line breaks and diagram spacing visually when you make the change.

### 2.6 Tokens

| Location | Status |
|---|---|
| Penpot **HFA DS**, sets `mode/light` and `mode/dark` (same values in both) | `font.family.base`, `font.family.mono`, `font.weight.regular/bold`, `font.size.xs–2xl`, `typography.heading-1/2/3`, `body`, `body-bold`, `small`, `caption`, `caption-bold` and `code` are created. The legacy `roboto-base` and `size.normal` point to `{font.family.base}` and `{font.size.sm}`. The **Fonter** board shows a sample of every style. |
| `tokens.json` | Still contains the older tokens only: `roboto-base` (Source Sans 3 stack) and `size.normal` (14). It is updated through the export flow in [sync-workflow.md](sync-workflow.md). |

The legacy tokens `roboto-base` and `size.normal` can be removed once no Penpot file or tool references them.

## 3. Colour

### 3.1 Adaptable brand colour, accessibility first

HFA DS is an independent project. The brand colour (`brand.*`) and any complementary colours must be replaceable, so that the tools can follow an organisation's graphic profile. **The WCAG and accessibility requirements always take precedence over the profile:** a brand colour that breaks the colour rules in `.claude/skills/penpot-color-a11y` must not be used for text, status or anything else that carries information.

### 3.2 Complementary colours next to brand red

This is how a typical complementary palette, green `#005F37`, blue `#00375F`, orange `#FF5F00` and yellow `#FFD700`, differs from brand red `brand.primary` `#D70000` under simulated colour vision (Machado et al. 2009, severity 1.0, the same method as the colour rules). The values are the lightness difference ΔL\*. ⚠️ and ❌ mark where the difference falls below the HFA DS requirements (ΔL\* ≥ 15 or OKLab ΔE ≥ 0.08).

| Colour | Normal | Protanopia | Deuteranopia | Tritanopia | Greyscale |
|---|---|---|---|---|---|
| Yellow `#FFD700` | 42 | 51 | 38 | 34 | 42 |
| Blue `#00375F` | 23 | ⚠️ 9 (ΔE 0.18, distinguished by hue) | 30 | 25 | 23 |
| Orange `#FF5F00` | 16 | 19 | 15 | ❌ 6 (ΔE 0.07) | 16 |
| Green `#005F37` | 10 (ΔE 0.32) | ❌ 3 (ΔE 0.05) | 17 | 14 | ⚠️ 10 |

**Conclusions:**

- **Yellow and blue** can be used next to brand red.
- **Green `#005F37` must not be used as the opposite of red**, for example ok/error or two series in a chart. With protanopia it is almost as light as brand red. If a green is needed next to red, it must differ clearly in lightness, at least ΔL\* 15 in every simulation. Either direction works, but a lighter green is the natural choice.
- **Orange must not sit next to red.** It merges with red under tritanopia and is close even for normal vision and on a projector.
- **`error` must differ from brand red**, so that errors are not mistaken for the brand colour. `#5D1A14` does (ΔL\* ≥ 17 in every simulation). The earlier `tokens.json` values (`#C70039` light, `#E03E3E` dark) did not and were replaced (2026-10-31).
- **If the brand colour changes**, recompute the table and check the conclusions again.

### 3.3 Surface layers: base, elevated and sunken

The background tokens are used as three layers. They give grouping and hierarchy: what sits on top, what sits below and what is the background. They apply to the working interface in every tool and in Penpot, whatever the analysis model (a tree, two sides around a top event or a control structure).

| Token | Used for | The idea |
|---|---|---|
| `background.base` | The page behind everything | Only the background. Nothing else sits in `base`. |
| `background.elevated` | What you read or act on: panels, dialogs and popovers, objects in the diagram (task, card, barrier, block), buttons, table cells | What lies on top |
| `background.sunken` | What holds something or is recessed: the diagram canvas, the toolbar, input fields and editors, the table header row, the legend, a hovered row | What lies underneath |

**Check rule:** an object never has the same token as what it sits directly on. An object (`elevated`) on the diagram canvas (`sunken`) lifts, while a task (`elevated`) straight on a panel (`elevated`) is separated only by its border. Exceptions: table cells on the table's panel, where the grid separates the cells, and **controls** (buttons and fields), tables and popovers on an `elevated` panel. They are separated by their border (at least 3:1), by the hover and pressed states and, for a popover, by a shadow (see below). Without that exception the rule would hit every button on a panel.

Status backgrounds (`background.success`, `error` and so on) replace the object's fill and do not change the rules above.

**The layers are hierarchy, not delimitation.** The difference between the layers is small:

| Theme | elevated / base | elevated / sunken | base / sunken |
|---|---|---|---|
| Light (`tokens.json`) | 1.11 | 1.21 | 1.10 |
| Dark (HTA and Bowtie) | 1.17 | 1.73 | 1.49 |
| Dark (STPA) | 1.17 | 1.37 | 1.18 |

WCAG 1.4.11 requires 3:1 for what shows where a component begins. That is met by the **border** (1 px `foreground.muted` on components, `foreground.base` on dialogs and cards), not by the background. An object must therefore always have its border. On a projector the difference between the layers almost disappears.

#### No fourth background token

3:1 between backgrounds cannot be reached, however many tokens there are, as long as the colour rules require 7:1 for `foreground.base` against every background:

| Theme | Requirement on the background | Largest contrast between two backgrounds |
|---|---|---|
| Light | Luminance at least 0.34 | 2.70 |
| Dark | Luminance at most 0.095 | 2.90 |

There is also no room for a fourth in the light theme. Lighter than `elevated` (`#FAFBFC`) only `#FFFFFF` remains, a difference of 1.04. Darker than `sunken` (`#E0E6EC`) breaks rule 6: `success` on `sunken` gives 4.8:1 and on `#D3DBE3` 4.3:1, and the limit is 4.5:1. In the dark theme the steps are 1.2 to 1.7, and disappear on a projector. Every new token would also have to be checked against all colour rules in both themes and changed in `tokens.json`, in three tools and in Penpot, for a difference that is barely visible.

#### Depth beyond three layers

A dialog on top of a panel on top of the page gets its depth in other ways than with a new surface:

- **Shadow** on what lies on top: *raised* for cards and popovers, *overlay* for dialogs. In the dark theme shadows are hard to see; there the border and the fact that `elevated` is lighter than `base` carry the height.
- **A scrim behind modal dialogs.** Everything under the dialog is dimmed, for example `foreground.base` at 40–50 %, instead of the dialog getting a surface of its own. The browser's `<dialog>` already has a `::backdrop` for it. The scrim is not a background text sits on, so the colour rules for backgrounds do not apply to it.
- **Border always**, as above.

The shadows are currently fixed values in the Penpot components (for example *Process Block*). Penpot has the token type *shadow*, but HFA DS has none defined. The first ones to be introduced are `shadow.hovered` and `shadow.selected` for indication and selection (5.3), and then in Penpot and `tokens.json` at the same time.

#### Does not apply

- **The graphic profile** (brand red and complementary colours) is governed by Trafikverket's manual and by 3.1 and 3.2.
- **Printouts and images** of the analyses, where the background often has to be white.

**Current state (2026-11-07):**

| Tool or part | Deviation from 3.3 |
|---|---|
| Penpot: ✕ in the table | `foreground.subtle` gives 2.97:1 against `elevated` (light), 4.30:1 (dark) and 1.46:1 against a selected row. Should be `foreground.muted`. |
| HTA | The buttons are `base`; should be `elevated` |
| Bowtie | The cards and barriers are `base`; should be `elevated`. The canvas is already `sunken`. |
| STPA | The process blocks are `sunken`; should be `elevated` on a `sunken` surface |

**Tested in Example (2026-11-07):** the fixed colours in *TTA Row*, *TTA Toolbar* (now instances of *Action Button*) and *TTA Column Dialog* are replaced with tokens, and the HTA panel has a `sunken` diagram canvas with `elevated` tasks. Checked against the token values in both themes: all borders reach 3:1 against the surface below, and text in `foreground.base` reaches 7:1. The only thing that failed was the ✕ above. The rule about the same token on the same token hit buttons, the table and the column picker on an `elevated` panel, which is the reason for the exception for controls. Selected rows in the TTA table use `background.info` with a red marker, a selection marker of its own outside the three layers (5.5).

### 3.4 Brand colours for larswpettersson.se

The site [larswpettersson.se](https://www.larswpettersson.se) and the applications presented there use a brand of their own instead of the red brand in `tokens.json`. Typography, sizes, radii and components still come from HFA DS (section 3.1). Only the colours change. The palette is three shades of indigo and lavender, Periwinkle, Iris and Skymning, decided by Lars Pettersson on 2026-12-17.

![The three brand colours Periwinkle, Iris and Skymning](images/larswpettersson-se-palett.jpg)

| Name | Hex | Contrast with white | Contrast with `#1A1A2C` | Role in the light theme | Role in the dark theme |
|---|---|---|---|---|---|
| Periwinkle | `#9391D3` | 2.9 | 5.9 | Decoration on a dark surface, never text | `brand.primary`, accent text, buttons (text `#121220`) |
| Iris | `#5958A8` | 6.2 | 2.8 | `brand.primary`, buttons (white text), accent text | Decoration only |
| Skymning (dusk) | `#4F4E8E` | 7.5 | 2.3 | Links and focus (`info`), hero surface | Hero surface with light text |

**Rules:**

- **Text:** `#5958A8` and `#4F4E8E` meet WCAG AA (4.5:1) on light surfaces, and `#9391D3` meets it on dark ones. Switch shades between the themes so that text always has at least 4.5:1.
- **Neutral surfaces** have a cool lavender tint (`#F4F3FA` and `#1A1A2C` as `background.base`) instead of the grey-blue in HFA DS.
- **Accent:** a brass tone, `#A7792F` in the light theme and `#C9A35E` in the dark one, is used as a warm contrast. It is used for lines and markers, never for text.
- **Status** (`success`, `warning`, `error`, `info`) follows the colour rules in HFA DS. Indigo is not used as a status colour.
- **The source** is `brand-tokens.json` in the [larswpettersson.se](https://github.com/larswpettersson/larswpettersson.se) repository. It is layered on top of `tokens.json` at build time, and a test there checks the contrast of every text and surface pair in both themes. An application shown on the site that wants to follow the brand uses the same values.

## 4. Buttons and dialogs

### 4.1 Buttons that open a dialog end with …

A button that opens a dialog, a panel or a file chooser, where the user has to do something more before anything happens, ends with **…**. That shows in advance that the button does not act directly.

| The button | Examples |
|---|---|
| Opens a dialog, panel or file chooser: ends with … | **AI…**, **Columns…**, **Settings…**, **+ Column…**, **Open…**, **Save As…** |
| Acts directly: no … | **New**, **Save**, **Export CSV**, **Add row**, **+ Child**, **Light**, **Dark**, and **Save** and **Cancel** in a dialog |

- Use the character **…** (U+2026), not three full stops, with no space before it.
- The rule applies to the button's text. Tooltips and `aria-label` are written without ….
- **Exception:** buttons that show only a symbol, such as the help button **?**, get no ….
- Introduced in the tools step by step (2026-11-03).

### 4.2 Deleting rows in tables

- **Editable tables have a ✕ at the end of each row.** It is muted but always visible, so it can be found, works on touch screens and shows for people following on the projector.
- **The tooltip says what is deleted**, including linked data, for example "Delete c1 and its control actions and feedback".
- **Undo instead of asking.** The row is deleted at once, and a status message says what was deleted and that Ctrl/⌘+Z undoes it. The tool asks first only when the deletion affects much outside the row, for example a column with values on many rows.
- **If a rule requires the row, it is cleared instead.** In HTA every task has at least one TTA row; for a task's last row the button is called *Clear*.
- **Tables derived from other data have no ✕.** They are changed where the data is, like the safety-case tables in STPA.
- **✕ is a real button**, reachable with Tab and usable from the keyboard.

The STPA workbench's structure tables already follow the principle (2026-11-03). The TTA table in HTA gets it together with the customisable columns.

### 4.3 New: a minimal, generic example

The AI support starts from the analysis that is open. If a large or domain-specific analysis is in the tool, such as a preset or an earlier project, it shapes the model's answers from the first question. Every tool therefore has a **New** button that clears the analysis and shows a **minimal, generic example** instead.

- **The example uses the whole JSON structure**, with as few elements as possible and neutral names without a domain. It shows what the tool can do, and the AI sees the data model without being coloured by a particular subject.
  - **STPA:** one loss, one hazard, one safety constraint, two controllers in a hierarchy with a process model (variables and assumptions), one controlled process, one actuator, one sensor, control actions and feedback (also through the actuator and sensor), and one UCA.
  - **HTA:** an overall goal, two sub-tasks of which one has two operations, the TTA columns with descriptions, one filled-in row and the others empty.
  - **Bowtie:** hazard, top event, two causes, two consequences, one preventive and one recovery barrier with strength and status, and one barrier that protects two paths.
  - **FETA:** a top event with an OR gate, an intermediate event with an AND gate over a basic event, a linked and repeated barrier event and a house event, one undeveloped event, and two consequences, one of them with the repeated event.
- **The AI conversation is cleared at the same time**, since earlier questions and answers concern the old analysis.
- **New asks first**, because the whole analysis is replaced (4.2), and the change can be undone with Ctrl/⌘+Z. If there are unsaved changes, the question mentions **Save**.
- Examples and presets, such as ACA759 or the STPA workbench's presets, load as before. New is the neutral starting point.

### 4.4 Open… and Save in every tool

The analysis file is handled the same way in every tool, as in most programs (Windows, macOS, Office):

- **Open…** opens a file chooser and opens an analysis (JSON). It replaces the analysis that is open and asks first if there are unsaved changes. It ends with …, since it always opens a file chooser (4.1).
- **Save…** saves the analysis as a new JSON file and ends with …, since it opens a dialog for name and place (4.1). In the browser it is a download of a new file today, not an update of the old one. Where the browser allows it, a later **Save** can write back to the same file.
- The names replace **Import** and **Export** in HTA and Bowtie.
- Export to formats *other* than the analysis file is still called **Export**, for example **Export CSV** in HTA and **Export .md** for the AI conversation.
- The shortcuts Ctrl/⌘+O and Ctrl/⌘+S follow the same names, where they are introduced.

**Current state (2026-11-04):**

| Tool | Clear to example | Analysis file |
|---|---|---|
| STPA | Missing; only *Load preset…* and *New chat* (clears only the conversation) | **Open…** and **Save** |
| HTA | **New** (2026-11-04) | **Open…** and **Save**; Open… asks about unsaved changes |
| Bowtie | **New** (2026-11-04) | **Open…** and **Save**; Open… asks about unsaved changes |
| FETA | **New** (2026-12-02) | **Open…** and **Save**; Open… asks about unsaved changes |
| Penpot (HFA DS) | **New** (the Action Button component) | **Open…** and **Save** (the Action Button component) |

Introduced in the tools step by step.

### 4.5 The primary button is activated with Enter

A **primary button** is a button with a red fill (`brand.primary`) and white text (`brand.on_primary`). It is what the user most often wants to do next.

- **Enter activates it.** In a question field it is *Send*, and in a dialog it is the dialog's primary button. Esc cancels or answers no.
- **There is only one active primary button in the interface at any given time.** When a dialog is open it is the dialog's button; the buttons behind it are not active and do not count.
- **If the primary button cannot be used** it is shown as disabled, in a neutral style and not red, so that another button can be primary. Without a provider, for example, *Send* is disabled and then no button is primary; *Settings…* is an ordinary button, because *Send* is what Enter activates.
- **In a dialog that warns about something the safe choice is primary**, so that Enter never does what is harder to undo. The riskier choice is made on purpose, with an ordinary button.

**To check in the tools:** that every screen and dialog has at most one red button, and that Enter activates it.

### 4.6 Question field: Enter sends, Shift+Enter gives a new line

- **Enter sends** the question, as an activation of the primary button *Send* (4.5). **Shift+Enter** gives a line break. The text in the field says so: *Ask about the analysis… (Enter sends, Shift+Enter for a new line)*.
- **An empty field sends nothing.** Enter while composing with an input method (IME, for example for Chinese or Japanese) does not send.
- **Ctrl/⌘+Enter no longer sends** (it was the rule before). That key means *select* (5.4).

**Current state (2026-11-08):** HTA, Bowtie (`ai-assist.js`) and STPA follow the rule: Enter sends, Shift+Enter gives a new line, and Ctrl/⌘+Enter does not send. An empty field sends nothing, and Enter does nothing while a reply is running (it is ended only with *Stop*) or during IME input. The test `tests/shared/enter-sends.spec.mjs` checks it in all three, and in FETA (2026-12-03).

### 4.7 The AI panel: a toggle button, open by default

- **The panel is a card on the right, under the title bar, and is open by default.** The title bar spans the full width; the panel starts at the top of the content area and keeps the tool's gutters. An icon button (a window with a panel on the right, *Panel Toggle*) shows and hides it. The button is in the same place on the screen in every tool: at the top right of the content area when the panel is hidden, and last in the panel's header when it is open. It replaces ✕ and the *AI…* button. While the panel is hidden the content card has a notch (60 × 48 px) in its top-right corner, and the button sits in the notch; the panel draws the notch over the card's corner in the card's own colours, so the tools hold no code for it.
- **The icon has only the states Hovered and Pressed**, no status state. *Pressed* is temporary: it applies while the mouse button is down, until the user releases it and the click is over. Whether the panel is open or hidden is visible from the panel itself.
- **The button has no …**, since it only shows or hides a panel and does not open a dialog (4.1). The tooltip is for example *Show AI panel* or *Hide AI panel*.
- **If there is no provider** that is clear in the panel: the provider pill shows *No provider*, a box at the top of the log says to open *Settings…*, *Settings…* is an ordinary button, and the question field and *Send* are disabled.
- **The I key shows and hides the panel** in all tools, when no text is being edited (5.4). It replaces A, which *Add Above* (5.10) is to use; until *Add Above* is built, A applies.
- **The provider pill shows the chosen provider** (for example *Local*), not whether the connection responds.
- **Test model** in *Settings…* sends a short question to the chosen model and shows whether it answers. *Refresh model list* only shows that the key and the address work: a gateway such as LiteLLM lists a model also when the server behind it is down. Error messages start with a short sentence on what happened and what to do (for example *The model gemma-4-31B-it is not answering (HTTP 503). Choose another model or try later.*), followed by the provider's own message as plain text. An HTML error page from a gateway is shown by its title only (2026-12-18, `tests/shared/ai-panel-test-model.spec.mjs`).

**Current state (2026-11-12):** HTA, Bowtie and STPA (`ai-assist.js`) follow 4.7 and the design *Example AI-panel* in Penpot: the panel is a card under the full-width title bar, open by default; the icon button is in the panel's header when it is open and floats at the top right of the content area when it is hidden, at the same place on the screen; *Settings…*, *Send* and the toggle are Compact Buttons (4.10) and *Compress*, *Expand*, *Clear* and *Export .md* are Narrow (4.9) on a row of their own under the scope line. Without a provider they show *No provider*, a warning box, *Settings…* as an ordinary button, and a disabled *Send* (primary once a provider exists) and question field. The choice made with the button is remembered. On a narrow screen (under 760 px) the panel lies over the content as the same card, with the same gutters, corners and toggle place. The test `tests/shared/ai-panel-toggle.spec.mjs` checks it, in FETA too (2026-12-03). The quick actions are still in the tools, as compact buttons, while the design in Penpot has removed them.

### 4.8 Auto: step by step or auto

- **Step by step is the default.** The AI suggests one step at a time and the user decides on each suggestion.
- **Auto is in Settings for the AI configuration**, as a switch `Auto` that is off by default. It takes no room in the panel.
- **A warning text is shown under the switch, all the time, and there is no dialog when it is turned on.** The text says that in Auto the AI produces large parts of the analysis in one go, and that you need to know the material to understand and judge the analysis model. A plain text under the switch is better than logic for when a warning is shown.
- **The warning is a box with `background.warning`** and text in `foreground.base`. Status is shown only with a fill colour (3.3).
- **Auto does not change** that the AI's suggestions are shown before and after (1.3) and can be undone.

### 4.9 Narrow button and Pill

- **The narrow action button** (for example *Compress*, *Expand*, *Clear* and *Export .md* in the AI panel) is a variant of Action Button: `Type = Narrow`, with the same states (*Default*, *Hovered*, *Pressed*) and tokens as the others. The text is 12 px (`typography.caption`), the padding 4 and 8 px and the corner radius 4.
- **Pill** is a component with the property `Status`: *Neutral*, *Info*, *Success*, *Warning* and *Error*. The status is shown only with the fill colour (`background.info`, `success`, `warning`, `error`), the text is `foreground.base`, and the border is `foreground.muted` on *Neutral* and `foreground.base` on the status variants, so that it reaches 3:1. The provider pill in the AI panel is a *Pill*: *Neutral* with the provider's name, and *Warning* with the text *No provider*.

### 4.10 The title bar

Every tool has a title bar at the top, the same in all tools:

- **The application name** is at the far left, with a small square in the primary colour (`brand.primary`) before the name.
- **General commands for the whole application** follow the name: *New*, *Open…*, *Save…*, *Undo*, *Settings…* and *?* (help). They are **Compact Button**, a lower variant of Action Button (28 px) with the states *Default*, *Hovered* and *Pressed*.
- **Theme and the panel toggle** (*Hide panel*, 4.7) are at the far right. Theme is a toggle button with a sun in light mode and a crescent moon in dark mode. New general buttons go in the right group.
- **Tool-specific commands** do not belong in the title bar. The Add commands in STPA, HTA and Bowtie are in a row above the diagram (5.10).
- **All tools have the same buttons** in the title bar, even when a tool does not use all of them. *Undo* works in all tools (4.14). Only the application name differs.
- **Exception: HFA Hub.** The start page has no document to create, open, save or undo, and so has only the application name and Theme in its title bar (1.2, point 1).
- **The bar is responsive in the tools.** The width 1440 px applies only to the component *Title bar* in HFA DS (the variants `Tool` = STPA, HTA, Bowtie); in a tool the bar fills the width and the right group stays at the far right.

**Current state (2026-11-12):** the title bar with 28 px buttons is built in HTA, Bowtie and STPA, and the theme switch (the component *Theme*, 44 × 24, `role="switch"` named *Dark theme*) replaces the *Theme* button in all three; the test `tests/shared/theme-toggle.spec.mjs` checks it. FETA (2026-12-02) has the same title bar and theme switch. The old toolbars (the component *Toolbar*) are still in HFA DS.

### 4.11 Drag bar between panels

Between all panels in all tools there is a **drag bar** for changing the width of the panels:

- **Look:** a 16 px wide field (`background.base`) with a 4 px wide, rounded bar (`background.info`) in the middle, 28 px shorter than the field at both ends. It is the component *Drag bar* in HFA DS.
- **Where:** between all panels, including between the TTA table and the analysis panel in HTA and between the diagram, the tables and the analysis panel in STPA.
- **Keyboard:** the arrows ←/→ change the width when the bar has focus, as the AI panel's drag bar does today (`ai-resize`, 4.7). The bar has `role="separator"`.
- Drag bars replace buttons that only change the panel width.

**Current state (2026-11-09):** drawn in Penpot for STPA, not built. The AI panel has an invisible drag bar today (8 px, visible only on hover). The states for hover and dragging are not drawn.

### 4.12 Views open and close with ▾

Every view (for example the diagram, the tables and the safety case in STPA) has a view bar with a **▾ before the title**:

- **A click on the arrow or the title opens and closes the view**, and the whole row is clickable. ▾ means open and ▸ closed. With the keyboard, Enter or Space on the row applies, and the row has `aria-expanded`.
- **The arrow is 16 px** (the title 12 px, capitals, `font-weight` 600). It is the same ▾ as the expandable rows in the chat, so the pattern is familiar.
- **There are no *Compress* and *Expand* buttons in the view bars.** Open views share the free height, and when one is closed the others take its space. The width of the panel is changed with the drag bars (4.11). The diagram also has *Full page*.
- *Compress* and *Expand* in the AI panel (4.9) apply to the answers in the log and are not changed by this rule.
- **The legend follows the same pattern.** Its header row, **▾ Legend**, opens and closes it, and closed it is only the header row. The choice is remembered. The legend is in a column of its own beside the panel and **never covers the diagram**, and it does not rise when the mouse passes (that does not work with keyboard or touch).

**Current state (2026-11-09):** drawn in Penpot for STPA. The tool still has the buttons *Compress* and *Expand* in the view bars, and a click on the title already compresses today.

### 4.13 Panels: title and commands on the same row

All tools build their panels in the same way:

- **A panel is a card:** `background.elevated` on the page (`base`), a 1 px `foreground.muted` border inside and radius 8 (3.3). The border carries the contrast, since `elevated` and `base` differ by only 1.11:1. A panel without a border does not work as a surface of its own.
- **The header row has the title first and the panel's commands after it, on the same row and with the same centre line.** The commands are *Compact Button* (4.10). Examples: **HTA** with *Add Child*, *Add Sibling* and *Duplicate*; **Bowtie** with *Add Cause*, *Add Preventive Barrier*, *Add Reactive Barrier* and *Add Consequence*; **TTA** with *Columns…*, *Filter*, *Export CSV* and *Add row*; **▾ CONTROL STRUCTURE** with *Add Below*, *Add Beside* and *Add Above*. Commands that apply to a selection (*Convert to actuator*, *Convert to sensor* and *Delete*) can be in a row below the header row when they do not fit on it.
- **Commands for the whole application** are in the title bar (4.10), not in the panel's header row.
- **The legend** is outside the panels, is `sunken` with the same border, and can be folded (4.12).
- **The key is shown on the button as an underlined letter in the text**, for example Add <u>B</u>elow, not only in the tooltip (5.10).

**Current state (2026-11-10):** drawn in Penpot for HTA, Bowtie and STPA, not built. In STPA *Add Below*, *Add Beside* and *Add Above* are on the same row as the view bar's title *▾ CONTROL STRUCTURE*, and *Convert to actuator*, *Convert to sensor* and *Delete* are in a row below.

### 4.14 Undo and redo

All tools undo and redo in the same way:

- **Undo in the title bar and Ctrl/⌘+Z undo** the last change (4.10). **Ctrl/⌘+Shift+Z redoes**, and Ctrl+Y does the same. There is no button of its own for redo.
- **Every change is a step.** What the user does as one action is one step, even when it changes several things: an addition with its links, a deletion with what belongs to it (5.10), a move of several selected objects (5.6) or a mode that is applied (for example the link mode in Bowtie).
- **At least 100 steps** are kept. A new change after an undo drops the steps that could be redone.
- **What replaces the whole analysis can be undone** when it happens inside the tool: *New* (4.3) and a proposal from the AI support (1.3). **Open… starts a new history**, since another file has been opened.
- **In a text field Ctrl/⌘+Z is the field's own undo** and leaves the analysis alone. When the text is applied the change is a step.
- **A short status message** says *Undo* or *Redo*, and *Nothing to undo* or *Nothing to redo* when there is no step. The *Undo* button is always enabled.
- **The theme is not a step**, since it is a setting and not part of the analysis.
- **Undoing back to the opened or saved analysis** leaves no unsaved changes (4.4).
- **The tool does not ask before a change that can be undone** (4.2); the message says that Ctrl/⌘+Z undoes it instead.

**Current state (2026-11-14):**

| Tool | Undo button and Ctrl/⌘+Z | Redo | Steps |
|---|---|---|---|
| HTA | Yes | Ctrl/⌘+Shift+Z and Ctrl+Y | 100 |
| STPA | Yes | Ctrl/⌘+Shift+Z and Ctrl+Y (2026-11-14) | 200 |
| Bowtie | Yes (2026-11-14) | Ctrl/⌘+Shift+Z and Ctrl+Y | 100 |
| FETA | Yes (2026-12-02) | Ctrl/⌘+Shift+Z and Ctrl+Y | 100 |

The rules about text fields, status messages and unsaved changes are built and tested in Bowtie (`tests/bowtie/undo.spec.mjs`); they have not been checked in HTA and STPA.

### 4.15 A data file describes its own format

A tool's JSON file starts with a **`$comment`**: a list of short texts that says what the format is and what limits apply. It is meant for a person or an AI that writes or changes such a file without knowing the tool, so that it can judge how the information may be filled in.

- **What it says:** the format and its version, the limits (for example "every description is at most 300 characters"), how ids are formed, the allowed values of fields with a fixed set (strength, status, a select column), and which fields are layout state the tool writes itself.
- **It is ignored when the file is opened**, and **Save writes it first in every file**, so that a saved file always carries the current note. The name follows the JSON Schema convention for comments; JSON itself has no comments.
- **One source.** The note is a constant in the tool (`formatNote` on the tool's editor object). `node scripts/build/format-notes.mjs` writes it into the data files in the tool repos, and a test checks that every data file carries the same note as the tool (`BOWTIE-FILE-2`, `HTA-FILE-2`). A change to the format or its limits is a change to the note.
- **A limit is checked when the file is opened as well.** A text over the limit in an opened file is kept, but the user is warned, as when typing (`BOWTIE-FILE-3`).
- **The AI support gets the same limits** in its instructions, so that its suggestions keep within them.

**Current state (2026-11-16):** built in Bowtie and HTA, whose data and fixture files carry the note. STPA's Save does not write it yet, and hfa-stpa has no JSON data files in the repository. FETA (2026-12-02) writes `$comment` first on Save (`FETA-FILE-1`) and checks the 200-character limit when a file is opened.

## 5. Navigating, selecting and moving objects

The same principles apply in every tool and every kind of diagram: tasks in HTA, cards, barriers, hazard and top event in Bowtie, and blocks in STPA. The aim is that anyone who wants to can work in the diagram with the keyboard, without having to click every single object with the mouse.

### 5.1 The objects in the model are navigable

- **What can be navigated to, selected and moved are the objects in the analysis model**, that is, the boxes the diagram draws for the parts of the model.
- **Connections are not navigation targets.** Lines, arrows and edges between objects (for example control actions and feedback in STPA, the lines between tasks in HTA and the links from barriers to causes in Bowtie) are not reached with the arrow keys. They are reached and changed through the object they belong to, a table or a dialog.
- **Each tool states which objects are navigable.** The navigation in 5.2 does not need to know the model, only where the objects are.
- Tables, such as the TTA table, follow the conventions of tables and are not covered by 5.2; see 5.9.

### 5.2 The arrow keys follow the screen, not the model

An arrow moves the indication (5.3) to the nearest object in the direction the arrow points on screen. The same rule applies to every kind of diagram, whether the model is a tree, two sides around a top event or a control structure:

1. Start from the indicated object.
2. Only consider objects in the direction of the arrow.
3. **Objects in the same row or column come first**, that is, objects that overlap the current one vertically for ←/→ and horizontally for ↑/↓.
4. Pick the nearest. Distance to the side weighs more than distance ahead, so that the arrow goes straight rather than diagonally.
5. If there is nothing in the same row or column, pick the nearest in the direction of the arrow.
6. **At the edge the indication stays.** It does not wrap around to the other side.

Examples: → from a task in HTA goes to the nearest box to the right on the same level, even if it belongs to another branch. → from a barrier in Bowtie goes to whatever is nearest to the right, another barrier or the top event depending on where the barrier is.

**Ctrl/⌘+arrow is not used for navigation.** Only plain arrows move the indication, and they never select anything (5.3). When an object is selected the arrows move that object instead, in the directions it can move (5.6).

### 5.3 One indication for mouse and keyboard

What the mouse hovers over and what the arrow keys point out are the same thing, as in menus in Windows and macOS:

- **There is one indication.** Both the mouse and the arrows set it, and it looks the same whichever set it.
- **When the mouse passes over an object the indication moves there**, and the keyboard's indication disappears.
- **The next arrow continues from the object the mouse was last over.** If the mouse leaves the objects for empty space the indication goes out, but the starting point is kept.
- **Only real mouse movement counts.** When a key press scrolls the diagram and another object ends up under a still mouse pointer, that object must not take the indication.
- **Three modes, three keys and three looks.** The *indication* gives the object the hovered shadow (State = Hovered), and it is set by the mouse or by a plain arrow. The *selection* gives the object a blurred shadow all around it (State = Selected), and it is set by a click or by **Ctrl/⌘+Enter**. The *text editing mode* (a text cursor in the object's text, in STPA in the name cell in the table, 5.9) is started by **Enter** or F2, never by the mouse (5.11). Enter confirms the text, and Esc cancels. So Enter alone does not select, and an arrow does not select.
- **The shadows are tokens, the same for all objects.** `shadow.hovered` (the indication) and `shadow.selected` (the selection: a blurred shadow all around the object, spread 4 px, blur 2 px, `foreground.base` at 40 %) are defined once in Penpot (HFA DS), exported to `tokens.json` and used by all objects in all tools, so that indication and selection look the same everywhere (1.2, point 6). `shadow.hovered` is a sharp shadow down and to the right (4 px right and down, blur 4 px, `foreground.base` at 40 %). **To be evaluated in the future (alternative B):** changing `shadow.hovered` to a ring plus glow around the whole object, for better contrast. That changes the look of every hovered object in all tools, but since the shadow is a token the change is made in one place.
- **Indication, selection and editing are separate.** The indication shows where you are, the selection what commands apply to, and editing happens in the text field. The mouse never clears the selection, only the indication.

### 5.4 The keys mirror the mouse

Every key has a mouse counterpart:

| Mouse | Keyboard |
|---|---|
| Hover | Arrow (5.2) |
| Click: select, or whatever the tool otherwise does on a click, for example link mode for a barrier | Ctrl/⌘+Enter |
| Shift+click or Ctrl/⌘+click: add to or take out of the selection | Shift+Ctrl/⌘+Enter |
| (none: the mouse never starts text editing, a click on the text selects the object, 5.11) | Enter or F2 |
| Drag: move | Alt/Option+arrow (5.6) |
| The toolbar buttons *Add Above*, *Add Below* and *Add Beside* (5.10) | STPA: **B**, **S** and **A** (*Add Above*, built later). HTA: **C** (child), **S** (sibling), **D** (duplicate). FETA: **C** (cause, outward), **S** (sibling), **G** (layer inward), **B** and **R** (preventive and reactive barrier), **Q** (consequence), **O** (gate) |
| Delete the selected objects | Delete (5.10) |
| The button that shows and hides the AI panel (4.7) | **I** (until *Add Above* is built: **A**) |
| The help button | **?** |

Arrow (navigate, or move a selected object), Shift+arrow (extend the selection) and Alt/Option+arrow (move) follow the same pattern as in text editors and lists. Ctrl/⌘+arrow is not used.

**The letter keys** (A, B, C, D, I, S, ?) work only when no text is being edited and not when Ctrl, ⌘ or Alt is held. Each letter has one meaning in a tool.

### 5.5 Selecting several objects

- **Shift+click and Ctrl/⌘+click** add an object to the selection or take it out. Shift+click is the convention in drawing tools and Ctrl/⌘+click in lists; both do the same, so the habit from either works. A plain click replaces the selection.
- **The selection holds only one kind of object.** Shift+click and Ctrl/⌘+click only add objects of the same kind as those already selected. An object of another kind replaces the selection, like a plain click. Each tool states its kinds in `design-<tool>.md`; in STPA blocks, control actions and feedback are one kind each (5.10).
- **Selected objects look the same** in every tool: the same shadow around the object.
- **Esc or a click outside** clears the selection.
- **The selection scopes AI questions:** the whole analysis is sent as context, but the question concerns the selected objects. Since the selection holds one kind only, a question cannot be scoped to objects of different kinds at once.

**Current state (2026-11-09):** the rule is not built in any tool. HTA has only one kind. STPA today lets blocks, control actions and feedback be mixed in one selection, and Bowtie uses different modifiers for barriers and cards; both need to change and be checked.

### 5.6 Moving selected objects

- **An arrow moves the selected object one step**, in the direction the arrow points and following the model's structure: column for barriers, row for cards, place among siblings or level for tasks, level or order within the level for blocks. **Only the directions the object can move in count:** a card moves up and down but not sideways, a barrier left and right but not up and down. An arrow in any other direction does nothing. Alt/Option+arrow does the same, so the habit from drawing tools works. With nothing selected the arrows navigate (5.2) and move nothing.
- **What is moved:** one card, one task, or a **group of barriers** selected with Shift+click, which move together. **Several selected cards are not moved as a group** (Shift+↑/↓ extends the selection, 5.5, and a move with several cards selected does nothing). Moving a group of cards is not built and is not promised.
- **Exceptions, by tool and mode.** (1) In Bowtie's link mode (a barrier is selected) ↑/↓ browse the causes or consequences the barrier can protect, and ←/→ move the barrier. (2) In STPA the arrows only move the indication, because blocks cannot be moved with the keys yet; the rule applies there when block moving is built.
- **They keep their order among themselves**, and nothing moves if one of them is already at the edge.
- **Every move can be undone** with Ctrl/⌘+Z (4.14).
- Alt+←/→ means back and forward in the browser on Windows and Linux; the tool must stop that when the keys are used in the diagram.

### 5.7 Objects never overlap

- **Two objects may never take the same place**, for example two barriers in one column covering the same row. The rule applies after every change and when a file is opened.
- **The object that was just changed or moved gets its place; an object that would collide gets a place of its own right after.** If, for example, the causes a barrier protects are changed, that barrier is the one that gives way.
- **The order is kept**, for example the order along the path to and from the top event, and empty places are removed.

### 5.8 A warning when the objects do not belong together

Moving several objects must make sense as one move. If the selected objects do not belong together, for example preventive and recovery barriers, or tasks under different parent tasks, the tool **warns**:

- **The move is not carried out**, and a message says why and which objects can be moved together.
- **The selection stays**, so the user can take out what does not belong with Shift+click.
- The selection itself is allowed, since it also scopes AI questions (5.5). It is the move that warns. Objects of different kinds can never be selected together (5.5), so the warning applies to objects of the same kind that still do not belong together.

### 5.9 Linked views

When the same model is shown in two views, for example the diagram and the TTA table in HTA or the diagram and the structure tables in STPA, **the selection is shared between the views, but focus stays in the view you are working in.** The other view follows by showing and scrolling to the selection. It does not take over the keyboard. This is how VS Code, Visio and File Explorer work, for example.

- **The selection follows, not the indication.** An arrow in the diagram (5.2) does not scroll the table. Selecting in the diagram selects and scrolls to the object's rows in the table. ↑/↓ to a row that belongs to another object selects that object in the diagram, just like a click on the row.
- **The other view only scrolls if the selection is not visible**, to the nearest position rather than centred, so that it does not jump at every row change. On a mouse click the object may be centred.
- **Each view is a single Tab stop.** Tab and Shift+Tab move between the views; inside a view the arrow keys are used. The fields in the diagram's objects are not reached with Tab, they are edited with Enter or F2 (5.4).
- **When you enter the table** focus lands on the first row of the selected object. **When you enter the diagram** the indication lands on the selected object.
- **In the table the conventions of tables apply:** arrows between cells when not editing, Enter or F2 (or starting to type) edits the cell. While editing, Enter saves, Esc cancels and Tab goes to the next cell. **Esc with no edit in progress** leaves the table and goes to the object in the diagram. ✕ is reached with Tab (4.2).
- **An object with several rows:** selecting in the diagram selects all its rows and focus lands on the first. ↑/↓ between rows of the same object does not change the selection in the diagram.

**Current state (2026-11-04):**

| Tool | Navigate with arrows | Mouse and keyboard | Linked views | Select several | Move several | No overlap | Warning |
|---|---|---|---|---|---|---|---|
| STPA | Missing | – | A click in the diagram shows the row in the structure table | Shift+click on blocks, control actions and feedback (connections should be reached through the table instead, 5.1) | Missing (the diagram places itself) | The diagram places itself | – |
| HTA | Follows the tree: ↑ parent, ↓ next in tree order, ←/→ only among siblings | The mouse does not clear the keyboard's indication | With the mouse in both directions; missing with the keyboard, and Tab goes between the text fields in the tasks | Missing (one task at a time) | Missing; plain arrows move a selected task | The tree places itself | – |
| Bowtie | Own rules per object type | The mouse does not clear the keyboard's indication | – (no table) | Shift+click on barriers, Ctrl/⌘+click on cards | ←/→ moves selected barriers, Alt+↑/↓ moves cards | Yes | Yes: preventive and recovery barriers are not moved together |
| FETA | Follows the screen (5.2); Ctrl/⌘+Enter selects, as in HTA (2026-12-07) | The mouse and the arrows move the same indication (5.3), with the shadows `shadow.hovered` and `shadow.selected` | – (no table) | Missing | Missing (the diagram places itself) | The diagram places itself | – |

### 5.10 Building and changing the structure in the diagram

The user must be able to build and change the structure of the analysis directly in the diagram, with keyboard and mouse and without AI (1.2, points 3 and 4). The AI panel is a complement. The rules are common; each tool states its own requirements in `design-<tool>.md`, for STPA [design-stpa.en.md](design-stpa.en.md).

- **Three ways to add: above, below and beside the selected object.** The commands are called *Add Above*, *Add Below* and *Add Beside*. The words say where the new object ends up in the diagram, not how it relates in the model. With nothing selected the commands cannot be used.
- **One command does the whole job.** The object is added, connected according to the rules of the model, selected, and its name can be typed at once: focus goes to the name cell on the object's row in the table (5.9), not to a box in the diagram. Texts the user is meant to write are left empty; the tool does not make anything up.
- **The whole addition is one undo step** (Ctrl/⌘+Z), even when several links were created.
- **Several selected objects get one shared new object**, connected to all of them. If the selected objects do not belong together, for example for *Add Beside* when they have different parents, the tool warns as in 5.8 and changes nothing.
- **Objects and links without text show their id.** A link or object that the user has not written anything for is still visible, can be selected and shows where text is missing. The id is replaced by the text when it is written. Example: a new control action without text is shown with the label *ca3*, and with *ApplyBrakes* once filled in.
- **Delete removes the selection together with what belongs to it**, for example its links, and can be undone in one step.
- **Each command has a button in the toolbar above the diagram**, with the key in the tooltip (5.4). The button is inactive when the command cannot be used, so that it shows what is possible. They are ordinary buttons: Enter is the key of the primary button (4.5).
- **The key is an underlined letter in the button's text.** It takes no space, and the buttons are already wide. The letter is a single key pressed without Alt, with the object selected. An underline otherwise means "press Alt + the letter" in Windows menus, so this is explained in three places:
  - the help dialog (*?*) has the line "The underlined letter is the key. Press it alone, without Alt." at the top,
  - the tooltip shows the key without a modifier, for example *Add Below (B)*,
  - the button has `aria-keyshortcuts`, so that screen readers also get the key.
- **Buttons without a letter in the text have no underline.** *Delete* shows its key in the tooltip (an underlined **D** would point to *Duplicate* in HTA), and *Convert to actuator* and *Convert to sensor* have no key. *Compact Button* has an optional element, *Key*, for the underlined letter.
- **The letter keys are off while typing**, and **?** opens the help with the keys that apply.
- **Links between existing objects** are changed in the tables, not with link modes of their own (5.1).
- **Diagram and tables are two ways into the same model.** The selection is shared and the text is edited in the table (5.9).

**Current state (2026-11-08):** not built, and *Add Above* is postponed. STPA is the first tool (see [design-stpa.en.md](design-stpa.en.md)). HTA has *C*, *S* and *D* today, with the tool's own words *Child*, *Sibling* and *Duplicate*; aligning the words in all tools is a separate decision. FETA (2026-12-10, `design-feta.en.md` decision 19) has *Add Cause*, *Add Sibling*, *Add Gate Event*, *Add Preventive Barrier*, *Add Reactive Barrier* and *Add Consequence* with underlined keys, and builds **outward** and **inward** from the top event instead of above and below, since the cause and consequence sides are mirrored and the orientation can be turned; Shift+click selects several siblings for G and B.

### 5.11 A click selects the object, Enter edits its text

The same in every tool, for every object that has a text: a task in HTA, a cause, consequence, barrier, hazard or top event in Bowtie, and a block in STPA.

- **A click anywhere on an object selects the object, the text included.** The mouse never puts a text cursor in an object's text, and a click on the text is not a way into editing it. Ctrl/⌘+Enter on the indicated object does the same as the click (5.4).
- **Enter, or F2, edits the text** of the object that is selected or indicated. The text cursor goes to the object's text, Enter confirms and Esc cancels (5.3). Shift+Enter gives a new line in a text that has several lines.
- **What happens in the text editing mode:**
  - **The object stops looking selected or indicated.** The selection shadow and the hovered shadow are removed, so that only the text cursor shows where you are (5.3: indication, selection and editing are separate).
  - **The full text is shown**, also when it is capped on screen, so that nothing is edited blind.
  - **The keys belong to the text.** Arrows move the text cursor and move no object, and Ctrl/⌘+Z is the field's own undo (4.14). The letter keys and the other commands of the tool are off (5.4). A tool whose width or lines depend on the text, such as the width of a barrier in Bowtie, follows while the user types.
  - **Enter confirms.** The text is stored, shown capped again, and the object is **selected**, so that the next arrow moves it (5.6). Ctrl/⌘+Enter confirms the same way; in Bowtie a barrier goes into link mode.
  - **Esc cancels.** The text goes back to what it was, and the object gets the **indication** but is not selected. **Exception, STPA:** there the text is edited in the name cell of the table (5.9), and the first Esc leaves the cell and **keeps the selection** (`design-stpa.en.md`, section STPA-SEL).
  - **A click elsewhere confirms** the edit and selects what was clicked (the same as Enter followed by the click). This also holds when the click is on another object's id or text: the edit is confirmed first, then that object is selected, even if the tool redraws in between. **Tab confirms the edit too** and moves on, so that no change is lost silently.
  - **The reason for a blur belongs to that blur.** After Enter, Esc or Tab the next, unrelated blur is treated as a click elsewhere (confirm), never as a repeat of the earlier reason. A tool must not keep "this was Enter" until the next time.
  - **One confirmed edit is one undo step** (4.14).
- **Ids cannot be edited.** An id (C1, P2, 1.1) is given by the tool and is shown as plain text. It is not a field and has no text cursor. A change of id happens only through the tool's own commands, for example when tasks are renumbered.
- **While a text is being edited**, a click inside it moves the text cursor as usual. A click anywhere else confirms the edit and selects what was clicked.
- **A text can be capped on screen.** A tool may show only the first 100 characters of a long text, **and at most 5 lines**, with three dots (`...`) after it, which makes at most 103 characters on screen. The line limit keeps a text of many short lines from making an object taller than the window. The full text is kept, and is shown while the text is edited. Three dots are used, not the single character `…`, so that the cap looks the same in every tool and in the saved diagram.
- **The longest text is 300 characters.** Typing is stopped at 300, and a paste is cut to fit, with a warning. **From 240 characters** a warning recommends referring to another document for the details instead of writing more in the diagram. A text over 300 in an opened file is kept as it is, with a warning when it is opened (4.15), and is shown whole in the tooltip.
- **A click takes the keys from other fields.** A click on an object moves keyboard focus out of any field outside the diagram, such as the question field of the AI panel. Its draft stays, but Enter after the click then means "edit this object" and not "send the question". F2 works the same way.
- **Hovered (indicated) mode.** When the mouse is over an object, or an arrow has pointed at it, the object gets the hovered shadow (5.3) and nothing else: the selection and the text stay as they are, no text cursor appears, and no text is expanded. The mouse leaving the object, or the next arrow, moves the indication on. This is the same for an object with a capped text.
- **Tooltip: the W3C pattern.** A tooltip is a `role="tooltip"` element that the object points at with `aria-describedby` while it is shown (WAI-ARIA Authoring Practices, *Tooltip pattern*); the tooltip's id is added to and removed from `aria-describedby` without touching other ids there. It shows when the mouse is over the object (also in Bowtie's link mode, where the mouse sets no indication) and when the object is indicated with the arrow keys or focused. **Esc dismisses it, and so does Enter** (the text editing mode shows the full text itself); it stays away until the pointer or indication has moved on. **Focus leaving the element hides it.**
- **The pointer can rest on the tooltip**, as the W3C pattern says: leaving the object hides it after a short moment (200 ms), so that the pointer can cross to it, and it stays while the pointer is on it. A tooltip shown by the keyboard lets the pointer through, because it may appear under a resting pointer and must not make the pointer seem to leave the object.
- **Size and place.** The tooltip **always shows the whole text**. Its height is at most 40 % of the window, and a longer text scrolls inside it. It is placed below the object, else above, else beside it, and never on top of it. **It is not repositioned on scroll or resize but goes away**; that is our own design choice for a small, simple tooltip, not something the W3C pattern requires.
- **What a tooltip shows:** the text in the element's `data-tip` attribute, which any element in any tool can use (a button's explanation, an abbreviation), or else the full text of an object whose text is capped with `...`. A text that is not capped gets no tooltip.
- **The red square in the title bar** (4.10) is the primary colour as a variable the tool must define in both themes. The test `tests/shared/brand-mark.spec.mjs` checks the square and that the title-bar commands follow the name from the left in every tool.

**Current state (2026-11-15, FETA 2026-12-02):** built in HTA, Bowtie and FETA (`FETA-NAV-1`), with the tests `tests/hta/select-edit.spec.mjs`, `tests/bowtie/select-link.spec.mjs` and `tests/bowtie/edit-focus.spec.mjs`. After the first review the following were fixed in both tools: the keys stayed in the AI field after a click on an object, the reason of an earlier Enter leaked into the next blur, Tab discarded the edit, and in HTA Ctrl+Z during editing replaced another task's text and a click on another task's id while editing did not select it. STPA already selects on a click and edits with Enter (`STPA-SEL-1` to `STPA-SEL-7`) and has its own cell editing (5.9). After the second review the tooltip shows the whole text and scrolls, can be hovered, hides when focus leaves, and is never placed on its object. The 100-character cap, the 300-character limit and the tooltip are built in Bowtie only; `data-tip` is the hook for the other tools.

### 5.12 Key combinations and the browser

A key combination in a tool competes with the browser and the operating system. This section records what was found when Alt+digits was built (Bowtie link mode, `BOWTIE-KEYS-1` to `BOWTIE-KEYS-7`) and what any tool must do when it adds a combination.

**The decision.** A number above 9 is typed with Alt/Option held: Alt+1+2, then release Alt, toggles number 12. The digits alone (1–9) are already taken by the link mode. Ctrl/⌘+digit is how browsers switch tabs on every platform and is never used by a tool.

**Rules for a tool that adds a combination**
1. **Read `event.code`** (`Digit1`, `Numpad1`), not `event.key`. On macOS Option+1 sends `key` "¡" with `code` `Digit1`, and layouts differ.
2. **Only without Ctrl, ⌘ and Shift.** AltGr is Ctrl+Alt on Windows and Linux, and types characters on many layouts. Alt+Shift switches the input language on Windows. Ctrl/⌘+digit is the browser's.
3. **Only when the tool needs the key.** Outside the link mode the page does not call `preventDefault`, so the browser's own behaviour is untouched.
4. **Call `preventDefault` on the keydown**, so that a browser shortcut on the same key does not also run, and **on the release of Alt** after a combination, because a lone Alt release can focus the browser's menu bar (Firefox on Windows and Linux).
5. **Clear a half-typed combination** when the window loses focus or the mode ends.
6. **Show it.** The bar in the link mode shows `Alt+1+2 → 12` while it is typed (5.11).

**What is tested** (`tests/bowtie/alt-digits.cross.spec.mjs`, run in three browsers with the `*.cross.spec.mjs` convention in `playwright.config.mjs`)

| Case | Chromium (Chrome, Edge) | WebKit (Safari) | Firefox |
|---|---|---|---|
| Alt+1+2 with real key presses links number 12 (`KEYS-1`) | yes | yes | yes |
| macOS Option: other characters in `key`, same `code` (`KEYS-2`) | yes | yes | yes |
| Number pad (`KEYS-3`) | yes | yes | yes |
| The page takes Alt+digit and the release of Alt in link mode (`KEYS-4`) | yes | yes | yes |
| Ctrl/⌘+digit, Ctrl+Alt+digit (AltGr), Alt+Shift+digit and Ctrl+Shift+digit are left alone (`KEYS-5`) | yes | yes | yes |
| Outside link mode nothing is taken (`KEYS-6`) | yes | yes | yes |
| Alt+arrow moves the barrier and is taken from the browser's back/forward (`KEYS-7`) | yes | yes | yes |

Edge is Chromium with another interface; the tests run in Chromium and Edge is not run separately. The operating system is simulated by the events it sends, not by the system itself.

**What the tests cannot show.** Playwright sends key events to the page; it does not press keys in the browser window, so a shortcut that the browser or the system takes **before** the page sees it is not exercised. These are reported in the vendors' shortcut lists, from memory and **not verified here**:

| Browser | Windows | macOS | Linux |
|---|---|---|---|
| Chrome, Edge | Ctrl+1–8 switch tabs; no Alt+digit known | ⌘+1–8 switch tabs; Option+digit types a character | Ctrl+1–8, and reportedly Alt+1–8 in Chrome, switch tabs |
| Firefox | Ctrl+1–9 switch tabs; a lone Alt focuses the menu bar | ⌘+1–9 switch tabs | Alt+1–9 switch tabs |
| Safari | – | ⌘+1–9 switch tabs; Option+digit types a character | – |

The page's own `preventDefault` on the keydown stops shortcuts that the browser does not reserve, and the reserved ones are few (new tab, new window and close tab) and are not digits. So no conflict is expected, but it is not proven.

**To check by hand before a release** (each browser on each operating system it exists for): select a barrier, hold Alt/Option, press 1 and 2, release. Expected: the link to number 12 toggles, and no tab switches, no menu bar gets focus, and no character such as ¡ or ™ is typed. If a combination is taken somewhere, the fallback is to type the number in a small field in the link bar; it is not built.

**CI runs on Linux only.** Running the `*.cross.spec.mjs` specs on Windows and macOS runners would exercise the real WebKit on macOS and the Windows builds of Chromium and Firefox, but still with synthetic key events, so it does not replace the check by hand.