// Party play is exploration, never a math attempt or a second purchase.
export function partyPlay(p) {
  if (!p.play)
    p.play = {
      version: 1,
      phase: p.finished ? "done" : p.kind === "birthday" ? "decorate" : "stir",
      stirred: 0,
      fruit: [],
      out: [],
      bowls: (p.served || [0, 0, 0]).map(
        (n) => n >= (p.kind === "birthday" ? 4 : 2),
      ),
    };
  return p.play;
}
export function completeParty(s) {
  const p = s.party;
  if (!p) return;
  p.play.phase = "done";
  if (p.finished) return;
  p.finished = true;
  s.memories ??= [];
  if (!s.memories.some((m) => m.id === p.id))
    s.memories.push({ id: p.id, kind: p.kind, at: new Date().toISOString() });
}
export function replayParty(p, decorate = false) {
  const d = partyPlay(p);
  d.phase =
    p.kind === "birthday" ? (decorate ? "decorate" : "candles") : "stir";
  d.out = [];
  d.stirred = 0;
  d.bowls = [false, false, false];
  // Keep decorations on replay; dragging them back is always reversible.
}
