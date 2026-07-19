# Design System Contract

Keep project-owned design decisions, generated files, actual UI implementation,
executable examples, and rendered behavior synchronized over time.

## Source model

| Surface | Responsibility |
| --- | --- |
| `.design/config.json` | CSS mode settings, generated integrations, and project discovery roots |
| `.design/product.md` | Product facts, constraints, references, and rejected qualities |
| `.design/foundations/*.md` | Reusable system-wide judgments and structured Foundation decisions |
| `.design/assets/*.md` | Provenance and governed use of reusable assets |
| `.design/components/<name>.md` | Resolved reusable Component contract plus links to its actual artifacts |
| `.design/components/<name>.css` | Optional authored Component CSS source |
| `.design/patterns/*.md` | Repeated product compositions and state flows |
| Generated outputs | Exact projections of authored sources; never a second source of truth |
| Implementation | Framework-specific realization of active sources |
| Stories and tests | Executable evidence for the behavior promised by active sources |
| Rendered evidence | Proof that implementation expresses the authored contract |

## Invariants

- Authored sources under `<cwd>/.design` own project design intent.
- Change an authored source first, then refresh every derived file and affected
  implementation.
- Preserve existing authored decisions unless the current request changes them.
- Give every reusable decision one active source owner.
- Author decisions only from project evidence and explicit confirmation or
  delegation.
- Use external guidance, standards, library documentation, code, and rendered UI
  as authoring evidence. Keep research provenance and framework narration out of
  authored Component bodies; those bodies contain the resulting project
  contract.
- Preserve the project's framework and styling conventions. The plugin records
  artifact locations but does not prescribe how application code imports CSS,
  names selectors, or composes classes.
- Wrap canonical Component CSS in the shared `components` cascade layer. Copy a
  linked target byte-for-byte from its same-name source; never merge or
  reverse-sync the target.
- Do not claim implementation or visual conformance without inspecting the
  corresponding code or rendered evidence.
- Treat unavailable required evidence as unverified. Do not use
  `synchronized`, `conformant`, or equivalent completion language for a scope
  that still contains drift, missing evidence, or unverified rendering.

## Lifecycle ownership

| Skill | Owns |
| --- | --- |
| `design-system-init` | Establishing the `.design` boundary and project integration registry |
| `design-system-work` | Changing design intent, synchronizing every affected artifact, and completing an affected-scope audit |
| `design-system-check` | Read-only validation and drift reporting |

## Stage transitions

When the active Skill discovers a prerequisite owned by another lifecycle
stage:

1. Preserve the original target, inspected evidence, and unresolved outcome.
2. Name the required stage and why it owns the prerequisite.
3. Load that sibling Skill's `SKILL.md` and complete only the prerequisite.
4. Resume the original Skill and re-check its preconditions.

Do not treat a stage transition as permission to broaden the user's requested
outcome.
