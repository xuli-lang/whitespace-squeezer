// Whitespace Squeezer — fastest Node 22 normalizer.
//
// Reads the single file in /input/<id>.in and writes the normalized text to
// /output/<id>.out (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the
// directories when set, for local grading).
//
// Rules (byte-exact, no decoding — the input is valid UTF-8 with LF-only
// line ends and no CR/NUL, so byte-level work is exactly right):
//   - A "blank" is only 0x20 (space) or 0x09 (tab). Every other byte,
//     including multi-byte UTF-8, NBSP, U+2028/U+2029, VT/FF and the BOM,
//     is ordinary text and passes through unchanged.
//   - A run of blanks between two other characters on a line becomes one
//     space (0x20), even a lone tab.
//   - A run at the start or end of a line is removed; a line of blanks
//     alone becomes empty. LFs are kept exactly as they are, empty lines
//     included; an empty input gives an empty output file.
//
// Speed: one pass over the input Buffer into a preallocated output Buffer,
// no string decoding, no regex, no per-line splitting, no allocations in
// the hot loop. A pending blank is only written when a non-blank byte
// follows it on the same line, so trailing runs cost nothing. The loop
// keeps a single state integer (0 = at line start, 1 = inside a word,
// 2 = a blank run is owed) and fast-paths ordinary bytes, which are all
// above 0x20, with one comparison. This measured faster than a two-boolean
// version, and far faster than bulk-copying words with indexOf, on every
// input shape in the kit (mixture, clean text, short words, tab fields,
// blank lines, 200,000-blank runs).
const fs = require("node:fs");
const path = require("node:path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const name = fs.readdirSync(inDir).find((f) => f.endsWith(".in"));
if (name === undefined) process.exit(1);
const id = name.slice(0, -3);

const buf = fs.readFileSync(path.join(inDir, name));
const n = buf.length;
const out = Buffer.allocUnsafe(n);
let j = 0;
let st = 0; // 0 = at line start, 1 = inside a word, 2 = blank run owed

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b > 32) {
    if (st === 2) out[j++] = 0x20;
    out[j++] = b;
    st = 1;
  } else if (b === 0x20 || b === 0x09) {
    if (st === 1) st = 2;
  } else if (b === 0x0a) {
    out[j++] = 0x0a;
    st = 0;
  } else {
    // Any other byte (VT, FF, other control chars, ...) is ordinary text.
    if (st === 2) out[j++] = 0x20;
    out[j++] = b;
    st = 1;
  }
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, id + ".out"), out.subarray(0, j));
