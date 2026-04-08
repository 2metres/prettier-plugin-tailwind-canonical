// Static utility renames (unconditional)
export const STATIC_RENAMES = new Map([
  ["shadow", "shadow-sm"],
  ["shadow-sm", "shadow-xs"],
  ["shadow-inner", "shadow-inner"], // no change, but blocks cascade
  ["drop-shadow", "drop-shadow-sm"],
  ["drop-shadow-sm", "drop-shadow-xs"],
  ["rounded", "rounded-sm"],
  ["rounded-sm", "rounded-xs"],
  ["blur", "blur-sm"],
  ["blur-sm", "blur-xs"],
  ["backdrop-blur", "backdrop-blur-sm"],
  ["backdrop-blur-sm", "backdrop-blur-xs"],
  ["ring", "ring-3"],
  ["ring-inset", "inset-ring"],
  ["inset-shadow", "inset-shadow-sm"],
  ["inset-shadow-sm", "inset-shadow-xs"],
  ["outline-none", "outline-hidden"],
]);

// Scale-shift renames (v4 default scale changes)
export const SCALE_RENAMES = new Map([
  ["tracking-tighter", "tracking-tighter"], // no change
  ["tracking-tight", "tracking-tight"],
  ["tracking-normal", "tracking-normal"],
  ["tracking-wide", "tracking-wide"],
  ["tracking-wider", "tracking-wider"],
  ["tracking-widest", "tracking-widest"],
  // Inter-word spacing
  ["leading-none", "leading-none"],
  ["leading-tight", "leading-tight"],
  ["leading-snug", "leading-snug"],
  ["leading-normal", "leading-normal"],
  ["leading-relaxed", "leading-relaxed"],
  ["leading-loose", "leading-loose"],
]);

// Synonym/canonical renames
export const CANONICAL_RENAMES = new Map([
  ["flex-grow", "grow"],
  ["flex-shrink", "shrink"],
  ["flex-grow-0", "grow-0"],
  ["flex-shrink-0", "shrink-0"],
  ["overflow-ellipsis", "text-ellipsis"],
  ["decoration-slice", "box-decoration-slice"],
  ["decoration-clone", "box-decoration-clone"],
]);

// Merge all — later maps override earlier ones
export const ALL_RENAMES = new Map([
  ...STATIC_RENAMES,
  ...SCALE_RENAMES,
  ...CANONICAL_RENAMES,
]);

// Remove identity mappings (where old === new)
for (const [key, value] of ALL_RENAMES) {
  if (key === value) {
    ALL_RENAMES.delete(key);
  }
}
