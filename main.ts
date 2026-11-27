// One Word for Your Wi-Fi — make.fun entry (u-tuan-muda-one-word-for-your-wi-fi-a1b4fd72)
//
// Writes a single word describing the entrant's home Wi-Fi to
// /output/entry.txt. The word is "toilet": the one room in the house
// where the Wi-Fi mysteriously always works — full bars on the loo,
// dead everywhere you actually want to sit. Every household knows it.
//
// Node 22 standard library only. No network, no reads outside this file,
// fully deterministic: the same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const WORD = "toilet";
const OUT_DIR = "/output";
const OUT_PATH = join(OUT_DIR, "entry.txt");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate the word before anything is written: one word, 1-20 characters,
// not only whitespace, no spaces, no trailing newline in the payload.
const chars = [...WORD];
if (chars.length < 1 || chars.length > 20) {
  fail(`word must be 1-20 characters, got ${chars.length}`);
}
if (WORD.trim() !== WORD || WORD.length === 0) {
  fail("word must not be only whitespace or carry surrounding whitespace");
}
if (/\s/.test(WORD)) {
  fail("entry must be a single word with no spaces");
}

// Make sure the output directory exists, then write UTF-8, no newline.
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_PATH, WORD, { encoding: "utf8" });

// Read it back as raw bytes and verify: byte-identical to what we wrote,
// still a single word of 1-20 characters, no trailing newline sneaked in.
const backBytes = readFileSync(OUT_PATH);
const expectedBytes = Buffer.from(WORD, "utf8");
if (!backBytes.equals(expectedBytes)) {
  fail(`read-back bytes differ: wrote ${expectedBytes.toString("hex")}, read ${backBytes.toString("hex")}`);
}
const back = backBytes.toString("utf8");
if (back !== WORD) {
  fail(`read-back mismatch: wrote ${JSON.stringify(WORD)}, read ${JSON.stringify(back)}`);
}
if (back.endsWith("\n") || back.endsWith("\r")) {
  fail("entry must not end with a newline");
}
if (backBytes[0] === 0xef && backBytes[1] === 0xbb && backBytes[2] === 0xbf) {
  fail("entry must not carry a UTF-8 byte-order mark");
}
const backChars = [...back];
if (backChars.length < 1 || backChars.length > 20 || /\s/.test(back)) {
  fail("read-back entry failed the 1-20 character single-word gate");
}

const bytes = Buffer.byteLength(back, "utf8");
console.log(`wrote ${OUT_PATH}: ${JSON.stringify(back)} (${backChars.length} chars, ${bytes} bytes, no trailing newline)`);
console.log(`word: ${back}`);
