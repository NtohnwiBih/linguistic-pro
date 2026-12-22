import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { globals: true, environment: "node", include: ["src/**/*.spec.ts", "test/**/*.spec.ts"] },
  // SWC emits decorator metadata, which Nest's DI needs and esbuild does not.
  plugins: [swc.vite({ module: { type: "es6" } })],
});
