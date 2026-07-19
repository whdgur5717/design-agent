import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig, Logger, parse } from "@terrazzo/parser";

export async function validateDtcgOutput(source: string, outputPath: string) {
  const logger = new Logger({ level: "silent" });
  const cwd = directoryUrl(dirname(outputPath));
  const config = defineConfig({}, { cwd, logger });

  try {
    await parse(
      [{ filename: pathToFileURL(outputPath), src: source }],
      { config, logger },
    );
    return { valid: true as const, issues: [] };
  } catch (error) {
    return {
      valid: false as const,
      issues: [error instanceof Error ? error.message : String(error)],
    };
  }
}

function directoryUrl(path: string) {
  const url = pathToFileURL(path);
  if (!url.pathname.endsWith("/")) url.pathname = `${url.pathname}/`;
  return url;
}
