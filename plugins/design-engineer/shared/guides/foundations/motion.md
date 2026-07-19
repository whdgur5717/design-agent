# Motion Foundation authoring

Use only for `.design/foundations/motion.md`.

## Fixed token scale

The frontmatter values are fixed by `foundationSchemas.motion` in
`src/schema/foundation.ts`: duration, easing, distance, scale, and blur families
follow the bundled transitions.dev scale.
Do not ask the user to tune these values during initialization.

## Evidence gate

Inspect navigation changes, disclosure, overlays, validation, loading, data
updates, supported devices, and reduced-motion requirements. Identify what each
visible transition must explain: continuity, origin, hierarchy, feedback, or
state change.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Motion character | Describe pace and physicality using actual product interactions | Character maps to named token families rather than adjectives alone |
| 2 | Usage mapping | Map interaction categories to duration, easing, distance, scale, and blur tokens | Every approved transition has a reason and reduced-motion behavior |
| 3 | Restraint | Identify state changes that should remain instant | Motion is not added to routine actions without explanatory value |
| 4 | Reduced motion | Replace spatial motion with opacity or instant state where needed | No required information depends on motion |

## Body contract

Write `Character`, `Usage mapping`, `Reduced motion`, and `Prohibitions`.

## Completion gate

- Frontmatter exactly matches the fixed schema.
- Every motion rule explains a state relationship.
- Reduced-motion behavior is specified for every spatial transition family used.

## Sources

- Bundled reference: `../../shared/references/transitions-dev/REFERENCE.md`
- WCAG Animation from Interactions: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
