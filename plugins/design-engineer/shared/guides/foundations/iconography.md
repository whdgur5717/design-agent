# Iconography Foundation authoring

Use only for `.design/foundations/iconography.md`.

## Evidence gate

Inspect actual actions, navigation, status, supported platforms, brand assets,
and any existing icon package. An icon source may be `none`; do not introduce a
library solely to fill this document.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Source | Choose none, an existing package, or a governed custom source | License and project availability are known |
| 2 | Visual grammar | Decide outline, filled, or mixed behavior | Mixing has a semantic rule, not decoration |
| 3 | Grid and stroke | Match control density and optical weight | Values are consistent at the dominant rendered size |
| 4 | Optical correction | Define alignment, apparent size, and stroke exceptions | Exceptions preserve perceived consistency |
| 5 | Meaning | Decide when icons require labels or accessible names | Ambiguous icons are not used alone |

Grid and stroke width compile to tokens only when an icon source exists. Icon
render sizes and files remain Asset concerns.

## Body contract

Write `Source`, `Visual rules`, `Optical rules`, `Accessibility`, and
`Prohibitions`.

## Completion gate

- `source: none` creates no icon tokens or Asset document.
- The selected source is actually available to the project.
- Icon meaning does not depend on visual familiarity alone.
