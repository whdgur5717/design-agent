# Responsive Foundation authoring

Use only for `.design/foundations/responsive.md`.

## Evidence gate

Establish the supported viewport range, input methods, navigation forms, column
changes, information-priority changes, and actual minimum usable widths. A
breakpoint is justified by a structural failure, not a device label.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Supported range | Record the real minimum and maximum environments in the body | Unsupported ranges are explicit |
| 2 | Transformation points | Resize representative layouts until structure must change | Each breakpoint corresponds to a named transformation |
| 3 | Names | Name breakpoints for their structural meaning | Names do not assume phone, tablet, or desktop hardware |
| 4 | Priority | Define what reflows, collapses, moves, or disappears | Information is not removed merely to fit width |
| 5 | Input behavior | Check pointer, touch, keyboard, and orientation effects | Width is not treated as the only responsive signal |

## Body contract

Write `Supported range`, `Breakpoint rationale`, `Transformation rules`, `Input
behavior`, and `Prohibitions`.

## Completion gate

- Breakpoint values are ascending.
- Every breakpoint has a demonstrated structural change.
- No fixed `s/m/l/xl` set is introduced without matching product evidence.
- Layout contexts and responsive transformations do not duplicate each other.
