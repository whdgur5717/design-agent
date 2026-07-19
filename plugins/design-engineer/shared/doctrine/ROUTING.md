# Design System Routing

Use this map after selecting the lifecycle Skill. Follow the required pipeline,
then load only the source and integration guides that apply to the target.

When a request changes authored design intent, read
`../../shared/doctrine/grounded-authoring.md` before its source guide.

## Synchronization pipeline

Follow this order for every changed reusable Component. Skip a stage only when
its artifact is outside the user's requested scope and record the resulting
dependent as not synchronized.

| Stage | Action | Exit gate |
| --- | --- | --- |
| Evidence | Read the current project, use sites, rendered behavior, and the exact external Component guidance described by `CLI.md` | Required project decisions and applicable platform guarantees are identified |
| Contract | Apply `../../shared/guides/sources/component.md` and affected Foundation guides | The Component body contains resolved project decisions and tool-independent verification scenarios; artifact frontmatter names only actual files |
| Canonical CSS | Apply `../../shared/guides/work/component-css.md` when reusable CSS exists | The same-name CSS source has one linked target and a deterministic cascade layer |
| Projection | Run targeted `validate`, then `generate` | Authored sources validate and registered outputs are current before implementation changes |
| Implementation | Update the actual project code through its existing framework and styling boundaries | Code and use sites express the active sources; linked CSS is consumed through the project's own mechanism |
| Executable evidence | Map every applicable Component verification scenario to Storybook or the project's existing test surface | Each scenario is verified or explicitly unverified; configured Storybook renders actual code |
| Render | Inspect every affected state, mode, width, content condition, and input environment named by active sources | Required rendered outcomes are observed; generated Storybook output is rebuilt when the project owns it |
| Audit | Run the affected scope through `design-system-check` | Source, generated output, implementation, executable evidence, and rendering are verified without unsupported completion claims |

## Source routes

| Target | Required guides, in order |
| --- | --- |
| Initialize the system | `../../shared/guides/sources/product.md`, then the Foundation phases below |
| Change Product intent | `../../shared/guides/sources/product.md` |
| Change a Foundation | The matching Foundation guide |
| Change an Asset | `../../shared/guides/sources/asset.md`, then affected Foundation guides |
| Change a Component | `../../shared/guides/sources/component.md`, then affected Foundation guides and the synchronization pipeline above |
| Change a Pattern | `../../shared/guides/sources/pattern.md`, then affected Component and Foundation guides |
| Implement local visible UI | Active Product, Foundation, Component, and Pattern guides governing the target |

## Conditional integration routes

- During initialization, inspect the project for Storybook. If it exists, read
  `../../shared/guides/integrations/storybook.md` and register its existing root.
  If it does not exist, ask once whether the user wants setup. Declining is not a
  blocker and leaves Storybook paths absent.
- During Component work, read
  `../../shared/guides/work/component-css.md` only when a same-name CSS source or
  `style` link is in scope.
- During Component work, read
  `../../shared/guides/integrations/storybook.md` whenever Storybook
  configuration exists, even when its discovery root has not been registered
  yet. Complete that initialization prerequisite, then resume the Component
  pipeline. When Storybook is absent, use the project's existing test and render
  surfaces without offering setup repeatedly.

## Foundation initialization phases

Complete and validate each phase before advancing.

| Phase | Foundation | Guide |
| --- | --- | --- |
| Constraints | Accessibility | `../../shared/guides/foundations/accessibility.md` |
| Primitives | Color | `../../shared/guides/foundations/color.md` |
| Primitives | Typography | `../../shared/guides/foundations/typography.md` |
| Primitives | Spacing | `../../shared/guides/foundations/spacing.md` |
| Primitives | Radius | `../../shared/guides/foundations/radius.md` |
| Dependent systems | Elevation | `../../shared/guides/foundations/elevation.md` |
| Dependent systems | Motion | `../../shared/guides/foundations/motion.md` |
| Dependent systems | State | `../../shared/guides/foundations/state.md` |
| Dependent systems | Iconography | `../../shared/guides/foundations/iconography.md` |
| Structure | Layout | `../../shared/guides/foundations/layout.md` |
| Structure | Responsive | `../../shared/guides/foundations/responsive.md` |

## Source ownership

| Source | Owns | Does not own |
| --- | --- | --- |
| `.design/config.json` | CSS mode configuration, generated integrations, project discovery roots | Individual Component artifact paths |
| `.design/product.md` | Product facts, references, constraints, desired and rejected qualities | Foundation values |
| `.design/foundations/*.md` body | Judgment, rationale, usage rules, prohibitions | Duplicate structured values |
| `.design/foundations/*.md` frontmatter | Structured Foundation decisions | Explanatory prose |
| `.design/components/<name>.md` body | Resolved Component responsibility, anatomy, observable behavior, accessibility guarantees, and verification scenarios | Research provenance, framework syntax, or copied CSS |
| `.design/components/<name>.md` frontmatter | Actual implementation, style target, Storybook, and test paths | Project-wide discovery roots |
| `.design/components/<name>.css` | Canonical layered Component CSS when reusable CSS exists | How application code imports or applies it |
| Generated Component CSS target | Exact copy of its same-name source | Authored decisions or reverse updates |
| `.design/patterns/*.md` | Repeated product composition and state flow | General Component contracts |
