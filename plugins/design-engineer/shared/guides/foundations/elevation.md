# Elevation Foundation authoring

Use only for `.design/foundations/elevation.md`.

## Evidence gate

Map overlays, sheets, menus, floating actions, transient feedback, and base
surfaces in the actual product. Separate global stacking contexts from local
ordering before discussing shadows.

## Decision sequence

| Order | Decision | Completion criterion |
| ---: | --- | --- |
| 1 | Elevation model | Define what creates a new global context and what remains local | Every elevated product surface fits one context |
| 2 | Same-level distinction | Decide when stroke or surface color is enough | Shadow is not used merely because two surfaces touch |
| 3 | Representation | Assign surface color, stroke, and shadow responsibilities | Each representation has a use and a prohibition |
| 4 | Mode behavior | Check the model in every configured CSS mode | Depth remains legible in every mode without depending on an invisible shadow |
| 5 | Shadow tokens | Add only shadows required by the approved model | An empty `shadows` object is valid when color and stroke are sufficient |

Frontmatter owns shadow values only. Contexts, hierarchy, and representation
rules belong in the body. Shadow colors reference Color palette tokens.

## Body contract

Write `Model`, `Contexts`, `Representation`, `Mode behavior`, `Usage`, and
`Prohibitions`.

## Completion gate

- Global and local contexts are explicit.
- Every shadow has a value for every configured CSS mode and a named use.
- Layer surface colors remain owned by Color roles.
- Components are not assigned shadows by default.
