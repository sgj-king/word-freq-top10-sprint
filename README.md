# word-freq-top10-sprint

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/sgj-king/word-freq-top10-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/sgj-king/word-freq-top10-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Fastest top-10 word frequency in Node: reads the one `<id>.in` file in the input directory (`MAKEFUN_INPUT_DIR`, default `/input`), counts lowercase ASCII words separated by whitespace, and writes the ten most frequent words to `<id>.out` in the output directory (`MAKEFUN_OUTPUT_DIR`, default `/output`), one `word count` per line, highest count first and ties in ascending lexicographic order. The input is scanned once as raw bytes into a custom open-addressing hash table that compares the actual word bytes on every probe, so hash-colliding words and `constructor` count correctly and no per-word strings are allocated; only the final ten words are materialized.

## Run it

```sh
node main.ts
```

Requires Node.js 22 or later, standard library only, no network.

<sub>Entered on [make.fun](https://make.fun/?ref=smavaecf&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
