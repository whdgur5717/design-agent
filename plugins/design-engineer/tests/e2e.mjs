import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { __unstable__loadDesignSystem } from "tailwindcss";

const pluginRoot = new URL("..", import.meta.url).pathname;
const cli = join(pluginRoot, "scripts/design-system.mjs");
const root = mkdtempSync(join(tmpdir(), "design-system-e2e-"));

runFrom(tmpdir(), "scaffold", "--root", root);

const scaffoldConfig = JSON.parse(readFileSync(join(root, ".design/config.json"), "utf8"));
if (scaffoldConfig.schemaVersion !== 2 || JSON.stringify(scaffoldConfig.paths) !== "{}") {
  throw new Error("Scaffold must create the schema-v2 config with an empty path registry.");
}

mkdirSync(join(root, "app/components"), { recursive: true });
mkdirSync(join(root, "app/styles"), { recursive: true });

const designConfig = {
  schemaVersion: 2,
  css: {
    defaultMode: "day",
    modes: {
      day: { selector: ":root" },
      night: {
        selector: "[data-mode=night]",
        media: "(prefers-color-scheme: dark)",
      },
    },
  },
  integrations: [
    { kind: "tailwind-v4", output: "generated/tailwind.css" },
  ],
  paths: {
    components: ["app/components"],
    styles: ["app/styles"],
    storybook: ["app/components"],
    tests: ["app/components"],
  },
};
writeFileSync(join(root, ".design/config.json"), JSON.stringify(designConfig, null, 2));

writeFileSync(join(root, ".design/product.md"), body([
  "Product", "Users and tasks", "Environments", "Constraints", "References", "Anti-references",
]));

writeFileSync(join(root, "app/components/button.tsx"), "export function Button() {}\n");
writeFileSync(join(root, "app/components/button.stories.tsx"), "export default {};\n");
writeFileSync(join(root, "app/components/button.test.tsx"), "export {};\n");
writeFileSync(join(root, ".design/components/button.md"), `---
implementation: app/components/button.tsx
style: app/styles/button.css
storybook: app/components/button.stories.tsx
tests:
  - app/components/button.test.tsx
---

# Button

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
const componentCss = `@layer components {
  .button {
    display: inline-flex;
    color: var(--ds-color-fg-content);
  }
}\n`;
writeFileSync(join(root, ".design/components/button.css"), componentCss);

writeFileSync(join(root, ".design/components/source-only.md"), `# Source only

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);

const scale = {
  "100": "#f8f9fa", "200": "#e9ecef", "300": "#dee2e6",
  "400": "#ced4da", "500": "#adb5bd", "600": "#6c757d",
  "700": "#495057", "800": "#343a40", "900": "#212529",
};
const blackAlphaScale = {
  "100": "rgb(0 0 0 / 0.1)", "200": "rgb(0 0 0 / 0.2)",
  "300": "rgb(0 0 0 / 0.3)", "400": "rgb(0 0 0 / 0.4)",
  "500": "rgb(0 0 0 / 0.5)", "600": "rgb(0 0 0 / 0.6)",
  "700": "rgb(0 0 0 / 0.7)", "800": "rgb(0 0 0 / 0.8)",
  "900": "rgb(0 0 0 / 0.9)",
};
const staticColors = {
  black: "#000000",
  white: "#ffffff",
  transparent: "transparent",
  "black-alpha": blackAlphaScale,
};
const palette = Object.fromEntries(["slate", "indigo"].map((name) => [name, scale]));
const semanticRoles = [
  "color.fg.content",
  "color.fg.alpha-content",
  "color.fg.on-action",
  "color.bg.canvas",
  "color.bg.alpha-canvas",
  "color.bg.action",
  "color.bg.action-pressed",
  "color.stroke.divider",
  "color.stroke.focus",
];
const completeColorRoles = {
  day: colorRoleMap("day"),
  night: colorRoleMap("night"),
};
for (const mode of ["day", "night"]) {
  completeColorRoles[mode]["color.fg.alpha-content"] = "color.palette.static-black-alpha-900";
  completeColorRoles[mode]["color.bg.alpha-canvas"] = "color.palette.static-white";
}
const incompleteColorRoles = {
  day: { ...completeColorRoles.day },
  night: { ...completeColorRoles.night },
};
delete incompleteColorRoles.day["color.bg.action-pressed"];

foundation("color", {
  palette: { day: palette, night: palette },
  static: { ...staticColors, accent: "#ff00ff" },
  roles: completeColorRoles,
  contrastChecks: [{ foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailure("Invalid key", "validate", "--foundation", "color");

const orphanStateRoles = {
  day: { ...completeColorRoles.day },
  night: { ...completeColorRoles.night },
};
delete orphanStateRoles.day["color.bg.action"];
delete orphanStateRoles.night["color.bg.action"];

const redundantStateRoles = {
  day: { ...completeColorRoles.day },
  night: { ...completeColorRoles.night },
};
redundantStateRoles.day["color.bg.action-pressed"] = redundantStateRoles.day["color.bg.action"];
redundantStateRoles.night["color.bg.action-pressed"] = redundantStateRoles.night["color.bg.action"];

foundation("color", {
  palette: { day: palette, night: palette },
  static: staticColors,
  roles: incompleteColorRoles,
  contrastChecks: [{ foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailure("identical semantic role token names", "validate", "--foundation", "color");

foundation("color", {
  palette: { day: palette, night: palette },
  static: staticColors,
  roles: orphanStateRoles,
  contrastChecks: [{ foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailure("requires parent role", "validate", "--foundation", "color");

foundation("color", {
  palette: { day: palette, night: palette },
  static: staticColors,
  roles: redundantStateRoles,
  contrastChecks: [{ foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailure("must map differently from parent role", "validate", "--foundation", "color");

const weakAlphaRoles = {
  day: { ...completeColorRoles.day, "color.fg.alpha-content": "color.palette.static-black-alpha-500" },
  night: { ...completeColorRoles.night, "color.fg.alpha-content": "color.palette.static-black-alpha-500" },
};
foundation("color", {
  palette: { day: palette, night: palette },
  static: staticColors,
  roles: weakAlphaRoles,
  contrastChecks: [{ foreground: "color.fg.alpha-content", background: "color.bg.alpha-canvas", minimum: 4.5, purpose: "alpha text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailure("expected 4.5:1", "validate", "--foundation", "color");

foundation("color", {
  palette: { night: palette },
  static: staticColors,
  roles: { night: completeColorRoles.night },
  contrastChecks: [{ foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" }],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);
runFailureJson("Color palette modes must match CSS config modes", "validate", "--foundation", "color");

foundation("color", {
  palette: { day: palette, night: palette },
  static: staticColors,
  roles: completeColorRoles,
  contrastChecks: [
    { foreground: "color.fg.content", background: "color.bg.canvas", minimum: 4.5, purpose: "default text" },
    { foreground: "color.fg.alpha-content", background: "color.bg.alpha-canvas", minimum: 4.5, purpose: "alpha text" },
  ],
}, ["Direction", "Palette rationale", "Role rules", "Mode behavior", "Accessibility", "Prohibitions"]);

foundation("typography", {
  families: { primary: ["Example Sans", "sans-serif"] },
  weights: { regular: 400, medium: 500, bold: 700 },
  styles: {
    xs: { family: "primary", size: 12, weight: "regular", lineHeight: 16, letterSpacing: 0 },
    s: { family: "primary", size: 14, weight: "regular", lineHeight: 20, letterSpacing: 0 },
    m: { family: "primary", size: 16, weight: "regular", lineHeight: 24, letterSpacing: 0 },
    l: { family: "primary", size: 20, weight: "medium", lineHeight: 28, letterSpacing: -0.1 },
    xl: { family: "primary", size: 28, weight: "bold", lineHeight: 36, letterSpacing: -0.3 },
  },
}, ["Direction", "Font selection", "Scale rules", "Usage", "Accessibility", "Prohibitions"]);

foundation("spacing", { unit: "px", values: [2, 4, 8, 12, 16, 20, 24, 32, 48] },
  ["Density", "Scale rationale", "Relationship rules", "Usage", "Prohibitions"]);
foundation("radius", { unit: "px", values: { none: 0, s: 4, m: 8, l: 12, xl: 20, full: 9999 } },
  ["Character", "Hierarchy", "Usage", "Prohibitions"]);
foundation("elevation", { shadows: {
  floating: {
    day: { color: "{color.palette.static-black}", offsetX: 0, offsetY: 4, blur: 12, spread: 0 },
  },
} }, ["Model", "Contexts", "Representation", "Mode behavior", "Usage", "Prohibitions"]);
runFailureJson("Elevation shadow floating modes must match CSS config modes", "validate", "--foundation", "elevation");

foundation("elevation", { shadows: {
  floating: {
    day: { color: "{color.palette.static-black}", offsetX: 0, offsetY: 4, blur: 12, spread: 0 },
    night: { color: "{color.palette.static-black}", offsetX: 0, offsetY: 4, blur: 12, spread: 0 },
  },
} }, ["Model", "Contexts", "Representation", "Mode behavior", "Usage", "Prohibitions"]);
foundation("motion", {
  duration: { stagger: 40, micro: 80, quick: 150, fast: 250, medium: 350, slow: 400, "very-slow": 500 },
  easing: {
    "smooth-out": [0.22, 1, 0.36, 1], "in-out": [0.42, 0, 0.58, 1], out: [0, 0, 0.58, 1],
    linear: [0, 0, 1, 1], bounce: [0.34, 1.36, 0.64, 1], "bounce-strong": [0.34, 3.85, 0.64, 1],
  },
  distance: { micro: 4, small: 6, base: 8, medium: 12, large: 30 },
  scale: { large: 0.96, medium: 0.97, small: 0.98, tiny: 0.99 },
  blur: { small: 2, medium: 3, large: 8 },
}, ["Character", "Usage mapping", "Reduced motion", "Prohibitions"]);
foundation("layout", { contexts: {
  app: { columns: 12, gutter: "{spacing.5}", margin: "{spacing.6}", maxWidth: 1280 },
} }, ["Structure", "Contexts", "Alignment", "Responsive relationship", "Prohibitions"]);
foundation("responsive", { breakpoints: { compact: 480, medium: 768, wide: 1200 } },
  ["Supported range", "Breakpoint rationale", "Transformation rules", "Input behavior", "Prohibitions"]);
foundation("state", { supported: ["hover", "focus-visible", "pressed", "disabled", "loading", "invalid"] },
  ["State model", "Feedback rules", "Input modalities", "Accessibility", "Prohibitions"]);
foundation("accessibility", { standard: "WCAG-2.2-AA", minimumTarget: { width: 44, height: 44 } },
  ["Standard", "Keyboard", "Focus", "Targets", "Color and contrast", "Motion", "Content"]);
foundation("iconography", { source: { type: "package", package: "lucide" }, style: { grid: 24, strokeWidth: 2, fill: "outline" } },
  ["Source", "Visual rules", "Optical rules", "Accessibility", "Prohibitions"]);

runFrom(tmpdir(), "validate", "--root", root);
runFrom(tmpdir(), "generate", "--root", root);
runFrom(tmpdir(), "generate", "--check", "--root", root);

for (const path of [".design/tokens.json", ".design/tokens.css", "generated/tailwind.css", "app/styles/button.css"]) {
  if (!existsSync(join(root, path))) throw new Error(`Missing generated output: ${path}`);
}

if (!readFileSync(join(root, "app/styles/button.css")).equals(readFileSync(join(root, ".design/components/button.css")))) {
  throw new Error("Generated component CSS must be an exact copy of its source.");
}
writeFileSync(join(root, "app/styles/button.css"), ".button { color: hotpink; }\n");
runFailure("Generated output is stale", "generate", "--check");
run("generate");
run("generate", "--check");
rmSync(join(root, "app/styles/button.css"));
runFailure("Generated output is stale", "generate", "--check");
run("generate");

const tokens = JSON.parse(readFileSync(join(root, ".design/tokens.json"), "utf8"));
if (!tokens.color || !tokens.typography || !tokens.spacing) {
  throw new Error("Generated DTCG output is missing compiled Foundations.");
}

const tokenCss = readFileSync(join(root, ".design/tokens.css"), "utf8");
if ((tokenCss.match(/@layer design-tokens/g) ?? []).length !== 1) {
  throw new Error("Canonical CSS must contain exactly one design-tokens layer.");
}
for (const expected of [
  ":root {",
  "@media (prefers-color-scheme: dark) {",
  "[data-mode=night] {",
  "--ds-color-bg-canvas:",
  "--ds-spacing-6: 20px;",
]) {
  if (!tokenCss.includes(expected)) throw new Error(`Canonical CSS is missing ${expected}`);
}
if (/^\s*ds-[a-z0-9-]+:/m.test(tokenCss)) {
  throw new Error("Canonical CSS contains a custom property without the required -- prefix.");
}

const tailwindPath = join(root, "generated/tailwind.css");
const tailwindCss = readFileSync(tailwindPath, "utf8");
for (const expected of [
  "@layer theme, design-tokens, base, components, utilities;",
  '@import "tailwindcss";',
  '@import "../.design/tokens.css";',
  "@theme inline {",
  "--transition-duration-quick: var(--ds-motion-duration-quick);",
  "--transition-delay-stagger: var(--ds-motion-duration-stagger);",
  "--ease-smooth-out: var(--ds-motion-easing-smooth-out);",
  "--translate-motion-small: var(--ds-motion-distance-small);",
  "--scale-motion-small: var(--ds-motion-scale-small);",
  "--blur-motion-small: var(--ds-motion-blur-small);",
  "@utility typography-m {",
]) {
  if (!tailwindCss.includes(expected)) throw new Error(`Tailwind integration is missing ${expected}`);
}
if (tailwindCss.includes("--breakpoint-")) {
  throw new Error("Tailwind integration must not register project breakpoints as theme namespaces.");
}

const designSystem = await __unstable__loadDesignSystem(tailwindCss, {
  base: dirname(tailwindPath),
  loadStylesheet,
});
const classNames = new Set(designSystem.getClassList().map(([name]) => name));
for (const className of [
  "typography-m",
  "duration-quick",
  "delay-stagger",
  "ease-smooth-out",
  "translate-x-motion-small",
  "translate-y-motion-small",
  "scale-motion-small",
  "blur-motion-small",
]) {
  if (!classNames.has(className)) throw new Error(`Tailwind autocomplete is missing ${className}`);
}

for (const [className, declaration] of [
  ["typography-m", "font-size: var(--ds-typography-m-font-size)"],
  ["duration-quick", "transition-duration: var(--ds-motion-duration-quick)"],
  ["delay-stagger", "transition-delay: var(--ds-motion-duration-stagger)"],
  ["ease-smooth-out", "transition-timing-function: var(--ds-motion-easing-smooth-out)"],
  ["translate-x-motion-small", "--tw-translate-x: var(--ds-motion-distance-small)"],
  ["scale-motion-small", "--tw-scale-x: var(--ds-motion-scale-small)"],
  ["blur-motion-small", "--tw-blur: blur(var(--ds-motion-blur-small))"],
]) {
  const css = designSystem.candidatesToCss([className]).filter(Boolean).join("\n");
  if (!css.includes(declaration)) {
    throw new Error(`Tailwind class ${className} does not compile to ${declaration}`);
  }
}

writeFileSync(join(root, ".design/config.json"), JSON.stringify({
  ...designConfig,
  paths: { ...designConfig.paths, styles: ["missing/styles"] },
}, null, 2));
runFailure("must be an existing directory", "validate");
writeFileSync(join(root, ".design/config.json"), JSON.stringify(designConfig, null, 2));

const integrationDirectory = join(root, "generated/directory-output");
mkdirSync(integrationDirectory);
writeFileSync(join(root, ".design/config.json"), JSON.stringify({
  ...designConfig,
  integrations: [{ kind: "tailwind-v4", output: "generated/directory-output" }],
}, null, 2));
runFailureJson("Integration output target must be a file", "generate", "--check");
writeFileSync(join(root, ".design/config.json"), JSON.stringify(designConfig, null, 2));
rmSync(integrationDirectory, { recursive: true });

const missingLinkPath = join(root, ".design/components/missing-link.md");
writeFileSync(missingLinkPath, `---
implementation: app/components/missing.tsx
---

# Missing link

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
runFailure("Linked implementation file does not exist", "validate");
rmSync(missingLinkPath);

const malformedDocumentPath = join(root, ".design/components/malformed.md");
writeFileSync(malformedDocumentPath, `# Malformed

${body(["Overview", "Anatomy", "Behavior", "Accessibility"])}`);
runFailure("Missing required heading: Verification", "validate");

writeFileSync(malformedDocumentPath, `# Malformed

## Overview

Fixture decision.

## Anatomy

Fixture decision.

## Behavior

## Accessibility

Fixture decision.

## Verification

Fixture decision.
`);
runFailure("Required section must not be empty: Behavior", "validate");

writeFileSync(malformedDocumentPath, `# Malformed

${body(["Overview", "Behavior", "Anatomy", "Accessibility", "Verification"])}`);
runFailure("Required heading is out of order: Behavior", "validate");
rmSync(malformedDocumentPath);

const invalidTestsPath = join(root, ".design/components/invalid-tests.md");
writeFileSync(invalidTestsPath, `---
tests: []
---

# Invalid tests

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
runFailureJson("Must contain at least one test path", "validate");

writeFileSync(invalidTestsPath, `---
tests:
  - app/components/button.test.tsx
  - app/components/button.test.tsx
---

# Invalid tests

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
runFailure("Must not contain duplicate test paths", "validate");

writeFileSync(invalidTestsPath, `---
implementation: app/components/button.tsx
storybook: app/components/button.stories.tsx
tests:
  - app/components/button.stories.tsx
---

# Invalid tests

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
runFailure("Record a Storybook assertion under storybook", "validate");
rmSync(invalidTestsPath);

const missingEvidencePath = join(root, ".design/components/missing-evidence.md");
writeFileSync(missingEvidencePath, `---
storybook: app/components/missing.stories.tsx
tests:
  - app/components/missing.test.tsx
---

# Missing evidence

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
runFailure("Storybook metadata requires an implementation link", "validate");
runFailure("Linked storybook file does not exist", "validate");
runFailure("Linked test file does not exist", "validate");
rmSync(missingEvidencePath);

writeFileSync(join(root, ".design/components/source-only.css"), "@layer components { .source-only {} }\n");
runFailure("Canonical Component CSS requires style frontmatter", "validate");
rmSync(join(root, ".design/components/source-only.css"));

const orphanCssPath = join(root, ".design/components/orphan.css");
writeFileSync(orphanCssPath, "@layer components { .orphan {} }\n");
runFailure("requires a same-name Component document", "validate");
rmSync(orphanCssPath);

writeFileSync(join(root, ".design/components/button.css"), ".button {}\n");
runFailure("one top-level @layer components block", "validate");
writeFileSync(join(root, ".design/components/button.css"), componentCss);

const directoryTargetPath = join(root, ".design/components/directory-target.md");
writeFileSync(directoryTargetPath, `---
style: app/styles/directory-target
---

# Directory target

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
writeFileSync(
  join(root, ".design/components/directory-target.css"),
  "@layer components { .directory-target {} }\n",
);
mkdirSync(join(root, "app/styles/directory-target"));
runFailure("Linked style target is not a file", "validate");
rmSync(directoryTargetPath);
rmSync(join(root, ".design/components/directory-target.css"));
rmSync(join(root, "app/styles/directory-target"), { recursive: true });

const duplicatePath = join(root, ".design/components/duplicate.md");
writeFileSync(duplicatePath, `---
style: app/styles/button.css
---

# Duplicate

${body(["Overview", "Anatomy", "Behavior", "Accessibility", "Verification"])}`);
writeFileSync(
  join(root, ".design/components/duplicate.css"),
  "@layer components { .duplicate {} }\n",
);
runFailure("style target is already owned", "validate");
rmSync(duplicatePath);
rmSync(join(root, ".design/components/duplicate.css"));
run("validate");
run("generate", "--check");

console.log(`E2E passed: ${root}`);

function foundation(name, data, headings) {
  writeFileSync(join(root, `.design/foundations/${name}.md`), `---\n${JSON.stringify(data, null, 2)}\n---\n\n${body(headings)}`);
}

function body(headings) {
  return headings.map((heading) => `## ${heading}\n\nFixture decision.`).join("\n\n") + "\n";
}

function colorRoleMap(mode) {
  return Object.fromEntries(semanticRoles.map((role) => {
    if (role.startsWith("color.fg.")) {
      return [role, mode === "day" ? "color.palette.slate-900" : "color.palette.slate-100"];
    }
    if (role.startsWith("color.bg.")) {
      if (role.endsWith("-pressed")) {
        return [role, mode === "day" ? "color.palette.slate-200" : "color.palette.slate-800"];
      }
      return [role, mode === "day" ? "color.palette.slate-100" : "color.palette.slate-900"];
    }
    return [role, mode === "day" ? "color.palette.slate-400" : "color.palette.slate-600"];
  }));
}

async function loadStylesheet(id, base) {
  const tailwindRoot = dirname(dirname(fileURLToPath(import.meta.resolve("tailwindcss"))));
  const path = id === "tailwindcss" ? join(tailwindRoot, "index.css") : resolve(base, id);
  return {
    path,
    base: dirname(path),
    content: readFileSync(path, "utf8"),
  };
}

function run(...args) {
  return runFrom(root, ...args);
}

function runFrom(cwd, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${args.join(" ")} failed\n${result.stdout}\n${result.stderr}`);
  }
}

function runFailure(expected, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: "utf8" });
  const output = `${result.stdout}\n${result.stderr}`;
  if (result.status === 0 || !output.includes(expected)) {
    throw new Error(`${args.join(" ")} did not fail with ${expected}\n${output}`);
  }
}

function runFailureJson(expected, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args, "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  let report;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    throw new Error(`${args.join(" ")} did not return JSON\n${result.stdout}\n${result.stderr}`);
  }
  if (
    result.status === 0 ||
    report.fatal !== true ||
    !Array.isArray(report.findings) ||
    !report.findings.some((finding) => finding.message?.includes(expected))
  ) {
    throw new Error(`${args.join(" ")} did not return a structured finding for ${expected}\n${result.stdout}\n${result.stderr}`);
  }
}
