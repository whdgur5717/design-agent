# Grounded Authoring

Turn project evidence and explicit user confirmations into authored design
decisions. Keep design authorship separate from repository mechanics and
implementation choices.

## Evidence order

| Priority | Evidence | Use |
| --- | --- | --- |
| 1 | The user's explicit product and taste statements | Establish the strongest design recommendation, then confirm or use explicit delegation |
| 2 | Existing product UI, content, and workflows | Establish actual product constraints and recurring decisions |
| 3 | Existing design sources and rendered behavior | Preserve active system decisions and identify drift |
| 4 | User-provided references and anti-references | Extract named qualities and translate them into project-specific rules |
| 5 | Primary standards and official library documentation | Establish technical and accessibility guarantees |
| 6 | Agent inference | Label the evidence and expose a material design alternative when one exists |

## Decision boundary

Classify each unresolved item before asking a question.

| Class | Resolution |
| --- | --- |
| Product or design decision | Ask for confirmation unless the user delegated evidence-backed recommendations |
| Existing repository fact | Inspect the project and record the fact; do not ask the user to choose it |
| Technical implementation choice | Follow the project's current framework, styling, file, and test conventions; keep it out of the design interview |
| Optional tool installation or external side effect | Ask once for consent, then choose the implementation path from the repository |
| Conflicting or missing technical evidence | Report the exact blocker; do not disguise it as a taste or design question |

Product or design decisions include product responsibility, taste, reusable
anatomy, supported behavior, visual hierarchy, system-wide roles, and authored
accessibility policy. Repository and implementation choices include source
folders, framework APIs, DOM composition, selector and class strategy, CSS
loading, package-manager commands, Storybook framework, and test-runner APIs.

## Decision protocol

1. Inventory only the product and design decisions the routed source will own.
   State plugin invariants as constraints. Keep repository facts and technical
   implementation choices in the inspection and execution plan rather than the
   question inventory.
2. Gather evidence for each inventoried decision. Separate observed product
   facts, existing authored decisions, standards, inference, and prior user
   statements.
3. Ask one unresolved product or design decision at a time. Include the relevant
   product or taste context, the evidence-backed recommendation, a material
   alternative when one exists, and an explicit request to confirm or choose.
   Skip the question when the user explicitly delegated recommendations.
4. Resolve technical implementation from inspected repository conventions. Do
   not ask the user to select a framework API, file layout, CSS application
   mechanism, selector name, Storybook API, or test API during design authoring.
5. Write confirmed or delegated design decisions to their owning source. Put
   structured machine decisions in frontmatter and judgment in the body. Keep
   implementation resolutions in their linked code or configuration owner.
6. Run targeted validation before authoring another dependent source.

## Completion gate

- Every authored design decision has user confirmation or explicit delegation.
- Every technical implementation resolution traces to the current repository or
  a named platform guarantee rather than an unnecessary user preference.
- No design source contains a framework or tooling choice that belongs to linked
  implementation.
