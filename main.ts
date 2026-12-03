// Planet Earth v2.0 Patch Notes — entry writer.
//
// The whole program is deliberately tiny: it holds one patch note for the
// Planet Earth v2.0 changelog, checks that the line fits the competition
// gate, and writes it out for grading.

import { mkdirSync, writeFileSync } from "node:fs";

// Gate limits, mirroring the competition rules.
const GATE = { minLength: 1, maxLength: 180 } as const;

// The line itself: a classic off-by-one error, recast as the reason the
// weekend is two days long instead of five — the changelog states it flat,
// as if the fix were routine maintenance and not a wish every reader shares.
const ENTRY =
  "Fixed an off-by-one error that caused weekends to last two days instead of five.";

// Each gate rule gets its own small checker so a failure names the rule
// that was broken instead of a single catch-all validator.
function checkLength(line: string): void {
  if (line.length < GATE.minLength || line.length > GATE.maxLength) {
    throw new Error(
      `entry must be ${GATE.minLength}-${GATE.maxLength} characters, got ${line.length}`,
    );
  }
}

function checkSingleLine(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function checkNoEdgeWhitespace(line: string): void {
  if (line !== line.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
}

function checkNonBlank(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
}

// Run every gate rule in order; throws on the first rule that fails.
function validateEntry(line: string): void {
  for (const rule of [checkLength, checkSingleLine, checkNoEdgeWhitespace, checkNonBlank]) {
    rule(line);
  }
}

// The grader reads /output/entry.txt, so make sure the directory exists
// even on a fresh sandbox, then write the line with a trailing newline.
function writeEntry(line: string, path: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(path, line + "\n", "utf8");
}

function reportEntry(line: string, path: string): void {
  console.log(`Wrote ${line.length} characters to ${path}`);
}

function main(): void {
  validateEntry(ENTRY);
  const outPath = "/output/entry.txt";
  writeEntry(ENTRY, outPath);
  reportEntry(ENTRY, outPath);
}

main();
