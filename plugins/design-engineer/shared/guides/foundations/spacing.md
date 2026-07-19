# Spacing Foundation authoring

Use only for `.design/foundations/spacing.md`.

## Evidence gate

Inspect existing tokens, framework spacing configuration, resolved utility
values, repeated CSS declarations, primary screens, supported pointer and touch
environments, typography, repeated controls, and information density. Resolve
framework aliases to their actual pixel values before deciding the scale.

## Decision sequence

1. Inventory repeated distances that express relationships or padding in the
   current product. Keep control height, icon size, breakpoint width, and layout
   maximum width out of the spacing inventory.
2. Identify the current density and smallest useful rhythm from rendered product
   evidence.
3. Preserve an intentional value already used by active UI. Remove or replace it
   only when the authored design decision changes and every affected use is
   migrated in the same synchronization scope.
4. Add a value when an evidenced recurring relationship cannot be expressed by
   the current scale. Do not add a value for a one-off Component-local
   engineering constant.
5. Store the resolved unique values in ascending order. Let product evidence
   determine the count instead of fitting a fixed preset.

## Relationship model

| Range | Responsibility |
| --- | --- |
| Small values | Relationships inside controls and tightly coupled content |
| Middle values | Component padding and repeated-item separation |
| Large values | Section and region separation |

Spacing is primitive-only. Do not create semantic spacing tokens or use the
scale to encode Component names.

## Body contract

Write `Density`, `Scale rationale`, `Relationship rules`, `Usage`, and
`Prohibitions`.

## Completion gate

- Frontmatter contains `unit: px` and unique strictly ascending values.
- Every value has an evidenced relationship, and every repeated active spacing
  value is either represented or deliberately migrated with its dependents.
- The smallest and largest values both have demonstrated product uses.
- Component dimensions, icon sizes, breakpoints, and layout widths remain with
  their actual owners.

## Sources

- Carbon 2x Grid: https://carbondesignsystem.com/elements/2x-grid/overview/
