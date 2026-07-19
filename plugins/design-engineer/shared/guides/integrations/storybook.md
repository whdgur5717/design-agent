# Storybook Integration

Use Storybook as an optional project integration for rendering actual
Components, documenting authored states, and executing the Component's
tool-independent verification scenarios.

## Initialization

1. Inspect package files and Storybook configuration instead of relying only on
   `.design/config.json`.
2. When Storybook is configured, preserve its framework, conventions, and
   scripts, then register its existing discovery root under `paths.storybook`.
3. When Storybook is absent during initialization, ask once whether to set it up.
   A refusal does not block initialization.
4. When setup is approved, use the path appropriate to the project's framework
   and package manager, verify it runs, then register its root. The bundled CLI
   does not install Storybook.

## Component stories

- Import and render the implementation recorded by Component frontmatter. Do not
  reproduce the Component with story-only markup.
- Derive stories from resolved variants, states, content cases, widths, modes,
  and input conditions in the Component source.
- Keep controls within the authored public contract.
- Record the real story file under Component `storybook` frontmatter.

## Scenario coverage

Map every applicable Component `Verification` scenario to one evidence owner:

- a story rendering an observable visual or geometry case;
- a Storybook interaction assertion;
- an existing standalone or browser test when Storybook is not the right
  execution surface;
- `unverified` when the required environment is unavailable.

Keep the scenario in the Component body and the Storybook file location in
frontmatter. Express the mapping through descriptive story and assertion names;
let the final audit derive coverage from the linked artifacts instead of writing
a duplicate mapping document.

Translate each Storybook-owned interaction scenario into:

1. story setup for the starting condition;
2. interaction through the project's Storybook interaction API;
3. assertions on the exact observable result promised by the Component.

Use a `play` function when that is the project's interaction mechanism. Do not
duplicate the same assertion in a standalone test merely to populate
frontmatter. Rendering a state without asserting its promised outcome does not
count as behavior coverage.

## Final evidence

Open the affected stories and inspect every environment required by the source.
Compare rendered behavior with Product, Foundation, Component, and Pattern
contracts. Run configured interaction, accessibility, visual, and production
build checks after the final source change. Rebuild project-owned static
Storybook output before treating it as evidence.

Record unavailable checks as unverified. Do not use a successful Storybook build
as proof that interaction assertions, accessibility checks, or visual outcomes
passed unless those checks actually ran.
