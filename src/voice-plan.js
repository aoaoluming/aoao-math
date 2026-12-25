// Never read a partial question. Prefer the original full take, then a
// complete series of recorded sentences, otherwise speak the entire text.
export function voicePlan(text, catalog) {
  if (typeof text !== "string" || !text) return [];
  const has = (line) =>
    Object.prototype.hasOwnProperty.call(catalog, line) &&
    typeof catalog[line] === "string" &&
    catalog[line].length > 0;
  if (has(text)) return [catalog[text]];
  const parts = text.match(/[^。！？]+[。！？]?/gu);
  if (!parts || parts.join("") !== text || !parts.every(has)) return [];
  return parts.map((line) => catalog[line]);
}
