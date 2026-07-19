---
name: design-system-check
description: Audit whether authored `.design` sources, generated outputs, artifact links, implementation, Storybook, tests, and rendered UI remain synchronized. Use for validation, drift reports, implementation or visual conformance, and stale or unverified areas. This Skill is read-only; use the owning lifecycle Skill for repairs.
---

# Check Design-System Synchronization

Establish what is verified, drifted, missing, or unverified without changing it.

## Preconditions

- Define the requested audit scope before running checks.
- Do not turn a check request into source or implementation repair.
- Missing initialization is an audit finding, not permission to initialize.

## Inputs and inspection

1. Read `../../shared/doctrine/CONTRACT.md`,
   `../../shared/doctrine/ROUTING.md`,
   `../../shared/doctrine/grounded-authoring.md`, and
   `../../shared/doctrine/CLI.md`.
2. Inspect available authored sources, config roots, linked artifacts,
   implementation and use sites, stories, tests, and rendered evidence.
3. Mark source quality, generated integrity, artifact traceability,
   implementation conformance, scenario coverage, and visual conformance as in
   scope or unverified.

## Execution

1. Run full `validate` and `generate --check`. Do not run write-mode `generate`.
2. Audit each in-scope Component body as a project contract. Verify that its
   statements own responsibility, anatomy, observable behavior, accessibility,
   or verification outcomes rather than research provenance or framework
   narration.
3. Trace Component frontmatter to actual files. For canonical CSS, inspect its
   cascade layer, value ownership, byte-identical target, and actual project
   consumption. Treat a hash match as copy freshness only.
4. Map every applicable Component `Verification` scenario to an executable or
   rendered assertion. Identify promises that are merely rendered, partially
   asserted, or absent from coverage.
5. Trace source decisions to implementation and use sites. Render every
   environment named by active sources and check geometry, semantics, visual
   state, content stress, input behavior, and reduced motion when applicable.
6. Verify that Storybook checks and any project-owned static build reflect the
   final sources rather than a pre-change build.
7. Report each category as verified, drifted, missing, or unverified and cite the
   inspected source, target, code, story, test, or rendering.

## Verification

- Every conclusion names the evidence it actually examined.
- Machine freshness is not presented as proof of semantic or visual conformance.
- Missing paths, stale hashes, uncovered promises, stale Storybook output, and
  unavailable rendered evidence remain distinct findings.
- No file was changed by the check.

## Transitions

- Route missing initialization to `design-system-init` only after the user asks
  for repair.
- Route all other repairs to `design-system-work`, then re-run the affected
  check scope.

Follow the transition protocol in `../../shared/doctrine/CONTRACT.md`.

## Completion

- Every requested category is verified, drifted, missing, or unverified.
- Remaining drift is assigned to its owning lifecycle stage without claiming
  unsupported synchronization.
