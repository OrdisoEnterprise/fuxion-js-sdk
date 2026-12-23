import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/", "coverage/"] },
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // Patterns that the OpenAPI generator emits in every file.
      "no-prototype-builtins": "off",
      "no-unused-vars": "off",
    },
  },
  {
    // Generated file with a few known style errors that a regeneration would bring back.
    files: ["src/ApiClient.js"],
    rules: { "no-empty": "off", "no-redeclare": "off", "no-useless-escape": "off" },
  },
  {
    files: ["test/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { ...globals.node, ...globals.mocha, define: "readonly" },
    },
    rules: { "no-unused-vars": "off" },
  },
];
