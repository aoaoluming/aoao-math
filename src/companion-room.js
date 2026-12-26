import { rabbit } from "./art.js";
import { actionArt } from "./interaction-art.js";
export const rabbitAt = (tag) =>
  `<div class="companion-rabbit" ${tag}>${rabbit()}</div>`;
export function companionRoom(mode, state, m, tools, body, equipped = "bare") {
  return `<section class="companion-shell" data-companion="${mode}" data-equipped="${equipped}"><header><button data-act="home" aria-label="回家">${actionArt("home")}</button><h1>${m.title}</h1>${tools}<span data-companion-balance aria-label="胡萝卜库存">🥕 ${state.balance}</span><button data-companion-repeat aria-label="重听玩法">${actionArt("listen")}</button></header>${body}<p class="companion-line">${m.words}</p></section>`;
}
export function react(art, mode = "contented") {
  art.classList.remove("contented", "face-react", "ear-react", "trying-on");
  void art.getBoundingClientRect();
  art.classList.add(mode);
}
