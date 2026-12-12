import { actionArt } from "../../src/interaction-art.js";
import { clotheslineQuestion, clotheslineDraft, mountClothesline } from "./clothesline.js";

const root = document.querySelector("main");
const question = clotheslineQuestion(2);
const key = "aoao-sample-clothesline-v1";
const state = JSON.parse(sessionStorage.getItem(key)) || clotheslineDraft(question);
const next = root.querySelector("#next");
function icons() {
  const confirm = state.phase === "math";
  next.innerHTML = actionArt(confirm ? "confirm" : "go");
  next.setAttribute("aria-label", confirm ? "确认夹好了" : "继续故事");
}
root.querySelector("#home").innerHTML = actionArt("home");
root.querySelector("#listen").innerHTML = actionArt("listen");
icons();
const dispose = mountClothesline(root, question, state, {
  onChange(d) {sessionStorage.setItem(key,JSON.stringify(d));icons();},
  home() { dispose(); location.assign("./"); },
  complete() {
    dispose();
    sessionStorage.removeItem(key);
    root.innerHTML = '<h1>宾果的手帕晾好了</h1><footer><a href="./" aria-label="回家">'+actionArt("home")+'</a><button id="again" aria-label="再玩一次">'+actionArt("go")+'</button></footer>';
    root.querySelector("#again").onclick = () => location.reload();
  },
});
