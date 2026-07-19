import * as v from "valibot";

const identifier = v.pipe(v.string(), v.regex(/^[a-z][a-z0-9-]*$/));
const positiveNumber = v.pipe(v.number(), v.minValue(Number.MIN_VALUE));
const nonNegativeNumber = v.pipe(v.number(), v.minValue(0));
const tokenReference = v.pipe(
  v.string(),
  v.regex(/^\{[a-z][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)+\}$/)
);
const nonEmptyString = v.pipe(v.string(), v.minLength(1));
const nonEmptyRecord = <TValue extends v.GenericSchema>(value: TValue) =>
  v.pipe(
    v.record(identifier, value),
    v.check(
      (entries) => Object.keys(entries).length > 0,
      "Must contain at least one entry."
    )
  );
const colorScale = v.strictObject({
  "100": nonEmptyString,
  "200": nonEmptyString,
  "300": nonEmptyString,
  "400": nonEmptyString,
  "500": nonEmptyString,
  "600": nonEmptyString,
  "700": nonEmptyString,
  "800": nonEmptyString,
  "900": nonEmptyString,
});
const palette = nonEmptyRecord(colorScale);
const roleName = v.pipe(
  v.string(),
  v.regex(/^color\.(fg|bg|stroke)\.[a-z][a-z0-9-]*$/)
);
const paletteReference = v.pipe(
  v.string(),
  v.regex(
    /^color\.palette\.(?:[a-z][a-z0-9-]*-(?:100|200|300|400|500|600|700|800|900)|static-[a-z0-9-]+)$/
  )
);
const roleMap = v.pipe(
  v.record(roleName, paletteReference),
  v.check(
    (entries) => Object.keys(entries).length > 0,
    "Must contain at least one role."
  )
);

const colorSchema = v.strictObject({
  palette: nonEmptyRecord(palette),
  static: v.strictObject({
    black: nonEmptyString,
    white: nonEmptyString,
    transparent: nonEmptyString,
    "black-alpha": v.optional(colorScale),
    "white-alpha": v.optional(colorScale),
  }),
  roles: nonEmptyRecord(roleMap),
  contrastChecks: v.pipe(
    v.array(
      v.strictObject({
        foreground: v.pipe(v.string(), v.regex(/^color\.fg\./)),
        background: v.pipe(v.string(), v.regex(/^color\.bg\./)),
        minimum: v.pipe(v.number(), v.minValue(1), v.maxValue(21)),
        purpose: nonEmptyString,
      })
    ),
    v.minLength(1)
  ),
});

const typographyStyle = v.strictObject({
  family: identifier,
  size: positiveNumber,
  weight: identifier,
  lineHeight: positiveNumber,
  letterSpacing: v.number(),
});
const typographyStyleName = v.pipe(
  v.string(),
  v.regex(/^(?:[2-9]xs|xs|s|m|l|xl|[2-9]xl)$/)
);

const typographySchema = v.strictObject({
  families: nonEmptyRecord(
    v.union([nonEmptyString, v.pipe(v.array(nonEmptyString), v.minLength(1))])
  ),
  weights: nonEmptyRecord(
    v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(1000))
  ),
  styles: v.pipe(
    v.record(typographyStyleName, typographyStyle),
    v.check(
      (entries) => ["xs", "s", "m", "l", "xl"].every((name) => name in entries),
      "Styles must contain xs, s, m, l, and xl."
    )
  ),
});

const spacingSchema = v.strictObject({
  unit: v.literal("px"),
  values: v.pipe(v.array(positiveNumber), v.minLength(1)),
});

const radiusSchema = v.strictObject({
  unit: v.literal("px"),
  values: v.strictObject({
    none: v.literal(0),
    s: v.optional(positiveNumber),
    m: v.optional(positiveNumber),
    l: v.optional(positiveNumber),
    xl: v.optional(positiveNumber),
    full: positiveNumber,
  }),
});

const shadow = v.strictObject({
  color: tokenReference,
  offsetX: v.number(),
  offsetY: v.number(),
  blur: nonNegativeNumber,
  spread: v.number(),
});

const elevationSchema = v.strictObject({
  shadows: v.record(identifier, nonEmptyRecord(shadow)),
});

const motionSchema = v.strictObject({
  duration: v.strictObject({
    stagger: v.literal(40),
    micro: v.literal(80),
    quick: v.literal(150),
    fast: v.literal(250),
    medium: v.literal(350),
    slow: v.literal(400),
    "very-slow": v.literal(500),
  }),
  easing: v.strictObject({
    "smooth-out": v.tuple([
      v.literal(0.22),
      v.literal(1),
      v.literal(0.36),
      v.literal(1),
    ]),
    "in-out": v.tuple([
      v.literal(0.42),
      v.literal(0),
      v.literal(0.58),
      v.literal(1),
    ]),
    out: v.tuple([v.literal(0), v.literal(0), v.literal(0.58), v.literal(1)]),
    linear: v.tuple([v.literal(0), v.literal(0), v.literal(1), v.literal(1)]),
    bounce: v.tuple([
      v.literal(0.34),
      v.literal(1.36),
      v.literal(0.64),
      v.literal(1),
    ]),
    "bounce-strong": v.tuple([
      v.literal(0.34),
      v.literal(3.85),
      v.literal(0.64),
      v.literal(1),
    ]),
  }),
  distance: v.strictObject({
    micro: v.literal(4),
    small: v.literal(6),
    base: v.literal(8),
    medium: v.literal(12),
    large: v.literal(30),
  }),
  scale: v.strictObject({
    large: v.literal(0.96),
    medium: v.literal(0.97),
    small: v.literal(0.98),
    tiny: v.literal(0.99),
  }),
  blur: v.strictObject({
    small: v.literal(2),
    medium: v.literal(3),
    large: v.literal(8),
  }),
});

const layoutSchema = v.strictObject({
  contexts: nonEmptyRecord(
    v.strictObject({
      columns: v.pipe(v.number(), v.integer(), v.minValue(1)),
      gutter: tokenReference,
      margin: tokenReference,
      maxWidth: v.nullable(positiveNumber),
    })
  ),
});

const responsiveSchema = v.strictObject({
  breakpoints: nonEmptyRecord(positiveNumber),
});

const stateSchema = v.strictObject({
  supported: v.pipe(
    v.array(
      v.picklist([
        "hover",
        "focus-visible",
        "pressed",
        "selected",
        "disabled",
        "loading",
        "invalid",
        "readonly",
        "expanded",
      ])
    ),
    v.minLength(1)
  ),
});

const accessibilitySchema = v.strictObject({
  standard: v.picklist(["WCAG-2.2-AA", "WCAG-2.2-AAA"]),
  minimumTarget: v.strictObject({
    width: positiveNumber,
    height: positiveNumber,
  }),
});

const iconographySchema = v.strictObject({
  source: v.variant("type", [
    v.strictObject({ type: v.literal("none") }),
    v.strictObject({ type: v.literal("package"), package: nonEmptyString }),
    v.strictObject({ type: v.literal("custom"), path: nonEmptyString }),
  ]),
  style: v.strictObject({
    grid: positiveNumber,
    strokeWidth: positiveNumber,
    fill: v.picklist(["outline", "filled", "mixed"]),
  }),
});

export const foundationSchemas = {
  color: colorSchema,
  typography: typographySchema,
  spacing: spacingSchema,
  radius: radiusSchema,
  elevation: elevationSchema,
  motion: motionSchema,
  layout: layoutSchema,
  responsive: responsiveSchema,
  state: stateSchema,
  accessibility: accessibilitySchema,
  iconography: iconographySchema,
} as const;

export type FoundationName = keyof typeof foundationSchemas;
export type FoundationData<Name extends FoundationName> =
  v.InferOutput<(typeof foundationSchemas)[Name]>;
