# Component CSS

Use this guide when a Component owns reusable CSS that must remain identical
between its authored source and project target.

## Source and target

For `.design/components/button.md`:

- `.design/components/button.css` is the authored source;
- the Markdown frontmatter `style` value is the generated target;
- the target sits inside a registered `paths.styles` root;
- the source always wins.

Copy the generated file byte-for-byte. Do not add a generated header, transform
syntax, merge target edits, or reverse-sync the target.

Treat a same-name CSS source without `style` frontmatter as incomplete. Link its
real project target or remove the unused source.

## Cascade contract

Wrap all canonical Component rules in `@layer components`. This gives copied CSS
one stable cascade tier and keeps project utility overrides predictable. Keep
selector naming, imports, CSS Modules, Tailwind utilities, and class composition
inside the project's existing styling architecture.

Inspect the actual code and runtime to prove that the generated target
participates in the Component. Do not infer one required import or
selector-application pattern.

## Value ownership

Assume the project's generated token CSS is loaded.

| Value | Owner |
| --- | --- |
| Existing reusable visual or interaction decision | Matching Foundation custom property |
| New system-wide value reused across Components | Matching Foundation, authored before Component CSS |
| Intrinsic calculation or Component-local engineering constant | Canonical Component CSS |

Do not add a global Foundation value merely to avoid a literal. Do not create a
parallel `component.*` token scale. Keep a Component-local value only when it
does not pretend to be a reusable system decision.

## Engineering contract

Encode the reusable behavior the Component actually needs: layout, intrinsic
sizing, containment, state styling, stacking, isolation, transform origin,
motion, input-mode behavior, and similar details when they apply.

Trace each rule to the Component contract, a governing Foundation, platform
behavior, or inspected product evidence. Do not manufacture a technique
checklist.

## Synchronization

1. Change the `.design` CSS source first.
2. Run `generate` to copy it to the linked target.
3. Update implementation through the project's existing styling boundary.
4. Render the Component to verify cascade, geometry, state, and consumer
   overrides required by the source.
5. Run `generate --check`; treat a hash mismatch as drift even when the rendered
   UI still looks acceptable.
