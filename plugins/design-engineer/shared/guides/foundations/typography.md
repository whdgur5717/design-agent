# Typography Foundation authoring

Use only for `.design/foundations/typography.md`.

## Evidence gate

Identify supported languages, actual content samples, number-heavy or code-heavy
surfaces, smallest expected viewport, and available font files or services.
Always ask which font families the user wants. A system stack is an explicit
answer, not an omitted decision.

## Decision sequence

| Order | Decision | Principle | Completion criterion |
| ---: | --- | --- | --- |
| 1 | Font families | Judge language coverage, available weights, legibility, and product character together | Every family has a named responsibility and usable source |
| 2 | Base size | Test real dense and long-form screens, not an isolated sample | `m` supports the dominant product reading and control context |
| 3 | Scale | Use as few steps as needed for stable hierarchy | `xs`, `s`, `m`, `l`, `xl` are distinct; extensions have demonstrated use |
| 4 | Line height | Fit script, size, line length, and density | No style clips glyphs or makes repeated UI unnecessarily loose |
| 5 | Weight | Use weight for hierarchy only when the selected family supplies it reliably | Every referenced weight exists in every required script |
| 6 | Letter spacing | Start from the font's own metrics and adjust only with evidence | Each non-zero value has an optical reason |

## Frontmatter mapping

| Field | Meaning |
| --- | --- |
| `families` | Named CSS font-family values or fallback arrays |
| `weights` | Approved numeric weights |
| `styles` | Complete typography composites keyed by `xs` through `xl` |

Each style declares `family`, `size`, `weight`, `lineHeight`, and
`letterSpacing`. The compiler emits primitive font tokens and public
`typography.<size>` composites. Do not create `body`, `label`, or `heading`
token families.

## Body contract

Write `Direction`, `Font selection`, `Scale rules`, `Usage`, `Accessibility`,
and `Prohibitions`. Explain selection and hierarchy; do not duplicate numeric
frontmatter values.

## Completion gate

- Every family and weight reference resolves.
- `xs < s < m < l < xl` by font size.
- Real product strings have been considered in every supported language.
- No fluid type or viewport interpolation is introduced without an explicit product requirement.

## Sources

- DTCG Typography type: https://www.designtokens.org/TR/2025.10/format/#typography
