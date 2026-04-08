import { ALL_RENAMES } from "./renames.mjs";

/**
 * Split a class into variant prefixes, the utility name, and important modifier.
 * e.g. "hover:dark:!rounded-sm" → { prefix: "hover:dark:", utility: "rounded-sm", important: true }
 */
export function splitVariants(cls) {
  let important = false;
  let rest = cls;

  // Extract variant prefixes (everything up to and including the last colon before the utility)
  const parts = rest.split(":");
  const utility = parts.pop();
  const prefix = parts.length > 0 ? parts.join(":") + ":" : "";

  // Check for important modifier (! at start of utility)
  let utilityClean = utility;
  if (utilityClean.startsWith("!")) {
    important = true;
    utilityClean = utilityClean.slice(1);
  }

  return { prefix, utility: utilityClean, important };
}

/**
 * Rename a single class token if it matches a known rename.
 */
export function renameClass(cls) {
  if (!cls) return cls;

  const { prefix, utility, important } = splitVariants(cls);
  const renamed = ALL_RENAMES.get(utility);

  if (!renamed) return cls;

  return prefix + (important ? "!" : "") + renamed;
}

/**
 * Rename all classes within a whitespace-separated class string.
 */
export function renameClassString(str) {
  return str
    .split(/(\s+)/)
    .map((token) => {
      // Preserve whitespace tokens as-is
      if (/^\s+$/.test(token)) return token;
      return renameClass(token);
    })
    .join("");
}

// Regex to match class strings in JSX/TSX and utility function calls.
// Matches:
//   className="..."
//   className={'...'}
//   cn("..."), cn('...'), cn(`...`)
//   clsx("..."), clsx('...'), clsx(`...`)
//   cva("..."), cva('...'), cva(`...`)
//   twMerge("..."), twMerge('...'), twMerge(`...`)
//   twJoin("..."), twJoin('...'), twJoin(`...`)
const CLASS_STRING_RE =
  /(?:className=(?:"([^"]*?)"|{'([^']*?)'}|\{`([^`]*?)`\})|(?:cn|clsx|cva|twMerge|twJoin)\((?:"([^"]*?)"|'([^']*?)'|`([^`]*?)`))/g;

/**
 * Process source text, finding class strings and renaming deprecated classes.
 */
export function preprocessSource(text) {
  return text.replace(CLASS_STRING_RE, (match, ...groups) => {
    // Find the first non-undefined capture group
    for (let i = 0; i < 6; i++) {
      if (groups[i] !== undefined) {
        const original = groups[i];
        const renamed = renameClassString(original);
        if (original !== renamed) {
          return match.replace(original, renamed);
        }
        return match;
      }
    }
    return match;
  });
}
