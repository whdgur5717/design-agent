# Color Foundation Authoring

Machine contract: `foundationSchemas.color` in `src/schema/foundation.ts`

Method references:

- Leonardo palette tooling: https://leonardocolor.io/ai-tools.html
- WCAG 2.2 contrast: https://www.w3.org/TR/WCAG22/

## Fixed contract

| Decision          | Rule                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Palette naming    | `color.palette.<physical-hue>-<100..900>`                                                                                   |
| Step meaning      | `100` is lightest; `900` is darkest in every configured mode                                                                |
| Palette inventory | Declare the physical hue families required by the governed product                                                          |
| Modes             | Author every confirmed palette family completely in every CSS mode configured by the project                                |
| Role naming       | `color.<property>.<role>[-<variant>][-<state>]`                                                                              |
| Property          | Use exactly `fg`, `bg`, or `stroke`                                                                                          |
| Role              | Name the product purpose, not a physical hue, component, screen, or raw value                                               |
| Variant           | Add an emphasis or layer distinction within one role only when the product uses that distinction                           |
| State             | Put the interaction state last; add it only when it maps differently from its parent token                                 |
| Static colors     | Store black, white, and transparent under `static`; add complete black or white alpha scales only when the product needs them |
| Data colors       | Add data-visualization palettes only when the product requires them                                                         |

Palette names describe physical color identity. Semantic names describe why a
color is used.

## Authoring sequence

1. Inspect the product source, representative UI, styling code, assets, every
   interaction and validation state, supported modes, references, and
   anti-references. Completion: existing color use, missing needs, desired
   qualities, and rejected qualities are explicit.
2. Determine the complete semantic mapping before choosing values:
   - audit every color use in the product, including interaction, validation,
     selection, disabled, loading, overlay, and focus treatments;
   - group uses only when they have the same product purpose;
   - assign each group one canonical Role word and record that vocabulary in
     `Role rules`; use that word everywhere the purpose recurs;
   - split a Role into Variants only for product-used emphasis or layer
     distinctions;
   - add a State beneath its unsuffixed parent only when that state needs a
     different semantic mapping;
   - name every resulting combination with the Property, Role, Variant, State
     convention;
   - present the complete mapping and obtain explicit user confirmation.
     Completion: every audited color use resolves to exactly one semantic token.
3. Produce two or three complete directions covering every configured mode for
   the confirmed inventory. Ask the user to choose a direction, not individual
   generator controls.
4. Use an appropriate perceptual color space to create nine ordered values for
   every confirmed palette family and mode. Store only final color values in
   frontmatter; do not store generator controls.
5. Map every semantic token in every `roles.<mode>` record. The mode maps must
   contain identical token names. Do not generate a predetermined token
   count or a complete cross-product of possible Roles, Variants, and States.
   Generate every combination found by the product audit and no unused
   combinations. A State token must have its unsuffixed parent token and must map
   differently from that parent in at least one mode; otherwise omit it.
6. Declare every product-used foreground/background pair in `contrastChecks`.
   Verify normal text at 4.5:1, large text and required UI/graphics at 3:1, and
   an enhanced text option at 7:1 when the product requires it.
7. Write the body and run targeted Color validation.

## Frontmatter ownership

| Field            | Decision stored                                                  |
| ---------------- | ---------------------------------------------------------------- |
| `palette.<mode>` | Final values for every confirmed physical hue and step in one configured mode |
| `static`         | Mode-independent colors and any confirmed alpha scales           |
| `roles.<mode>`   | Primitive alias for every semantic role token in one configured mode |
| `contrastChecks` | Every product-used semantic pair whose contrast must be verified |

## Completion gate

Do not validate Color or advance to another Foundation until all of the following
are true:

- the primitive palette and semantic mapping are explicitly confirmed;
- every confirmed palette family has all nine steps in every configured mode;
- every `roles.<mode>` record contains identical semantic token names;
- every role resolves to an existing palette or static token;
- every State token has its unsuffixed parent and a distinct mapping in at least
  one mode;
- every product-used foreground/background pair is present in `contrastChecks`;
- every declared pair passes its required contrast in every configured mode.

Validation enforces agreement between all mode role maps, token references, and
declared contrast checks. It cannot infer unrecorded color uses from arbitrary
product source. The exhaustive source audit, canonical vocabulary recorded in
`Role rules`, and explicit confirmation establish whether the semantic mapping
and UI pairings are complete.

## Required body sections

`Direction`, `Palette rationale`, `Role rules`, `Mode behavior`,
`Accessibility`, and `Prohibitions`.

Explain hierarchy, emphasis, layer behavior, and color-independent meaning in
the body. Do not repeat color values there.
