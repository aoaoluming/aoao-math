import { seedPrize } from "./seed-entry.js";
import { actionArt } from "./interaction-art.js";
import { bindTap, directDrag } from "./direct-drag.js";
import {
  family,
  parkArt,
  picnicArt,
  busArt,
  passenger,
  food,
} from "./world-art.js";
import { dog } from "./art.js";
import { foodTin, foodDrag } from "./food-play.js";
import { mountPond } from "./pond.js";
import { mountDriving } from "./driving.js";
import { mountWorkshop } from "./workshop.js";
import { mountKitchen, fruitIcon } from "./kitchen.js";
import {
  adventureTitles,
  taskDraft,
  isCorrect,
  taskAnswer,
  operate,
  parkNodes,
  neighbors,
} from "./first-trip.js";
import { classify } from "./model.js";
import * as sound from "./audio.js";
export function mountAdventure(root, { run: r, save, log, home, complete }) {
  const a = r.adventure;
  if (!a.flowVersion) {
    if (r.level === 2 && a.beat >= 4) a.beat++;
    a.flowVersion = 3;
  }
  let cleanup = () => {},
    timers = [],
    locked = false,
    dead = false,
    taskClock = 0,
    currentQ = null;
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      if (!dead) fn();
    }, ms);
    timers.push(id);
    return id;
  };
  const record = (type, data = {}) =>
    log(type, { adventureVersion: 2, beat: a.beat, ...data });
  const speak = (t) => {
    const e = root.querySelector(".dialogue-text");
    if (e) e.textContent = t;
    const portrait = root.querySelector(".speaker-portrait");
    portrait?.classList.add("speaking");
    sound.say(t).finally(() => portrait?.classList.remove("speaking"));
  };
  const button = (text, act, cls = "") =>
    `<button class="world-btn ${cls}" data-world="${act}">${["confirm", "hint", "next", "repeat", "home", "home-final"].includes(act) ? actionArt(act === "repeat" ? "listen" : act === "home" || act === "home-final" ? "home" : act === "confirm" ? "confirm" : act === "hint" ? "help" : text.includes("蛋糕") ? "cake" : "go") : ""}<span>${["repeat", "home"].includes(act) ? "" : text}</span></button>`;
  function flushTime() {
    if (currentQ && taskClock) {
      a.tasks[currentQ.id].activeMs += performance.now() - taskClock;
      taskClock = 0;
    }
  }
  async function commit() {
    return await save();
  }
  async function next() {
    if (locked) return;
    locked = true;
    flushTime();
    a.beat++;
    record("story_beat");
    if (await commit()) {
      locked = false;
      show();
    }
  }
  function base(label) {
    cleanup();
    timers.forEach(clearTimeout);
    timers = [];
    currentQ = null;
    taskClock = 0;
    root.innerHTML = `<section class="world-shell theme-${r.level}"><header class="world-header">${button("⌂", "home", "round")}<div><small>布鲁伊家的周末 · 故事 ${r.level}</small><h1>${adventureTitles[r.level]}</h1></div><div class="journey-dots" aria-label="冒险进度">${Array.from({ length: r.level === 2 ? 9 : 7 }, (_, i) => `<i class="${i <= a.beat ? "lit" : ""}"></i>`).join("")}</div>${button("♪", "repeat", "round")}</header><div class="world-stage"></div><footer class="world-dialogue"><div class="speaker-portrait">${dog(r.level === 2 ? "bingo" : "bluey")}</div><div><small class="speaker-name">${label}</small><p class="dialogue-text"></p></div><div class="world-actions"></div></footer></section>`;
    root
      .querySelector(".world-shell")
      .style.setProperty(
        "--buspaint",
        ["#e9b970", "#92bdc9", "#dfa7b0"][a.choice],
      );
    root.querySelector("[data-world=home]").onclick = async () => {
      flushTime();
      if (await commit()) home();
    };
    const repeatQuestion = () => {
      stage().dispatchEvent(new Event("replay-gesture"));
      sound.say(
        currentQ?.prompt || root.querySelector(".dialogue-text").textContent,
      );
    };
    root.querySelector("[data-world=repeat]").onclick = repeatQuestion;
    root
      .querySelector("[data-world=repeat]")
      .setAttribute("aria-label", "再听一遍原题或说明");
    const speaker = root.querySelector(".speaker-portrait");
    speaker.setAttribute("role", "button");
    speaker.tabIndex = 0;
    speaker.setAttribute("aria-label", "点角色再听一遍");
    speaker.onclick = repeatQuestion;
    speaker.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        repeatQuestion();
      }
    };
    stage().onclick = (e) => {
      const w = e.target.closest(".walker");
      if (w) {
        w.classList.remove("hello");
        void w.offsetWidth;
        w.classList.add("hello");
        sound.effect("pop");
        record("exploration", { action: "touch_character" });
      }
    };
  }
  function actions(html) {
    root.querySelector(".world-actions").innerHTML = html;
  }
  const stage = () => root.querySelector(".world-stage");
  function bind(name, fn) {
    const control = root.querySelector(`[data-world="${name}"]`);
    if (control) bindTap(control, fn);
  }
  function setLine(text) {
    speak(text);
  }
  function sceneIntro() {
    base("一起准备出发");
    stage().innerHTML =
      picnicArt() +
      `<div class="intro-family">${family()}</div><div class="chapter-label"><small>WEEKEND LITTLE ADVENTURES</small><h2>${["", "去公园看小鱼", "今天，你是小车长", "给朋友一个惊喜"][r.level]}</h2><p>点点背包，准备出发</p></div><button class="backpack" aria-label="打开背包" data-world="bag"><span class="bag-handle"></span><span class="bag-pocket">★</span><span class="bag-touch-cue" aria-hidden="true">☝</span></button><div class="choice-tray" hidden></div>`;
    setLine(
      [
        "",
        "今天去公园看小鱼！帮我打开背包吧。",
        "纸箱巴士要出发啦！打开背包，选一张车票吧。",
        "今天给宾果过生日！打开背包，选一个颜色吧。",
      ][r.level],
    );
    bind("bag", () => {
      const tray = root.querySelector(".choice-tray");
      tray.hidden = false;
      root.querySelector(".backpack").classList.add("open");
      tray.innerHTML = `<p>${r.level === 1 ? "带哪一盒鱼食？" : r.level === 2 ? "选一张喜欢的车票" : "喜欢哪种气球？"}</p>${(r.level === 1 ? [0, 1] : [0, 1, 2]).map((i) => `<button class="choice-item" data-choice="${i}" aria-label="选择${["金色", "蓝色", "粉色"][i]}" style="--choice:${["#eac07c", "#80b9c5", "#dfa1aa"][i]}">${r.level === 1 ? foodTin(i) : r.level === 2 ? '<span class="ticket">BUS ★</span>' : '<span class="mini-balloon"></span>'}</button>`).join("")}`;
      sound.tone();
      tray.querySelectorAll("[data-choice]").forEach(
        (b) =>
          (b.onclick = async () => {
            a.choice = Number(b.dataset.choice);
            if (r.level === 3 && !a.decor.length) a.decor.push(a.choice);
            record("choice", { choice: a.choice });
            await next();
          }),
      );
    });
  }
  function mapScene() {
    base("点地图，你来带路");
    stage().innerHTML =
      parkArt(1) +
      `<div class="map-overlay direct-map" role="button" tabindex="0" aria-label="点地图走过去，点鱼池进入"><div class="map-family">${family()}</div><div class="map-tap-mark" hidden></div><div class="map-discovery" hidden></div><div class="pond-destination" aria-hidden="true">${foodTin(0)}<span>↓</span></div></div>`;
    const map = root.querySelector(".direct-map"),
      mover = root.querySelector(".map-family");
    let current = a.mapPosition || parkNodes[a.node || 0],
      arrival = null,
      activePointer = null;
    const place = (p) => {
      mover.style.left = p[0] / 10 + "%";
      mover.style.top = p[1] / 6.2 + "%";
    };
    place(current);
    function go(x, y) {
      if (locked) return;
      clearTimeout(arrival);
      const pond = ((x - 820) / 165) ** 2 + ((y - 130) / 100) ** 2 < 1;
      const dest = pond
        ? [820, 215]
        : [Math.max(65, Math.min(935, x)), Math.max(100, Math.min(565, y))];
      const duration = Math.max(
        250,
        Math.min(
          1600,
          Math.hypot(dest[0] - current[0], dest[1] - current[1]) * 2,
        ),
      );
      mover.style.transitionDuration = duration + "ms";
      mover.classList.toggle("face-left", dest[0] < current[0]);
      mover.classList.add("walking");
      const mark = root.querySelector(".map-tap-mark");
      mark.hidden = false;
      mark.style.left = dest[0] / 10 + "%";
      mark.style.top = dest[1] / 6.2 + "%";
      current = dest;
      place(dest);
      record("exploration", {
        action: "map_touch_destination",
        x: Math.round(x),
        y: Math.round(y),
        pond,
      });
      commit();
      arrival = setTimeout(() => {
        if (dead) return;
        mover.classList.remove("walking");
        mark.hidden = true;
        a.mapPosition = dest;
        commit();
        if (pond) {
          a.node = 0;
          next();
        } else if (Math.hypot(dest[0] - 135, dest[1] - 165) < 90)
          sound.effect("water");
      }, duration);
    }
    map.onpointerdown = (e) => {
      if (activePointer !== null || !e.isPrimary || e.button !== 0) return;
      activePointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
      map.setPointerCapture(e.pointerId);
    };
    map.onpointerup = (e) => {
      if (activePointer?.id !== e.pointerId) return;
      activePointer = null;
      const b = map.getBoundingClientRect();
      go(
        ((e.clientX - b.left) / b.width) * 1000,
        ((e.clientY - b.top) / b.height) * 620,
      );
    };
    const cancel = (e) => {
      if (activePointer?.id === e.pointerId) activePointer = null;
    };
    map.onpointercancel = cancel;
    map.onlostpointercapture = cancel;
    map.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go(820, 130);
      }
    };
    cleanup = () => {
      clearTimeout(arrival);
    };
    setLine("你来带路！想去哪里就点哪里。点点小鱼池，我们一起走过去。");
    // Visual guidance is a destination marker, never a directional control.
  }

  function buildBus() {
    base("小小巴士工坊");
    setLine("巴士还没装好呢！把轮胎、车顶和星星车牌，拖到车上吧。");
    cleanup = mountWorkshop(stage(), {
      state: a,
      save: commit,
      record,
      ready: () => {
        actions(button("请乘客上车 →", "next"));
        bind("next", next);
        speak("车顶、轮子、车牌，装好啦！请朋友们上车吧。");
      },
    });
  }
  function driveBus() {
    base("小车长，出发！");
    setLine("手指按住巴士，上下滑动开车。绕开水洼和路障，我们去森林站！");
    cleanup = mountDriving(stage(), {
      state: a,
      passengers: r.questions[0].answer,
      save: commit,
      record,
      arrived: () => {
        actions(button("到站开门 →", "next"));
        bind("next", next);
        speak("森林站到啦！停好车，给到站的朋友开门吧。");
      },
    });
  }
  function decorateCake() {
    base("宾果的生日蛋糕");
    cleanup = mountKitchen(stage(), {
      state: a,
      save: commit,
      record,
      line: setLine,
      ready: () => {
        actions(button("端上蛋糕 →", "next"));
        bind("next", next);
      },
    });
  }
  function pondScene(final = false) {
    base(final ? "还可以继续玩一会儿" : "池塘边的自由时光");
    stage().innerHTML = `<canvas class="pond-canvas"></canvas><div class="pond-bank"><div>${dog("bingo")}</div><div>${dog("bluey")}</div></div><div class="pond-label"><small>THE LITTLE POND</small><h2>${final ? "小鱼也来庆祝啦" : "把鱼食撒在哪里？"}</h2></div><div class="food-picker">${[0, 1].map((i) => `<button data-grain="${i}" aria-label="选择${i ? "鱼粮薄片" : "鱼粮颗粒"}" class="${a.choice % 2 === i ? "selected" : ""}">${foodTin(i)}<span class="food-selected" aria-hidden="true">✓</span></button>`).join("")}</div>${final ? `<div class="earned-badge">★ 小冒险完成 · 🥕 +${r.reward}${seedPrize(r)}</div>` : ""}`;
    const chooseFood = (b) => {
      a.choice = +b.dataset.grain;
      root.querySelectorAll("[data-grain]").forEach((x) => {
        x.classList.toggle("selected", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      record("choice", { food: a.choice });
      commit();
      sound.effect("tap");
    };
    root.querySelectorAll("[data-grain]").forEach((b) => {
      b.setAttribute("aria-pressed", String(a.choice % 2 === +b.dataset.grain));
      b.onclick = (e) => {
        if (e.detail === 0) chooseFood(b);
      };
    });
    let lastFeed = 0;
    const pond = mountPond(root.querySelector("canvas"), {
      kind: () => a.choice % 2,
      onFeed: (p) => {
        a.exploration++;
        if (performance.now() - lastFeed > 900) {
          record("exploration", { action: "feed_fish", ...p });
          commit();
          lastFeed = performance.now();
          sound.effect("water");
        }
        root.querySelector(".pond-bank").classList.remove("toss");
        void root.offsetWidth;
        root.querySelector(".pond-bank").classList.add("toss");
      },
    });
    const stopDrag = foodDrag(
      stage(),
      root.querySelector("canvas"),
      pond,
      chooseFood,
    );
    cleanup = () => {
      stopDrag();
      pond.destroy();
    };
    actions(
      button(final ? "☾ 回月亮" : "去准备鱼食", final ? "home-final" : "next"),
    );
    bind("next", next);
    bind("home-final", async () => {
      if (await commit()) home();
    });
    setLine(
      final
        ? "小鱼吃得好开心！你可以继续喂，也可以带胡萝卜回月亮。"
        : "把鱼食盒拖到水面撒一把，也可以点水面喂鱼。小鱼来啦！",
    );
  }
  function busScene(mode) {
    base("宾果的玩具巴士");
    const q = r.questions[mode === "on" ? 0 : 1],
      initial = q.initial;
    const amount = Math.abs(q.answer - q.initial),
      remaining = q.answer;
    stage().innerHTML =
      parkArt(2) +
      `<div class="bus-stage">${busArt(initial)}</div><div class="bus-stop">${mode === "off" ? "森林站" : "花园站"}<i>BUS</i></div><button class="horn" data-world="horn" aria-label="按喇叭">♬</button><div class="passenger-queue">${
        mode === "on"
          ? Array.from({ length: amount }, (_, n) => initial + n)
              .map(
                (i) =>
                  `<button data-passenger="${i}" aria-label="请乘客${i + 1}上车">${passenger(i)}</button>`,
              )
              .join("")
          : ""
      }</div><div class="roadline"></div>`;
    let moved = mode === "on" ? a.boarded || 0 : a.exited || 0;
    const update = () => {
      root.querySelector(".bus-stage").innerHTML = busArt(
        mode === "on" ? initial + moved : initial - moved,
      );
      if (mode === "on")
        root.querySelectorAll("[data-passenger]").forEach((b, i) => {
          b.hidden = i < moved;
        });
      else
        root.querySelectorAll("[data-seat]").forEach((seat, i) => {
          if (i >= remaining && i < initial - moved) {
            seat.classList.add("wants-off");
            seat.setAttribute("role", "button");
            seat.tabIndex = 0;
            seat.setAttribute("aria-label", "请到站乘客下车");
            seat.onclick = move;
            seat.onkeydown = (e) => {
              if (e.key === "Enter" || e.key === " ") move();
            };
          }
        });
      if (moved === amount) {
        actions(button("关门出发 →", "next"));
        bind("next", next);
      }
    };
    async function move() {
      if (moved >= amount || locked) return;
      moved++;
      if (mode === "on") a.boarded = moved;
      else a.exited = moved;
      record("exploration", {
        action: mode === "on" ? "board" : "exit",
        count: moved,
      });
      sound.effect("pop");
      update();
      await commit();
    }
    root
      .querySelectorAll("[data-passenger]")
      .forEach((b) => (b.onclick = move));
    bind("horn", () => {
      sound.effect("horn");
      root.querySelector(".toy-bus").classList.remove("honk");
      void root.offsetWidth;
      root.querySelector(".toy-bus").classList.add("honk");
      record("exploration", { action: "horn" });
    });
    update();
    setLine(
      mode === "on"
        ? "嘟嘟！点点站台上的朋友，请他们上车。你也可以按喇叭！"
        : "森林站到啦！点点挥手的朋友，让他们下车。",
    );
  }
  function playGarden(final = false) {
    base(final ? "生日快乐，小伙伴" : "布置我们的生日花园");
    stage().innerHTML =
      picnicArt() +
      `<div class="garden-family">${family()}</div><div class="balloon-field"></div><div class="garden-table"><div class="cake"><i></i><b>${a.toppings?.length ? "" : "★"}</b><div class="saved-toppings">${(a.toppings || []).map((p) => `<span class="kind-${p.kind}" style="left:${p.x}%;top:${p.y}%">${p.realFruit ? fruitIcon(p.kind) : ["★", "●", "✿"][p.kind]}</span>`).join("")}</div><button class="candle" data-world="candle" aria-label="点亮或吹灭蜡烛"><em></em></button></div></div><div class="garden-tools">${[0, 1, 2].map((i) => `<button data-balloon="${i}" aria-label="放飞${["金", "蓝", "粉"][i]}色气球" style="--choice:${["#efc67e", "#88bccb", "#e6a0b0"][i]}"><span class="mini-balloon"></span></button>`).join("")}</div>${final ? `<div class="earned-badge">★ 生日花园 · 🥕 +${r.reward}${seedPrize(r)}</div>` : ""}`;
    function balloon(i) {
      const el = document.createElement("button");
      el.className = "floating-balloon";
      el.setAttribute("aria-label", "点气球，让它蹦一下");
      el.style.cssText = `--choice:${["#efc67e", "#88bccb", "#e6a0b0"][i]};left:${15 + Math.random() * 70}%;--drift:${Math.random() * 80 - 40}px`;
      el.innerHTML = '<span class="mini-balloon"></span>';
      root.querySelector(".balloon-field").append(el);
      el.onclick = () => {
        el.classList.toggle("bounced");
        sound.effect("pop");
      };
      later(() => el.remove(), 11000);
      sound.effect("pop");
    }
    root.querySelectorAll("[data-balloon]").forEach(
      (b) =>
        (b.onclick = () => {
          if (root.querySelectorAll(".floating-balloon").length < 14)
            balloon(+b.dataset.balloon);
          a.decor.push(+b.dataset.balloon);
          a.decor = a.decor.slice(-8);
          record("exploration", {
            action: "balloon",
            color: +b.dataset.balloon,
          });
          commit();
        }),
    );
    a.decor.slice(-3).forEach(balloon);
    bind("candle", () => {
      root.querySelector(".candle").classList.toggle("out");
      sound.effect("sparkle");
      record("exploration", { action: "candle" });
      if (final) confetti();
    });
    actions(
      button(
        final ? "回月亮 ⌂" : "准备生日点心 →",
        final ? "home-final" : "next",
      ),
    );
    bind("next", next);
    bind("home-final", home);
    setLine(
      final
        ? "生日快乐！点蜡烛，放气球，再玩一会儿吧！"
        : "选个颜色放飞气球，点点气球还能和它玩！准备好后，我们来做点心。",
    );
  }
  function task(index) {
    const q = r.questions[index];
    r.step = index;
    a.tasks[q.id] ??= taskDraft(q);
    const d = a.tasks[q.id];
    base(q.title);
    currentQ = q;
    taskClock = document.hidden || d.solved ? 0 : performance.now();
    stage().innerHTML =
      (r.level === 3 ? picnicArt() : parkArt()) +
      `<div class="task-scene"><div class="task-title"><span>一起帮个小忙</span><h2>${q.title}</h2></div>${r.level === 2 && q.type !== "number" ? `<div class="task-bus">${busArt(q.type === "number" ? q.answer : q.initial)}</div>` : ""}<div class="math-workspace type-${q.type}"></div><div class="task-feedback" aria-live="polite"></div></div>`;
    actions(
      button("看一看", "hint", "soft") +
        button(d.solved ? "继续故事 →" : "准备好了 ✓", "confirm"),
    );
    bind("hint", () => {
      if (d.solved) return;
      d.hint = Math.min(2, d.hint + 1);
      record("hint", { question: q, hintLevel: d.hint });
      paint();
      commit();
      speak(
        d.hint === 1
          ? "可以一份一份摆出来，看看还需要多少。"
          : "我们一起看答案，再点准备好了。",
      );
    });
    let stopDirect = () => {},
      firstVisual = true;
    cleanup = () => stopDirect();
    bind("confirm", submit);
    if (!d.presented) {
      d.presented = true;
      record("question_presented", { question: q, resumed: false });
      commit();
    } else record("question_presented", { question: q, resumed: true });
    paint();
    setLine(q.prompt);
    function change(action, index) {
      if (operate(q, d, action, index)) {
        sound.effect("tap");
        record("manipulation", {
          questionId: q.id,
          action,
          index,
          value: taskAnswer(q, d),
          hintLevel: d.hint,
        });
        paint();
        commit();
      }
    }
    function paint() {
      stopDirect();
      const ws = root.querySelector(".math-workspace");
      let markup = "";
      if (q.type === "split") {
        const left = q.initial - d.bowls.reduce((a, b) => a + b, 0);
        const piece = (from) =>
          `<span class="movable-serving" data-from="${from}">${food(r.level === 3 ? "cookie" : "pellet")}</span>`;
        markup = `<div class="shared-tray" data-bowl="tray"><small>待分的小份</small><div>${Array.from({ length: left }, () => piece("tray")).join("")}</div><b>${left}</b></div><div class="bowl-row">${d.bowls.map((n, i) => `<div class="bowl-unit"><div class="bowl-owner">${dog(["bluey", "bingo", "dad"][i])}</div><button class="serving-bowl" data-bowl="${i}" data-add="${i}" aria-label="给第${i + 1}个碗放一份">${Array.from({ length: n }, () => piece(i)).join("")}<b>${n}</b></button></div>`).join("")}</div>`;
      } else if (q.type === "fill") {
        const item = (n) => (r.level === 2 ? passenger(n) : food());
        markup = `<div class="target-note">准备 <b>${q.answer}</b> ${r.level === 2 ? "位乘客" : "小份"}</div><div class="fill-direct"><div class="count-tray" data-fill-target="plate">${Array.from({ length: d.value }, (_, n) => `<span class="movable-serving" data-fill-source="plate">${item(n)}</span>`).join("")}<strong>${d.value}</strong></div><div class="fill-supply" data-fill-target="supply"><span class="supply-arrow" aria-hidden="true">←</span><button data-fill-source="supply" aria-label="拖一份到左边，也可以把左边的拖回来">${item(d.value)}</button></div></div>`;
      } else {
        markup =
          (q.type === "hidden"
            ? `<div class="hidden-still"><div class="total-note">一共 <b>${q.initial + q.answer}</b> 块</div><div class="visible-cookies">${Array.from({ length: q.initial }, () => food("cookie")).join("")}</div><div class="magic-cover ${d.hint >= 2 || d.solved ? "revealed" : ""}"><span>★</span><div>${Array.from({ length: q.answer }, () => food("cookie")).join("")}</div></div></div>`
            : `<div class="number-context pictorial-math ${index === 0 ? "addition" : "subtraction"}">${index === 1 ? `<div class="math-total">一共 <b>${q.initial}</b> 位</div>` : ""}<div class="math-picture-group original"><b>${index === 0 ? q.initial : ""}</b><div>${Array.from({ length: index === 0 ? q.initial : q.answer }, (_, n) => `<button class="count-child" data-count-child="${n}" aria-label="点点第${n + 1}位小朋友">${passenger(n)}</button>`).join("")}</div></div><strong class="math-sign">${index === 0 ? "+" : "➜"}</strong><div class="math-picture-group ${index === 0 ? "joining" : "leaving"}"><b>${Math.abs(q.answer - q.initial)}</b><div>${Array.from({ length: Math.abs(q.answer - q.initial) }, (_, n) => `<button class="count-child" data-count-child="${n + q.initial}" aria-label="点点${index === 0 ? "上车" : "下车"}的小朋友">${passenger(n + q.initial)}</button>`).join("")}</div>${index === 0 ? "" : '<span class="bus-exit-picture" aria-hidden="true"><svg viewBox="0 0 60 36"><path d="M3 17H28M20 9L28 17L20 25M43 16V32M35 32H51" fill="none" stroke="#627982" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="43" cy="11" r="10" fill="#d97b66"/><path d="M38 10H48" stroke="#fff3dc" stroke-width="4" stroke-linecap="round"/></svg></span>'}</div></div>`) +
          `<div class="number-strip">${Array.from({ length: 11 }, (_, n) => `<button data-number="${n}" class="${d.value === n ? "selected" : ""}" aria-label="${n}">${n}</button>`).join("")}</div>`;
      }
      if (d.hint === 1)
        markup += `<div class="visual-hint">${q.type === "split" ? "轮流给每个碗一份，再看看是不是一样多。" : q.type === "hidden" ? "看得见的，加上藏起来的，就是全部点心。" : q.type === "fill" ? `现在有 ${d.value}，准备到 ${q.answer}。` : `${Array.from({ length: q.answer }, (_, i) => passenger(i)).join("")}`}</div>`;
      if (d.hint >= 2)
        markup += `<div class="visual-hint demonstration">一起看：${q.type === "split" ? Array(q.bowls).fill(q.answer).join(" + ") + ` = ${q.initial}` : q.type === "hidden" ? `${q.initial} + ${q.answer} = ${q.initial + q.answer}` : q.type === "fill" ? `${q.initial} + ${q.answer - q.initial} = ${q.answer}` : `${q.initial} ${index === 0 ? "+" : "−"} ${Math.abs(q.answer - q.initial)} = ${q.answer}`}<button data-demo>照着摆一摆</button></div>`;
      ws.classList.toggle("math-new", firstVisual);
      firstVisual = false;
      ws.innerHTML = markup;
      ws.querySelectorAll("[data-count-child]").forEach(
        (b) =>
          (b.onclick = () => {
            b.classList.toggle("counted");
            d.operations++;
            sound.effect("tap");
            record("manipulation", {
              questionId: q.id,
              action: "touch_count_object",
              object: b.dataset.countChild,
            });
          }),
      );
      if (q.type === "fill")
        stopDirect = directDrag(ws, {
          source: "[data-fill-source]",
          target: "[data-fill-target]",
          disabled: () => d.solved,
          drop: (item, dest) => {
            const from = item.dataset.fillSource,
              to = dest.dataset.fillTarget;
            if (from === to) return;
            change(to === "plate" ? "add" : "remove");
          },
        });
      if (q.type === "split")
        stopDirect = directDrag(ws, {
          source: "[data-from]",
          target: "[data-bowl]",
          disabled: () => d.solved,
          drop: (item, dest) => {
            const from = item.dataset.from,
              to = dest.dataset.bowl;
            if (from === to) return;
            if (
              from === "tray" &&
              q.initial <= d.bowls.reduce((x, y) => x + y, 0)
            )
              return;
            if (from !== "tray" && d.bowls[+from] <= 0) return;
            if (from !== "tray") d.bowls[+from]--;
            if (to !== "tray") d.bowls[+to]++;
            d.operations++;
            record("manipulation", {
              questionId: q.id,
              action: "drag_transfer",
              from,
              to,
              value: taskAnswer(q, d),
              hintLevel: d.hint,
            });
            sound.effect("pop");
            paint();
            commit();
          },
        });
      ws.querySelectorAll("[data-add]").forEach(
        (b) =>
          (b.onclick = (e) => {
            if (!e.target.closest("[data-from]")) change("add", +b.dataset.add);
          }),
      );
      ws.querySelectorAll("[data-remove]").forEach(
        (b) => (b.onclick = () => change("remove", +b.dataset.remove)),
      );
      bind("plus", () => change("add"));
      bind("minus", () => change("remove"));
      ws.querySelectorAll("[data-number]").forEach(
        (b) =>
          (b.onclick = () => {
            if (d.solved) return;
            d.value = +b.dataset.number;
            d.operations++;
            record("manipulation", {
              questionId: q.id,
              action: "select",
              value: d.value,
            });
            paint();
            commit();
            sound.effect("tap");
          }),
      );
      ws.querySelector("[data-demo]")?.addEventListener("click", () => {
        if (q.type === "split") d.bowls.fill(q.answer);
        else d.value = q.answer;
        record("demonstration", { question: q });
        paint();
        commit();
      });
      if (d.solved) {
        ws.querySelectorAll("button").forEach((b) => (b.disabled = true));
        root.querySelector(".task-feedback").textContent =
          "准备好啦，故事继续！";
      }
    }
    async function submit() {
      if (locked) return;
      if ((q.type === "number" || q.type === "hidden") && d.value === null) {
        speak("先数一数，再点你选的数字吧。");
        return;
      }
      if (d.solved) {
        await next();
        return;
      }
      locked = true;
      flushTime();
      d.attempts++;
      const correct = isCorrect(q, d);
      record("attempt", {
        question: q,
        answer: taskAnswer(q, d),
        correct,
        attemptNumber: d.attempts,
        hintLevel: d.hint,
        activeMs: Math.round(d.activeMs),
        strategy: d.operations ? "实物操作或选择" : "未操作直接提交",
        outcome: correct ? classify(d.attempts, d.hint) : "尚未答对",
      });
      if (correct) d.solved = true;
      if (!(await commit())) return;
      locked = false;
      if (correct) {
        paint();
        root.querySelector("[data-world=confirm]").innerHTML =
          actionArt("go") + "<span>继续故事</span>";
        speak("准备好啦！我们继续出发吧。");
        sound.effect("sparkle");
        confetti();
      } else {
        taskClock = document.hidden ? 0 : performance.now();
        root.querySelector(".task-feedback").textContent =
          "还可以调整哦，摆好再试一次。";
        speak("再看看，可以取回来重新摆。需要帮忙就点看一看。");
      }
    }
  }
  function confetti() {
    const el = document.createElement("div");
    el.className = "world-confetti";
    el.innerHTML = Array.from(
      { length: 18 },
      (_, i) =>
        `<i style="--x:${i * 5.5}%;--r:${i * 37}deg;--delay:${i * 0.02}s;--c:${["#efbd6f", "#80b9c5", "#dc9cab"][i % 3]}"></i>`,
    ).join("");
    stage().append(el);
    later(() => el.remove(), 2200);
  }
  async function ending() {
    if (!r.settled) {
      locked = true;
      if (!(await complete())) return;
      locked = false;
    }
    if (r.level === 1) pondScene(true);
    else if (r.level === 3) playGarden(true);
    else {
      base("终点站 · 回家的路");
      stage().innerHTML =
        parkArt(2) +
        `<div class="bus-stage end-bus">${busArt(r.questions[2].answer)}</div><div class="earned-badge">★ 小车长完成旅行 · 🥕 +${r.reward}${seedPrize(r)}</div><button class="horn" data-world="horn" aria-label="按喇叭">♬</button>`;
      bind("horn", () => {
        sound.effect("horn");
        root.querySelector(".toy-bus").classList.toggle("honk");
      });
      actions(
        button("再走一趟", "ride", "soft") + button("回月亮 ⌂", "home-final"),
      );
      bind("ride", () => {
        const bus = root.querySelector(".bus-stage");
        bus.classList.remove("joyride");
        void bus.offsetWidth;
        bus.classList.add("joyride");
        record("exploration", { action: "joyride" });
      });
      bind("home-final", home);
      setLine("到站啦！你把朋友们送回家了。按按喇叭，还可以再兜一圈！");
      confetti();
    }
  }
  function show() {
    if (dead) return;
    locked = false;
    sound.stop();
    const sequences =
      r.level === 1
        ? [
            sceneIntro,
            mapScene,
            pondScene,
            () => task(0),
            () => {
              base("穿过小桥");
              stage().innerHTML =
                parkArt() +
                `<div class="bridge-family">${family()}</div><button class="windmill" data-world="windmill" aria-label="转转风车">✣</button>`;
              bind("windmill", () => {
                root.querySelector(".windmill").classList.toggle("spin");
                sound.effect("sparkle");
              });
              actions(button("到另一边分鱼食 →", "next"));
              bind("next", next);
              setLine("风车转起来啦！桥的另一边也有小鱼，我们把鱼食分一分。");
            },
            () => task(1),
            ending,
          ]
        : r.level === 2
          ? [
              sceneIntro,
              buildBus,
              () => busScene("on"),
              () => task(0),
              driveBus,
              () => busScene("off"),
              () => task(1),
              () => task(2),
              ending,
            ]
          : [
              sceneIntro,
              decorateCake,
              playGarden,
              () => task(0),
              () => {
                base("打开魔术盖");
                stage().innerHTML =
                  picnicArt() +
                  `<div class="big-reveal"><h2>${r.questions[0].initial} 块 + ${r.questions[0].answer} 块 = ${r.questions[0].initial + r.questions[0].answer} 块</h2><div>${Array.from({ length: r.questions[0].initial + r.questions[0].answer }, () => food("cookie")).join("")}</div><button class="world-btn" data-world="bell">♬ 开饭铃</button></div>`;
                bind("bell", () => {
                  sound.effect("sparkle");
                  confetti();
                });
                actions(button("给朋友分点心 →", "next"));
                bind("next", next);
                setLine("藏起来的也算在里面！现在把这些点心，给大家一样多地分一分。");
              },
              () => task(1),
              ending,
            ];
    sequences[Math.min(a.beat, sequences.length - 1)]();
  }
  function visibility() {
    if (document.hidden) {
      flushTime();
      commit();
    } else if (currentQ && !a.tasks[currentQ.id].solved)
      taskClock = performance.now();
  }
  document.addEventListener("visibilitychange", visibility);
  const hiding = () => {
    flushTime();
    commit();
  };
  window.addEventListener("pagehide", hiding);
  show();
  return () => {
    flushTime();
    dead = true;
    cleanup();
    timers.forEach(clearTimeout);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", hiding);
  };
}
