#!/usr/bin/env node
import { Command } from "commander";
import { runGenerate } from "./command/generate/index.js";
import { runScaffold } from "./command/scaffold/index.js";
import { runValidate } from "./command/validate/index.js";

const program = new Command();

program
  .name("design-system")
  .description("Keep project-local design sources and registered outputs synchronized")
  .version("0.1.0");

program
  .command("scaffold")
  .description("Establish the project-local authored source workspace")
  .option("--root <path>", "project root", process.cwd())
  .option("--json", "print JSON output")
  .action((options: { root: string; json?: boolean }) => {
    const report = runScaffold(options.root);
    print(report, options.json);
    process.exitCode = report.fatal ? 1 : 0;
  });

program
  .command("validate")
  .description("Validate sources, artifact links, and output ownership")
  .option("--root <path>", "project root", process.cwd())
  .option("--foundation <name>", "validate one Foundation")
  .option("--json", "print JSON output")
  .action((options: { root: string; foundation?: string; json?: boolean }) => {
    const inspection = runValidate(options.root, options.foundation);
    const report = {
      root: inspection.root,
      findings: inspection.findings,
      fatal: inspection.fatal,
    };
    print(report, options.json);
    process.exitCode = report.fatal ? 1 : 0;
  });

program
  .command("generate")
  .description("Refresh tokens, integrations, and linked Component CSS")
  .option("--root <path>", "project root", process.cwd())
  .option("--check", "report stale outputs without writing")
  .option("--json", "print JSON output")
  .action(async (options: { root: string; check?: boolean; json?: boolean }) => {
    const report = await runGenerate(options.root, {
      check: options.check === true,
    });
    print(report, options.json);
    process.exitCode = report.fatal ? 1 : 0;
  });

await program.parseAsync();

function print(value: unknown, json = false) {
  if (json) {
    process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
    return;
  }

  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}
