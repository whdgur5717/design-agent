import { readFileSync } from "node:fs";
import matter from "gray-matter";
import { parse as parseYaml } from "yaml";

export type FrontmatterDocument = {
  path: string;
  data: unknown;
  body: string;
};

type ReadResult =
  | { kind: "valid"; document: FrontmatterDocument }
  | { kind: "missing-frontmatter" | "invalid"; message: string };

export function readFrontmatter(
  path: string,
  frontmatter: "required" | "optional",
): ReadResult {
  const source = readFileSync(path, "utf8");

  if (frontmatter === "required" && !matter.test(source)) {
    return {
      kind: "missing-frontmatter",
      message: "Document must begin with YAML frontmatter.",
    };
  }

  try {
    const parsed = matter(source, {
      engines: {
        yaml: (input) => parseYaml(input) as object,
      },
    });

    return {
      kind: "valid",
      document: {
        path,
        data: parsed.data,
        body: parsed.content.trim(),
      },
    };
  } catch (error) {
    return {
      kind: "invalid",
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
