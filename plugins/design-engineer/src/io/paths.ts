import { existsSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";

export function resolveDesignSystemPaths(rootInput: string) {
  const root = resolve(rootInput);
  const designRoot = resolve(root, ".design");

  return {
    root,
    design: designRoot,
    config: resolve(designRoot, "config.json"),
    product: resolve(designRoot, "product.md"),
    foundations: resolve(designRoot, "foundations"),
    assets: resolve(designRoot, "assets"),
    components: resolve(designRoot, "components"),
    patterns: resolve(designRoot, "patterns"),
    tokens: resolve(designRoot, "tokens.json"),
    tokenCss: resolve(designRoot, "tokens.css"),
  };
}

export function resolveProjectPath(rootInput: string, pathInput: string) {
  const root = resolve(rootInput);
  const path = resolve(root, pathInput);
  const relativePath = relative(root, path);
  const insideRoot =
    relativePath === "" ||
    (!relativePath.startsWith("..") && !isAbsolute(relativePath));

  return {
    root,
    path,
    relativePath,
    insideRoot,
    exists: existsSync(path),
  };
}
