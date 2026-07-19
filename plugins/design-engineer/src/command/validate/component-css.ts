import { readFileSync } from "node:fs";
import { parse } from "postcss";

type Finding = {
  severity: "error";
  message: string;
  path: string;
};

export function inspectComponentCss(path: string): Finding[] {
  let root;
  try {
    root = parse(readFileSync(path, "utf8"), { from: path });
  } catch (error) {
    return [{
      severity: "error",
      message: `Invalid canonical Component CSS: ${error instanceof Error ? error.message : String(error)}`,
      path,
    }];
  }

  const nodes = root.nodes.filter((node) => node.type !== "comment");
  const layer = nodes.length === 1 && nodes[0]?.type === "atrule"
    ? nodes[0]
    : undefined;

  if (!layer || layer.name.toLowerCase() !== "layer" || layer.params.trim() !== "components") {
    return [{
      severity: "error",
      message: "Canonical Component CSS must contain one top-level @layer components block.",
      path,
    }];
  }

  if (!layer.nodes || layer.nodes.length === 0) {
    return [{
      severity: "error",
      message: "Canonical Component CSS layer must not be empty.",
      path,
    }];
  }

  return [];
}
