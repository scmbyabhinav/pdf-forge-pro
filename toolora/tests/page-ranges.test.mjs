import test from "node:test";
import assert from "node:assert/strict";
import { parsePageRanges } from "../src/engines/pdf/page-ranges.mjs";

test("parses individual pages and ranges into sorted zero-based indexes", () => {
  assert.deepEqual(parsePageRanges("3, 1-2, 5", 5), [0, 1, 2, 4]);
});

test("deduplicates overlapping selections", () => {
  assert.deepEqual(parsePageRanges("1-3, 2-4", 4), [0, 1, 2, 3]);
});

test("rejects empty and malformed selections", () => {
  assert.throws(() => parsePageRanges("", 3));
  assert.throws(() => parsePageRanges("1,,3", 3));
  assert.throws(() => parsePageRanges("one", 3));
});

test("rejects reversed and out-of-bounds ranges", () => {
  assert.throws(() => parsePageRanges("4-2", 4), RangeError);
  assert.throws(() => parsePageRanges("1-5", 4), RangeError);
  assert.throws(() => parsePageRanges("0", 4), RangeError);
});


test("rejects invalid page counts", () => {
  assert.throws(() => parsePageRanges("1", 0), RangeError);
  assert.throws(() => parsePageRanges("1", -1), RangeError);
  assert.throws(() => parsePageRanges("1", 1.5), RangeError);
});

test("rejects unsafe integer page numbers", () => {
  assert.throws(() => parsePageRanges("9007199254740992", 10), RangeError);
});

test("accepts whitespace around page ranges", () => {
  assert.deepEqual(parsePageRanges(" 1 - 2 , 4 ", 4), [0, 1, 3]);
});
