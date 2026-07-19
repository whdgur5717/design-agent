import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const sourceRoot = join(pluginRoot, "src");

const rootTypeScriptFiles = readdirSync(sourceRoot)
  .filter((name) => name.endsWith(".ts"))
  .sort();
assertEqual(
  rootTypeScriptFiles,
  ["cli.ts"],
  "Only the CLI adapter may live at the src root.",
);

for (const directory of ["schema", "io", "command"]) {
  const path = join(sourceRoot, directory);
  if (!statSync(path).isDirectory()) {
    throw new Error(`Missing source directory: src/${directory}`);
  }
}

for (const directory of ["project", "sources", "outputs"]) {
  if (existsSync(join(sourceRoot, directory))) {
    throw new Error(`Obsolete source directory remains: src/${directory}`);
  }
}

for (const command of ["scaffold", "validate", "generate"]) {
  const index = join(sourceRoot, "command", command, "index.ts");
  if (!existsSync(index)) {
    throw new Error(`Missing command entry point: src/command/${command}/index.ts`);
  }
}

const config = readFileSync(join(sourceRoot, "schema/config.ts"), "utf8");
if (!config.includes("export const configSchema") || !config.includes("InferOutput<typeof configSchema>")) {
  throw new Error("Config type must derive from the shared runtime schema.");
}

const component = readFileSync(join(sourceRoot, "schema/component.ts"), "utf8");
if (!component.includes("export const componentSchema") || !component.includes("InferOutput<typeof componentSchema>")) {
  throw new Error("Component metadata type must derive from the shared runtime schema.");
}

const foundation = readFileSync(join(sourceRoot, "schema/foundation.ts"), "utf8");
if (!foundation.includes("export const foundationSchemas") || !foundation.includes("export type FoundationData")) {
  throw new Error("Foundation runtime schemas and derived data types must live in src/schema/foundation.ts.");
}

for (const file of ["color.ts", "structured.ts"]) {
  const source = readFileSync(join(sourceRoot, "command/validate/foundations", file), "utf8");
  if (source.includes("FrontmatterDocument") || source.includes("document.data as")) {
    throw new Error(`${file} must consume schema-derived Foundation data, not cast raw frontmatter.`);
  }
}

const generateSchema = readFileSync(
  join(sourceRoot, "command/generate/schema.ts"),
  "utf8",
);
if (!generateSchema.includes("export const generateOptionsSchema") || !generateSchema.includes("InferOutput<typeof generateOptionsSchema>")) {
  throw new Error("Generate options type must derive from its command schema.");
}

const generate = readFileSync(join(sourceRoot, "command/generate/index.ts"), "utf8");
if (!generate.includes("export async function runGenerate")) {
  throw new Error("Generate execution must live in src/command/generate/index.ts.");
}

const cli = readFileSync(join(sourceRoot, "cli.ts"), "utf8");
for (const command of ["scaffold", "validate", "generate"]) {
  if (!cli.includes(`./command/${command}/index.js`)) {
    throw new Error(`CLI must call the ${command} command through its index.ts entry point.`);
  }
}

console.log("CLI architecture passed: command-scoped modules with shared schema and I/O.");

function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
  }
}
