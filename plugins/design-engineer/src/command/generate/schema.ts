import * as v from "valibot";

export const generateOptionsSchema = v.strictObject({
  check: v.boolean(),
});

export type GenerateOptions = v.InferOutput<typeof generateOptionsSchema>;
