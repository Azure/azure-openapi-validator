// Copied from https://github.com/Azure/azure-rest-api-specs/blob/main/.github/vitest.config.js

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      include: ["**/src/**/*.js"],
      exclude: [
        // Not worth testing CLI code
        "**/cmd/**",

        // Ignore all coverage folders
        "**/coverage/**",

        // Ignore all test folders
        "**/test/**",
      ],
    },
    // Increase timeout for test "MAX_FILES limits scanning"
    testTimeout: 20000,
  },
});
