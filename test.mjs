import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { splitVariants, renameClass, renameClassString, preprocessSource } from "./transform.mjs";

describe("splitVariants", () => {
  it("handles plain utility", () => {
    const r = splitVariants("rounded-sm");
    assert.deepEqual(r, { prefix: "", utility: "rounded-sm", important: false });
  });

  it("handles single variant", () => {
    const r = splitVariants("hover:rounded-sm");
    assert.deepEqual(r, { prefix: "hover:", utility: "rounded-sm", important: false });
  });

  it("handles stacked variants", () => {
    const r = splitVariants("dark:sm:rounded-sm");
    assert.deepEqual(r, { prefix: "dark:sm:", utility: "rounded-sm", important: false });
  });

  it("handles important modifier", () => {
    const r = splitVariants("hover:!rounded-sm");
    assert.deepEqual(r, { prefix: "hover:", utility: "rounded-sm", important: true });
  });
});

describe("renameClass", () => {
  // Static renames
  it("renames shadow → shadow-sm", () => {
    assert.equal(renameClass("shadow"), "shadow-sm");
  });

  it("renames shadow-sm → shadow-xs", () => {
    assert.equal(renameClass("shadow-sm"), "shadow-xs");
  });

  it("renames rounded → rounded-sm", () => {
    assert.equal(renameClass("rounded"), "rounded-sm");
  });

  it("renames rounded-sm → rounded-xs", () => {
    assert.equal(renameClass("rounded-sm"), "rounded-xs");
  });

  it("renames blur → blur-sm", () => {
    assert.equal(renameClass("blur"), "blur-sm");
  });

  it("renames blur-sm → blur-xs", () => {
    assert.equal(renameClass("blur-sm"), "blur-xs");
  });

  it("renames ring → ring-3", () => {
    assert.equal(renameClass("ring"), "ring-3");
  });

  it("renames shadow-xs → shadow-2xs", () => {
    assert.equal(renameClass("shadow-xs"), "shadow-2xs");
  });

  it("renames inset-shadow-xs → inset-shadow-2xs", () => {
    assert.equal(renameClass("inset-shadow-xs"), "inset-shadow-2xs");
  });

  it("renames outline → outline-solid", () => {
    assert.equal(renameClass("outline"), "outline-solid");
  });

  it("renames outline-none → outline-hidden", () => {
    assert.equal(renameClass("outline-none"), "outline-hidden");
  });

  // Canonical renames
  it("renames flex-grow → grow", () => {
    assert.equal(renameClass("flex-grow"), "grow");
  });

  it("renames flex-shrink → shrink", () => {
    assert.equal(renameClass("flex-shrink"), "shrink");
  });

  it("renames overflow-ellipsis → text-ellipsis", () => {
    assert.equal(renameClass("overflow-ellipsis"), "text-ellipsis");
  });

  // Variant prefixes
  it("renames with single variant: hover:rounded-sm → hover:rounded-xs", () => {
    assert.equal(renameClass("hover:rounded-sm"), "hover:rounded-xs");
  });

  it("renames with stacked variants: dark:sm:shadow → dark:sm:shadow-sm", () => {
    assert.equal(renameClass("dark:sm:shadow"), "dark:sm:shadow-sm");
  });

  // Important modifier
  it("renames with important: !rounded-sm → !rounded-xs", () => {
    assert.equal(renameClass("!rounded-sm"), "!rounded-xs");
  });

  it("renames with variant + important: hover:!shadow → hover:!shadow-sm", () => {
    assert.equal(renameClass("hover:!shadow"), "hover:!shadow-sm");
  });

  // Canonical renames (bg/object positions)
  it("renames bg-left-top → bg-top-left", () => {
    assert.equal(renameClass("bg-left-top"), "bg-top-left");
  });

  it("renames object-right-bottom → object-bottom-right", () => {
    assert.equal(renameClass("object-right-bottom"), "object-bottom-right");
  });

  // Misc renames
  it("renames order-none → order-0", () => {
    assert.equal(renameClass("order-none"), "order-0");
  });

  it("renames break-words → wrap-break-word", () => {
    assert.equal(renameClass("break-words"), "wrap-break-word");
  });

  // No false positives
  it("does not rename shadow-lg", () => {
    assert.equal(renameClass("shadow-lg"), "shadow-lg");
  });

  it("does not rename rounded-md", () => {
    assert.equal(renameClass("rounded-md"), "rounded-md");
  });

  it("does not rename blur-xl", () => {
    assert.equal(renameClass("blur-xl"), "blur-xl");
  });

  it("does not rename unknown classes", () => {
    assert.equal(renameClass("flex"), "flex");
    assert.equal(renameClass("p-4"), "p-4");
    assert.equal(renameClass("text-blue-500"), "text-blue-500");
  });
});

describe("renameClassString", () => {
  it("renames multiple classes", () => {
    assert.equal(
      renameClassString("flex shadow rounded-sm p-4"),
      "flex shadow-sm rounded-xs p-4",
    );
  });

  it("preserves extra whitespace", () => {
    assert.equal(renameClassString("shadow  rounded-sm"), "shadow-sm  rounded-xs");
  });

  it("no cascade: shadow → shadow-sm (not shadow-xs)", () => {
    // shadow becomes shadow-sm in one pass, not shadow-sm → shadow-xs
    assert.equal(renameClassString("shadow"), "shadow-sm");
  });
});

describe("preprocessSource", () => {
  it("renames classes in className=\"...\"", () => {
    const input = `<div className="flex shadow rounded-sm p-4">`;
    const expected = `<div className="flex shadow-sm rounded-xs p-4">`;
    assert.equal(preprocessSource(input), expected);
  });

  it("renames classes in className={'...'}",  () => {
    const input = `<div className={'shadow rounded-sm'}>`;
    const expected = `<div className={'shadow-sm rounded-xs'}>`;
    assert.equal(preprocessSource(input), expected);
  });

  it("renames classes in cn(\"...\")", () => {
    const input = `cn("shadow rounded-sm")`;
    const expected = `cn("shadow-sm rounded-xs")`;
    assert.equal(preprocessSource(input), expected);
  });

  it("renames classes in clsx('...')", () => {
    const input = `clsx('shadow rounded-sm')`;
    const expected = `clsx('shadow-sm rounded-xs')`;
    assert.equal(preprocessSource(input), expected);
  });

  it("renames classes in cva(\"...\")", () => {
    const input = `cva("shadow rounded-sm")`;
    const expected = `cva("shadow-sm rounded-xs")`;
    assert.equal(preprocessSource(input), expected);
  });

  it("renames classes in twMerge(\"...\")", () => {
    const input = `twMerge("shadow rounded-sm")`;
    const expected = `twMerge("shadow-sm rounded-xs")`;
    assert.equal(preprocessSource(input), expected);
  });

  it("handles full JSX snippet", () => {
    const input = `
export function Card() {
  return (
    <div className="flex items-center shadow rounded-sm p-4">
      <span className={cn("text-sm shadow-sm hover:shadow")}>Hello</span>
    </div>
  );
}`;
    const result = preprocessSource(input);
    assert.ok(result.includes('shadow-sm rounded-xs'));
    assert.ok(result.includes('shadow-xs'));
    // The cn() call should also be processed
    assert.ok(result.includes('cn("text-sm shadow-xs'));
  });

  it("does not modify non-class strings", () => {
    const input = `const x = "shadow"; // not a className`;
    assert.equal(preprocessSource(input), input);
  });
});
