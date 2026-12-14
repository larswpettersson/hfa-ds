# hfa-feta – summary and requirements

> Source: the document *hfa-feta – sammanfattning och kravunderlag* (Claude Docs, 2026-12-02). This is the English version of [kravunderlag-feta.md](kravunderlag-feta.md); the Swedish version is the original. Decisions and scenarios are in [design-feta.md](design-feta.md), and the tool is in [hfa-feta](https://github.com/larswpettersson/hfa-feta).

hfa-feta (Fault and Event Tree Analysis) is a stand-alone tool for cause-consequence diagrams in the series of human factors tools (hfa-hta, Bowtie, STPA). It will be connected to HFA Hub once the Bowtie linking is in place.

## View of the model and scope

hfa-feta does not claim to explain how accidents happen; for the systemic perspective – how control and feedback in a system can fail – methods such as STPA are better suited. hfa-feta is a tool for making a bounded part of the system reviewable and, where needed, quantifiable, in line with what standards such as IEC 61508 and CSM RA ask for.

The model is not a chain of events. Logic gates describe interaction and combinations without an imposed order, the consequence side is built with the same open logic, and shared barriers and repeated events make the model a net rather than a tree. Through HFA Hub, unsafe control actions from STPA can become events in hfa-feta, so that the systemic and the reviewable perspectives complement each other.

## Relation to Bowtie and the language of Trafikverket

- Bowtie is the public face and is used for communication, in line with the governing documents.
- hfa-feta is a deepening of the same Bowtie when needed, for example for design targets under CSM RA or RARA quantification.
- Cause-consequence diagrams are in IEC 61508; Bowtie is not. Suggested wording: "Bowtie, where needed deepened with cause-consequence diagrams according to IEC 61508".

| Bowtie | hfa-feta |
|---|---|
| Cause | Basic event or undeveloped event |
| Barrier | Event "barrier X fails" under an AND gate |
| Top event | Top event |
| Consequence | Consequence (mirrored logic) |

## Design decisions

- **Gates:** AND, OR and transfer triangles. K-out-of-N is left out to keep it simple.
- **Events:** a rectangle for intermediate events, a rectangle with a small circle below for basic events, a diamond for undeveloped events, a house for normally occurring conditions (acting as a switch into a gate). Follows IEC 61025 for recognition.
- **The consequence side:** no classic event tree. The same gates, mirrored, without an imposed order.
- **Orientation:** vertical or horizontal as a pure view setting, not saved in the model. The horizontal layout maps to Bowtie, with the causes on the same side. Symbols are rotated; text is always horizontal.
- **Barriers:** no barrier node of their own. The convention is to phrase the event "barrier X fails"; the AI panel's system prompt supports the phrasing. A link to the barrier in the shared library is added as metadata.
- **Corners of event boxes:** id at the upper left (as in Bowtie), link indicator at the lower left, repeated event at the lower right (icon plus number of occurrences).
- **Status:** linked events get the barrier's status colour as fill (implemented, partly, not implemented, unknown); unlinked events are neutral.
- **Links:** point to the barrier in the library, not to a diagram, and are shown in both directions. A left click on the link icon opens a popover with all occurrences (a direct jump if there is only one); a right click gives a context menu with "Show links".
- **Repeated events:** the same UID everywhere, so that calculations do not count them as independent. A text change gives the same warning as shared barriers in Bowtie.
- **Quantification:** an optional layer. Qualitative by default; failure probabilities for human actions can be taken from RARA linked to HTA (cf. RSSB T270).
- **Structure in Penpot:** shared parts (status colours, corner icons, popover) in HFA Design System; gates and event symbols in a library of their own in the project HFA Feta.
- **File format:** its own JSON internally, with possible export to Open-PSA MEF. Mermaid can be an export format for display.

## References to verify

- IEC 61025 – Fault tree analysis (symbols for gates and events).
- IEC 61508-7 – techniques, including cause-consequence diagrams.
- Commission Implementing Regulation (EU) 402/2013 (CSM RA) as amended by (EU) 2015/1136, harmonised design targets, and the ERA guidance.
- NRC, Fault Tree Handbook (NUREG-0492), 1981.
- RSSB T270 – RARA.
- Open-PSA Model Exchange Format.
- Hollnagel, E. (2004). Barriers and Accident Prevention.
- Sklet, S. (2006). Safety barriers: Definition, classification, and performance. Journal of Loss Prevention in the Process Industries.
- Aven, T., Sklet, S., Vinnem, J.E. (2006). BORA – Barrier and operational risk analysis.
- Leveson, N. (2011). Engineering a Safer World (STAMP/STPA).
- Tinker, M.A. – legibility of rotated text (1950s).
- Imhof, E. (1975). Positioning names on maps.
