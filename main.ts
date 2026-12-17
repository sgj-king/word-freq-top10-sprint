// Top-10 word frequency, fastest-CPU style.
//
// The input (lowercase a-z words separated by space/tab/LF/CR) is scanned
// once as raw bytes. Words of up to 3 letters go into a direct-addressed
// table indexed by their base-27 code; longer words go into a custom
// open-addressing hash table over the bytes. Every hash probe compares the
// actual word bytes, so words whose hashes collide (and "constructor")
// are counted correctly, and no per-occurrence strings are allocated:
// only the final ten words are materialized. Ties are broken by comparing
// word bytes directly, prefix first, which is ascending lexicographic order.
const { readFileSync, writeFileSync, readdirSync } = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

// Hash table for words longer than 3 letters, allocated on first use.
// tab[2*idx] = start offset + 1 (0 = empty slot);
// tab[2*idx+1] = count | (length << 20). The brief caps counts at 131,074
// and word length at 3,000, well inside those fields.
let cap = 1024;
while (cap < n / 8 && cap < 262144) cap <<= 1;
let mask = cap - 1;
let tab = null;
let usedArr = null; // slot indices of distinct long words, in insert order
let used = 0;

// Direct table for words of 1-3 letters: code = d0*729 + d1*27 + d2 with
// digits 1-26 for a-z and 0 for an absent letter, so code < 27^3 = 19683
// and the length is recoverable from which digits are zero.
let sCnt = null;
let sStart = null; // first-occurrence offset, for output and tie compares
let sUsed = null;
let sUsedN = 0;

let i = 0;
while (i < n) {
  while (i < n && buf[i] < 97) i++; // skip whitespace (all bytes < 'a')
  if (i >= n) break;
  const st = i;
  let h = 5381;
  while (i < n && buf[i] >= 97) {
    h = ((h * 33) ^ buf[i]) | 0; // djb2 xor variant
    i++;
  }
  const len = i - st;

  if (len <= 3) {
    if (sCnt === null) {
      sCnt = new Int32Array(19683);
      sStart = new Int32Array(19683);
      sUsed = new Int32Array(19683);
    }
    let code = (buf[st] - 96) * 729;
    if (len > 1) code += (buf[st + 1] - 96) * 27;
    if (len > 2) code += buf[st + 2] - 96;
    if (sCnt[code] === 0) {
      sStart[code] = st;
      sUsed[sUsedN++] = code;
    }
    sCnt[code]++;
    continue;
  }

  if (tab === null) {
    tab = new Int32Array(cap * 2);
    usedArr = new Int32Array(cap);
  }
  let idx = h & mask;
  for (;;) {
    const o = idx * 2;
    const s1 = tab[o];
    if (s1 === 0) {
      tab[o] = st + 1;
      tab[o + 1] = 1 | (len << 20);
      usedArr[used++] = idx;
      break;
    }
    // Compare the actual bytes; the stored word must also end exactly
    // where this one does (next byte whitespace or end of input).
    const s0 = s1 - 1;
    let eq = true;
    for (let j = 0; j < len; j++) {
      if (buf[s0 + j] !== buf[st + j]) { eq = false; break; }
    }
    if (eq && (s0 + len >= n || buf[s0 + len] < 97)) {
      tab[o + 1]++; // increments the count field
      break;
    }
    idx = (idx + 1) & mask;
  }

  if (used > cap * 0.7) {
    // Grow: rehash every distinct word into a table twice the size.
    const oldTab = tab;
    const oldUsed = usedArr;
    cap <<= 1;
    mask = cap - 1;
    tab = new Int32Array(cap * 2);
    usedArr = new Int32Array(cap);
    for (let t = 0; t < used; t++) {
      const oe = oldUsed[t] * 2;
      const s0 = oldTab[oe] - 1;
      const packed = oldTab[oe + 1];
      const wlen = packed >>> 20;
      let hh = 5381;
      for (let j = 0; j < wlen; j++) hh = ((hh * 33) ^ buf[s0 + j]) | 0;
      let id2 = hh & mask;
      while (tab[id2 * 2] !== 0) id2 = (id2 + 1) & mask;
      tab[id2 * 2] = s0 + 1;
      tab[id2 * 2 + 1] = packed;
      usedArr[t] = id2;
    }
  }
}

// Keep only the best ten, sorted best-first: count desc, then word asc.
// Candidates are [start, length, count] into the input buffer.
const top = [];
function cmpWord(s1, l1, s2, l2) {
  const m = l1 < l2 ? l1 : l2;
  for (let j = 0; j < m; j++) {
    const d = buf[s1 + j] - buf[s2 + j];
    if (d !== 0) return d;
  }
  return l1 - l2; // a word that begins another comes first
}
function consider(s0, len, c) {
  if (top.length === 10) {
    const last = top[9];
    if (c < last[2]) return;
    if (c === last[2] && cmpWord(s0, len, last[0], last[1]) > 0) return;
  }
  let j = top.length;
  while (j > 0) {
    const p = top[j - 1];
    if (p[2] > c || (p[2] === c && cmpWord(p[0], p[1], s0, len) < 0)) break;
    j--;
  }
  top.splice(j, 0, [s0, len, c]);
  if (top.length > 10) top.length = 10;
}
for (let t = 0; t < used; t++) {
  const o = usedArr[t] * 2;
  const packed = tab[o + 1];
  consider(tab[o] - 1, packed >>> 20, packed & 1048575);
}
if (sCnt !== null) {
  for (let t = 0; t < sUsedN; t++) {
    const code = sUsed[t];
    const len = code % 27 !== 0 ? 3 : (Math.floor(code / 27) % 27 !== 0 ? 2 : 1);
    consider(sStart[code], len, sCnt[code]);
  }
}

let out = '';
for (let t = 0; t < top.length; t++) {
  out += buf.toString('latin1', top[t][0], top[t][0] + top[t][1]) + ' ' + top[t][2] + '\n';
}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out);
