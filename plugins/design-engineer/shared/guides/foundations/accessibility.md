# Accessibility Foundation authoring

Use only for `.design/foundations/accessibility.md`.

## Evidence gate

Identify legal or organizational requirements, supported platforms, input
methods, content languages, assistive-technology expectations, and product risk.
Use WCAG 2.2 AA as the default baseline unless evidence requires AAA or a
platform-specific extension.

## Decision sequence

| Area | Decision | Completion criterion |
| --- | --- | --- |
| Standard | AA or AAA baseline | The selected level has a product or policy reason |
| Keyboard | Navigation order, activation, dismissal, and escape behavior | Every interactive pattern is reachable and operable |
| Focus | Visibility, obstruction, and restoration | Focus location remains apparent through overlays and updates |
| Targets | Minimum width and height for the supported platforms | Exceptions are explicit and standards-compliant |
| Color | Text, non-text, and state contrast | Color guides point to this policy rather than redefining it |
| Motion | Reduced-motion behavior | No information requires animation |
| Content | Names, errors, instructions, and status announcements | Meaning is available to assistive technology |

## Body contract

Write `Standard`, `Keyboard`, `Focus`, `Targets`, `Color and contrast`, `Motion`,
and `Content`.

## Completion gate

- Frontmatter records the baseline standard and minimum target.
- Every other Foundation links its accessibility decisions to this policy.
- Product-specific exceptions identify the applicable success criterion.

## Sources

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WCAG Target Size Minimum: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
