import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";
import { records } from "./tools/records.ts";

export default defineConfig({
  // Relative paths work on the custom domain and on github.io/no-signal alike.
  base: "./",
  plugins: [records(), tailwindcss(), svelte()],
  test: { include: ["tests/*.test.ts"] },
});
