import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import * as v from "valibot";
import { resolveDesignSystemPaths } from "../../io/paths.js";
import { configSchema } from "../../schema/config.js";

export function runScaffold(rootInput: string) {
  const paths = resolveDesignSystemPaths(rootInput);
  const created: string[] = [];
  const existing: string[] = [];

  for (const directory of [
    paths.design,
    paths.foundations,
    paths.assets,
    paths.components,
    paths.patterns,
  ]) {
    if (existsSync(directory)) {
      existing.push(directory);
    } else {
      mkdirSync(directory, { recursive: true });
      created.push(directory);
    }
  }

  if (existsSync(paths.config)) {
    existing.push(paths.config);
  } else {
    writeFileSync(
      paths.config,
      `${JSON.stringify(v.parse(configSchema, {
        schemaVersion: 2,
        css: {
          defaultMode: "light",
          modes: {
            light: { selector: ":root" },
            dark: { selector: '[data-theme="dark"]' },
          },
        },
        integrations: [],
        paths: {},
      }), null, 2)}\n`,
    );
    created.push(paths.config);
  }

  return { root: paths.root, created, existing, fatal: false };
}
