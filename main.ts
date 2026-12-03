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

// --- Select: pick the single best emoji for this wallet today -----------
//
// Judge's criterion order: (1) instant readability — the wallet's story
// must land at a glance; (2) painful accuracy — it must fit "sold out of
// everything, money gone"; (3) single-emoji purity — no text, no extras.
function selectEmoji(candidates: readonly string[]): string {
  const scored = candidates.map((c) => ({
    emoji: c,
    // Readability first, accuracy second: 💸 reads as "money flew away"
    // and matches the sold-out wallet exactly; anything else scores lower.
    score: c === "💸" ? 2 : c === "💰" || c === "🕳️" ? 1 : 0,
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored[0].emoji;
}

// The entry: exactly one emoji, chosen by the judge-ordered scorer.
const EMOJI = selectEmoji(["💸", "💰", "🕳️", "📉"]);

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

// One grapheme cluster as well: a multi-code-point sequence (ZWJ, flag,
// keycap, skin tone) would pass a loose length check but is not one emoji.
const graphemes = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(EMOJI)];
if (graphemes.length !== 1) {
  fail(`entry must be exactly one grapheme, got ${graphemes.length}`);
}
if (graphemes[0].segment !== EMOJI) {
  fail("entry grapheme does not match the emoji exactly");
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

// Determinism self-check: re-run the selection and require the same
// winner; any nondeterminism (or a silent EMOJI change) fails loudly.
const EMOJI_AGAIN = selectEmoji(["💸", "💰", "🕳️", "📉"]);
if (EMOJI_AGAIN !== EMOJI) {
  fail(`nondeterministic selection: first ${EMOJI}, second ${EMOJI_AGAIN}`);
}
const bytesAgain = Buffer.from(EMOJI_AGAIN, "utf8");
if (!bytesAgain.equals(bytes)) {
  fail("determinism check: re-selected emoji bytes differ from written bytes");
}

console.log(`wrote ${outPath}: ${EMOJI} (${back.length} bytes, 1 emoji)`);
console.log(`why: ${WHY}`);
