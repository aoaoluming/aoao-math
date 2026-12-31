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
  if (!parts || parts.join("") !== text) return [];
  if (parts.every(has)) return parts.map((line) => catalog[line]);
  // Some takes already contain several sentences (a greeting and a cue).
  // They can precede a flower name or another clip. Only use a recording
  // when the entire remainder can be played, down to the punctuation.
  const plan = new Map([[parts.length, []]]);
  for (let start = parts.length - 1; start >= 0; start--) {
    let phrase = "";
    for (let end = start; end < parts.length; end++) {
      phrase += parts[end];
      if (plan.has(end + 1) && has(phrase)) {
        plan.set(start, [catalog[phrase], ...plan.get(end + 1)]);
        break;
      }
    }
  }
  return plan.get(0) || [];
}
