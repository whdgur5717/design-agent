import { existsSync, readFileSync, statSync } from "node:fs";
import * as v from "valibot";
import {
  resolveDesignSystemPaths,
  resolveProjectPath,
} from "../../io/paths.js";
import {
  configSchema,
  type DesignSystemConfig,
} from "../../schema/config.js";

type ConfigResult =
  | { kind: "valid"; config: DesignSystemConfig; path: string }
  | {
      kind: "missing" | "invalid-json" | "invalid-schema";
      path: string;
      issues: string[];
    };

export function loadConfig(rootInput: string): ConfigResult {
  const paths = resolveDesignSystemPaths(rootInput);

  if (!existsSync(paths.config)) {
    return {
      kind: "missing",
      path: paths.config,
      issues: [".design/config.json does not exist."],
    };
  }

  let value: unknown;
  try {
    value = JSON.parse(readFileSync(paths.config, "utf8"));
  } catch (error) {
    return {
      kind: "invalid-json",
      path: paths.config,
      issues: [error instanceof Error ? error.message : String(error)],
    };
  }

  const parsed = v.safeParse(configSchema, value, { abortEarly: false });
  if (!parsed.success) {
    return {
      kind: "invalid-schema",
      path: paths.config,
      issues: parsed.issues.map((issue) => {
        const location = issue.path?.map((item) => String(item.key)).join(".") || "/";
        return `${location} ${issue.message}`;
      }),
    };
  }

  const issues = validatePaths(paths, parsed.output);
  return issues.length === 0
    ? { kind: "valid", config: parsed.output, path: paths.config }
    : { kind: "invalid-schema", path: paths.config, issues };
}

function validatePaths(
  paths: ReturnType<typeof resolveDesignSystemPaths>,
  config: DesignSystemConfig,
) {
  const issues: string[] = [];

  if (!(config.css.defaultMode in config.css.modes)) {
    issues.push(`CSS default mode is not configured: ${config.css.defaultMode}`);
  }

  for (const integration of config.integrations) {
    const target = resolveProjectPath(paths.root, integration.output);
    if (!target.insideRoot) {
      issues.push(`Integration output escapes the project root: ${integration.output}`);
    } else if (insideDesignDirectory(paths.design, target.path)) {
      issues.push(`Integration output must stay outside .design: ${integration.output}`);
    } else if (target.exists && !statSync(target.path).isFile()) {
      issues.push(`Integration output target must be a file: ${integration.output}`);
    }
  }

  for (const [kind, registeredPaths] of Object.entries(config.paths)) {
    for (const registeredPath of registeredPaths ?? []) {
      const target = resolveProjectPath(paths.root, registeredPath);
      if (!target.insideRoot) {
        issues.push(`Registered ${kind} path escapes the project root: ${registeredPath}`);
      } else if (insideDesignDirectory(paths.design, target.path)) {
        issues.push(`Registered ${kind} path must stay outside .design: ${registeredPath}`);
      } else if (!target.exists || !statSync(target.path).isDirectory()) {
        issues.push(`Registered ${kind} path must be an existing directory: ${registeredPath}`);
      }
    }
  }

  return issues;
}

function insideDesignDirectory(designRoot: string, target: string) {
  return target === designRoot || target.startsWith(`${designRoot}/`);
}
