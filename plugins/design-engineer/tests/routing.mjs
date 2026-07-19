import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const skillsRoot = join(pluginRoot, "skills");
const sharedRoot = join(pluginRoot, "shared");
const skillNames = [
  "design-system-init",
  "design-system-work",
  "design-system-check",
];
const transitions = {
  "design-system-init": ["design-system-work", "design-system-check"],
  "design-system-work": ["design-system-init", "design-system-check"],
  "design-system-check": ["design-system-init", "design-system-work"],
};

const discoveredSkills = findNamedFiles(skillsRoot, "SKILL.md")
  .map((path) => relative(skillsRoot, path))
  .sort();
const expectedSkills = skillNames.map((name) => `${name}/SKILL.md`).sort();

assertEqual(
  discoveredSkills,
  expectedSkills,
  "The plugin must expose three lifecycle Skills.",
);

for (const directory of ["doctrine", "guides", "references"]) {
  if (!existsSync(join(sharedRoot, directory))) {
    throw new Error(`Missing shared runtime resource directory: shared/${directory}`);
  }
}

for (const file of [
  "doctrine/CONTRACT.md",
  "doctrine/CLI.md",
  "doctrine/ROUTING.md",
  "doctrine/grounded-authoring.md",
  "guides/work/component-css.md",
  "guides/integrations/storybook.md",
]) {
  if (!existsSync(join(sharedRoot, file))) {
    throw new Error(`Missing shared runtime resource: shared/${file}`);
  }
}

const routing = readFileSync(join(sharedRoot, "doctrine/ROUTING.md"), "utf8");
assertOrderedText(routing, [
  "| Evidence |",
  "| Contract |",
  "| Canonical CSS |",
  "| Projection |",
  "| Implementation |",
  "| Executable evidence |",
  "| Render |",
  "| Audit |",
], "Component synchronization pipeline changed order.");

const componentGuide = readFileSync(join(sharedRoot, "guides/sources/component.md"), "utf8");
for (const contract of [
  "## Evidence to contract",
  "| Verification |",
  "## Verification scenarios",
  "Match the language and established terminology",
  "Keep Overview free of caveats",
]) {
  if (!componentGuide.includes(contract)) {
    throw new Error(`Component guide is missing its output contract: ${contract}`);
  }
}

const cssGuide = readFileSync(join(sharedRoot, "guides/work/component-css.md"), "utf8");
if (!cssGuide.includes("@layer components") || !cssGuide.includes("## Value ownership")) {
  throw new Error("Component CSS guide must own cascade and value placement.");
}

const storybookGuide = readFileSync(join(sharedRoot, "guides/integrations/storybook.md"), "utf8");
if (!storybookGuide.includes("## Scenario coverage") || !storybookGuide.includes("## Final evidence")) {
  throw new Error("Storybook guide must map scenarios and refresh final evidence.");
}

const cliContract = readFileSync(join(sharedRoot, "doctrine/CLI.md"), "utf8");
if (!cliContract.includes("@jongh/cli@4.1.0") || !cliContract.includes("@layer components")) {
  throw new Error("CLI contract must pin guidance and document canonical Component CSS validation.");
}

const authoring = readFileSync(join(sharedRoot, "doctrine/grounded-authoring.md"), "utf8");
for (const boundary of [
  "## Decision boundary",
  "| Technical implementation choice |",
  "| Optional tool installation or external side effect |",
]) {
  if (!authoring.includes(boundary)) {
    throw new Error(`Grounded authoring is missing its question boundary: ${boundary}`);
  }
}

if (!existsSync(join(pluginRoot, "scripts/design-system.mjs"))) {
  throw new Error("Missing plugin runtime script: scripts/design-system.mjs");
}

const referenceBase = join(skillsRoot, skillNames[0]);
for (const path of findFilesByExtension(sharedRoot, ".md")) {
  const contents = readFileSync(path, "utf8");
  for (const referencedPath of contents.matchAll(/`(\.\.\/\.\.\/shared\/[^`]+)`/g)) {
    const absolutePath = resolve(referenceBase, referencedPath[1]);
    if (!existsSync(absolutePath)) {
      throw new Error(`${relative(pluginRoot, path)} references missing shared resource: ${referencedPath[1]}`);
    }
  }
}

for (const name of skillNames) {
  const skillRoot = join(skillsRoot, name);
  const skillPath = join(skillRoot, "SKILL.md");
  const skill = readFileSync(skillPath, "utf8");
  const frontmatter = matter(skill).data;

  assertEqual(Object.keys(frontmatter).sort(), ["description", "name"], `${name} frontmatter fields changed.`);
  if (frontmatter.name !== name) {
    throw new Error(`${name} uses mismatched frontmatter name: ${frontmatter.name}`);
  }
  if (!frontmatter.description.includes("Use ")) {
    throw new Error(`${name} description must state its natural-language triggers.`);
  }

  for (const heading of [
    "## Preconditions",
    "## Inputs and inspection",
    "## Execution",
    "## Verification",
    "## Transitions",
    "## Completion",
  ]) {
    if (!skill.includes(heading)) {
      throw new Error(`${name} is missing lifecycle contract heading: ${heading}`);
    }
  }

  for (const requiredPath of [
    "../../shared/doctrine/CONTRACT.md",
    "../../shared/doctrine/CLI.md",
    "../../shared/doctrine/ROUTING.md",
  ]) {
    if (!skill.includes(`\`${requiredPath}\``)) {
      throw new Error(`${name} does not load ${requiredPath}.`);
    }
  }

  for (const transition of transitions[name]) {
    if (!skill.includes(`\`${transition}\``)) {
      throw new Error(`${name} does not name required lifecycle transition ${transition}.`);
    }
  }

  if (skill.includes("workflows/")) {
    throw new Error(`${name} still routes through an internal workflow Markdown file.`);
  }

  for (const referencedPath of skill.matchAll(/`(\.\.\/\.\.\/shared\/[^`]+)`/g)) {
    const absolutePath = resolve(skillRoot, referencedPath[1]);
    if (!existsSync(absolutePath)) {
      throw new Error(`${name} references missing shared resource: ${referencedPath[1]}`);
    }
  }

  const openaiYamlPath = join(skillRoot, "agents/openai.yaml");
  if (!existsSync(openaiYamlPath)) {
    throw new Error(`${name} is missing agents/openai.yaml.`);
  }
  const openaiYaml = readFileSync(openaiYamlPath, "utf8");
  if (!openaiYaml.includes(`$${name}`) || !openaiYaml.includes("allow_implicit_invocation: true")) {
    throw new Error(`${name} metadata must expose a default prompt and allow implicit invocation.`);
  }

  const evaluationRoot = join(skillRoot, "evaluations");
  const evaluationFiles = existsSync(evaluationRoot)
    ? readdirSync(evaluationRoot).filter((file) => file.endsWith(".json"))
    : [];
  if (evaluationFiles.length === 0) {
    throw new Error(`${name} must include at least one behavioral evaluation.`);
  }
  for (const file of evaluationFiles) {
    const evaluation = JSON.parse(readFileSync(join(evaluationRoot, file), "utf8"));
    if (!evaluation.skills?.includes(name)) {
      throw new Error(`${name}/${file} does not name its owning Skill.`);
    }
    for (const field of ["query", "expected_behavior", "success_criteria"]) {
      if (!evaluation[field] || evaluation[field].length === 0) {
        throw new Error(`${name}/${file} is missing ${field}.`);
      }
    }
  }
}

if (existsSync(join(skillsRoot, "design-system", "SKILL.md"))) {
  throw new Error("The obsolete umbrella design-system Skill is still discoverable.");
}
if (findNamedDirectories(skillsRoot, "workflows").length > 0) {
  throw new Error("Internal workflow directories must be replaced by independent Skills.");
}

const obsoleteSkillName = ["design", "system", "author"].join("-");
for (const path of [
  ...findFilesByExtension(skillsRoot, ".md"),
  ...findFilesByExtension(skillsRoot, ".json"),
  ...findFilesByExtension(skillsRoot, ".yaml"),
  ...findFilesByExtension(sharedRoot, ".md"),
  join(pluginRoot, ".codex-plugin/plugin.json"),
]) {
  if (readFileSync(path, "utf8").includes(obsoleteSkillName)) {
    throw new Error(`${relative(pluginRoot, path)} still references the removed author Skill.`);
  }
}

const manifest = JSON.parse(readFileSync(join(pluginRoot, ".codex-plugin/plugin.json"), "utf8"));
assertEqual(manifest.skills, "./skills/", "The manifest must register the complete skills directory.");
const defaultPrompts = manifest.interface?.defaultPrompt ?? [];
for (const name of skillNames) {
  if (!defaultPrompts.some((prompt) => prompt.includes(`$${name}`))) {
    throw new Error(`Plugin interface is missing a default prompt for $${name}.`);
  }
}
if (defaultPrompts.some((prompt) => prompt.includes("$design-system "))) {
  throw new Error("Plugin interface still exposes the obsolete command-style umbrella Skill.");
}

console.log("Routing contract passed: three lifecycle Skills with shared resources and evaluations.");

function findNamedFiles(root, name) {
  const matches = [];
  for (const entry of readdirSync(root)) {
    const path = join(root, entry);
    if (statSync(path).isDirectory()) {
      matches.push(...findNamedFiles(path, name));
    } else if (entry === name) {
      matches.push(path);
    }
  }
  return matches;
}

function findNamedDirectories(root, name) {
  const matches = [];
  for (const entry of readdirSync(root)) {
    const path = join(root, entry);
    if (!statSync(path).isDirectory()) continue;
    if (entry === name) matches.push(path);
    matches.push(...findNamedDirectories(path, name));
  }
  return matches;
}

function findFilesByExtension(root, extension) {
  const matches = [];
  for (const entry of readdirSync(root)) {
    const path = join(root, entry);
    if (statSync(path).isDirectory()) {
      matches.push(...findFilesByExtension(path, extension));
    } else if (entry.endsWith(extension)) {
      matches.push(path);
    }
  }
  return matches;
}

function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
  }
}

function assertOrderedText(contents, values, message) {
  let previous = -1;
  for (const value of values) {
    const index = contents.indexOf(value);
    if (index === -1 || index <= previous) {
      throw new Error(`${message}\nMissing or out of order: ${value}`);
    }
    previous = index;
  }
}
