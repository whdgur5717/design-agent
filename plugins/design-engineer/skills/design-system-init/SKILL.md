---
name: design-system-init
description: Initialize or resume a project-local design system whose authored sources live under `.design`. Use when the design-system source boundary, schema-v2 config, Product source, required Foundations, or project integration registry is missing or incomplete. Do not use for ordinary changes after initialization or for a read-only drift check.
---

# Initialize the Project Design System

Establish the project-owned sources and integration roots that later work keeps
synchronized.

## Preconditions

- Run from the project root that will own `.design`.
- Treat initialization as incomplete when the current config does not satisfy the
  schema documented in `../../shared/doctrine/CLI.md`.
- Do not replace existing authored decisions with generic defaults.
- Keep technical implementation choices out of the initialization interview.
  Discover repository structure and preserve current framework, styling, and
  test conventions instead of asking the user to choose them.

## Inputs and inspection

1. Read `../../shared/doctrine/CONTRACT.md`,
   `../../shared/doctrine/ROUTING.md`,
   `../../shared/doctrine/grounded-authoring.md`, and
   `../../shared/doctrine/CLI.md`.
2. Inspect project package files, source roots, styling entry points, test setup,
   Storybook configuration, and every existing file under `<cwd>/.design`.
3. Classify each existing source as complete, incomplete, or invalid before
   writing.

## Execution

1. Run this plugin's root-level `scripts/design-system.mjs` with
   `scaffold --root <cwd>`.
2. Derive `.design/config.json` from inspected repository facts. Preserve
   applicable CSS mode and integration decisions, and register only existing
   project directories under `paths.components`, `paths.styles`,
   `paths.storybook`, and `paths.tests`. Do not interview the user about paths,
   framework APIs, selectors, CSS loading, or test commands.
3. Follow the conditional Storybook route in
   `../../shared/doctrine/ROUTING.md`. Register existing Storybook without asking
   the user to redesign its setup. When it is absent, ask only for setup consent;
   after approval, derive the technical setup from the project.
4. Read `../../shared/guides/sources/product.md`, gather evidence, apply the
   decision protocol, and complete `.design/product.md`.
5. Follow the Foundation initialization phases in the routing document. Load
   each named guide directly and validate each phase before advancing.
6. Register only reusable Assets, Components, and Patterns demonstrated by the
   existing product. Apply their routed guides inside initialization; do not
   create hypothetical catalogue entries.
7. Run full `validate`, `generate`, and `generate --check`.

## Verification

- The config validates and every registered path exists outside `.design`.
- Existing authored decisions remain intact unless explicitly changed.
- Product and required Foundations pass their source gates.
- Every output reported by `generate --check` is fresh.
- Optional Storybook setup is either verified or explicitly declined.
- No technical implementation preference was added to Product or Foundation
  interviews.

## Transitions

- After initialization, use `design-system-work` for any source or UI change.
- Use `design-system-check` when the requested outcome is a read-only audit.

Follow the transition protocol in `../../shared/doctrine/CONTRACT.md`.

## Completion

- The project has one valid source boundary and current generated outputs.
- Project discovery roots describe the actual repository rather than guessed
  future structure.
- Any unavailable integration or evidence is stated without blocking unrelated
  initialization.
