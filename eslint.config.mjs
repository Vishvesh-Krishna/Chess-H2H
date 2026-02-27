import nextConfig from "eslint-config-next";
import prettierConfig from "eslint-config-prettier";

const config = [
  {
    ignores: [".next/", "node_modules/", "vitest.config.ts"],
  },
  ...nextConfig,
  prettierConfig,
  {
    rules: {
      "prefer-arrow-callback": "warn",
      "react/display-name": "off",
    },
  },
];

export default config;
