# Transitions.dev Reference

Twenty-one portable CSS transitions, each namespaced under `t-*` selectors with semantic CSS custom properties. Drop-in: paste the snippet, wire the documented HTML hooks, done. No framework dependencies, no demo-specific markup, and every snippet ships a `prefers-reduced-motion` guard.

This file is bundled motion reference. Read it when the routed motion guide
points here, then load the one matching transition reference file before editing
or auditing motion.

## Quick reference

| Transition                     | When to use                                                                       | Reference                                                  |
| ------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Card resize**                | Tween a container's width or height when its layout state changes.                | [01-card-resize.md](./01-card-resize.md)                   |
| **Number pop-in**              | Re-enter each digit with a blurred slide when a number updates.                   | [02-number-pop-in.md](./02-number-pop-in.md)               |
| **Notification badge**         | Slide a small badge onto a trigger and pop the dot.                               | [03-notification-badge.md](./03-notification-badge.md)     |
| **Text states swap**           | Swap text in place with a blurred up-and-down transition.                         | [04-text-states-swap.md](./04-text-states-swap.md)         |
| **Menu dropdown**              | Open an origin-aware dropdown that grows from its trigger.                        | [05-menu-dropdown.md](./05-menu-dropdown.md)               |
| **Modal open / close**         | Scale-up modal dialog with a softer scale-down on close.                          | [06-modal.md](./06-modal.md)                               |
| **Panel reveal**               | Slide a panel into a region with a cross-blur.                                    | [07-panel-reveal.md](./07-panel-reveal.md)                 |
| **Page side-by-side**          | Slide between two side-by-side pages (list ↔ detail, step 1 ↔ step 2).            | [08-page-side-by-side.md](./08-page-side-by-side.md)       |
| **Icon swap**                  | Cross-fade two icons in the same slot with blur and scale.                        | [09-icon-swap.md](./09-icon-swap.md)                       |
| **Success check**              | Compose fade + rotate + Y-bob + path stroke-draw to celebrate a completed action. | [10-success-check.md](./10-success-check.md)               |
| **Avatar group hover**         | Distance-falloff lift on a row of items with a bouncy spring on return.           | [11-avatar-group-hover.md](./11-avatar-group-hover.md)     |
| **Error state shake**          | Per-segment cubic-bezier shake with auto-reverting border + message.              | [12-error-state-shake.md](./12-error-state-shake.md)       |
| **Input clear with dissolve**  | Fly-out + per-word streak when a text field is cleared.                           | [13-input-clear-dissolve.md](./13-input-clear-dissolve.md) |
| **Skeleton loader and reveal** | Pulse a placeholder, then cross-fade + cross-blur to the loaded content.          | [14-skeleton-reveal.md](./14-skeleton-reveal.md)           |
| **Shimmer text**               | Sweep a highlight band across muted text on a loop (pure CSS).                    | [15-shimmer-text.md](./15-shimmer-text.md)                 |
| **Tabs sliding**               | Slide the active pill between tabs in a segmented control.                        | [16-tabs-sliding.md](./16-tabs-sliding.md)                 |
| **Tooltip open/close**         | Delayed fade+scale in, instant out (pure CSS).                                    | [17-tooltip.md](./17-tooltip.md)                           |
| **Texts reveal**               | Staggered blurred rise for stacked text lines, quiet fade out.                    | [18-texts-reveal.md](./18-texts-reveal.md)                 |
| **Card hover tilt**            | Tilt a card in 3D toward the pointer with a cursor-tracked glare.                 | [19-card-tilt.md](./19-card-tilt.md)                       |
| **Plus to menu morph**         | Morph a circular trigger into the menu / panel it opens.                          | [20-plus-menu-morph.md](./20-plus-menu-morph.md)           |
| **Accordion expand**           | Grow / shrink a panel via grid-rows with a chevron flip.                          | [21-accordion.md](./21-accordion.md)                       |

## Decision rules

When the user asks for a transition, match against the visible UI element first, then the verb:

- **Trigger + small dot floating on top** → notification badge.
- **Trigger + surface that grows from it** → dropdown (anchored, origin-aware) or modal (centered, no anchor).
- **Surface that slides into a region of the page** → panel reveal.
- **Two screens, list ↔ detail or step 1 ↔ step 2** → page side-by-side.
- **Element changes width or height** → card resize.
- **Element's text content changes in place** → text states swap.
- **Two icons in the same slot** → icon swap.
- **A number updates** → number pop-in.
- **Confirmation / success / "done" moment** (checkmark, payment processed, file uploaded) → success check.
- **Hovering an item in a horizontal stack** (avatars, chips, segmented buttons, tag pills) → avatar group hover.
- **Form validation error / "this is wrong" feedback** (invalid field, wrong PIN, duplicate name) → error state shake.
- **Clearing a text field** (search box × button, filter reset) → input clear with dissolve.
- **Placeholder that loads then swaps to real content** (list row, card, profile header) → skeleton loader and reveal.
- **In-progress / "thinking" text that should feel alive** (loading label, streaming status) → shimmer text.
- **Small horizontal set of mutually-exclusive options with a moving highlight** (view switcher, segmented control, filter tabs) → tabs sliding.
- **Hover/focus hint that appears over a trigger** (icon tooltip, info bubble) → tooltip open / close.
- **Stacked headline + supporting line entering with rhythm** (hero copy, empty state, onboarding step) → texts reveal.
- **Card / tile that should react in 3D to the pointer on hover** (product card, cover art, membership card, with or without a light glare) → card hover tilt.
- **Circular trigger that becomes the surface it opens** (+ FAB grows into a menu / panel, compose button expands) → plus → menu morph. If the surface is a _separate_ popover that merely grows from the trigger, use menu dropdown instead.
- **Header with a collapsible body that grows / shrinks in height** (settings group, FAQ, filter section, "show more", disclosure) → accordion expand.
- **No clear match** -> show the quick reference and let the user pick. Don't guess.

If two transitions could fit, prefer the lower-overhead one (card resize over panel reveal, dropdown over modal, success check over a full modal celebration) unless the design clearly calls for the heavier surface. The success check is animation-only — if you also need to swap from a spinner to the check, pair it with **icon swap**.

## Motion tokens

The shared motion scale behind the twenty-one transitions — the same tokens the [transitions.dev](https://transitions.dev) Motion tokens tab exposes. They ship at the top of [`_root.css`](./_root.css), so once it's imported you can reference any of them as `var(--…)` (e.g. `transition: transform var(--duration-fast) var(--ease-smooth-out)`).

Motion audits map each existing value to a usage below, then suggest the token
to reference. Match on **usage**, not on the raw number — a 300ms modal close
still maps to `--duration-quick` (150ms).

**Durations**

| Token                  | Value   | Usage                                                      |
| ---------------------- | ------- | ---------------------------------------------------------- |
| `--duration-stagger`   | `40ms`  | per-item stagger offset                                    |
| `--duration-micro`     | `80ms`  | tooltip/path delay, shake segment, large stagger           |
| `--duration-quick`     | `150ms` | modal/dropdown close, text swap, tooltip appear            |
| `--duration-fast`      | `250ms` | icon swap, dropdown/modal open, tabs sliding, page slide   |
| `--duration-medium`    | `350ms` | panel close, toast close                                   |
| `--duration-slow`      | `400ms` | panel open, skeleton content reveal, input clear           |
| `--duration-very-slow` | `500ms` | emphasis moments, badge appear, text reveal, success check |

**Easings**

| Token                  | Value                               | Usage                                                                  |
| ---------------------- | ----------------------------------- | ---------------------------------------------------------------------- |
| `--ease-smooth-out`    | `cubic-bezier(0.22, 1, 0.36, 1)`    | modal/dropdown/panel open + close, page slide, resize, position change |
| `--ease-in-out`        | `ease-in-out`                       | icon swap, text swap, text reveal, skeleton reveal                     |
| `--ease-out`           | `ease-out`                          | tooltip open / close                                                   |
| `--ease-linear`        | `linear`                            | shimmer, skeleton pulse, spinner                                       |
| `--ease-bounce`        | `cubic-bezier(0.34, 1.36, 0.64, 1)` | badge pop open                                                         |
| `--ease-bounce-strong` | `cubic-bezier(0.34, 3.85, 0.64, 1)` | bouncy hover-out (avatar return)                                       |

**Distances**

| Token               | Value  | Usage                                                          |
| ------------------- | ------ | -------------------------------------------------------------- |
| `--distance-micro`  | `4px`  | text swap                                                      |
| `--distance-small`  | `6px`  | error shake (small segment)                                    |
| `--distance-base`   | `8px`  | badge diagonal reveal, page slide, error shake (large segment) |
| `--distance-medium` | `12px` | text reveal                                                    |
| `--distance-large`  | `30px` | check badge appear                                             |

**Scales**

| Token            | Value  | Usage              |
| ---------------- | ------ | ------------------ |
| `--scale-large`  | `0.96` | modal open / close |
| `--scale-medium` | `0.97` | dropdown open      |
| `--scale-small`  | `0.98` | tooltip open       |
| `--scale-tiny`   | `0.99` | dropdown close     |

**Blur**

| Token           | Value | Usage                                                              |
| --------------- | ----- | ------------------------------------------------------------------ |
| `--blur-small`  | `2px` | panel reveal, icon swap, text swap, skeleton reveal, number pop-in |
| `--blur-medium` | `3px` | page slide, text reveal                                            |
| `--blur-large`  | `8px` | success check open                                                 |

## Universal install

Copy [`_root.css`](./_root.css) into your project **once** and import it (or paste its `:root` block into your global stylesheet). It leads with the shared **motion-token scale** (`--duration-*`, `--ease-*`, `--distance-*`, `--scale-*`, `--blur-*` — see `## Motion tokens`), followed by the semantic tunable variables for **all twenty-one** transitions. Every snippet reads from these names — `--resize-*`, `--badge-*`, `--dropdown-*`, `--clear-*`, `--shimmer-*`, `--tabs-*`, `--tt-*`, `--stagger-*`, `--tilt-*`, `--morph-*`, `--acc-*`, and the rest.

Each reference file also restates just the variables that snippet needs, so you can install a single transition without pulling the whole block. Don't duplicate the block — if `_root.css` is already imported, skip re-pasting any per-snippet `:root`.

The `--pX-*` source tokens used by the live demo at [transitions.dev](https://transitions.dev) are intentionally **not** exported. Tunable values are renamed to semantic names so the user owns the design vocabulary. A few transitions (input clear, shimmer text, tabs, tooltip) carry **color** tokens that differ by theme — each reference file documents the `html[data-theme="dark"]` overrides.

## Output format

When inserting a transition into the user's project:

1. Confirm that active authored sources allow motion implementation without a
   pending design decision or user approval.
2. **Install the variables from `_root.css`** into the user's global stylesheet, but only if they aren't already there — or just the per-snippet `:root` block from the reference file if installing a single transition. If the universal block is already imported, do **not** duplicate it.
3. **Paste the chosen transition's CSS verbatim** from the relevant reference file. Do not rewrite selectors, do not collapse the transition into shorthand, do not strip `will-change`. The snippets are tuned and tested.
4. **Wire the documented HTML hooks** — class names (`.t-dropdown`, `.t-modal`, `.t-success-check`, `.t-avatar`, `.t-clear`, `.t-skel`, `.t-shimmer`, `.t-tabs`, `.t-tt`, `.t-stagger`, `.t-tilt`, `.t-morph`, `.t-acc`, …) and state attributes (`data-open`, `data-state`, `data-page`, `data-origin`, `aria-selected`, `aria-expanded`, `.is-open`, `.is-closing`, `.is-error`, `.is-shaking`, `.has-value`, `.is-clearing`, `.is-pulsing`, `.is-revealed`, `.is-shown`, `.is-hiding`, `.is-hover`, `.is-tilting`).
5. **Preserve the `@media (prefers-reduced-motion: reduce)` block.** Every snippet ships one. Removing it makes the component fail accessibility audits.
6. **For transitions that need JS** (dropdown, modal, text swap, number pop-in, page slide, success check, avatar group hover, error state shake, input clear, skeleton reveal, tabs sliding, texts reveal, card hover tilt, plus → menu morph, accordion expand), copy the small orchestration snippet from the reference file and adapt the selectors to the user's DOM. Keep the timing reads (`getComputedStyle(...)getPropertyValue("--…")`) so durations stay in sync with the `:root` values. Shimmer text and tooltip are **pure CSS** — no JS needed.

Keep the diff small: only edit the files needed to introduce the transition. Don't rename the user's existing variables, don't reformat unrelated CSS, don't pull in a motion library.

## Common mistakes to avoid

- **Stripping the close-state class cleanup** on dropdown/modal — without the `setTimeout` that removes `.is-closing`, the next open jumps from the closing scale instead of the resting pre-open scale.
- **Forgetting the reflow** in the text swap, number pop-in, success check replay, and error state shake — `void el.offsetWidth` (or `offsetHeight`) between class/attribute removal and re-addition is what guarantees the animation replays.
- **Animating a single container** instead of the inner pieces — for the badge, animate the dot, not the trigger; for page slide, animate the page sections, not the container.
- **Replacing `transition: …` with `transition: all`** — every snippet enumerates exact properties on purpose so unrelated style changes don't ride in for free.
- **Hardcoding the success check's `stroke-dasharray`** — the snippet ships `20` as a placeholder. Replace it with `path.getTotalLength()` rounded up by 1 for _your_ path, otherwise the stroke pre-reveals or over-draws.
- **Setting `transition-timing-function` in CSS** for the avatar group hover — it has to be set inline in JS _before_ the `--shift` / `--scale-active` writes so the bouncy ease-out only applies on `mouseleave`.
- **Mixing `.is-error` and `.is-shaking` into one class** for the error state shake — keeping them orthogonal is what allows the shake to replay (remove → reflow → re-add) without flickering the whole error treatment.
- **Leaving the input clear glow on `mix-blend-mode: multiply` in dark mode** — flip to `screen`, bump `--glow-opacity` to ~0.85, and paint white gradients in JS.
- **Forgetting to write the tabs pill's first position without a transition** — on first paint and resize, set `transform` + `width` with `transition: none` (then reflow + restore) or the pill animates in from `translateX(0)` / `width: 0`.
- **Tracking the pointer on the tilting element itself** for card hover tilt — bind `pointermove` to the flat outer `.t-tilt` wrapper, not `.t-tilt-card`, or the rotating edges slip under the cursor and the hover flickers.
- **Padding on the accordion grid track** — put padding on `.t-acc-panel-inner`, never on `.t-acc-panel`; padding on the `0fr` track leaves a residual height strip so the panel never fully closes.
- **Morphing the accordion chevron's `d` path** — CSS `d:` path interpolation is Chromium-only, so it never animates on mobile Safari / Firefox. Flip the chevron vertically (`transform: scaleY(-1)`) instead — it passes through a flat line at the midpoint just like the path morph and works everywhere. Keep the path symmetric about its viewBox centre and add `vector-effect: non-scaling-stroke` so the stroke stays constant through the flip. This is what the snippet ships.

## Reference files

- [01-card-resize.md](./01-card-resize.md) — Card resize
- [02-number-pop-in.md](./02-number-pop-in.md) — Number pop-in
- [03-notification-badge.md](./03-notification-badge.md) — Notification badge
- [04-text-states-swap.md](./04-text-states-swap.md) — Text states swap
- [05-menu-dropdown.md](./05-menu-dropdown.md) — Menu dropdown
- [06-modal.md](./06-modal.md) — Modal open / close
- [07-panel-reveal.md](./07-panel-reveal.md) — Panel reveal
- [08-page-side-by-side.md](./08-page-side-by-side.md) — Page side-by-side
- [09-icon-swap.md](./09-icon-swap.md) — Icon swap
- [10-success-check.md](./10-success-check.md) — Success check
- [11-avatar-group-hover.md](./11-avatar-group-hover.md) — Avatar group hover
- [12-error-state-shake.md](./12-error-state-shake.md) — Error state shake
- [13-input-clear-dissolve.md](./13-input-clear-dissolve.md) — Input clear with dissolve
- [14-skeleton-reveal.md](./14-skeleton-reveal.md) — Skeleton loader and reveal
- [15-shimmer-text.md](./15-shimmer-text.md) — Shimmer text
- [16-tabs-sliding.md](./16-tabs-sliding.md) — Tabs sliding
- [17-tooltip.md](./17-tooltip.md) — Tooltip open/close
- [18-texts-reveal.md](./18-texts-reveal.md) — Texts reveal
- [19-card-tilt.md](./19-card-tilt.md) — Card hover tilt
- [20-plus-menu-morph.md](./20-plus-menu-morph.md) — Plus to menu morph
- [21-accordion.md](./21-accordion.md) — Accordion expand
- [\_root.css](./_root.css) — the universal install block on its own, ready to import directly.
