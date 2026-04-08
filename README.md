# prettier-plugin-tailwind-canonical

A Prettier plugin that automatically renames deprecated Tailwind CSS v3 class names to their v4 canonical equivalents during formatting.

When you run Prettier, this plugin rewrites classes like `shadow` → `shadow-sm`, `flex-grow` → `grow`, `rounded` → `rounded-sm`, and many others — so your codebase stays aligned with Tailwind v4 conventions without a manual migration pass.

## Installation

```sh
npm install --save-dev prettier-plugin-tailwind-canonical
# or
bun add --dev prettier-plugin-tailwind-canonical
```

The rename table is generated from `@tailwindcss/upgrade` at install time via a `postinstall` hook, so it always reflects the official Tailwind codemod's mappings.

## Configuration

Add the plugin to your Prettier config. It must be listed **after** `prettier-plugin-tailwindcss` (if you use it), so class sorting runs before renaming.

```json
{
  "plugins": [
    "prettier-plugin-tailwindcss",
    "prettier-plugin-tailwind-canonical"
  ]
}
```

If you are not using `prettier-plugin-tailwindcss`, just add this plugin on its own:

```json
{
  "plugins": ["prettier-plugin-tailwind-canonical"]
}
```

## What it renames

Renames are pulled from `@tailwindcss/upgrade` and grouped into three categories:

### Scale-shift renames

The default scale shifted in v4, so what was the base name is now the `sm` variant and so on:

| v3 | v4 |
|----|----|
| `shadow` | `shadow-sm` |
| `shadow-sm` | `shadow-xs` |
| `shadow-xs` | `shadow-2xs` |
| `rounded` | `rounded-sm` |
| `rounded-sm` | `rounded-xs` |
| `blur` | `blur-sm` |
| `blur-sm` | `blur-xs` |
| `ring` | `ring-3` |
| `outline` | `outline-solid` |
| ... | ... |

### Canonical renames

Classes renamed for consistency:

| v3 | v4 |
|----|----|
| `flex-grow` | `grow` |
| `flex-grow-0` | `grow-0` |
| `flex-shrink` | `shrink` |
| `flex-shrink-0` | `shrink-0` |
| `overflow-ellipsis` | `text-ellipsis` |
| `outline-none` | `outline-hidden` |
| `decoration-clone` | `box-decoration-clone` |
| `bg-left-top` | `bg-top-left` |
| `object-right-bottom` | `object-bottom-right` |
| ... | ... |

### Misc renames

| v3 | v4 |
|----|----|
| `order-none` | `order-0` |
| `break-words` | `wrap-break-word` |

## Supported syntax

The plugin scans for class strings in the following patterns:

- `className="..."` and `className={'...'}`
- `cn("...")`, `clsx("...")`, `cva("...")`
- `twMerge("...")`, `twJoin("...")`

Variant prefixes and the important modifier are preserved: `hover:dark:!flex-grow` becomes `hover:dark:!grow`.

## How it works

The plugin registers a `parse` wrapper for all common parser names (`typescript`, `babel`, `html`, `vue`, `svelte`, `astro`, etc.). Before parsing, it runs a regex pass over the source text, finds class strings in the patterns above, and rewrites any deprecated class names. The modified source is then handed off to the normal parser (including `prettier-plugin-tailwindcss` if present).

## Keeping renames up to date

The rename table in `renames.mjs` is auto-generated from `@tailwindcss/upgrade` on every `npm install` / `bun install`. To re-sync manually after upgrading `@tailwindcss/upgrade`:

```sh
node sync-renames.mjs
```

Do not edit `renames.mjs` by hand — it will be overwritten on the next install.

## Running tests

```sh
node --test test.mjs
```

## License

MIT
