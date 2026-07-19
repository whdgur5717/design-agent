# CLI Contract

Run this plugin's root-level `scripts/design-system.mjs` with Node.js.

Every command accepts `--root <path>`. It identifies the project that owns
`.design` and defaults to the current working directory.

```sh
node scripts/design-system.mjs scaffold --root <project-root>
node scripts/design-system.mjs validate --root <project-root>
node scripts/design-system.mjs generate --root <project-root>
node scripts/design-system.mjs generate --check --root <project-root>
```

## Configuration schema

`.design/config.json` uses schema version 2:

```json
{
  "schemaVersion": 2,
  "css": {
    "defaultMode": "light",
    "modes": {
      "light": { "selector": ":root" },
      "dark": { "selector": "[data-theme=dark]" }
    }
  },
  "integrations": [],
  "paths": {
    "components": ["front/src/components"],
    "styles": ["front/src/styles"],
    "storybook": ["front/src"],
    "tests": ["front/src"]
  }
}
```

Every `paths` value is a project-root-relative discovery root. Record only
existing directories outside `.design`. These roots are not a per-artifact
registry; each Component document records its own actual files.

## Commands

| Command            | Responsibility                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| `scaffold`         | Create the authored workspace and a schema-v2 config without replacing existing files                |
| `validate`         | Validate registered sources, project roots, Component structure, artifact links, canonical CSS layering, and output ownership |
| `generate`         | Refresh tokens, configured integrations, and linked Component CSS targets                            |
| `generate --check` | Compare generated outputs with their sources without writing                                         |

`generate` reads `.design/components/<name>.md`. When its `style` frontmatter is
present, `.design/components/<name>.css` is the source and the `style` path is
the target. Generation copies the source bytes exactly. `generate --check` uses
SHA-256 to detect missing or changed targets and reports both source and target.

Component validation requires ordered, non-empty `Overview`, `Anatomy`,
`Behavior`, `Accessibility`, and `Verification` sections. A same-name CSS source
requires a `style` target and must place its canonical rules in
`@layer components`. These checks prove document shape and artifact integrity;
they do not prove that prose is relevant, implementation conforms, scenarios are
covered, or rendering is correct.

The CLI does not install Storybook, choose project test commands, inspect CSS
imports, or decide how implementation code consumes selectors. Skills own those
project-specific operations.

## Component guidance lookup

Before changing a reusable Component contract, query the published engineering
guidance registry:

```sh
npx -y @jongh/cli@4.1.0 guide <component>
```

Use the returned Markdown to identify domain-independent HTML, accessibility,
interaction, layout, CSS, and maintenance constraints. Resolve those constraints
against the project, then author the resulting project contract. Do not copy the
lookup narrative, its source identity, or implementation-specific examples into
the Component body.

When the exact lookup returns no guidance:

1. Describe the Component by semantic role, interaction model, state ownership,
   and containment behavior.
2. Query at most three behaviorally analogous primitives.
3. Keep only transferable platform and engineering guarantees.
4. Do not inherit an analogue's variants, visual hierarchy, anatomy, or product
   scope.
5. If no credible analogue resolves the question, use primary standards and
   official platform documentation.
