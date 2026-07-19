import * as v from "valibot";
import {
  identifierSchema,
  nonEmptyStringSchema,
  projectRelativePathSchema,
} from "./common.js";

export const configSchema = v.strictObject({
  schemaVersion: v.literal(2),
  css: v.strictObject({
    defaultMode: identifierSchema,
    modes: v.pipe(
      v.record(identifierSchema, v.strictObject({
        selector: nonEmptyStringSchema,
        media: v.optional(nonEmptyStringSchema),
      })),
      v.check(
        (modes) => Object.keys(modes).length > 0,
        "Must contain at least one mode.",
      ),
    ),
  }),
  integrations: v.array(v.strictObject({
    kind: v.literal("tailwind-v4"),
    output: projectRelativePathSchema,
  })),
  paths: v.strictObject({
    components: v.optional(v.array(projectRelativePathSchema)),
    styles: v.optional(v.array(projectRelativePathSchema)),
    storybook: v.optional(v.array(projectRelativePathSchema)),
    tests: v.optional(v.array(projectRelativePathSchema)),
  }),
});

export type DesignSystemConfig = v.InferOutput<typeof configSchema>;
