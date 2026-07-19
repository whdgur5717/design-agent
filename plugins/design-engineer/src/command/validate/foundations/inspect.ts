import { existsSync } from "node:fs";
import { join } from "node:path";
import { readFrontmatter } from "../../../io/frontmatter.js";
import { resolveDesignSystemPaths } from "../../../io/paths.js";
import type { DesignSystemConfig } from "../../../schema/config.js";
import { foundationRoutes } from "./registry.js";
import type { TokenTree } from "./types.js";

type Finding = {
  severity: "error";
  message: string;
  path?: string;
};

export function inspectFoundations(
  rootInput: string,
  config: DesignSystemConfig,
  foundation?: string,
) {
  const project = resolveDesignSystemPaths(rootInput);
  const findings: Finding[] = [];
  const tokens: TokenTree = {};
  const context = {
    defaultMode: config.css.defaultMode,
    modes: Object.keys(config.css.modes).sort(),
  };

  if (foundation && !foundationRoutes.some((route) => route.name === foundation)) {
    findings.push({ severity: "error", message: `Unknown Foundation: ${foundation}.` });
  }

  const routes = foundation
    ? foundationRoutes.filter((route) => route.name === foundation)
    : foundationRoutes;

  for (const route of routes) {
    const path = join(project.foundations, `${route.name}.md`);
    if (!existsSync(path)) {
      findings.push({
        severity: "error",
        message: `Missing required Foundation: ${route.name}.md`,
        path,
      });
      continue;
    }

    const loaded = readFrontmatter(path, "required");
    if (loaded.kind !== "valid") {
      findings.push({ severity: "error", message: loaded.message, path });
      continue;
    }

    for (const heading of route.requiredHeadings) {
      if (!hasHeading(loaded.document.body, heading)) {
        findings.push({
          severity: "error",
          message: `Missing required heading: ${heading}.`,
          path,
        });
      }
    }

    const inspection = route.inspect(loaded.document.data, context);
    for (const issue of inspection.issues) {
      findings.push({ severity: "error", message: issue, path });
    }
    merge(tokens, inspection.tokens);
  }

  return { findings, tokens };
}

function merge(target: TokenTree, source: TokenTree) {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (
      current &&
      value &&
      typeof current === "object" &&
      typeof value === "object" &&
      !Array.isArray(current) &&
      !Array.isArray(value) &&
      !("$value" in current) &&
      !("$value" in value)
    ) {
      merge(current as TokenTree, value as TokenTree);
    } else {
      target[key] = value;
    }
  }
}

function hasHeading(body: string, heading: string) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^#{2,6}\\s+${escaped}\\s*$`, "mi").test(body);
}
