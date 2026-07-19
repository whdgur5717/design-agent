---
name: design-system-work
description: Change project-owned design intent or visible UI and keep `.design` sources, generated outputs, implementation, Storybook, tests, and rendered behavior synchronized. Use for Foundation, Asset, Component, Pattern, page, screen, reusable UI, or visual interaction work after initialization. Do not use for initialization or a read-only drift report.
---

# Change and Synchronize the Design System

Carry every post-initialization change from its original design source through
the actual code, executable evidence, rendered result, and final audit.

## Preconditions

- `.design/config.json` and `.design/product.md` must satisfy the current
  contract. If they do not, complete `design-system-init` and resume here.
- Determine whether the request is source-only or includes implementation. Do
  not add implementation work to a source-only request unless it is required to
  restore an already registered derived output.

## Inputs and inspection

1. Read `../../shared/doctrine/CONTRACT.md`,
   `../../shared/doctrine/ROUTING.md`, and
   `../../shared/doctrine/CLI.md`.
2. Read Product intent, every governing source, current implementation and use
   sites, linked stories and tests, and available rendered evidence.
3. Classify the target as Product, Foundation, Asset, Component, Pattern, or
   local implementation. Load only the matching routes and conditional guides.

## Execution

1. Inventory the requested decision and every affected dependent.
2. For changed design intent, read
   `../../shared/doctrine/grounded-authoring.md`, apply the routed source guide,
   and write only confirmed or delegated decisions to the original `.design`
   owner.
3. For Component work, follow the complete synchronization pipeline in
   `../../shared/doctrine/ROUTING.md`. Convert research into the project-owned
   contract, write tool-independent `Verification` scenarios, and update
   frontmatter from actual project files.
4. When Component CSS applies, change the same-name `.design` CSS source first
   and follow `../../shared/guides/work/component-css.md`.
5. Run targeted `validate`, then `generate`. Never edit a generated file as the
   origin of a change.
6. When implementation is in scope, update it through the project's existing
   framework and styling conventions. Do not invent a reusable rule, state, or
   raw design value without an active source owner.
7. When Storybook configuration exists, follow
   `../../shared/guides/integrations/storybook.md`: render actual code, derive
   stories from the Component contract, map every applicable verification
   scenario to evidence, and update the `storybook` link. If configuration exists
   but its root is unregistered, complete that initialization prerequisite and
   resume here.
8. Run applicable project tests and Storybook checks. Render the affected widths,
   modes, states, content conditions, and input environments named by active
   sources. Correct implementation drift; do not silently rewrite authored
   intent.
9. Run full `validate` and `generate --check`.
10. Transition the affected scope to `design-system-check` for a read-only final
    audit. Return here for every finding that requires repair, then repeat the
    audit until the requested scope is verified or explicitly unverified.

## Verification

- Every changed reusable decision has one `.design` owner.
- Component artifact links resolve to actual files in registered roots.
- Linked Component CSS is byte-identical to its source.
- The final audit traces every applicable Component verification scenario to
  executable or rendered evidence; rendering a state alone does not prove its
  outcome.
- Configured Storybook uses the real implementation and its final checks and
  build are current.
- Rendered evidence covers applicable environments.
- The final read-only audit distinguishes verified, drifted, missing, and
  unverified categories.

## Transitions

- Use `design-system-init` only for a missing or invalid initialization boundary,
  then resume the original work target.
- Use `design-system-check` as the mandatory final gate for the affected scope
  and for any separately requested read-only audit.

Follow the transition protocol in `../../shared/doctrine/CONTRACT.md`.

## Completion

- Claim synchronization only when source, generated outputs, code, stories,
  tests, and rendered behavior required by the requested scope are verified.
- When the user deliberately limits work to authored sources, report the source
  change and every unpropagated dependent without calling the wider system
  synchronized.
- Treat unavailable required tests or rendering as incomplete evidence, not a
  successful synchronization result.
- Unrelated dependents remain identified rather than silently expanded into the
  task.
