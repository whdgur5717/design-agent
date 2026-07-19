# Component Source

Record the resolved, reusable UI contract for this product. Write a
design-system documentation page that remains useful when the research source,
implementation library, or framework changes without changing the public
contract.

## Classification

| Candidate | Destination |
| --- | --- |
| Domain-independent role governed consistently across screens | `.design/components/<name>.md` |
| Repeated product or domain composition | `.design/patterns/<name>.md` |
| One-screen arrangement or code-only decomposition | Local implementation only |

Do not register something merely because it is implemented as a framework
component.

## Artifact frontmatter

Record files that actually exist for this Component:

```yaml
---
implementation: front/src/components/button/index.tsx
style: front/src/components/button/button.css
storybook: front/src/components/button/button.stories.tsx
tests:
  - front/src/components/button/button.test.tsx
---
```

- Keep paths relative to the project root and inside the matching roots in
  `.design/config.json`.
- Omit a field when the artifact does not exist. Never write a placeholder.
- Update links when `design-system-work` discovers, creates, moves, or removes
  the actual files.
- Treat `style` as the generated target for the same-name
  `.design/components/<name>.css` source.
- Record the real Storybook file under `storybook`, whether it provides visual
  cases, interaction assertions, or both. Record only standalone non-Storybook
  tests under `tests`.

## Evidence to contract

1. Retrieve external Component guidance through the CLI contract. Inspect
   Product and Foundation sources, related Components and Patterns, current
   implementation, use sites, stories, tests, and rendered behavior.
2. Sort each resulting fact by owner before writing:

   | Fact | Owner |
   | --- | --- |
   | Product responsibility, named anatomy relationship, observable behavior or layout, content rule, accessibility guarantee, verification scenario | Component body |
   | Reusable visual role or system-wide value | Matching Foundation |
   | Reusable selector, intrinsic sizing, containment, state styling, motion implementation | Same-name Component CSS |
   | Props, framework APIs, DOM structure, imports, selector application | Linked implementation |
   | Research source, comparison notes, discarded alternatives | Work evidence only |

3. Apply grounded authoring to each project decision. Write the resolved result,
   not the research narrative, candidate list, generic catalogue, or
   implementation explanation that led to it.
4. Match the language and established terminology of Product and adjacent design
   sources unless the user requests another documentation language.
5. Keep a sentence only when it helps a consumer understand when to use the
   Component, helps an implementer preserve its contract, or defines an
   observable result to verify.
6. Update frontmatter from actual project files. Use frontmatter for artifact
   traceability, not framework or styling policy.

## Document contract

Write these sections in this order. Give every section concrete content.

| Section | Content |
| --- | --- |
| Overview | Concise affirmative definition of the Component's product responsibility and reuse boundary |
| Anatomy | Named perceptible or behavioral parts and the relationships implementation must preserve |
| Behavior | Resolved states, interactions, layout behavior, content rules, and environmental changes, expressed as conditions and observable outcomes |
| Accessibility | Semantics, accessible name, keyboard, focus, target, and announced-state guarantees |
| Verification | Tool-independent scenarios covering every behavior or accessibility promise that can regress |

Add focused sections inside the matching required section when they make the
resolved contract easier to understand. Do not add empty sections to satisfy a
catalogue shape.

Keep Overview free of caveats, semantic alternatives, implementation notes, and
research comparisons. Put usage boundaries and observable restrictions under
Behavior, and put semantic alternatives or misuse under Accessibility or the
focused subsection that owns the distinction.

Fix the parts and relationships users depend on in Anatomy without prescribing a
DOM tree. Name only parts that carry a distinct perceptible or behavioral
responsibility.

## Verification scenarios

Write each scenario independently of a test runner:

1. starting condition and relevant state;
2. user or system action or environment;
3. observable visual, semantic, geometry, or state result.

Cover every promised behavior that can regress, including relevant state
transitions, semantics, geometry, content stress, modes, input methods, and
reduced-motion behavior. Do not claim a promise is covered merely because its
state is rendered. Map these scenarios to executable evidence during work; keep
tool-specific realization in the applicable integration guide.

Keep scenarios tool-independent in the body and artifact locations in
frontmatter. Do not add a second coverage registry. During the final audit,
derive the mapping from each scenario to the linked story, standalone test, or
rendered evidence; report any unmatched scenario as unverified.
