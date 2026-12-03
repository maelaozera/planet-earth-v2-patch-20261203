// Planet Earth v2.0 Patch Notes — entry writer, restructured.
//
// The patch note is assembled by a builder, checked against a table of
// named gate rules, and then written to the grader's output path. The
// note itself is unchanged: a flat changelog line about an off-by-one
// error that made weekends two days long instead of five.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Where the grader looks, and the size gate from the competition rules.
const OUTPUT_PATH = "/output/entry.txt";
const MIN_NOTE_LENGTH = 1;
const MAX_NOTE_LENGTH = 180;

// The note is built from sentence fragments so the wording lives in one
// place (the builder) instead of as a bare top-level constant.
function buildPatchNote(): string {
  const fragments = [
    "Fixed an off-by-one error",
    "that caused weekends to last two days",
    "instead of five.",
  ];
  return fragments.join(" ");
}

// One gate rule: a name for diagnostics, a predicate, and a message
// function so each failure explains itself.
interface GateRule {
  name: string;
  passes(line: string): boolean;
  describe(line: string): string;
}

const GATE_RULES: GateRule[] = [
  {
    name: "non-blank",
    passes: (line) => line.trim().length > 0,
    describe: () => "entry must not be only whitespace",
  },
  {
    name: "length",
    passes: (line) =>
      line.length >= MIN_NOTE_LENGTH && line.length <= MAX_NOTE_LENGTH,
    describe: (line) =>
      `entry must be ${MIN_NOTE_LENGTH}-${MAX_NOTE_LENGTH} characters, got ${line.length}`,
  },
  {
    name: "single-line",
    passes: (line) => !line.includes("\n") && !line.includes("\r"),
    describe: () => "entry must be a single line",
  },
  {
    name: "no-edge-whitespace",
    passes: (line) => line === line.trim(),
    describe: () => "entry must not start or end with whitespace",
  },
];

// Walk the rule table in order and throw on the first failing rule,
// naming it so the failure points at the rule, not at a generic check.
function checkAgainstGate(line: string): void {
  for (const rule of GATE_RULES) {
    if (!rule.passes(line)) {
      throw new Error(`[${rule.name}] ${rule.describe(line)}`);
    }
  }
}

// Ensure the output directory exists, then write the note plus its
// trailing newline. Returns the byte count of what was written.
function persistNote(line: string, path: string): number {
  mkdirSync(dirname(path), { recursive: true });
  const contents = `${line}\n`;
  writeFileSync(path, contents, "utf8");
  return contents.length;
}

// Report after a successful write; kept separate from persistence so
// the write step stays side-effect free apart from the file itself.
function announceWritten(note: string, path: string): void {
  console.log(`Wrote ${note.length} characters to ${path}`);
}

function run(): void {
  const note = buildPatchNote();
  checkAgainstGate(note);
  persistNote(note, OUTPUT_PATH);
  announceWritten(note, OUTPUT_PATH);
}

run();
