/**
 * Parse a user-entered 1-based page selection such as "1-3, 5, 8-9".
 * Returns unique, ascending zero-based page indexes.
 */
export function parsePageRanges(input, pageCount) {
  if (!Number.isInteger(pageCount) || pageCount < 1) {
    throw new RangeError("The PDF must contain at least one page.");
  }
  const source = String(input ?? "").trim();
  if (!source) throw new Error("Enter at least one page number or range.");

  const selected = new Set();
  for (const rawPart of source.split(",")) {
    const part = rawPart.trim();
    if (!part) throw new Error("The page selection contains an empty item.");
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page selection: "${part}". Use formats like 1, 2-4, 7.`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start || end > pageCount) {
      throw new RangeError(`Page range "${part}" is outside the document (1-${pageCount}).`);
    }
    for (let page = start; page <= end; page += 1) selected.add(page - 1);
  }
  return [...selected].sort((a, b) => a - b);
}
