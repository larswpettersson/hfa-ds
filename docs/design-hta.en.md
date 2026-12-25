# Design: HTA

**Status:** decided (2026-11-10). The header rows, the title bar, the drag bar and the arrow navigation are built; the rest waits. The look is drawn in Penpot (the HTA file and HFA DS); tests and the build wait until the graphics have been reviewed. Swedish version: [design-hta.md](design-hta.md).

The general rules are in the design principles ([4.10 the title bar](design-principles.md), [4.11 drag bar](design-principles.md), [4.12 views](design-principles.md), [4.13 panels](design-principles.md), [5.10](design-principles.md) and [1.6 images in the AI support](design-principles.md)). This document describes what applies to HTA. The same pattern as [design-stpa.en.md](design-stpa.en.md) and [design-bowtie.en.md](design-bowtie.en.md): general rules in the design principles, the tool's own requirements here.

## 1. Goal

HTA must have **the same structure as STPA and Bowtie**: a title bar, panels as cards with a border and a header row, drag bars between the panels and an analysis panel at the far right. Someone who knows one tool must know the others.

## 2. Decisions

1. **The screen.** The app area has the tree (*HTA Panel*, 360 px) on the left and the TTA table (*TTA Panel*) on the right, with a drag bar between (4.11). The analysis panel (*AI panel*, 420 px, titled *HTA analysis*) is in full height at the far right with a drag bar between.
2. **Panels.** *HTA Panel* and *TTA Panel* are cards: `background.elevated` on the page (`base`), a 1 px `foreground.muted` border and radius 8 (4.13).
3. **The tree's header row.** The title **HTA** comes first and the commands *Add Child*, *Add Sibling* and *Duplicate* follow it, on the same row and with the same centre line (4.13). The keys are **C**, **S** and **D**, shown as underlined letters in the button's text: Add <u>C</u>hild, Add <u>S</u>ibling and <u>D</u>uplicate (5.10). The tree is below the row.
4. **The TTA panel's header row.** The title **TTA** comes first and *Columns…*, *Filter*, *Export CSV* and *Add row* follow it. They are *Compact Button* (28 px) and have no key, so no underline.
5. **Title bar.** *Title bar* (4.10, *Tool* = *HTA*, the application name *HFA HTA*) spans the app area with *New*, *Open…*, *Save…*, *Undo* and *?* on the left and *Theme* on the right. When the analysis panel is closed the title bar spans the full width and has *Hide panel* at the far right. *Save…* has an ellipsis, since it creates a new file (4.4).
6. **The analysis panel** is the component *AI panel* from HFA DS, with the same header, scope, log and question field as in the other tools. Images can be pasted or dragged into the question field (1.6, the requirements *STPA-AI-IMG* in [design-stpa.en.md](design-stpa.en.md)), since the function is built in the shared panel.
7. **Typography.** All texts are bound to typography tokens (Open Sans). The shared TTA components in HFA DS (*TTA Table*, *TTA Row*, *TTA Column Picker* and others) are bound.

## 3. Requirements in Gherkin

A requirement is one sentence with an id. Below it are the scenarios that show it holds. Each scenario gets a Playwright test in `tests/hta/` with the scenario's id in the name of the test. Scenarios tagged `@later` are skipped.

### HTA-ADD: the commands in the tree's header row

**The tree's header row shows the title HTA followed by Add Child, Add Sibling and Duplicate on the same row. The keys C, S and D do the same as the buttons, and the key is visible as an underlined letter in the button.**

```gherkin
Feature: The commands in the tree's header row
  Background:
    Given HTA is open with a tree where the task "1" is selected

  @HTA-ADD-1
  Scenario: The header row has the title and the commands on the same row
    Then the header row shows HTA, Add Child, Add Sibling and Duplicate on the same row

  @HTA-ADD-2
  Scenario: Add Child adds a subtask
    When the user clicks Add Child
    Then the model has a new task under "1"
    And the new task is selected

  @HTA-ADD-3
  Scenario: The buttons and the keys do the same
    When the user presses C
    Then the model has one more task under "1"
    When the user presses S
    Then the model has a new task beside the selected one
    When the user presses D
    Then the model has a copy of the selected task

  @HTA-ADD-4
  Scenario: The key is shown as an underlined letter
    Then Add Child shows an underlined C, Add Sibling an underlined S and Duplicate an underlined D

  @HTA-ADD-5
  Scenario: The letter keys are off while typing
    Given a task's name is being edited
    When the user types "Cd"
    Then the field contains "Cd"
    And no new tasks have been added
```

### HTA-TTA: the TTA panel's header row

**The TTA panel's header row shows the title TTA followed by Columns…, Filter, Export CSV and Add row on the same row.**

```gherkin
Feature: The TTA panel's header row
  @HTA-TTA-1
  Scenario: The header row has the title and the commands on the same row
    When HTA is open
    Then the TTA panel's header row shows TTA, Columns…, Filter, Export CSV and Add row on the same row
    And the buttons have no underlined key
```

### HTA-AI: the analysis panel and the title bar

**The title bar spans the full width, and the analysis panel is a card under it, at the far right. The panel toggle is at the same place on the screen whether the panel is open (last in the panel's header) or closed (the top right of the app area). The theme switch is at the far right of the title bar (design principles 4.7 and 4.10).**

```gherkin
Feature: The analysis panel and the title bar
  @HTA-AI-1
  Scenario: The title bar spans the full width and the panel is under it
    Given the analysis panel is open
    Then the title bar spans the tree, the TTA table and the analysis panel
    And the analysis panel starts under the title bar
    And the title bar shows the theme switch but not the panel toggle
    And the panel toggle is last in the panel's header

  @HTA-AI-2
  Scenario: The app area takes the full width when the panel is closed
    Given the analysis panel is open
    When the user clicks the panel toggle in the panel's header
    Then the analysis panel is hidden
    And the tree and the TTA table take the full width
    And the panel toggle stays at the same place on the screen, the top right of the app area
    And the title bar shows the theme switch but not the panel toggle

  @HTA-AI-3
  Scenario: The panel toggle opens the panel again
    Given the analysis panel is closed
    When the user clicks the panel toggle at the top right of the app area
    Then the analysis panel is open
    And the panel toggle is last in the panel's header
```

### HTA-AI-JSON: TTA proposals from small models

**Small local models, for example Gemma, often get the TTA JSON wrong. The prompt therefore gives complete, valid JSON examples built from the analysis' own columns and ids, with no placeholders, and spells out the rules: double quotes, no comments or trailing commas, field names and not labels, lists as arrays and select values exactly as listed. What a model still often gets wrong is read as it clearly means: comments, trailing commas and typographic quotes are repaired (architecture, section 10), a column's label is read as its field name, a select value in other letter case as the option, and an unknown row id with a task that has one row as that row. Anything else that is not a column or an option is refused as before, with a message that says what is allowed.**

```gherkin
Feature: TTA proposals from small models
  Background:
    Given HTA is open with an analysis with the columns "controller" (text), "hazards" (list) and "severity" (select: Low, High)
    And the row "r1" of the task "1.1" is empty

  @HTA-AI-JSON-1
  Scenario: Every JSON example in the prompt is complete, valid and applies
    When a question is sent to the AI support
    Then the prompt holds at least three JSON examples
    And each example is valid JSON with no "…" or "..."
    And each example applies to the analysis as it is
    And the prompt says that the keys are the field names, not the labels, and that the JSON has no comments or trailing commas
    And the same holds for an analysis with the default columns

  @HTA-AI-JSON-2
  Scenario: A block with comments, trailing commas, typographic quotes and "```JSON" still applies
    Given the answer has an indented "```JSON" block with a comment, trailing commas and “PM” in typographic quotes
    When the user presses Apply to editor
    Then "r1" has controller "PM" and hazards ["H1", "H2"]

  @HTA-AI-JSON-3
  Scenario: A column's label as key and a select value in other letter case are read as meant
    Given the answer has the row {"id": "r1", "Controller": "PM", "Related Hazards": "H3", "severity": "low"}
    When the user presses Apply to editor
    Then "r1" has controller "PM", hazards ["H3"] and severity "Low"

  @HTA-AI-JSON-4
  Scenario: An unknown row id with a task that has one row changes that row
    Given the answer has the row {"id": "row-1", "taskId": "1.1", "controller": "PM"}
    When the user presses Apply to editor
    Then "r1" has controller "PM" and no row has been added

  @HTA-AI-JSON-5
  Scenario: An unknown row id without a task is refused with a message that says what to do
    Given the answer has the row {"id": "row-9", "controller": "PM"}
    When the user presses Apply to editor
    Then the status says that the row does not exist and that a row id from the context or a "taskId" is needed
    And the analysis is unchanged

  @HTA-AI-JSON-6
  Scenario: The repair leaves strings alone, and a field that is not a column is still refused
    Then repairing {"a": "http://x, y] // not a comment", "b": [1, 2,],} keeps the text as it is and gives the list [1, 2]
    When the answer has the row {"id": "r1", "recovery": "x"} and the user presses Apply to editor
    Then the status says that "recovery" is not a column and which the fields are
    And the analysis is unchanged
```

### HTA-AI-COL: the AI changes the TTA columns

**The AI can change the TTA columns (design principles, 1.7): name, description, type and options, order, hidden or shown, new and removed. The prompt says it can and shows how, and the user is told in the welcome text, by the quick action *Suggest columns*, in the help dialog and in the *Columns* panel. Nothing changes until the proposal is applied.**

```gherkin
Feature: The AI changes the TTA columns
  Background:
    Given HTA is open with the columns Controller (text), Related Hazards (list) and Severity (select: Low, High)
    And the row "r1" has controller "PM", hazards ["H1", "H2"] and severity "Low"

  @HTA-AI-COL-1
  Scenario: The prompt says the columns can be changed and shows how
    When a question is sent to the AI support
    Then the prompt says that the AI can also change the columns and describes "columns" in a patch
    And a JSON example with "columns" applies to the analysis as it is

  @HTA-AI-COL-2
  Scenario: The user is told that the AI can change the columns
    Then the AI panel's welcome text says that the AI can change the TTA columns
    And the quick action "Suggest columns" is there
    And the help dialog and the Columns panel say the same

  @HTA-AI-COL-3
  Scenario: Rename, describe and move a column; Revert brings the columns back
    When the user applies a patch that names Severity "Worst outcome", gives it a description and position 0
    Then the headers are Task Step, Worst outcome, Controller, Related Hazards
    And the values follow the column
    When the user presses Revert
    Then the headers are as before

  @HTA-AI-COL-4
  Scenario: Add a column and fill it in with the same patch
    When the user applies a patch that adds the column "Feedback" at position 1 and fills it in on "r1"
    Then Feedback comes after Controller, "r1" has the value and the other rows are empty in the column

  @HTA-AI-COL-5
  Scenario: Remove a column and its values, also when it is named in "remove"
    When the user applies a patch that removes Related Hazards with "remove": true and has "severity" in "remove"
    Then the headers are Task Step and Controller
    And no row keeps values of the removed columns

  @HTA-AI-COL-6
  Scenario: A type change converts the values
    When the user applies a patch that makes Related Hazards text and Controller a select between PF and PNF
    Then "r1" has hazards "H1, H2" and an empty controller, since "PM" is not an option

  @HTA-AI-COL-7
  Scenario: Hide a column
    When the user applies a patch that hides Related Hazards
    Then the column is not shown in the table
    And the prompt marks the column as hidden

  @HTA-AI-COL-8
  Scenario: Task Step cannot be changed, and a select column needs options
    When a patch tries to change Task Step
    Then the status says that Task Step cannot be changed or removed, and the columns are unchanged
    And a patch that makes a column a select without options is refused

  @HTA-AI-COL-9
  Scenario: Only a patch that changes the columns saves them
    When a patch changes TTA rows only
    Then no columns are saved in the browser, and an analysis without its own columns gets the HEI columns
    And a patch that renames a column saves the columns
```

### HTA-NAV: indication, selection and arrow navigation

**The arrow keys move the indication (a hovered shadow) to the nearest task in the arrow's direction on the screen (5.2). The mouse and the arrow keys share the indication (5.3). Arrows do not select and Ctrl/⌘+arrow is not used. When a task is selected an arrow moves it in the directions it can move, and Alt/Option+arrow does the same (5.6). A click anywhere on a task selects it, text included, and Enter edits the text (5.11). Ctrl/⌘+Enter selects the indicated task and Enter alone edits it.**

```gherkin
Feature: Indication, selection and arrow navigation
  Background:
    Given HTA is open with the task "1" and, below it, "1.1" and "1.2" on the same row

  @HTA-NAV-1
  Scenario: An arrow moves the indication
    Given the indication is on "1"
    When the user presses ↓
    Then the indication is on another task and is shown as a hovered shadow
    And the selection is unchanged

  @HTA-NAV-2
  Scenario: Tasks on the same row come first
    Given the indication is on "1.1"
    When the user presses →
    Then the indication is on "1.2"
    When the user presses ←
    Then the indication is on "1.1"

  @HTA-NAV-3
  Scenario: At the edge the indication stays
    Given the indication is on "1.2", at the far right and the bottom
    When the user presses → and then ↓
    Then the indication stays on "1.2"

  @HTA-NAV-4
  Scenario: The mouse takes over the indication
    Given the indication is on "1.2" after a key press
    When the mouse moves over "1"
    Then the indication is on "1" and "1.2" has no indication
    When the user presses ↓
    Then the indication moves from "1"

  @HTA-NAV-5
  Scenario: The arrow key takes over from the mouse
    Given the mouse is over "1.1"
    When the user presses →
    Then the indication is on "1.2"
    And "1.1" no longer has the hovered shadow

  @HTA-NAV-6
  Scenario: Only a real mouse movement counts
    Given the indication is on "1.2" after a key press
    When a task ends up under a still pointer, for example when the tree scrolls
    Then the indication stays on "1.2"

  @HTA-NAV-7
  Scenario: Arrows do not select, and Ctrl/⌘+arrow is not used
    Given the indication is on "1" and nothing is selected
    When the user presses ↓
    Then the indication moves and nothing is selected
    When the user presses Ctrl/⌘+→
    Then the indication is unchanged

  @HTA-NAV-8
  Scenario: Alt/Option+arrow moves the selected task
    Given "1.1" is selected
    When the user presses Alt/Option+→
    Then "1.1" has swapped places with "1.2"

  @HTA-SEL-1
  Scenario: Ctrl/⌘+Enter selects the indicated task
    Given the indication is on "1.1"
    When the user presses Ctrl/⌘+Enter
    Then only "1.1" is selected

  @HTA-SEL-2
  Scenario: Enter alone starts the text editing mode and does not select
    Given the indication is on "1.1" and nothing is selected
    When the user presses Enter
    Then the task's text has a text cursor
    And nothing is selected
 
  @HTA-NAV-9
  Scenario: A plain arrow moves the selected task
    Given "1.1" is selected
    When the user presses →
    Then "1.1" has swapped places with "1.2"

  @HTA-SEL-3
  Scenario: A click on the text of a task selects the task
    Given nothing is selected
    When the user clicks the text of "1.1"
    Then "1.1" is selected
    And no text has a text cursor

  @HTA-SEL-4
  Scenario: Enter edits the text of the selected task, and an id cannot be edited
    Given the user has clicked the id of "1.1"
    Then "1.1" is selected and its id is not editable
    When the user presses Enter
    Then the text of "1.1" has a text cursor

  @HTA-SEL-5
  Scenario: A click on another task's id while a text is edited confirms the edit and selects that task
    Given the user is editing the text of "1.1"
    When the user clicks the id of "1.2"
    Then the new text of "1.1" is kept and "1.2" is selected
    When the user at once clicks "1"
    Then "1" is selected and "1.2" is not (the next click is not swallowed)

  @HTA-FOCUS-1
  Scenario: Enter after a click edits the task and does not send the AI question
    Given the question field of the AI panel has the draft "ett utkast" and focus
    When the user clicks the text of "1.1" and presses Enter
    Then the text of "1.1" has a text cursor
    And the draft is still in the question field and nothing has been sent

  @HTA-EDIT-1
  Scenario: An edit after an Enter-confirmed edit is kept when the user clicks another task
    Given the user has edited "1.1" and confirmed with Enter
    When the user edits "1.2" and then clicks "1"
    Then both edits are kept

  @HTA-EDIT-2
  Scenario: Ctrl/⌘+Z while a text is edited is the field's own undo
    Given "1.1" has been duplicated, so that the copy is "1.2" and the old "1.2" is "1.3"
    And the user is editing the text of "1.2"
    When the user presses Ctrl/⌘+Z
    Then the tasks are unchanged and the text of "1.3" is the same as before
    When the user presses Enter
    Then the text of "1.3" is still the same

  @HTA-TAB-1 @later
  Scenario: Tab from an edited text continues along the whole TTA row
    Given the user is editing the text of the task "1.1"
    When the user presses Tab
    Then the edit is confirmed and focus goes to the first cell of the TTA row of "1.1"
    When the user presses Tab again
    Then focus goes to the next cell in the row, and so on to the last column and then to the row's ✕ button
    And Shift+Tab goes back the same way

  @HTA-FILE-1
  Scenario: Save writes the format note first (design principles 4.15)
    When the user presses Save
    Then the file's first key is "$comment", equal to the tool's format note

  @HTA-FILE-2
  Scenario: The data files carry the same note
    Then every JSON file in hfa-hta/data and hfa-hta/fixtures has the tool's format note as "$comment"
```

## 4. Not included

- Keys on the TTA buttons (*Columns…*, *Filter*, *Export CSV* and *Add row*).
- The column picker (*TTA Column Picker*) and the column dialog (*TTA Column Dialog*) are not changed, except for the typography.
- The images in the AI panel are specified in [design-stpa.en.md](design-stpa.en.md) (*STPA-AI-IMG*) and apply to HTA in the same way.

## 5. Open points to settle during the build

- **Arrow navigation** is built (HTA-NAV and HTA-SEL above): the arrows follow the screen, and a selected task moves with the arrows, in the directions it can move; Alt/Option+arrow does the same (5.6). Selecting several tasks does not exist in HTA (one kind, one at a time), so Shift+Ctrl/⌘+Enter does nothing yet.
- **Tab into the TTA table (a later release, `HTA-TAB-1`).** Tab from an edited task text confirms the edit and moves into the TTA table, which is the intended behaviour, but Tab then only visits the first two columns of the row. It must continue along the whole row, through every visible column to the ✕ button. Not yet investigated; a likely cause is that each cell's blur confirms the edit and redraws the table body, which replaces the cell that was about to get focus. The fix is to keep focus through the redraw (for example by redrawing only when a value changed, or by restoring focus to the cell with the same row and column after the redraw). Found when the first version was tried by hand (2026-11-15).
- **Undo** is built in HTA as in the other tools (4.14); while a task's text is edited, Ctrl/⌘+Z is the text field's own undo (`HTA-EDIT-2`).
- **The width of the TTA table.** In the open state *TTA Panel* is 746 px wide, but the six columns together are about 880 px. The table scrolls sideways or the columns shrink. This is decided at the review.
- **The key for the panel toggle.** Today it is **A**, and the plan is that it moves to **I** when *Add Above* is built (4.7). The shared panel decides this during the build.
- **The tree's placement.** The tree and the connector lines are moved 40 px down to make room for the commands. It is a drawing with free shapes, and in the build the layout places the tree.
- **Shared components.** *Legend*, *Compact Button* (with *Key*) and *AI panel* come from HFA DS and must be published for the HTA file to see the changes.

## 6. Next steps

1. Review the graphics.
2. Write the tests in `tests/hta/` and build in HTA, with the header row and the commands first.
3. Add the shared test that checks that every `@HTA-…` id here has a test. Scenarios tagged `@later` are skipped.
4. Build the image paste in the shared AI panel together with STPA.
