import * as sound from "./audio.js";
export function purchaseGate(
  board,
  state,
  { savePurchase, log },
  isClosed,
  options = {},
) {
  let buying = false;
  // All paid changes use the existing atomic persistence gate. No preview is saved.
  let failed = false;
  async function transaction(change, details) {
    if (buying || failed || isClosed()) return false;
    buying = true;
    const fields = options.fields ?? [
      "outfit",
      "wardrobe",
      "accessories",
      "shoes",
      "toys",
      "bubbleStyle",
    ];
    const before = Object.fromEntries(
      fields.map((k) => [k, structuredClone(state.pet[k])]),
    );
    const balance = state.balance,
      ledgerSize = state.ledger.length,
      eventSize = state.events.length;
    if (!change()) {
      buying = false;
      return false;
    }
    log("pet_interact", details);
    const ok = await savePurchase();
    if (!ok) {
      failed = true;
      state.balance = balance;
      for (const k of fields) {
        if (before[k] === undefined) delete state.pet[k];
        else state.pet[k] = before[k];
      }
      state.ledger.splice(ledgerSize);
      state.events.splice(eventSize);
    }
    buying = false;
    if (!isClosed() && !options.customFeedback) {
      board.querySelector("[data-companion-balance]").textContent =
        `🥕 ${state.balance}`;
      if (ok) sound.effect("sparkle");
    }
    return ok;
  }

  return {
    transaction,
    get buying() {
      return buying;
    },
    get failed() {
      return failed;
    },
  };
}
