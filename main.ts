// Entry for make.fun's "Fridge Raid Breakfast: The $5 Student Recipe Contest".
// The recipe itself lives in entry.txt; this program validates it against
// the bounty gate (UTF-8 text, 1-1000 characters, not only white space) and
// the brief (catchy name, ingredient list with amounts, numbered steps in
// order, rough protein figure per serving), then writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt, where the judge reads it.
//
// The recipe (892 chars): jammy eggs over miso-butter crispy oats with
// frozen peas and cheddar — toasted dry oats first so they cook in half
// the time and taste like hash browns, ~30g protein, 10 minutes, one pan.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const recipe = readFileSync(new URL("./entry.txt", import.meta.url), "utf8").trim();

// The gate rejects whitespace-only text, so catch that explicitly instead
// of letting an empty entry through as a "valid" 0-character entry.
if (recipe.length === 0) {
  throw new Error("entry.txt is empty or whitespace only");
}
if (recipe.length > 1000) {
  throw new Error(`entry must be at most 1000 characters, got ${recipe.length}`);
}
// The brief requires a name, an ingredient list with amounts, numbered
// steps in order, and a rough protein figure per serving.
const lower = recipe.toLowerCase();
const required = ["ingredients", "1.", "2.", "3.", "4.", "protein"];
const missing = required.filter((item) => !lower.includes(item));
if (missing.length > 0) {
  throw new Error(`recipe is missing required part(s): ${missing.join(", ")}`);
}
if (!/~\d+g protein per serving/.test(recipe)) {
  throw new Error("recipe is missing its protein figure per serving");
}
// Honest protein math: the parts listed in the recipe must add up to the
// headline figure (allowing ~2g of rounding): eggs 12g + oats 6g +
// cheddar 7g + peas 4g = 29g, stated as ~30g.
const parts = [...recipe.matchAll(/\(([^)]+)\)/g)]
  .flatMap((m) => [...m[1].matchAll(/(\d+)g/g)])
  .map((m) => Number(m[1]));
const stated = Number(recipe.match(/~(\d+)g protein per serving/)?.[1]);
const sum = parts.reduce((a, b) => a + b, 0);
if (parts.length < 4 || Math.abs(sum - stated) > 2) {
  throw new Error(
    `protein math does not add up: parts sum to ${sum}g, stated ~${stated}g`,
  );
}
console.log(`Entry validated: ${recipe.length} chars.`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Keep the trailing newline so /output/entry.txt is byte-identical to the
// entry.txt in this repository.
writeFileSync(`${outDir}/entry.txt`, recipe + "\n");
console.log(`Wrote ${outDir}/entry.txt (${recipe.length} chars).`);
