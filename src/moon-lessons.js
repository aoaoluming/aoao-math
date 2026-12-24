import { holdButton } from "./moon-hold.js";
import * as sound from "./audio.js";
import { bindTap } from "./direct-drag.js";
import { drums, validTake } from "./duet-model.js";
const [prompt, tip] = [
  "听一听，哪个琴键和我声音一样？点我可以再听。",
  "声音越高，星星就飞得越高。",
];
const [saveTip, playTip, holdTip, winTip] = [
  "点加号，把刚才弹的曲子存起来吧。",
  "点三角，听听你的曲子，还能接着弹。",
  "想换掉这首曲子，就按住小盒子，等它变满再松手。",
  "一样高！点点月团团，再来一次吧。",
];
const groups = [
  [0, 7],
  [0, 3, 7],
  [0, 2, 4, 7],
  [0, 1, 2, 3, 4, 5, 6, 7],
];
export function mountLessons({ board, session, pet, save, bounce, available }) {
  const find = (s) => board.querySelector(s),
    band = find(".companion-band"),
    line = find(".companion-line"),
    ear = find("[data-ear]"),
    album = find("[data-album]");
  const pads = [...board.querySelectorAll("[data-note-pad]")];
  band.insertAdjacentHTML(
    "beforeend",
    `<div class="pitch-sky" hidden><i>🐰★</i><b></b></div><div class="songbook" hidden></div>`,
  );
  const sky = find(".pitch-sky"),
    panel = find(".songbook");
  const slots = Array.from({ length: 3 }, (_, i) =>
    validTake(pet.songs?.[i]) ? pet.songs[i] : null,
  );
  let level = 0,
    target = -1,
    won = false,
    generation = 0,
    holds = [],
    saving = false,
    draft = null;
  function close() {
    generation++;
    holds.splice(0).forEach((cancel) => cancel());
    sky.hidden = panel.hidden = true;
    ear.setAttribute("aria-pressed", "false");
    band.classList.remove("listening", "book-open");
    pads.forEach((p) => p.classList.remove("sleepy", "picked"));
    band.classList.remove("matched");
    target = -1;
  }
  function hear() {
    if (target < 0) return false;
    generation++;
    sound.unlock();
    sound.stop();
    bounce("ear-react");
    sound.playDrum(drums[target].sound);
    sky.firstChild.getAnimations().forEach((a) => a.cancel());
    sky.firstChild.animate(
      [
        { transform: "scale(.5)" },
        { transform: "scale(1.35)" },
        { transform: "scale(1)" },
      ],
      { duration: 450 },
    );
    return true;
  }
  function challenge() {
    const pool = groups[level].filter((i) => i !== target);
    target = pool[Math.floor(Math.random() * pool.length)];
    band.classList.remove("matched");
    find("[data-duet-replay]").setAttribute("aria-label", "再听一次");
    won = false;
    pads.forEach((p, i) => {
      p.classList.toggle("sleepy", !groups[level].includes(i));
      p.classList.remove("picked");
    });
    sky.style.setProperty("--goal", target);
    sky.lastChild.hidden = true;
    line.textContent = prompt;
    hear();
  }
  bindTap(
    ear,
    () => {
      if (!available() || saving) return;
      const start = sky.hidden;
      close();
      session.stop();
      if (!start) return;
      level = 0;
      sky.hidden = false;
      band.classList.add("listening");
      ear.setAttribute("aria-pressed", "true");
      challenge();
      const stamp = generation;
      setTimeout(() => {
        if (stamp === generation && available()) help();
      }, 600);
    },
    { requireInside: true },
  );
  function tryKey(i) {
    if (!panel.hidden) return true;
    if (target < 0) return false;
    if (won) return true;
    generation++;
    sound.stop();
    sound.playDrum(drums[i].sound);
    sky.lastChild.innerHTML = pads[i].querySelector(".duet-skin svg").outerHTML;
    sky.lastChild.style.setProperty("--drum", drums[i].color);
    sky.lastChild.hidden = false;
    sky.style.setProperty("--mine", i);
    pads.forEach((p, j) => p.classList.toggle("picked", j === i));
    bounce(i === target ? "contented" : "face-react");
    if (i === target) {
      won = true;
      band.classList.add("matched");
      const stamp = generation;
      setTimeout(() => {
        if (stamp === generation && available()) sound.say(winTip);
      }, 550);
      line.textContent = "一样高！点月团团，再试一个。";
      find("[data-duet-replay]").setAttribute("aria-label", "再试一个");
      level = Math.min(level + 1, groups.length - 1);
    } else
      line.textContent =
        i < target ? "再往右，声音高一点。" : "再往左，声音低一点。";
    return true;
  }
  function help() {
    if (!panel.hidden) {
      sound.say(
        !session.take().length
          ? playTip
          : slots.every(Boolean)
            ? holdTip
            : saveTip,
      );
      return true;
    }
    if (target < 0) return false;
    if (won) {
      sound.say(winTip);
      return true;
    }
    const id = ++generation;
    sound.say(sky.lastChild.hidden ? prompt : tip).then(() => {
      if (id === generation && available()) hear();
    });
    return true;
  }
  function show() {
    holds.splice(0).forEach((cancel) => cancel());
    const take = session.take();
    panel.hidden = false;
    band.classList.add("book-open");
    line.textContent = "点三角听一听，接着弹。按住小盒子，换掉旧作品。";
    panel.innerHTML =
      `<div><strong>我的小曲子</strong>${draft ? "<button data-draft>↶ 刚才弹的</button>" : ""}<button data-close aria-label="合上小册子">×</button></div>` +
      slots
        .map(
          (s, i) => `<section>
 <button data-play="${i}" ${s ? "" : "disabled"} aria-label="播放并接着弹第${i + 1}首">${["🌷", "🐳", "🌙"][i]} ${
   s
     ? `▶ <span>${s
         .slice(0, 8)
         .map(([j]) => `<i style="background:${drums[j].color}"></i>`)
         .join("")}</span> × ${s.length}`
     : "空位"
 }</button>
 <button data-store="${i}" class="${s ? "replace" : "empty"}" ${take.length ? "" : "disabled"}>${s ? "📥 按住替换" : "＋ 保存"}</button></section>`,
        )
        .join("");
    const tap = (b, f) =>
      bindTap(
        b,
        () => {
          if (!saving && available()) f();
        },
        { requireInside: true },
      );
    tap(find("[data-close]"), () => {
      close();
      session.stop();
    });
    if (draft)
      tap(find("[data-draft]"), () => {
        close();
        session.load(draft, performance.now());
        draft = null;
      });
    async function store(i) {
      if (saving || !available() || !take.length) return;
      saving = true;
      const old = slots[i];
      slots[i] = take;
      pet.songs = slots.slice();
      const ok = await save();
      saving = false;
      if (!ok) {
        slots[i] = old;
        pet.songs = slots.slice();
        return;
      }
      if (!available() || panel.hidden) return;
      show();
      sound.say(playTip);
      line.textContent = "已保存 ✓ 点三角，听听你的曲子。";
    }
    slots.forEach((s, i) => {
      const b = find(`[data-store="${i}"]`);
      if (!s) {
        tap(b, () => store(i));
        return;
      }
      tap(find(`[data-play="${i}"]`), () => {
        if (take.length && !draft) draft = take;
        close();
        session.load(s, performance.now());
        session.rabbit();
      });
      holds.push(
        holdButton(
          b,
          () => store(i),
          () => sound.say(holdTip),
          () => available() && !saving && take.length > 0,
        ),
      );
    });
  }
  bindTap(
    album,
    () => {
      if (!available() || saving) return;
      const open = panel.hidden;
      close();
      session.stop();
      if (open) {
        show();
        if (session.take().length || slots.some(Boolean)) help();
      }
    },
    { requireInside: true },
  );
  return {
    tryKey,
    help,
    close,
    hear() {
      if (won && target >= 0) {
        challenge();
        return true;
      }
      return hear();
    },
  };
}
