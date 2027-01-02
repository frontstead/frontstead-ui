import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/*.tsx", "src/cn.ts", "src/theme.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: false,
  splitting: true,
  target: "es2022",
  external: ["react", "react-dom"],
  esbuildPlugins: [
    {
      // Shared chunks lose "use client". Importing photo.js itself keeps the
      // directive, so components that use Photo can still render on the server.
      name: "keep-photo-client",
      setup(build) {
        build.onResolve({ filter: /^\.\/photo$/ }, () => ({ path: "./photo.js", external: true }));
      },
    },
  ],
});
