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
  p.play.icing ??= [];
  p.play.creamColor ??= 0;
  p.play.giftOpen ??= false;
  p.play.gifts ??= [null, null, null];
  return p.play;
}
export function rememberParty(s) {
  const p = s.party;
  if (!p?.finished) return;
  const m = s.memories?.find((v) => v.id === p.id);
  if (m) m.partySnapshot = structuredClone(p);
}
export function completeParty(s) {
  const p = s.party;
  if (!p) return;
  partyPlay(p).phase = "done";
  p.finished = true;
  s.memories ??= [];
  if (!s.memories.some((m) => m.id === p.id))
    s.memories.push({ id: p.id, kind: p.kind, at: new Date().toISOString() });
  rememberParty(s);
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
