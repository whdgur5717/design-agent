# Layout Foundation authoring

Use only for `.design/foundations/layout.md`.

## Evidence gate

Inspect representative screens at supported widths. Identify persistent
navigation, reading regions, dense work regions, comparison surfaces, and
overlays. Do not derive a grid from a generic desktop template.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Structural model | Define the recurring page regions and their relationships | Every representative screen can use the model without page-specific tokens |
| 2 | Layout contexts | Add a named context only when multiple screens share columns, gutter, margin, and width behavior | Every frontmatter context has more than one expected use |
| 3 | Alignment | Define which edges and baselines establish continuity | Repeated content does not drift between screens |
| 4 | Width behavior | Decide fixed maximum, fluid growth, or both per context | Long-form readability and dense work surfaces are treated separately when needed |

Context names describe reusable layout behavior, not pages or product domains.
Gutter and margin values reference Spacing tokens.

## Body contract

Write `Structure`, `Contexts`, `Alignment`, `Responsive relationship`, and
`Prohibitions`.

## Completion gate

- Every context is reusable and domain-agnostic.
- Grid values reflect actual supported screens.
- Widths are not tokenized unless reused.
- Responsive transformations remain owned by Responsive.
