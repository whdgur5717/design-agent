import * as v from "valibot";
import { projectRelativePathSchema } from "./common.js";

export const componentSchema = v.strictObject({
  implementation: v.optional(projectRelativePathSchema),
  style: v.optional(projectRelativePathSchema),
  storybook: v.optional(projectRelativePathSchema),
  tests: v.optional(v.pipe(
    v.array(projectRelativePathSchema),
    v.minLength(1, "Must contain at least one test path."),
    v.check(
      (paths) => new Set(paths).size === paths.length,
      "Must not contain duplicate test paths.",
    ),
  )),
});

export type ComponentMetadata = v.InferOutput<typeof componentSchema>;
