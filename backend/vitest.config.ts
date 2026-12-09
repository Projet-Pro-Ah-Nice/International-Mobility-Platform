import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^.*\/generated\/prisma\/enums\.js$/,
        replacement: fileURLToPath(
          new URL("./test/mocks/prisma-enums.ts", import.meta.url),
        ),
      },
    ],
  },
  test: {
    globals: true,
    root: "./",
    include: ["**/*.spec.ts"],
  },
});
