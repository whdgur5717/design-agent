import type { FoundationData } from "../../../schema/foundation.js";
import { dimension, modeToken, setToken, valueToken } from "./token-utils.js";
import type { CompileContext, TokenTree } from "./types.js";

type TypographyData = FoundationData<"typography">;
type SpacingData = FoundationData<"spacing">;
type RadiusData = FoundationData<"radius">;
type ElevationData = FoundationData<"elevation">;
type ShadowInput = ElevationData["shadows"][string][string];
type MotionData = FoundationData<"motion">;
type LayoutData = FoundationData<"layout">;
type ResponsiveData = FoundationData<"responsive">;
type IconographyData = FoundationData<"iconography">;

function validateTypography(data: TypographyData) {
  const issues: string[] = [];

  for (const [name, style] of Object.entries(data.styles)) {
    if (!(style.family in data.families)) {
      issues.push(`styles.${name}.family references missing family ${style.family}.`);
    }
    if (!(style.weight in data.weights)) {
      issues.push(`styles.${name}.weight references missing weight ${style.weight}.`);
    }
  }

  const ordered = ["xs", "s", "m", "l", "xl"];
  for (let index = 1; index < ordered.length; index += 1) {
    const previous = data.styles[ordered[index - 1]!]!;
    const current = data.styles[ordered[index]!]!;
    if (current.size <= previous.size) {
      issues.push("Typography sizes xs, s, m, l, xl must be strictly ascending.");
      break;
    }
  }

  return issues;
}

function compileTypography(data: TypographyData): TokenTree {
  const output: TokenTree = {};

  for (const [name, family] of Object.entries(data.families).sort(byKey)) {
    setToken(output, `font.family.${name}`, valueToken("fontFamily", family));
  }
  for (const [name, weight] of Object.entries(data.weights).sort(byKey)) {
    setToken(output, `font.weight.${name}`, valueToken("fontWeight", weight));
  }
  for (const [name, style] of Object.entries(data.styles).sort(byKey)) {
    setToken(output, `font.size.${name}`, valueToken("dimension", dimension(style.size)));
    setToken(
      output,
      `font.line-height.${name}`,
      valueToken("dimension", dimension(style.lineHeight))
    );
    setToken(
      output,
      `font.letter-spacing.${name}`,
      valueToken("dimension", dimension(style.letterSpacing))
    );
    setToken(
      output,
      `typography.${name}`,
      valueToken("typography", {
        fontFamily: `{font.family.${style.family}}`,
        fontSize: `{font.size.${name}}`,
        fontWeight: `{font.weight.${style.weight}}`,
        letterSpacing: `{font.letter-spacing.${name}}`,
        lineHeight: `{font.line-height.${name}}`,
      })
    );
  }

  return output;
}

function validateSpacing(data: SpacingData) {
  return strictlyAscending(data.values) ? [] : ["Spacing values must be strictly ascending."];
}

function compileSpacing(data: SpacingData): TokenTree {
  const output: TokenTree = {};
  data.values.forEach((value, index) => {
    setToken(output, `spacing.${index + 1}`, valueToken("dimension", dimension(value, data.unit)));
  });
  return output;
}

function validateRadius(data: RadiusData) {
  const ordered = (["none", "s", "m", "l", "xl", "full"] as const)
    .flatMap((name) => {
      const value = data.values[name];
      return value === undefined ? [] : [value];
    });
  return strictlyAscending(ordered) ? [] : ["Radius values must follow none < s < m < l < xl < full."];
}

function compileRadius(data: RadiusData): TokenTree {
  const output: TokenTree = {};
  for (const [name, value] of Object.entries(data.values)) {
    if (value === undefined) continue;
    setToken(output, `radius.${name}`, valueToken("dimension", dimension(value, data.unit)));
  }
  return output;
}

function validateElevation(data: ElevationData, context: CompileContext) {
  const issues: string[] = [];
  for (const [name, modes] of Object.entries(data.shadows)) {
    if (Object.keys(modes).sort().join("\0") !== context.modes.join("\0")) {
      issues.push(
        `Elevation shadow ${name} modes must match CSS config modes: ${context.modes.join(", ")}.`
      );
    }
  }
  return issues;
}

function compileElevation(
  data: ElevationData,
  context: CompileContext,
): TokenTree {
  const output: TokenTree = {};
  for (const [name, modes] of Object.entries(data.shadows).sort(byKey)) {
    setToken(
      output,
      `shadow.${name}`,
      modeToken(
        "shadow",
        context.defaultMode,
        Object.fromEntries(
          Object.entries(modes).map(([mode, value]) => [mode, shadowValue(value)]),
        ),
      )
    );
  }
  return output;
}

function validateMotion(_data: MotionData) {
  return [];
}

function compileMotion(data: MotionData): TokenTree {
  const output: TokenTree = {};

  for (const [name, value] of Object.entries(data.duration).sort(byKey)) {
    setToken(output, `motion.duration.${name}`, valueToken("duration", dimension(value, "ms")));
  }
  for (const [name, value] of Object.entries(data.easing).sort(byKey)) {
    setToken(output, `motion.easing.${name}`, valueToken("cubicBezier", value));
  }
  for (const [name, value] of Object.entries(data.distance).sort(byKey)) {
    setToken(output, `motion.distance.${name}`, valueToken("dimension", dimension(value)));
  }
  for (const [name, value] of Object.entries(data.scale).sort(byKey)) {
    setToken(output, `motion.scale.${name}`, valueToken("number", value));
  }
  for (const [name, value] of Object.entries(data.blur).sort(byKey)) {
    setToken(output, `motion.blur.${name}`, valueToken("dimension", dimension(value)));
  }
  return output;
}

function validateLayout(_data: LayoutData) {
  return [];
}

function compileLayout(data: LayoutData): TokenTree {
  const output: TokenTree = {};
  for (const [name, context] of Object.entries(data.contexts).sort(byKey)) {
    setToken(output, `layout.${name}.columns`, valueToken("number", context.columns));
    setToken(output, `layout.${name}.gutter`, valueToken("dimension", context.gutter));
    setToken(output, `layout.${name}.margin`, valueToken("dimension", context.margin));
    if (context.maxWidth !== null) {
      setToken(
        output,
        `layout.${name}.max-width`,
        valueToken("dimension", dimension(context.maxWidth))
      );
    }
  }
  return output;
}

function validateResponsive(data: ResponsiveData) {
  return strictlyAscending(Object.values(data.breakpoints))
    ? []
    : ["Breakpoints must be declared in ascending order."];
}

function compileResponsive(data: ResponsiveData): TokenTree {
  const output: TokenTree = {};
  for (const [name, value] of Object.entries(data.breakpoints)) {
    setToken(output, `breakpoint.${name}`, valueToken("dimension", dimension(value)));
  }
  return output;
}

function validateNoTokens(_data: unknown) {
  return [];
}

function compileNoTokens(_data: unknown): TokenTree {
  return {};
}

function validateIconography(_data: IconographyData) {
  return [];
}

function compileIconography(data: IconographyData): TokenTree {
  const output: TokenTree = {};
  if (data.source.type === "none") return output;

  setToken(output, "icon.grid", valueToken("dimension", dimension(data.style.grid)));
  setToken(
    output,
    "icon.stroke-width",
    valueToken("dimension", dimension(data.style.strokeWidth))
  );
  return output;
}

export const structuredFoundations = {
  typography: { validate: validateTypography, compile: compileTypography },
  spacing: { validate: validateSpacing, compile: compileSpacing },
  radius: { validate: validateRadius, compile: compileRadius },
  elevation: { validate: validateElevation, compile: compileElevation },
  motion: { validate: validateMotion, compile: compileMotion },
  layout: { validate: validateLayout, compile: compileLayout },
  responsive: { validate: validateResponsive, compile: compileResponsive },
  state: { validate: validateNoTokens, compile: compileNoTokens },
  accessibility: { validate: validateNoTokens, compile: compileNoTokens },
  iconography: { validate: validateIconography, compile: compileIconography },
};

function shadowValue(input: ShadowInput) {
  return {
    color: input.color,
    offsetX: dimension(input.offsetX),
    offsetY: dimension(input.offsetY),
    blur: dimension(input.blur),
    spread: dimension(input.spread),
  };
}

function strictlyAscending(values: number[]) {
  return values.every((value, index) => index === 0 || value > values[index - 1]!);
}

function byKey([left]: [string, unknown], [right]: [string, unknown]) {
  return left.localeCompare(right);
}
