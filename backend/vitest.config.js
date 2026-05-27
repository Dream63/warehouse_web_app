const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.js"],
    include: ["tests/**/*.test.js"],
    pool: "forks",
    poolOptions: {
      singleFork: true,
    },
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: ["server.js"],
      exclude: ["tests/**", "node_modules/**"],
      reportsDirectory: "./coverage",
    },
  },
});
