import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    "design-system": "src/cli.ts",
  },
  outDir: "scripts",
  format: ["esm"],
  platform: "node",
  target: "node20",
  clean: false,
  dts: false,
  shims: true,
  deps: {
    alwaysBundle: [/.*/],
    onlyBundle: false,
  },
});
