import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const MAX_COMMENTS = 6;

const local = {
  rules: {
    "max-comments": {
      meta: { type: "suggestion", schema: [{ type: "integer", minimum: 0 }] },
      create(context) {
        const max = context.options[0] ?? MAX_COMMENTS;
        return {
          Program() {
            const comments = context.sourceCode.getAllComments();
            if (comments.length > max) {
              context.report({
                loc: comments[max].loc,
                message: `File has ${comments.length} comments; max is ${max}.`,
              });
            }
          },
        };
      },
    },
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    plugins: { local },
    rules: { "local/max-comments": ["error", MAX_COMMENTS] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
