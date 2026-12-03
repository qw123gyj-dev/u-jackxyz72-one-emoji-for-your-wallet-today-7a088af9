// One Emoji for Your Wallet Today — make.fun program/v1 entry.
//
// The entry is exactly one emoji, and nothing else:
//
//   💸  (U+1F4B8, money with wings)
//
// Why this emoji, in one line: the wallet sold out of everything it held,
// so the money did not crash — it flew away, and only dust is left.
//
// That is why 💸 is the pick: every trader reads it at a glance as "the
// money is gone", which is the funniest and most painfully accurate
// one-symbol summary of this wallet today. The explanation lives here in
// the code (and in the README) — it must never reach entry.txt, because
// the competition requires exactly one emoji and nothing else.
//
// This program validates the entry, writes it to entry.txt under
// MAKEFUN_OUTPUT_DIR (default /output), reads it back, and verifies the
// bytes round-trip exactly.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: exactly one emoji.
const EMOJI = "💸";

// The one-line reason for the pick — kept out of the output file.
const WHY = "Sold out of everything; the money flew away, only dust is left.";

// The gate allows 1 to 280 characters of UTF-8 text; we hold the entry to
// a single emoji, far inside that cap.
const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// --- Validate: exactly one emoji, nothing else ----------------------------

// One Unicode code point (💸 is a single code point, U+1F4B8).
const codePoints = [...EMOJI];
if (codePoints.length !== 1) {
  fail(`entry must be exactly one emoji, got ${codePoints.length} code points`);
}

// That code point must be pictographic (an emoji), not a letter, digit,
// punctuation mark, or whitespace.
if (!/^\p{Extended_Pictographic}$/u.test(EMOJI)) {
  fail("entry must be a single emoji character");
}

// No surrounding whitespace, no hidden extra characters.
if (EMOJI.trim() !== EMOJI || EMOJI.length === 0) {
  fail("entry must not be empty or padded with whitespace");
}
if (EMOJI.length > MAX_CHARS) {
  fail(`entry exceeds ${MAX_CHARS} characters`);
}

// The explanation must exist and stay short — it justifies the pick.
if (WHY.trim().length === 0) {
  fail("explanation must not be empty");
}
if (WHY.length > MAX_CHARS) {
  fail("explanation exceeds 280 characters");
}

// --- Write ----------------------------------------------------------------

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");

// Write exactly the emoji: no trailing newline, no extra bytes.
const bytes = Buffer.from(EMOJI, "utf8");
writeFileSync(outPath, bytes);

// --- Read back and verify byte-for-byte -----------------------------------

const back = readFileSync(outPath);
if (!back.equals(bytes)) {
  fail("read-back mismatch: entry.txt does not match the validated emoji");
}
if (back.toString("utf8") !== EMOJI) {
  fail("read-back mismatch: entry.txt is not valid UTF-8 for the emoji");
}

console.log(`wrote ${outPath}: ${EMOJI} (${back.length} bytes, 1 emoji)`);
console.log(`why: ${WHY}`);
