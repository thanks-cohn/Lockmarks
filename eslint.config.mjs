import tseslint from "typescript-eslint";
export default [
  {
    files: ["src/**/*.ts"],
    languageOptions: { parser: tseslint.parser },
    rules: {
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-condition": "error",
      "no-debugger": "error",
      "no-fallthrough": "error",
      "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
    },
  },
];
