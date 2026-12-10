# Design: FETA

**Status:** prototype phase (ways of working 1.6): the tool is master until every part is in the Penpot file *FETA*; still missing there are, among other things, the content of the Results view, the dialogs and the horizontal orientation. First version built (2026-12-02), the AI panel and the middle column (2026-12-03), selection and navigation as in HTA (2026-12-07), the Events table and the drag bars (2026-12-08) in [hfa-feta](https://github.com/larswpettersson/hfa-feta). The requirements are in [kravunderlag-feta.en.md](kravunderlag-feta.en.md). The Penpot file *FETA* (the project *HFA Feta*, 2026-12-06) has a library of its own with gates, event symbols and event boxes with status fills bound to tokens (Mode/Light and Mode/Dark), the example in the vertical orientation and the application view with three columns. The link and repeat icons and the status fills are shared parts that are to move to HFA DS. Swedish version: [design-feta.md](design-feta.md).

The general rules are in the design principles ([4.3 New](design-principles.md), [4.4 Open… and Save](design-principles.md), [4.10 the title bar](design-principles.md), [4.14 undo and redo](design-principles.md), [4.15 a data file describes its own format](design-principles.md) and [5.2](design-principles.md)). This document describes what applies to FETA.

## 1. Goal

FETA (Fault and Event Tree Analysis) draws **cause-consequence diagrams** according to IEC 61508-7: a top event, the cause side as a fault tree and the consequence side with the same gates, mirrored. It is a deepening of a Bowtie when a bounded part has to be reviewable and, where needed, quantifiable (CSM RA, RARA). The model is a net, not a chain of events.

## 2. Decisions

1. **Gates:** AND and OR, plus transfer. No K-out-of-N. *Reviewed 2026-12-10: stands.*
2. **Events (IEC 61025):** a rectangle for the top event (thick border), intermediate events and consequences. A basic event has a circle, an undeveloped event a diamond, a house event a house (struck through when the condition does not hold) and a transfer a triangle, on the input side of the box. The shapes are those of a Bowtie: **causes** (the leaves: basic, undeveloped and house events) and **consequences** have rounded corners (radius 16). The top event and the **failing barriers** (the intermediate events, decision 6) have square corners. *Reviewed 2026-12-10: the design stands; the causes got rounded corners as the consequences.*
3. **The consequence side:** every consequence is a gate whose inputs are the top event and further events (for example "Barrier Y fails"). The consequences are outermost, their inputs between them and the top event, like the barriers in a Bowtie. *Reviewed 2026-12-10: stands.*
4. **Orientation** is a view setting (saved in the browser, not in the file). *Vertical:* causes below the top event, consequences above. *Horizontal:* causes to the left, consequences to the right, as in Bowtie. The symbols are rotated; the text is always horizontal. *Reviewed 2026-12-10: stands, but the drawing is to be more compact:* see the requirement FETA-LAYOUT-1 below.
   - **FETA-LAYOUT-1, compact drawing (SMART):** At 100 % zoom the empty distance between two adjacent event boxes on the same level is at most 16 px, and the distance between two levels at most 64 px (what the gate and the wires need). An analysis then takes at most 80 % of the area it took with the spacing of 2026-12-08 (192 px between the boxes and 160 px between the levels vertically, 104 and 280 px horizontally, a 48 px margin), with no boxes, symbols or wires overlapping. The requirement applies to both orientations, is verified by an automatic test on the example, and is to be met before the design phase starts (ways of working 1.6). Met since 2026-12-10 (for the earlier example 784 × 680 instead of 840 × 808 px, and 1,160 × 400 instead of 1,384 × 480 px).
5. **Corners:** id at the upper left, the link to a barrier at the lower left (a chain and a status letter, on barriers only, decision 6), a repeated event at the lower right (arrows and the number). In rounded boxes the corners move in from the curve (the id at least 12 px from the edge). *Reviewed 2026-12-10: stands; the id on the consequences was too close to the edge and has been moved.*
6. **Barriers and status, shapes as in a Bowtie** (2026-12-10). A barrier cannot be a leaf:
   - **Leaves** (basic, undeveloped and house events) are always **causes** and have rounded corners, as the consequences.
   - **A failing barrier** is always an **intermediate event** ("Barrier X fails") whose inputs are the ways it fails, with square corners. On the cause side it is a **preventive** barrier (in the example G1, under an AND gate together with the cause it is to stop); between the top event and a consequence it is a **reactive** barrier (G2). Preventive and reactive barriers are drawn the same way.
   - **The link and the status** belong to the barrier, that is the intermediate event (`barrier: {ref, status}`), never to a leaf, the top event or a consequence. A linked barrier is filled with the status colour (`background.success`, `background.warning`, `background.error`; unknown = `background.sunken` with a dashed border), and the letter I/P/N/? in the link corner means the colour is never the only cue. An intermediate event without a link is a barrier not yet connected to the library.
   - The link and the status are edited in the Barriers table (18).
7. **Links** point from a barrier (an intermediate event) to the barrier in the library (`barrier.ref`), not to a diagram. A click on the link shows the occurrences; if there is only one other, the tool jumps there. A right click gives *Show links*. *Reviewed 2026-12-10: on hold.* The function is in the prototype but is not developed further until hfa-hub exists, since it is unclear how the links are to work between the tools. It stays in the prototype for evaluation and testing.
8. **Repeated events** are the same event (the same id in `events`). A text change applies to all and gives a warning. The calculation does not count them as independent. *Reviewed 2026-12-10: the description stands, but further work in the application is on hold. The function stays in the prototype for evaluation and testing.*
   - **How a repeated event is added:** right-click the gate where the event is to go in again and choose *Add existing input…* and the event. The new occurrence points to the same id; no copy is made.
   - **How it behaves:** all occurrences show the same text, kind and probability, and have the arrows and the number at the lower right. A change on one occurrence (in the diagram or in the Events table, where the event is one row) applies to all, and a text change gives a warning with the number. Deleting an occurrence removes only that one, and the last one removes the event. In the calculation the event is one and the same variable: the cut sets are minimised over it, and the probability is calculated exactly by Shannon expansion (up to 16 repeated events; beyond that no probability is shown).
9. **Quantification** is optional. With a probability on every basic and undeveloped event, exact probabilities are shown (Shannon expansion over the repeated events); otherwise the analysis is qualitative. The minimal cut sets of the top event are always shown. *Reviewed 2026-12-10: stands but is to be verified and reviewed* (section 4).
10. **File format:** its own JSON (`format: "hfa-feta"`, version 2) with `$comment` first (4.15). *Reviewed 2026-12-10: stands.* Version 2 (2026-12-10) moves `barrier` from the events in `events` to the intermediate events (decision 6). A version 1 file opens, but the links on leaves are removed and a message names them; a version 2 file with a link on a leaf does not open.
11. **Layout as in STPA and HTA:** three columns under the title bar. The diagram on the left, the views **▾ Events**, **▾ Barriers** and **▾ Results** in the middle (they close with ▾ and the choice is remembered, 4.12) and the AI panel on the right, with drag bars between the columns (17). *Reviewed 2026-12-10: being tried.*
   - **Note, hiding columns (proposal, not built yet):** a way to hide columns may be needed to give the diagram the full width, as the panels in VS Code. Proposal with the same shortcuts as there: **Ctrl/⌘+B** shows and hides the middle column (as the *Primary Side Bar*), **Ctrl/⌘+Alt+B** (⌘+⌥+B) the AI panel (as the *Secondary Side Bar*; *A* already works) and **Ctrl/⌘+K Z** the diagram only (as *Zen Mode*), where Esc Esc goes back. The choice is remembered in the browser. Ctrl+B opens the bookmarks in Firefox and must be caught by the page. If built, it applies to all tools (4.12).
12. **The AI panel** is the shared panel (`ai-assist.js`) with the title *FETA analysis* and its configuration in `scripts/feta-ai.js`. Every question carries the analysis, the minimal cut sets and the probabilities, and the selected event as the scope. The system prompt supports the phrasing "Barrier X fails" and says that the AI never invents probabilities, and proposes them only with a stated source (for example RARA). Proposals are a patch (`remove`, `events`, `set`, `add`, `consequences`) or a complete analysis, and are applied through the same check as an opened file, as one undoable step. A barrier link is set with `set` on an intermediate event (decision 6). The system prompt describes the structure (2026-12-10), so that an analysis the AI builds from scratch follows it: only causes and consequences are end points, the leaves are always causes, a failing barrier is an intermediate event with the ways it fails as inputs, preventive barriers are combined by AND with the cause they are to stop, and each consequence is an AND of the top event and the reactive barriers that must fail. *Reviewed 2026-12-10: kept as it is.*
13. **New and Open…** ask as in the other tools (*Cancel*, *Don't save*, *Save*), and New clears the AI conversation. *Reviewed 2026-12-10: stands.*
14. **Selection and navigation as in HTA** (design principles 5.3 and 5.11, 2026-12-07): the indication (mouse or arrows) has `shadow.hovered`, the selection `shadow.selected`, neither in the brand colour. A click or Ctrl/⌘+Enter selects, Enter or F2 edits the text, and the mouse never starts editing (no double-click). Enter confirms and selects, Esc cancels and leaves only the indication. While its text is edited the event has no shadow. The gate and the symbol belong to the event: they get the same indication and selection (the shadow and the halo, as the arrows in STPA), and a click or hover on them applies to the event. In the Penpot file FETA the gates, symbols and event boxes are variants with `State` = Unselected, Hovered and Selected, as Task, Card and Barrier in HFA DS.
15. **The middle column fills the height:** Events takes the height it needs, Results fills the rest and scrolls inside, so long lists of cut sets never run outside the panel.
16. **The Events table replaces the Event form** (2026-12-08, drawn in Penpot first), as the TTA table in HTA and the structure tables in STPA. One row per cause (leaf) in `events`, in id order, with the columns Id, Text, Kind and Probability (Barrier and Status moved to the Barriers table, 18, 2026-12-10). A repeated event is one row. For a house event Probability shows whether the condition holds (*yes (on)* or *no (off)*). All probabilities are thus seen at once, and empty cells show what is missing for a quantitative analysis.
    - **The gate events** (the top event, the intermediate events and the consequences) and the transfers are not rows in Events; the intermediate events are rows in Barriers (18). Text is also edited in the diagram (Enter or F2), the gate is switched with O, and an existing event or a transfer is added as an input with a right click, *Add existing input…*.
    - **The table follows 5.9:** the selection is shared with the diagram, and the table is one Tab stop. The arrows move between the cells, and ↑/↓ to another row selects that event in the diagram (its first occurrence) while focus stays in the table. Enter or F2 edits the cell, and so does starting to type. Enter saves, Esc cancels and Tab saves and moves on. Esc with no edit in progress goes back to the diagram with the indication on the selected event. Every saved cell is one undo step.
    - **The selected row** has `background.info` in all cells, as TTA Row. The id cannot be edited.
17. **Drag bars between the columns** (4.11): one between the diagram and the middle column and one between the middle column and the AI panel. The field is 16 px with a 4 px rounded bar in `background.info`. Drag with the mouse, or give the bar focus and press ←/→ (40 px per press). The bars have `role="separator"`, and the widths are remembered in the browser. The bar at the AI panel is the shared panel's own (`ai-resize`), with the 4.11 look in FETA; the shared code is not changed. The default widths: the middle column 452 px, the AI panel 440 px.
18. **The Barriers table** (2026-12-10), the view **▾ Barriers** between Events and Results: one row per intermediate event, that is per failing barrier (decision 6), in id order, with the columns Id, Text, Side (*preventive* on the cause side, *reactive* on the consequence side; it follows from where the barrier is and cannot be edited), Barrier (the id in the barrier library) and Status (only when the barrier is linked). It works as the Events table (16): the selection is shared with the diagram, one Tab stop, Enter/F2 or typing edits, and every saved cell can be undone. Events and Barriers take the height they need, at most 40 % of the column each, and Results the rest.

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
  Scenario: An input is added under the selected gate
    Given an intermediate event is selected
    When the user presses I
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
    Then the consequences and the causes (basic, undeveloped and house events) have rounded corners
    And the top event and the barriers (the intermediate events) have square corners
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
  Scenario: A barrier link on a leaf
    When the user opens a version 2 file where an event in events has barrier
    Then the file is not opened and the message says that a barrier cannot be a leaf
    When the file has version 1 instead
    Then it opens as version 2 without the link, and the message names the event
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

### FETA-BARRIER: the Barriers table

```gherkin
Feature: The Barriers table
  @FETA-BARRIER-1
  Scenario: One row per barrier, with its side
    Given the example is open
    Then the Barriers table has the rows G1 (preventive) and G2 (reactive)
    When the user selects G2 in the diagram
    Then the row G2 is selected, and a click on the row G1 selects G1 in the diagram

  @FETA-BARRIER-2
  Scenario: The link and the status are edited in the table
    When the user sets the Status of G1 to implemented
    Then G1 is filled with background.success
    When the user empties the Barrier of G2
    Then G2 has no link and no status fill, and Ctrl/⌘+Z brings the link back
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
