# State Foundation authoring

Use only for `.design/foundations/state.md`.

## Evidence gate

Inventory actual controls, validation, disclosure, asynchronous work, selection,
and supported input modalities. Distinguish interaction state from product data
state before adding it to `supported`.

## Decision sequence

| State | Include when | Required decision |
| --- | --- | --- |
| `hover` | A hover-capable pointer is supported | Affordance clarification without layout change |
| `focus-visible` | Keyboard or switch navigation is supported | Visible location independent of hover |
| `pressed` | Immediate activation needs feedback | Feedback duration and color/motion relationship |
| `selected` | A persistent choice exists | Difference from pressed and current navigation |
| `disabled` | An unavailable control must remain discoverable | Why it is unavailable and how contrast is preserved |
| `loading` | Work continues after activation | Duplicate action prevention and content stability |
| `invalid` | User-correctable input can fail | Message, focus, and non-color indication |
| `readonly` | Content is inspectable but not editable | Difference from disabled |
| `expanded` | Disclosure state is persistent | Accessible state and indicator behavior |

## Body contract

Write `State model`, `Feedback rules`, `Input modalities`, `Accessibility`, and
`Prohibitions`. Frontmatter lists supported state vocabulary; Component sources
decide which subset applies.

## Completion gate

- Every supported state has an actual product case.
- State meaning is not carried by color alone.
- Hover is never required to discover or complete an action.
- Loading and disabled are not treated as synonyms.
