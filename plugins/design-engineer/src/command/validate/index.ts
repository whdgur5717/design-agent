import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { inspectFoundations } from "./foundations/inspect.js";
import type { TokenTree } from "./foundations/types.js";
import { inspectComponents } from "./components.js";
import { resolveDesignSystemPaths } from "../../io/paths.js";
import type { DesignSystemConfig } from "../../schema/config.js";
import { loadConfig } from "./config.js";

type Finding = {
  severity: "error" | "warning" | "info";
  message: string;
  path?: string;
  source?: string;
};

export type ValidateResult = {
  root: string;
  paths: ReturnType<typeof resolveDesignSystemPaths>;
  config?: DesignSystemConfig;
  tokens: TokenTree;
  components: ReturnType<typeof inspectComponents>["components"];
  findings: Finding[];
  fatal: boolean;
};

export function runValidate(
  rootInput: string,
  foundation?: string,
): ValidateResult {
  const paths = resolveDesignSystemPaths(rootInput);
  const config = loadConfig(paths.root);
  const findings: Finding[] = [];
  let tokens: TokenTree = {};
  let components: ReturnType<typeof inspectComponents>["components"] = [];

  if (config.kind !== "valid") {
    findings.push(...config.issues.map((message) => ({
      severity: "error" as const,
      message,
      path: config.path,
    })));
  }

  validateProduct(paths.product, findings);

  if (config.kind === "valid") {
    const foundations = inspectFoundations(paths.root, config.config, foundation);
    findings.push(...foundations.findings);
    tokens = foundations.tokens;

    if (!foundation) {
      const componentInspection = inspectComponents(paths.root, config.config);
      findings.push(...componentInspection.findings);
      components = componentInspection.components;
    }
  }

  if (!foundation) {
    validateSourceDirectory(
      paths.assets,
      ["Purpose", "Source", "Usage", "Constraints"],
      findings,
    );
    validateSourceDirectory(
      paths.patterns,
      [
        "Purpose",
        "Context",
        "Composition",
        "States",
        "Behavior",
        "Responsive behavior",
        "Accessibility",
        "Do / Don't",
      ],
      findings,
    );
  }

  return {
    root: paths.root,
    paths,
    ...(config.kind === "valid" ? { config: config.config } : {}),
    tokens,
    components,
    findings,
    fatal: findings.some((finding) => finding.severity === "error"),
  };
}

function validateProduct(path: string, findings: Finding[]) {
  if (!existsSync(path)) {
    findings.push({
      severity: "error",
      message: "Missing product source: product.md",
      path,
    });
    return;
  }

  const body = readFileSync(path, "utf8");
  for (const heading of [
    "Product",
    "Users and tasks",
    "Environments",
    "Constraints",
    "References",
    "Anti-references",
  ]) {
    if (!hasHeading(body, heading)) {
      findings.push({
        severity: "error",
        message: `Missing required heading: ${heading}.`,
        path,
      });
    }
  }
}

function validateSourceDirectory(
  path: string,
  headings: string[],
  findings: Finding[],
) {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    findings.push({ severity: "error", message: "Missing source directory.", path });
    return;
  }

  for (const entry of readdirSync(path).filter((name) => name.endsWith(".md")).sort()) {
    const sourcePath = join(path, entry);
    const body = readFileSync(sourcePath, "utf8");
    for (const heading of headings) {
      if (!hasHeading(body, heading)) {
        findings.push({
          severity: "error",
          message: `Missing required heading: ${heading}.`,
          path: sourcePath,
        });
      }
    }
  }
}

function hasHeading(body: string, heading: string) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^#{2,6}\\s+${escaped}\\s*$`, "mi").test(body);
}
