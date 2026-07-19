import type { TokenTree } from "./types.js";

export function valueToken(type: string, value: unknown) {
  return { $type: type, $value: value };
}

export function modeToken(
  type: string,
  defaultMode: string,
  values: Record<string, unknown>,
) {
  if (!(defaultMode in values)) {
    throw new Error(`Missing default mode value: ${defaultMode}`);
  }

  const modes = Object.fromEntries(
    Object.entries(values).filter(([mode]) => mode !== defaultMode),
  );

  return {
    $type: type,
    $value: values[defaultMode],
    ...(Object.keys(modes).length > 0
      ? { $extensions: { mode: modes } }
      : {}),
  };
}

export function dimension(value: number, unit: string = "px") {
  return { value, unit };
}

export function setToken(tree: TokenTree, id: string, token: unknown) {
  const parts = id.split(".");
  const leaf = parts.pop();
  if (!leaf) throw new Error(`Invalid token ID: ${id}`);

  let cursor = tree;
  for (const part of parts) {
    const existing = cursor[part];
    if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
      cursor[part] = {};
    }
    cursor = cursor[part] as TokenTree;
  }
  cursor[leaf] = token;
}
