import * as v from "valibot";

export const identifierSchema = v.pipe(
  v.string(),
  v.regex(/^[a-z][a-z0-9-]*$/),
);

export const nonEmptyStringSchema = v.pipe(v.string(), v.minLength(1));

export const projectRelativePathSchema = v.pipe(
  nonEmptyStringSchema,
  v.check(
    (value) => !value.startsWith("/") && !/^[A-Za-z]:[\\/]/.test(value),
    "Must be relative to the project root.",
  ),
);
