import { preprocessSource } from "./transform.mjs";

/**
 * Prettier plugin that renames deprecated Tailwind CSS classes to their v4 canonical equivalents.
 *
 * Must be listed LAST in the plugins array (after prettier-plugin-tailwindcss).
 * We import the tailwind sort plugin, spread its parser properties (astFormat, locStart, etc.),
 * and wrap only the `parse` function to preprocess text before delegating.
 */

const PARSER_NAMES = [
  "typescript",
  "babel",
  "babel-ts",
  "html",
  "vue",
  "angular",
  "svelte",
  "astro",
];

let tailwind;
try {
  tailwind = await import("prettier-plugin-tailwindcss");
} catch {
  // Tailwind sort plugin not installed — fall back to wrapping built-in parsers
  tailwind = null;
}

function buildParsers() {
  if (!tailwind?.parsers) return {};

  return Object.fromEntries(
    PARSER_NAMES.filter((name) => tailwind.parsers[name]).map((name) => {
      const original = tailwind.parsers[name];
      return [
        name,
        {
          ...original,
          parse(text, options) {
            return original.parse(preprocessSource(text), options);
          },
        },
      ];
    }),
  );
}

export const parsers = buildParsers();
