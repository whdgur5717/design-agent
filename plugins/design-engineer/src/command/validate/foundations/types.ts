import * as v from "valibot";

export type TokenTree = Record<string, unknown>;

export type CompileContext = {
  defaultMode: string;
  modes: string[];
};

type FoundationDefinition<Name extends string, Schema extends v.GenericSchema> = {
  name: Name;
  schema: Schema;
  requiredHeadings: string[];
  validate(data: v.InferOutput<Schema>, context: CompileContext): string[];
  compile(data: v.InferOutput<Schema>, context: CompileContext): TokenTree;
};

export function defineFoundationRoute<
  const Name extends string,
  const Schema extends v.GenericSchema,
>(definition: FoundationDefinition<Name, Schema>) {
  return {
    name: definition.name,
    requiredHeadings: definition.requiredHeadings,
    inspect(input: unknown, context: CompileContext) {
      const parsed = v.safeParse(definition.schema, input, { abortEarly: false });
      if (!parsed.success) {
        return {
          issues: parsed.issues.map((issue) => {
            const location = issue.path?.map((item) => String(item.key)).join(".") || "/";
            return `${location} ${issue.message}`;
          }),
          tokens: {},
        };
      }

      const issues = definition.validate(parsed.output, context);
      return {
        issues,
        tokens: issues.length === 0
          ? definition.compile(parsed.output, context)
          : {},
      };
    },
  };
}
