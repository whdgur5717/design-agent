# Radius Foundation authoring

Use only for `.design/foundations/radius.md`.

## Evidence gate

Inspect brand shapes, control sizes, container hierarchy, image treatment, and
the relationship between compact controls and large surfaces. Radius expresses
character and containment; it is not decoration added after components exist.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Character | State whether the system is sharp, restrained, soft, or fully rounded and cite evidence |
| 2 | Hierarchy | Decide how curvature changes from detail to control to container | Each retained step has a distinct responsibility |
| 3 | Full shapes | Decide where pills and circles communicate a real shape or state | `full` is not used to make arbitrary surfaces friendly |
| 4 | Scale | Keep only `none`, `s`, `m`, `l`, `xl`, `full` entries that the hierarchy needs | Values are strictly ascending |

Do not create a generic size token family. Radius values compile only to
`radius.<name>`.

## Body contract

Write `Character`, `Hierarchy`, `Usage`, and `Prohibitions`.

## Completion gate

- `none` is zero and `full` is greater than every retained finite radius.
- Each intermediate value maps to a visible hierarchy decision.
- Nested surfaces do not receive larger curvature than their containers without a stated reason.

## Sources

- Atlassian Border Radius: https://atlassian.design/foundations/shape/border-radius/
