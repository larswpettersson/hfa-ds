# Design: FETA

**Status:** prototype phase (ways of working 1.6): the tool is master until every part is in the Penpot file *FETA*; still missing there are, among other things, the content of the Results view, the dialogs and the horizontal orientation. First version built (2026-12-02), the AI panel and the middle column (2026-12-03), selection and navigation as in HTA (2026-12-07), the Events table and the drag bars (2026-12-08) in [hfa-feta](https://github.com/larswpettersson/hfa-feta). The requirements are in [kravunderlag-feta.en.md](kravunderlag-feta.en.md). The Penpot file *FETA* (the project *HFA Feta*, 2026-12-06) has a library of its own with gates, event symbols and event boxes with status fills bound to tokens (Mode/Light and Mode/Dark), the example in the vertical orientation and the application view with three columns. The link and repeat icons and the status fills are shared parts that are to move to HFA DS. Swedish version: [design-feta.md](design-feta.md).

The general rules are in the design principles ([4.3 New](design-principles.md), [4.4 Open… and Save](design-principles.md), [4.10 the title bar](design-principles.md), [4.14 undo and redo](design-principles.md), [4.15 a data file describes its own format](design-principles.md) and [5.2](design-principles.md)). This document describes what applies to FETA.

## 1. Goal

FETA (Fault and Event Tree Analysis) draws **cause-consequence diagrams** according to IEC 61508-7: a top event, the cause side as a fault tree and the consequence side with the same gates, mirrored. It is a deepening of a Bowtie when a bounded part has to be reviewable and, where needed, quantifiable (CSM RA, RARA). The model is a net, not a chain of events.

## 2. Decisions

1. **Gates:** AND and OR, plus transfer. No K-out-of-N. *Reviewed 2026-12-10: stands.*
2. **Events (IEC 61025):** a rectangle for the top event (thick border), intermediate events and consequences. A basic event has a circle, an undeveloped event a diamond, a house event a house (struck through when the condition does not hold) and a transfer a triangle, on the input side of the box. The shapes are those of a Bowtie: **causes** (leaves that are not barriers) and **consequences** that are end points have rounded corners (radius 16). The top event, the intermediate events, the **barriers** (also as leaves, decision 6) and a consequence that another one follows have square corners (2026-12-10, decision 19). *Reviewed 2026-12-10: the design stands; the causes got rounded corners as the consequences.*
3. **The consequence side:** every consequence is a gate whose inputs are the top event and further events (for example "Barrier Y fails"). The consequences are outermost, their inputs between them and the top event, like the barriers in a Bowtie. *Reviewed 2026-12-10: stands.*
4. **Orientation** is a view setting (saved in the browser, not in the file). *Vertical:* causes below the top event, consequences above. *Horizontal:* causes to the left, consequences to the right, as in Bowtie. The symbols are rotated; the text is always horizontal. *Reviewed 2026-12-10: stands, but the drawing is to be more compact:* see the requirement FETA-LAYOUT-1 below.
   - **FETA-LAYOUT-1, compact drawing (SMART):** At 100 % zoom the empty distance between two adjacent event boxes on the same level is at most 16 px, and the distance between two levels at most 64 px (what the gate and the wires need). An analysis then takes at most 80 % of the area it took with the spacing of 2026-12-08 (192 px between the boxes and 160 px between the levels vertically, 104 and 280 px horizontally, a 48 px margin), with no boxes, symbols or wires overlapping. The requirement applies to both orientations, is verified by an automatic test on the example, and is to be met before the design phase starts (ways of working 1.6). Met since 2026-12-10 (for the earlier example 784 × 680 instead of 840 × 808 px, and 1,160 × 400 instead of 1,384 × 480 px).
5. **Corners:** id at the upper left, the link to a barrier at the lower left (a chain and a status letter, on barriers only, decision 6), a repeated event at the lower right (arrows and the number). In rounded boxes the corners move in from the curve (the id at least 12 px from the edge). *Reviewed 2026-12-10: stands; the id on the consequences was too close to the edge and has been moved.*
6. **Barriers and status: a recommended structure, not requirements** (2026-12-10, after the review that day). The rules for the structure guide the user but do not lock them in:
   - **A barrier is a marking**, `barrier: {ref?, status}`, on a leaf or an intermediate event, never on the top event or a consequence. A leaf that is a barrier is a barrier **not developed yet**; C develops it into an intermediate event whose inputs are the ways it fails (decision 19). Both are allowed.
   - **The shape follows the role, as in a Bowtie:** causes and consequences (the end points) have rounded corners; barriers have square corners and the status fill, both as leaves and developed. A barrier that is a leaf keeps its IEC symbol under the box, so that it shows it is not developed.
   - **Recommended structure:** a preventive barrier sits on the path from the cause to the top event (*"X not stopped"* = X AND the barrier fails; under an AND gate it is just one more input), a reactive barrier in the consequence's AND, and every barrier is developed into the ways it fails. Preventive and reactive barriers are drawn the same way.
   - **Hints instead of errors:** where the analysis departs from the recommended structure, the Results view shows a hint (*Hints*, decision 19). Errors are given only for what cannot be computed or contradicts itself (a barrier on the top event or a consequence, an unknown status, an `after` that is missing or makes a loop).
   - **Link and status:** `ref` is the id in the barrier library and may be left out until the barrier is linked. The status colour (`background.success`, `background.warning`, `background.error`; unknown = `background.sunken` with a dashed border) and the letter I/P/N/? in the corner are shown on every barrier, so that the colour is never the only cue; without a link the letter is shown without the chain.
   - The link and the status are edited in the Barriers table (18) or by right-clicking the event (decision 19).
7. **Links** point from a barrier (an intermediate event) to the barrier in the library (`barrier.ref`), not to a diagram. A click on the link shows the occurrences; if there is only one other, the tool jumps there. A right click gives *Show links*. *Reviewed 2026-12-10: on hold.* The function is in the prototype but is not developed further until hfa-hub exists, since it is unclear how the links are to work between the tools. It stays in the prototype for evaluation and testing.
8. **Repeated events** are the same event (the same id in `events`). A text change applies to all and gives a warning. The calculation does not count them as independent. *Reviewed 2026-12-10: the description stands, but further work in the application is on hold. The function stays in the prototype for evaluation and testing.*
   - **How a repeated event is added:** right-click the gate where the event is to go in again and choose *Add existing input…* and the event. The new occurrence points to the same id; no copy is made.
   - **How it behaves:** all occurrences show the same text, kind and probability, and have the arrows and the number at the lower right. A change on one occurrence (in the diagram or in the Events table, where the event is one row) applies to all, and a text change gives a warning with the number. Deleting an occurrence removes only that one, and the last one removes the event. In the calculation the event is one and the same variable: the cut sets are minimised over it, and the probability is calculated exactly by Shannon expansion (up to 16 repeated events; beyond that no probability is shown).
9. **Quantification** is optional. With a probability on every basic and undeveloped event, exact probabilities are shown (Shannon expansion over the repeated events); otherwise the analysis is qualitative. The minimal cut sets of the top event are always shown. *Reviewed 2026-12-10: stands but is to be verified and reviewed* (section 4).
10. **File format:** its own JSON (`format: "hfa-feta"`, version 2) with `$comment` first (4.15). *Reviewed 2026-12-10: stands.* Version 2 (2026-12-10) has `barrier: {ref?, status}` on the intermediate events and on the events in `events` (a barrier not developed yet), and `after` on a consequence that follows another one (decision 19). The changes that day only add and relax, so the version stays 2 (it was not released). A version 1 file opens unchanged, with its barriers on the events.
11. **Layout as in STPA and HTA:** three columns under the title bar. The diagram on the left, the views **▾ Events**, **▾ Barriers** and **▾ Results** in the middle (they close with ▾ and the choice is remembered, 4.12) and the AI panel on the right, with drag bars between the columns (17). *Reviewed 2026-12-10: being tried.*
   - **Note, hiding columns (proposal, not built yet):** a way to hide columns may be needed to give the diagram the full width, as the panels in VS Code. Proposal with the same shortcuts as there: **Ctrl/⌘+B** shows and hides the middle column (as the *Primary Side Bar*), **Ctrl/⌘+Alt+B** (⌘+⌥+B) the AI panel (as the *Secondary Side Bar*; *A* already works) and **Ctrl/⌘+K Z** the diagram only (as *Zen Mode*), where Esc Esc goes back. The choice is remembered in the browser. Ctrl+B opens the bookmarks in Firefox and must be caught by the page. If built, it applies to all tools (4.12).
12. **The AI panel** is the shared panel (`ai-assist.js`) with the title *FETA analysis* and its configuration in `scripts/feta-ai.js`. Every question carries the analysis, the minimal cut sets and the probabilities, and the selected event as the scope. The system prompt supports the phrasing "Barrier X fails" and says that the AI never invents probabilities, and proposes them only with a stated source (for example RARA). Proposals are a patch (`remove`, `events`, `set`, `add`, `consequences`) or a complete analysis, and are applied through the same check as an opened file, as one undoable step. A barrier is set with `set` on an intermediate event or in `events` on a leaf (decision 6), and a follow-on consequence with `after`. The system prompt describes the **recommended structure, as guidance and not rules** (2026-12-10): the AI follows it when it builds an analysis from scratch (preventive barriers as *"X not stopped"* = the cause AND the barrier fails, each consequence an AND of the top event and the reactive barriers, every barrier developed), suggests it for the user's own analysis without forcing it, and asks before developing a barrier. The tool's hints (decision 19) go with the context. *Reviewed 2026-12-10: kept as it is.*
13. **New and Open…** ask as in the other tools (*Cancel*, *Don't save*, *Save*), and New clears the AI conversation. *Reviewed 2026-12-10: stands.*
14. **Selection and navigation as in HTA** (design principles 5.3 and 5.11, 2026-12-07): the indication (mouse or arrows) has `shadow.hovered`, the selection `shadow.selected`, neither in the brand colour. A click or Ctrl/⌘+Enter selects, Enter or F2 edits the text, and the mouse never starts editing (no double-click). Enter confirms and selects, Esc cancels and leaves only the indication. While its text is edited the event has no shadow. The gate and the symbol belong to the event: they get the same indication and selection (the shadow and the halo, as the arrows in STPA), and a click or hover on them applies to the event. In the Penpot file FETA the gates, symbols and event boxes are variants with `State` = Unselected, Hovered and Selected, as Task, Card and Barrier in HFA DS.
15. **The middle column fills the height:** Events takes the height it needs, Results fills the rest and scrolls inside, so long lists of cut sets never run outside the panel.
16. **The Events table replaces the Event form** (2026-12-08, drawn in Penpot first), as the TTA table in HTA and the structure tables in STPA. One row per cause (leaf) in `events`, in id order, with the columns Id, Text, Kind, Probability and Barrier. Barrier (2026-12-11) makes a cause a barrier not developed yet: Enter, choose the status with the arrows, Enter; *no* makes it a cause again. This works with the keyboard as the tables in STPA (5.9), without the right-click menu. The link to the barrier library is set in the Barriers table (18). A repeated event is one row. For a house event Probability shows whether the condition holds (*yes (on)* or *no (off)*). All probabilities are thus seen at once, and empty cells show what is missing for a quantitative analysis.
    - **The gate events** (the top event, the intermediate events and the consequences) and the transfers are not rows in Events; the intermediate events are rows in Barriers (18). Text is also edited in the diagram (Enter or F2), the gate is switched with O, and an existing event or a transfer is added as an input with a right click, *Add existing input…*.
    - **The table follows 5.9:** the selection is shared with the diagram, and the table is one Tab stop. The arrows move between the cells, and ↑/↓ to another row selects that event in the diagram (its first occurrence) while focus stays in the table. Enter or F2 edits the cell, and so does starting to type. Enter saves, Esc cancels and Tab saves and moves on. Esc with no edit in progress goes back to the diagram with the indication on the selected event. Every saved cell is one undo step.
    - **The selected row** has `background.info` in all cells, as TTA Row. The id cannot be edited.
17. **Drag bars between the columns** (4.11): one between the diagram and the middle column and one between the middle column and the AI panel. The field is 16 px with a 4 px rounded bar in `background.info`. Drag with the mouse, or give the bar focus and press ←/→ (40 px per press). The bars have `role="separator"`, and the widths are remembered in the browser. The bar at the AI panel is the shared panel's own (`ai-resize`), with the 4.11 look in FETA; the shared code is not changed. The default widths: the middle column 452 px, the AI panel 440 px.
18. **The Barriers table** (2026-12-10), the view **▾ Barriers** between Events and Results: one row per event marked as a barrier (decision 6), leaf or intermediate event, in id order, with the columns Id, Text, Side (*preventive* on the cause side, *reactive* on the consequence side; it follows from where the barrier is and cannot be edited), Form (*basic event* for a barrier not developed yet, *developed* for an intermediate event), Barrier (the id in the barrier library; empty until it is linked) and Status. It works as the Events table (16): the selection is shared with the diagram, one Tab stop, Enter/F2 or typing edits, and every saved cell can be undone. Emptying Barrier removes the link but not the marking. Events and Barriers take the height they need, at most 40 % of the column each, and Results the rest.
19. **Building outward** (2026-12-10), so that the tree can be built by hand, for example in a workshop. The same basic interaction as in HTA, Bowtie and STPA (design principles 5.10 and 5.11): the commands are Compact Buttons in the Diagram view's header row with the key as an underlined letter, they work on the selected event, the new event is selected and its text is edited at once (empty, so that the id shows), Enter confirms and everything is one undo step. The letter keys are off while typing.
   - **Outward, beside and inward instead of *Above/Below*.** The causes are below the top event and the consequences above (Vertical), or left and right (Horizontal), so *above* and *below* would mean different things on the two sides. Everything is built **outward** from the top event; only G goes inward.
   - **Add <u>C</u>ause (C):** a cause as an input of the selected event, outward. A leaf is then **developed** into an intermediate event with the same text and barrier marking and an OR gate ("any one cause is enough"). A repeated leaf is not developed (the status line says why).
   - **Add <u>S</u>ibling (S):** an event of the same sort beside the selected one, as in HTA: a barrier gives a barrier, a cause a cause of the same kind, a consequence a consequence with the same `after`.
   - **Add <u>G</u>ate Event (G):** a layer inward, between the selected events and their parent, with an OR gate. With several selected siblings (Shift+click or Shift+Ctrl/⌘+Enter, 5.4) they are gathered under the new layer.
   - **Add Preventive <u>B</u>arrier (B):** a barrier (a leaf marked as a barrier, status *unknown*) on the path from the selected cause toward the top event, as a barrier on a cause's path in Bowtie. Under an AND gate it becomes one more input next to the cause; under an OR gate the cause X is replaced by *"X not stopped"* = X AND the barrier fails. B again puts the barrier in the same AND. On the top event the barrier is common to every cause: an OR top event gets its inputs moved to *"Causes"*, and the top event becomes the AND of *"Causes"* and the barrier. With several selected siblings the barrier applies to them all.
   - **Add <u>R</u>eactive Barrier (R):** a barrier as an input of the selected consequence's AND (or as B, inside the consequence's tree).
   - **Add Conse<u>q</u>uence (Q):** a consequence after the top event, or after the selected consequence (a **follow-on consequence**, escalation, `after` in the file). A consequence that another one follows is drawn square, and the following one is drawn outside it with a wire to its outer side.
   - **AND/<u>O</u>R (O)** switches the gate of the selected event, or of its parent when the selected one is a leaf. **Delete** deletes the selected events.
   - **The gate and the type follow from the command:** causes are combined by OR, barriers by AND, and the status line says which gate was chosen and that O switches it.
   - **A button is inactive** when the command cannot be used, and its tooltip says why: B on the consequence side, R on the cause side, G on the top event or a consequence, and G and B for selected events that do not have the same parent.
   - **Changing the type and properties on the event:** the text with Enter or F2; the kind and the barrier (with its status) in the Events table (16), and the link and status in the Barriers table (18), with the same keys as in STPA. **The right-click menu is a trial** (2026-12-11): the gate, the kind, *Mark as barrier* / *Not a barrier* and the status with a right click, which Shift+F10 or the Menu key also opens on Windows and Linux. No other tool has a right-click menu, and on a Mac no key opens it, so the menu is being evaluated and may be removed; the tables are the way that holds in every tool. STPA has the same question (switching between control action and actuator, feedback and sensor), and a shared shortcut for all the tools is a separate decision.
   - **Hints** in the Results view, in a neutral colour and only when there is something to say; a click selects the event: a barrier not developed, a developed barrier not linked to the library, a barrier directly under an OR gate with several inputs, and a consequence with no reactive barrier.
   - **Workshop example with keys only:** type the top event, Enter; C "Pump fails", Enter; S "Valve fails", Enter; select "Pump fails", B "Standby pump fails", Enter (gives *Pump fails not stopped*); Q "Flooding", Enter; R "Drainage fails", Enter; select "Flooding", Q "Equipment damage", Enter.
   - **Penpot:** the command row is drawn in the board *FETA Application* in the FETA file, with instances of *Compact Button* with *Key* from HFA DS, as Bowtie, HTA and STPA have their rows in their own tool files.

## 3. Requirements in Gherkin

Every scenario has a test in `tests/feta/` with the id first in its name. Scenarios tagged `@later` are skipped. The ids are the same as in the Swedish version, which the test `tests/shared/scenario-ids.spec.mjs` reads.

### FETA-GATE: gates

```gherkin
Feature: Gates
  @FETA-GATE-1
  Scenario: AND and OR are switched
    Given the top event is selected and has an OR gate
    When the user presses O
    Then the gate is AND
    And Ctrl/⌘+Z makes it OR again

  @FETA-GATE-2
  Scenario: A cause is added under the selected event
    Given an intermediate event is selected
    When the user presses C
    Then a new basic event is an input of the intermediate event
    And its text is edited at once
```

### FETA-SYM: symbols

```gherkin
Feature: Symbols according to IEC 61025
  @FETA-SYM-1
  Scenario: Each kind of event has its symbol
    Given the example is open
    Then basic events have a circle, undeveloped ones a diamond and house events a house
    And the gates have the title "AND gate" or "OR gate"
```

### FETA-ORIENT: orientation

```gherkin
Feature: Orientation
  @FETA-ORIENT-1
  Scenario: Horizontal, as in Bowtie
    When the user chooses Horizontal
    Then the causes are to the left of the top event and the consequences to the right
    And the symbols are rotated 90 degrees and the text is horizontal

  @FETA-ORIENT-2
  Scenario: The orientation is not part of the analysis
    Given the user has chosen Horizontal
    When the analysis is saved
    Then the file says nothing about orientation
    And the analysis has no unsaved changes because of the choice
    And the choice remains when the page is reloaded
```

### FETA-CORNER: corners and status

```gherkin
Feature: Corners and status
  @FETA-CORNER-1
  Scenario: Id, link and repetition
    Given a linked barrier and a cause that occurs twice
    Then the id is at the upper left and the link at the lower left of the barrier
    And "2" is at the lower right of the cause

  @FETA-CORNER-2
  Scenario: Status colour and letter
    Given a barrier linked with the status partly
    Then the box has the fill background.warning and the link shows P
    And a cause has no status fill

  @FETA-CORNER-3
  Scenario: Rounded corners on causes and consequences, square on barriers
    Then the consequences and the causes (basic, undeveloped and house events that are not barriers) have rounded corners
    And the top event and the barriers have square corners
    And the id of a consequence is at least 12 px from the edge

  @FETA-CORNER-4
  Scenario: Preventive and reactive barriers are drawn the same way, and causes are never barriers
    Given the example with the preventive barrier G1 and the reactive G2
    Then G1 and G2 have the same border, corners and link corner
    And no cause has a status fill or a link
```

### FETA-LAYOUT: drawing

```gherkin
Feature: Compact drawing
  @FETA-LAYOUT-1
  Scenario: The example is drawn compactly in both orientations
    Given the example is open
    Then the distance between two boxes on the same level is at most 16 px
    And the distance between two levels is at most 64 px
    And the area of the diagram is at most 80 % of the area with the spacing of 2026-12-08, vertical and horizontal
```

### FETA-LINK: links

```gherkin
Feature: Links to the barrier
  @FETA-LINK-1
  Scenario: One other occurrence gives a direct jump
    Given the same barrier in the library is linked from two intermediate events
    When the user clicks the link on one of them
    Then the other is selected

  @FETA-LINK-2
  Scenario: A right click shows the links
    When the user right-clicks a linked barrier
    Then the menu has "Show links"
```

### FETA-REPEAT: repeated events

```gherkin
Feature: Repeated events
  @FETA-REPEAT-1
  Scenario: A text change applies to every occurrence
    Given an event occurs twice
    When the user changes the text of one of them
    Then both show the new text
    And a warning says that the change applies to two occurrences
```

### FETA-CALC: calculation

```gherkin
Feature: Qualitative and quantitative analysis
  @FETA-CALC-1
  Scenario: Repeated events are not counted as independent
    Given the example, where E5 (Power loss) is both under G1 and under G2
    Then C1 has the probability 0.01 × (0.05 + 0.95 × 0.1 × 0.001), not the product of the sides' probabilities
    And the minimal cut sets of the top event are {E1, E2} and {E1, E5}

  @FETA-CALC-2
  Scenario: Without probabilities the analysis is qualitative
    Given a basic event has no probability
    Then the analysis panel says "Qualitative" and names the event

  @FETA-CALC-3
  Scenario: The house event is a switch
    When the house event under an AND gate is set to "no (off)"
    Then that branch cannot occur and disappears from the cut sets
```

### FETA-FILE: the file

```gherkin
Feature: The analysis file
  @FETA-FILE-1
  Scenario: Save writes the format note first
    When the user chooses Save
    Then the file starts with $comment, which is the tool's formatNote
    And the file opens again without changes

  @FETA-FILE-2
  Scenario: A broken file is not opened
    When the user opens a file where an input points to an event that does not exist
    Then a message says what is wrong
    And the analysis that was open remains

  @FETA-FILE-3
  Scenario: A barrier on a leaf opens
    When the user opens a version 2 file where an event in events has barrier with only a status
    Then the file opens and the event is drawn as a barrier
    When the file has version 1 instead, with a barrier with ref on the event
    Then it opens as version 2 with the barrier kept

  @FETA-FILE-4
  Scenario: What does not fit together is not opened
    When the user opens a file with barrier on the top event, with after pointing to a consequence that does not exist, or with after making a loop
    Then the file is not opened, the message says why and the analysis that was open stays
```

### FETA-NAV: the keyboard

```gherkin
Feature: Navigation
  @FETA-NAV-1
  Scenario: The arrows follow the screen, Ctrl/⌘+Enter selects, Enter edits
    Given the top event is indicated
    When the user presses the down arrow
    Then the event nearest below the top event is indicated but not selected
    And Space selects nothing
    When the user presses Ctrl/⌘+Enter and then Enter
    Then it is selected and its text is edited, without a shadow

  @FETA-NAV-2
  Scenario: Enter confirms and selects, Esc cancels and leaves the indication
    Given an intermediate event is selected
    When the user presses F2, types a new text and presses Enter
    Then the text is stored and the event is selected
    When the user presses Enter, types and presses Esc
    Then the text is unchanged and the event is indicated but not selected

  @FETA-NAV-3
  Scenario: The mouse indicates and selects but never edits
    When the user moves the mouse over an event
    Then it has the shadow shadow.hovered but is not selected
    When the user double-clicks it
    Then it is selected with the shadow shadow.selected and no text is edited
    When the mouse leaves the events and the user presses the left arrow
    Then the indication continues from the event the mouse was last over
    When the question field of the AI panel has focus and the user clicks an event and presses Enter
    Then the event's text is edited and no question is sent

  @FETA-NAV-4
  Scenario: The gate and the symbol share the event's indication and selection
    When the user moves the mouse over the gate of an intermediate event
    Then the event and its gate have the shadow shadow.hovered
    When the user clicks the symbol of a basic event
    Then the event and its symbol have the selection halo
```

### FETA-UNDO: undo

```gherkin
Feature: Undo and redo
  @FETA-UNDO-1
  Scenario: A deletion is undone
    Given an intermediate event is selected
    When the user presses Delete and then Ctrl/⌘+Z
    Then the intermediate event and its inputs are back
    And Ctrl/⌘+Shift+Z deletes it again
```

### FETA-AI: the AI panel

```gherkin
Feature: The AI panel
  @FETA-AI-1
  Scenario: The analysis, the results and the selection go with the question
    Given the AI panel "FETA analysis" is open and E2 is selected
    When the user asks a question
    Then the question carries the analysis, the minimal cut sets and the probabilities
    And the scope is "E2 Barrier X fails"

  @FETA-AI-2
  Scenario: A patch from the answer is applied as one step
    Given the answer has a patch that adds E9 under G1 and removes E4
    When the user chooses Apply to diagram
    Then the analysis has E9 under G1 and no E4
    And Ctrl/⌘+Z undoes the whole patch

  @FETA-AI-3
  Scenario: A patch that breaks the model is not applied
    Given the answer has a patch that points to an event that does not exist
    When the user chooses Apply to diagram
    Then the analysis is unchanged
```

### FETA-VIEW: the middle column

```gherkin
Feature: The middle column
  @FETA-VIEW-1
  Scenario: Events and Results lie between the diagram and the AI panel and close with ▾
    Then Events and Results are to the right of the diagram and to the left of the AI panel
    When the user clicks ▾ Results
    Then Results shows only its heading
    And the choice remains when the page is reloaded

  @FETA-VIEW-2
  Scenario: Results fills the middle column and scrolls inside it
    Given the analysis has many minimal cut sets
    Then Events ends above Results and Results ends at the bottom of the column
    And the list scrolls inside Results
    When the user collapses ▾ Events
    Then Results grows taller
```

### FETA-TABLE: the Events table

```gherkin
Feature: The Events table
  @FETA-TABLE-1
  Scenario: One row per cause
    Given the example is open
    Then the Events table has the rows E1 to E5 in that order and the columns Id, Text, Kind and Probability
    And E5, which occurs twice, is one row
    And TE, G1, G2, C1 and C2 are not rows

  @FETA-TABLE-2
  Scenario: The selection is shared with the diagram
    When the user selects E2 in the diagram
    Then the row E2 is selected in the table
    When the user clicks the row E4
    Then E4 is selected in the diagram

  @FETA-TABLE-3
  Scenario: The arrows move between the cells and select the row
    Given the Text cell of the row E1 is active
    When the user presses the down arrow
    Then E2 is selected in the diagram and focus stays in the table
    When the user presses the right arrow
    Then the Kind cell of the row E2 is active

  @FETA-TABLE-4
  Scenario: Enter edits the cell, Enter saves and Esc cancels
    Given the Probability cell of the row E1 is active
    When the user presses Enter, types 0.02 and presses Enter
    Then E1 has the probability 0.02 and Ctrl/⌘+Z makes it 0.01 again
    When the user starts typing 0.5 and presses Esc
    Then E1 has the probability 0.01

  @FETA-TABLE-5
  Scenario: An invalid probability is not saved
    When the user types 2 in the Probability cell and presses Enter
    Then a message says that the probability must be between 0 and 1
    And the probability is unchanged

  @FETA-TABLE-6
  Scenario: Esc with no edit goes back to the diagram
    Given the row E4 is selected and the table has focus
    When the user presses Esc
    Then the diagram has focus and E4 is indicated

  @FETA-TABLE-7
  Scenario: An existing event is added as an input with a right click
    When the user right-clicks G1 and chooses Add existing input… and E4
    Then G1 has E4 as an input and E4 occurs twice
```

### FETA-TABLE-8: a barrier in the Events table

```gherkin
Feature: A barrier in the Events table
  @FETA-TABLE-8
  Scenario: A cause becomes a barrier with the keyboard only
    Given the active cell is Kind on the row E1
    When the user presses → twice, Enter, chooses partly implemented and presses Enter
    Then E1 is a barrier with the status partly, is drawn as a barrier and has a row in the Barriers table
    When the user chooses no in the same cell
    Then E1 is a cause again, and Ctrl/⌘+Z makes it a barrier again
```

### FETA-BARRIER: the Barriers table

```gherkin
Feature: The Barriers table
  @FETA-BARRIER-1
  Scenario: One row per barrier, with its side and form
    Given the example is open
    Then the Barriers table has the rows G1 (preventive, developed) and G2 (reactive)
    When the user selects G2 in the diagram
    Then the row G2 is selected, and a click on the row G1 selects G1 in the diagram
    When the user marks the cause E1 as a barrier with a right click
    Then the row E1 is there with the form basic event and the status unknown

  @FETA-BARRIER-2
  Scenario: The link and the status are edited in the table
    When the user sets the Status of G1 to implemented
    Then G1 is filled with background.success
    When the user empties the Barrier of G2
    Then G2 has no link but is still a barrier with its status, and Ctrl/⌘+Z brings the link back
```

### FETA-DRAG: the drag bars

```gherkin
Feature: Drag bars between the columns
  @FETA-DRAG-1
  Scenario: The drag bar between the diagram and the middle column
    When the user drags the bar between the diagram and the middle column 100 px to the left
    Then the middle column is 100 px wider
    And the width remains when the page is reloaded

  @FETA-DRAG-2
  Scenario: The drag bars with the keyboard
    Given the bar between the diagram and the middle column has focus
    When the user presses the left arrow
    Then the middle column is 40 px wider
    And the bar has the role separator

  @FETA-DRAG-3
  Scenario: The drag bar at the AI panel is seen between the columns
    Then the bar at the AI panel lies between the middle column and the AI panel and is 16 px wide
    When it has focus and the user presses the left arrow
    Then the AI panel is 40 px wider
```

### FETA-ADD: building outward

**The commands in the Diagram view's header row work on the selected event and build outward from the top event (decision 19). The new event is selected and its text is edited at once; everything is one undo step.**

```gherkin
Feature: Building outward
  Background:
    Given the example is open: TE = AND(E1, E3, G1), G1 = OR(E2, E5), C1 = AND(TE, G2), G2 = OR(E5, E4), and C2

  @FETA-ADD-1
  Scenario: The header row has the commands with an underlined key
    Then the header row shows Add Cause, Add Sibling, Add Gate Event, Add Preventive Barrier, Add Reactive Barrier, Add Consequence and AND/OR
    And the keys C, S, G, B, R, Q and O are underlined and given in aria-keyshortcuts

  @FETA-ADD-2
  Scenario: C adds a cause outward
    Given the top event is selected
    When the user presses C
    Then a new cause is an input of the top event, is selected and has an empty text field with the focus
    When the user types "Pump fails" and presses Enter
    Then the cause is "Pump fails" and is selected

  @FETA-ADD-3
  Scenario: The buttons and the keys do the same
    Given G1 is selected
    When the user clicks Add Cause and then presses C
    Then G1 has two new inputs

  @FETA-ADD-4
  Scenario: A list is typed with the keyboard
    Given the top event is selected
    When the user presses C, types "Pump fails", Enter, S, "Valve fails", Enter, S, "Pipe breaks", Enter
    Then the top event has the three new causes in that order

  @FETA-ADD-5
  Scenario: C on a leaf develops it
    Given E1 is selected
    When the user presses C
    Then E1 is replaced by the intermediate event G3 with the same text and an OR gate, with the new cause as its input
    And Ctrl/⌘+Z removes both the text and the addition, one step each
    When E5, which occurs twice, is selected
    Then Add Cause is inactive and C says why

  @FETA-ADD-6
  Scenario: G adds a layer inward
    Given E2 under G1 is selected
    When the user presses G
    Then G1 has the new intermediate event G3 with E2 as its input
    When E2 and E5 are selected with Shift+click and the user presses G
    Then G1 has only G3, with E2 and E5 as its inputs
    And G is inactive for selected events with different parents

  @FETA-ADD-7
  Scenario: B puts a preventive barrier on the path
    Given E1 under the AND of the top event is selected
    When the user presses B
    Then the barrier is an input of the top event right after E1, marked as a barrier with the status unknown
    When E2 under the OR of G1 is selected and the user presses B
    Then E2 is replaced by "Detector fails not stopped" = AND(E2, the barrier)
    When E2 is selected again and the user presses B
    Then the new barrier goes in the same AND

  @FETA-ADD-8
  Scenario: B on the top event gives a barrier for every cause
    Given the top event has an OR gate and is selected
    When the user presses B
    Then the top event is the AND of "Causes" (an OR over the earlier inputs) and the barrier

  @FETA-ADD-9
  Scenario: R adds a reactive barrier, and B and R each work on their own side
    Given C2 is selected
    Then Add Preventive Barrier is inactive
    When the user presses R and types "Alarm fails"
    Then C2 has the barrier as an input
    When the top event is selected
    Then Add Reactive Barrier is inactive and R says why

  @FETA-ADD-10
  Scenario: Q on a consequence gives a follow-on consequence
    Given C1 is selected
    When the user presses Q and types "Equipment damage"
    Then C3 has after C1, lies outside C1 and has rounded corners, while C1 is drawn square
    And the probability of C3 is that of C1
    When the top event is selected and the user presses Q
    Then the new consequence follows the top event

  @FETA-ADD-11
  Scenario: The letter keys are off while typing
    Given the text of G1 is being edited
    When the user types "cbrqsgo" and presses Enter
    Then G1 is "cbrqsgo" and nothing has been added
```

### FETA-HINT: hints

**The Results view shows hints where the analysis departs from the recommended structure (decisions 6 and 19). They are advice, not errors, and a click selects the event.**

```gherkin
Feature: Hints
  @FETA-HINT-1
  Scenario: A consequence with no reactive barrier
    Given the example is open
    Then Results shows "C2 follows the top event with no reactive barrier"
    When the user clicks the hint
    Then C2 is selected

  @FETA-HINT-2
  Scenario: A barrier not developed
    When the user adds a reactive barrier to C2
    Then Results shows that the barrier is not developed, and the hint about C2 is gone

  @FETA-HINT-3
  Scenario: A barrier alone under an OR gate
    When the user marks E2 under the OR of G1 as a barrier
    Then Results shows that E2 is an input of the OR gate of G1 and that O switches

  @FETA-HINT-4
  Scenario: A developed barrier without a link
    When the link on G1 is removed
    Then Results shows that G1 is not linked to the barrier library
```

### FETA-PROP: changing the event

```gherkin
Feature: Type and properties on the event
  @FETA-PROP-1
  Scenario: A right click changes the kind, the gate, the barrier marking and the status
    When the user right-clicks E4 and chooses Condition (house)
    Then E4 is a house event that holds
    When the user right-clicks E4 and chooses AND under Gate of G2
    Then G2 has an AND gate
    When the user marks E1 as a barrier and chooses Status: partly implemented
    Then E1 has the status partly, the status fill and square corners
    When E1 is selected and the user presses Shift+F10
    Then the same menu opens with the focus, and Not a barrier removes the marking
```

### Later

```gherkin
Feature: Later
  @FETA-LATER-1 @later
  Scenario: Export to Open-PSA MEF and Mermaid

  @FETA-LATER-3 @later
  Scenario: The barrier library and HFA Hub: links in both directions, STPA UCAs as events, RARA probabilities from HTA
```

## 4. Open questions

- Vertical orientation: causes below the top event (the classic fault tree) and consequences above. Should the consequences instead be below and the causes above (time running downwards)?
- The unit of the probabilities (per demand or per year) is not stated in the file yet.
- **Verification of the calculation (decision 9):** compare the cut sets and probabilities with an independent tool (for example SCRAM or XFTA via Open-PSA MEF) on a set of test cases with repeated events, house events and transfers, and have a person who knows fault tree analysis review the method.
