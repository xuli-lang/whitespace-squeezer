# Whitespace Squeezer

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![Rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/xuli-lang/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![Reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/xuli-lang/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Entry for the [Whitespace Squeezer: fastest Node 22 normalizer](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36) bounty on make.fun.

## What it does

Normalizes whitespace in a UTF-8 text file, byte-exactly:

- Every run of spaces/tabs inside a line collapses to a single space (a lone tab becomes a space too).
- Leading and trailing blanks on each line are removed; a line of blanks alone becomes empty.
- Line feeds stay exactly as they are — empty lines included, and no trailing newline is added or removed. An empty input gives an empty output.
- Only space (U+0020) and tab (U+0009) count as blanks. Everything else — multi-byte UTF-8, NBSP and other Unicode spaces, U+2028/U+2029, vertical tab, form feed, BOM — is ordinary text and passes through unchanged.

## How to run

The grader runs it with no arguments as `node main.ts`. It reads the single
file in `/input/<id>.in` and writes the normalized text to `/output/<id>.out`.

Locally, point it at directories with environment variables:

```sh
MAKEFUN_INPUT_DIR=./in MAKEFUN_OUTPUT_DIR=./out node main.ts
```

## How it is fast

One pass over the input `Buffer` into a preallocated output `Buffer` — no
string decoding, no regex, no line splitting, no allocations in the hot loop.
A pending blank is written only when a non-blank byte follows it on the same
line, so leading/trailing runs cost nothing and long runs (up to 200,000
blanks) are handled in linear time.

## License

MIT — see [LICENSE](LICENSE).
