import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import * as v from "valibot";
import { runValidate } from "../validate/index.js";
import { validateDtcgOutput } from "./dtcg.js";
import {
  generateOptionsSchema,
  type GenerateOptions,
} from "./schema.js";
import { generateTailwindV4 } from "./tailwind-v4.js";
import { generateTokenCss } from "./token-css.js";

type Output = {
  path: string;
  contents: string | Buffer;
  source?: string;
};

export async function runGenerate(
  rootInput: string,
  optionsInput: GenerateOptions,
) {
  const options = v.parse(generateOptionsSchema, optionsInput);
  const validation = runValidate(rootInput);

  if (validation.fatal || !validation.config) {
    return {
      root: validation.root,
      status: "invalid" as const,
      outputs: [],
      findings: validation.findings,
      fatal: true,
    };
  }

  const { config, paths, tokens } = validation;
  const expectedTokens = `${JSON.stringify(tokens, null, 2)}\n`;
  const dtcg = await validateDtcgOutput(expectedTokens, paths.tokens);
  if (!dtcg.valid) {
    return invalid(
      validation.root,
      dtcg.issues.map((message) => ({
        severity: "error" as const,
        message,
        path: paths.tokens,
      })),
    );
  }

  let tokenCss: string;
  try {
    tokenCss = await generateTokenCss(tokens, config.css, paths.tokens);
  } catch (error) {
    return invalid(validation.root, [{
      severity: "error" as const,
      message: error instanceof Error ? error.message : String(error),
      path: paths.tokenCss,
    }]);
  }

  const outputs: Output[] = [
    { path: paths.tokens, contents: expectedTokens },
    { path: paths.tokenCss, contents: tokenCss },
    ...config.integrations.map((integration) => {
      const outputPath = resolve(paths.root, integration.output);
      return {
        path: outputPath,
        contents: generateTailwindV4(
          tokens,
          cssImportPath(outputPath, paths.tokenCss),
        ),
      };
    }),
    ...validation.components.flatMap((component): Output[] => {
      if (!component.style) return [];
      return [{
        path: component.style.target,
        contents: readFileSync(component.style.source),
        source: component.style.source,
      }];
    }),
  ];

  const duplicate = duplicateTarget(outputs);
  if (duplicate) {
    return invalid(validation.root, [{
      severity: "error" as const,
      message: "Multiple generated sources target the same output.",
      path: duplicate,
    }]);
  }

  const invalidTarget = outputs.find((output) =>
    existsSync(output.path) && !statSync(output.path).isFile()
  );
  if (invalidTarget) {
    return invalid(validation.root, [{
      severity: "error" as const,
      message: "Generated output target must be a file.",
      path: invalidTarget.path,
      ...(invalidTarget.source ? { source: invalidTarget.source } : {}),
    }]);
  }

  if (options.check) {
    const stale = outputs.filter((output) =>
      !existsSync(output.path) ||
      digest(readFileSync(output.path)) !== digest(output.contents)
    );
    return {
      root: validation.root,
      status: stale.length === 0 ? "fresh" as const : "stale" as const,
      outputs: outputs.map((output) => output.path),
      findings: stale.map((output) => ({
        severity: "error" as const,
        message: "Generated output is stale.",
        path: output.path,
        ...(output.source ? { source: output.source } : {}),
      })),
      fatal: stale.length > 0,
    };
  }

  for (const output of outputs) {
    mkdirSync(dirname(output.path), { recursive: true });
    writeFileSync(output.path, output.contents);
  }

  return {
    root: validation.root,
    status: "written" as const,
    outputs: outputs.map((output) => output.path),
    findings: [],
    fatal: false,
  };
}

function invalid(
  root: string,
  findings: Array<{
    severity: "error";
    message: string;
    path?: string;
    source?: string;
  }>,
) {
  return {
    root,
    status: "invalid" as const,
    outputs: [],
    findings,
    fatal: true,
  };
}

function duplicateTarget(outputs: Output[]) {
  const targets = new Set<string>();
  for (const output of outputs) {
    if (targets.has(output.path)) return output.path;
    targets.add(output.path);
  }
}

function digest(contents: string | Buffer) {
  return createHash("sha256").update(contents).digest("hex");
}

function cssImportPath(outputPath: string, tokenCssPath: string) {
  const path = relative(dirname(outputPath), tokenCssPath).split(sep).join("/");
  return path.startsWith(".") ? path : `./${path}`;
}
