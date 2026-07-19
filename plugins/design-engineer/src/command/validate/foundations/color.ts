import { converter, parse, wcagContrast } from "culori";
import type { FoundationData } from "../../../schema/foundation.js";
import { modeToken, setToken, valueToken } from "./token-utils.js";
import type { CompileContext, TokenTree } from "./types.js";

const STEPS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"] as const;
const ROLE_NAME = /^color\.(fg|bg|stroke)\.[a-z][a-z0-9-]*$/;
const STATE_SUFFIXES = [
  "focus-visible",
  "hover",
  "pressed",
  "selected",
  "disabled",
  "loading",
  "invalid",
  "readonly",
  "expanded",
] as const;
const toOklch = converter("oklch");
const toRgb = converter("rgb");

type Step = (typeof STEPS)[number];
type ColorData = FoundationData<"color">;
type Scale = NonNullable<ColorData["static"]["black-alpha"]>;

function validateColor(data: ColorData, context: CompileContext) {
  const issues: string[] = [];
  const modes = Object.keys(data.palette).sort();
  const roleModes = Object.keys(data.roles).sort();
  const firstMode = modes[0]!;
  const paletteNames = Object.keys(data.palette[firstMode]!).sort();

  if (modes.join("\0") !== roleModes.join("\0")) {
    issues.push("Palette and semantic roles must declare identical mode names.");
  }
  if (modes.join("\0") !== context.modes.join("\0")) {
    issues.push(`Color palette modes must match CSS config modes: ${context.modes.join(", ")}.`);
  }
  if (roleModes.join("\0") !== context.modes.join("\0")) {
    issues.push(`Color roles modes must match CSS config modes: ${context.modes.join(", ")}.`);
  }

  for (const mode of modes) {
    const names = Object.keys(data.palette[mode]!).sort();
    if (names.join("\0") !== paletteNames.join("\0")) {
      issues.push("Every mode must declare identical palette names.");
    }

    for (const [name, scale] of Object.entries(data.palette[mode]!)) {
      validateScale(`${mode}.${name}`, scale, issues);
    }
  }

  for (const [name, value] of Object.entries(data.static)) {
    if (typeof value === "string") {
      validateColorValue(`static.${name}`, value, issues);
    } else if (value) {
      validateScale(`static.${name}`, value, issues, false);
    }
  }

  const roleNames = Object.keys(data.roles[firstMode] ?? {}).sort();
  for (const mode of modes) {
    const names = Object.keys(data.roles[mode] ?? {}).sort();
    if (names.join("\0") !== roleNames.join("\0")) {
      issues.push("Every mode must declare identical semantic role token names.");
      break;
    }
  }

  validateStateRoles(data, modes, roleNames, issues);

  for (const mode of modes) {
    const available = paletteTokenIds(data, mode);
    const roles = data.roles[mode] ?? {};

    for (const [token, reference] of Object.entries(roles)) {
      if (!ROLE_NAME.test(token)) {
        issues.push(`${mode} semantic token uses an unsupported role name: ${token}.`);
      }
      if (!available.has(reference)) {
        issues.push(`${mode}.${token} references missing palette token ${reference}.`);
      }
    }

    for (const property of ["fg", "bg", "stroke"]) {
      if (!Object.keys(roles).some((token) => token.startsWith(`color.${property}.`))) {
        issues.push(`${mode} must define at least one color.${property} role.`);
      }
    }

    for (const check of data.contrastChecks) {
      const foreground = resolveRole(data, mode, check.foreground);
      const background = resolveRole(data, mode, check.background);
      if (!foreground || !background) {
        issues.push(`${mode} contrast check ${check.purpose} references an unknown role.`);
        continue;
      }
      const ratio = contrastRatio(foreground, background);
      if (ratio === undefined) {
        issues.push(
          `${mode} contrast check ${check.purpose} cannot be evaluated against a translucent background.`
        );
        continue;
      }
      if (ratio < check.minimum) {
        issues.push(
          `${mode} contrast check ${check.purpose} is ${ratio.toFixed(2)}:1; expected ${check.minimum}:1.`
        );
      }
    }
  }

  return issues;
}

function validateStateRoles(
  data: ColorData,
  modes: string[],
  roles: string[],
  issues: string[],
) {
  const roleSet = new Set(roles);

  for (const token of roles) {
    const state = STATE_SUFFIXES.find((candidate) => token.endsWith(`-${candidate}`));
    if (!state) continue;

    const parent = token.slice(0, -(state.length + 1));
    if (!roleSet.has(parent)) {
      issues.push(`State role ${token} requires parent role ${parent}.`);
      continue;
    }

    if (modes.every((mode) => data.roles[mode]?.[token] === data.roles[mode]?.[parent])) {
      issues.push(`State role ${token} must map differently from parent role ${parent} in at least one mode.`);
    }
  }
}

function resolveRole(data: ColorData, mode: string, role: string) {
  const reference = data.roles[mode]?.[role];
  if (!reference) return undefined;

  const staticMatch = /^color\.palette\.static-(.+)$/.exec(reference);
  if (staticMatch) {
    const alphaMatch = /^(black-alpha|white-alpha)-(100|200|300|400|500|600|700|800|900)$/.exec(
      staticMatch[1]!
    );
    if (alphaMatch) {
      const scale = data.static[alphaMatch[1] as "black-alpha" | "white-alpha"];
      return typeof scale === "object" ? scale[alphaMatch[2] as Step] : undefined;
    }

    const value = data.static[staticMatch[1]! as keyof typeof data.static];
    return typeof value === "string" ? value : undefined;
  }

  const palette =
    /^color\.palette\.([a-z][a-z0-9-]*)-(100|200|300|400|500|600|700|800|900)$/.exec(
      reference
    );
  if (palette) return data.palette[mode]?.[palette[1]!]?.[palette[2] as Step];
}

function contrastRatio(foreground: string, background: string) {
  const foregroundRgb = toRgb(parse(foreground));
  const backgroundRgb = toRgb(parse(background));
  if (!foregroundRgb || !backgroundRgb) return undefined;

  const backgroundAlpha = backgroundRgb.alpha ?? 1;
  if (backgroundAlpha < 1) return undefined;

  const foregroundAlpha = foregroundRgb.alpha ?? 1;
  const renderedForeground = foregroundAlpha < 1
    ? {
        mode: "rgb" as const,
        r: foregroundRgb.r * foregroundAlpha + backgroundRgb.r * (1 - foregroundAlpha),
        g: foregroundRgb.g * foregroundAlpha + backgroundRgb.g * (1 - foregroundAlpha),
        b: foregroundRgb.b * foregroundAlpha + backgroundRgb.b * (1 - foregroundAlpha),
      }
    : foregroundRgb;

  return wcagContrast(renderedForeground, backgroundRgb);
}

function compileColor(
  data: ColorData,
  context: CompileContext,
): TokenTree {
  const output: TokenTree = {};
  const modes = Object.keys(data.palette).sort();
  const defaultPalette = data.palette[context.defaultMode];

  if (!defaultPalette) {
    throw new Error(`Color is missing configured default mode ${context.defaultMode}.`);
  }

  for (const paletteName of Object.keys(defaultPalette).sort()) {
    for (const step of STEPS) {
      setToken(
        output,
        `color.palette.${paletteName}-${step}`,
        modeToken(
          "color",
          context.defaultMode,
          Object.fromEntries(
            modes.map((mode) => [mode, colorValue(data.palette[mode]![paletteName]![step])]),
          ),
        )
      );
    }
  }

  for (const staticName of ["black", "white", "transparent"] as const) {
    setToken(
      output,
      `color.palette.static-${staticName}`,
      valueToken("color", colorValue(data.static[staticName]))
    );
  }

  for (const alphaName of ["black-alpha", "white-alpha"] as const) {
    const scale = data.static[alphaName];
    if (!scale) continue;

    for (const step of STEPS) {
      setToken(
        output,
        `color.palette.static-${alphaName}-${step}`,
        valueToken("color", colorValue(scale[step]))
      );
    }
  }

  for (const tokenId of Object.keys(data.roles[context.defaultMode] ?? {}).sort()) {
    setToken(
      output,
      tokenId,
      modeToken(
        "color",
        context.defaultMode,
        Object.fromEntries(
          modes.map((mode) => [mode, `{${data.roles[mode]![tokenId]}}`]),
        ),
      )
    );
  }

  return output;
}

export const colorFoundation = {
  validate: validateColor,
  compile: compileColor,
};

function validateScale(path: string, scale: Scale, issues: string[], checkOrder = true) {
  let previousLightness = Number.POSITIVE_INFINITY;

  for (const step of STEPS) {
    const value = scale[step];
    validateColorValue(`${path}.${step}`, value, issues);

    if (!checkOrder) continue;
    const parsed = parse(value);
    const converted = parsed ? toOklch(parsed) : undefined;
    if (!converted || converted.l === undefined) continue;

    if (converted.l >= previousLightness) {
      issues.push(`${path} must become darker from 100 through 900.`);
      break;
    }

    previousLightness = converted.l;
  }
}

function validateColorValue(path: string, value: string, issues: string[]) {
  if (!parse(value)) {
    issues.push(`${path} is not a parseable color: ${value}.`);
  }
}

function paletteTokenIds(data: ColorData, mode: string) {
  const ids = new Set<string>();

  for (const name of Object.keys(data.palette[mode] ?? {})) {
    for (const step of STEPS) {
      ids.add(`color.palette.${name}-${step}`);
    }
  }

  ids.add("color.palette.static-black");
  ids.add("color.palette.static-white");
  ids.add("color.palette.static-transparent");

  for (const alphaName of ["black-alpha", "white-alpha"] as const) {
    if (!data.static[alphaName]) continue;
    for (const step of STEPS) {
      ids.add(`color.palette.static-${alphaName}-${step}`);
    }
  }

  return ids;
}

function colorValue(input: string) {
  const parsed = parse(input);
  const rgb = parsed ? toRgb(parsed) : undefined;

  if (!rgb || rgb.r === undefined || rgb.g === undefined || rgb.b === undefined) {
    throw new Error(`Cannot convert color to sRGB: ${input}`);
  }

  return {
    colorSpace: "srgb",
    components: [round(rgb.r), round(rgb.g), round(rgb.b)],
    alpha: round(rgb.alpha ?? 1),
  };
}

function round(value: number) {
  return Math.round(value * 100000) / 100000;
}
