import { choose, clamp, near, segment, tap, toy } from "./play.js";
import {
  at,
  arrow,
  cream,
  dot,
  flower,
  glint,
  group,
  ink,
  line,
  many,
  note,
  oval,
  playButton,
  rect,
  shadow,
  smile,
  star,
  stroke,
  twilight,
} from "./art.js";
const music = (i) => "family-note-" + i;
function stopMusic(s, g) {
  g.preview = true;
  s.playing = false;
  s.duration = 90;
  s.sound = "tap";
  s.result = "stop";
  return true;
}
const notes = [
  "#ff989c",
  "#ffaf62",
  "#ffde62",
  "#8bebc7",
  "#92dfff",
  "#dcabf5",
];
const stringX = (i) => 313 + 109 * i;
const stringTop = (i) => [164, 156, 135, 107, 78, 70][i];
const wood =
  stroke(
    "M260 424Q167 130 285 146C543 180 669 29 832 48Q978 49 900 406",
    ink,
    55,
  ) +
  stroke(
    "M260 424Q167 130 285 146C543 180 669 29 832 48Q978 49 900 406",
    "#f4aa64",
    43,
  ) +
  stroke(
    "M248 364Q180 129 285 138C543 174 669 23 832 40Q966 43 916 372",
    "#ffd891",
    11,
  );
function strum(s, g) {
  const from = g.prevX ?? g.x;
  const a = g.prevY ?? g.y;
  const direction = g.x < from ? -1 : 1;
  for (let k = 0; k < 6; k++) {
    const i = direction > 0 ? k : 5 - k,
      x = stringX(i);
    const t = from === g.x ? 1 : clamp((x - from) / (g.x - from), 0, 1);
    const y = a + (g.y - a) * t;
    if (
      Math.abs(x - from - t * (g.x - from)) > 52 ||
      y < stringTop(i) - 33 ||
      y > 449
    )
      continue;
    if (g.last === i) continue;
    g.last = i;
    s.notes = s.notes.filter((n) => n.i !== i);
    s.notes.push({ i, y, sign: direction });
    g.sound?.(music(i));
  }
}
export const harp = toy(
  "harp",
  "彩虹竖琴",
  "iris",
  stroke("M-54 43Q-90-24-38-25Q6-23 38-52Q76-61 48 43Z", ink, 18) +
    stroke("M-54 43Q-90-24-38-25Q6-23 38-52Q76-61 48 43Z", "#ffce81", 11) +
    many(6, (i) =>
      stroke("M" + (-39 + i * 16) + " " + (-21 - 5 * i) + "V37", notes[i], 8),
    ) +
    note(59, -16, 1.06),
  {
    backdrop: twilight + wood + shadow(579, 473, 373, 26),
    init: (n) => ({ notes: [], offset: n % 6 }),
    duration: 620,
    deferPrompt: true,
    hint: (s) => [313, 282, 535, 0],
    hit: (s, x, y) => x > 239 && x < 933 && y > 33 && y < 456,
    begin(s, g) {
      s.notes = [];
      s.down = true;
      strum(s, g);
    },
    move: strum,
    release(s, g) {
      if (!s.notes.length) return false;
      s.down = false;
      s.cue = 1;
      s.complete = true;
      s.result = s.notes.length > 1 ? "glissando" : "pluck";
      s.silent = true;
      return true;
    },
    paint(s, r) {
      const t = s.down ? 0.02 : s.p;
      return (
        r(
          122,
          333,
          0.87,
          -8 + Math.sin(t * Math.PI) * 15,
          5,
          !!s.notes.length,
        ) +
        many(6, (i) => {
          const n = s.notes.find((n) => n.i === i),
            x = stringX(i),
            y = stringTop(i),
            color = notes[(i + s.offset) % 6];
          const z = n ? Math.cos(t * 32) * 17 * (1 - t) * n.sign : 0;
          return (
            stroke(
              "M" +
                x +
                " " +
                y +
                " Q" +
                (x + z) +
                " " +
                (n?.y || 265) +
                " " +
                x +
                " 424",
              ink,
              22,
            ) +
            stroke(
              "M" +
                x +
                " " +
                y +
                " Q" +
                (x + z) +
                " " +
                (n?.y || 265) +
                " " +
                x +
                " 424",
              color,
              14,
            ) +
            dot(x, y, 19, color, ink) +
            dot(x - 4, y - 6, 6, cream)
          );
        }) +
        rect(183, 405, 788, 62, 26, "#d98760", ink, 7) +
        rect(182, 394, 790, 45, 19, "#ffcf7c", ink, 5) +
        many(6, (i) =>
          dot(stringX(i), 416, 16, notes[(i + s.offset) % 6], ink),
        ) +
        s.notes
          .map(({ i, y }) =>
            note(
              stringX(i) + 28,
              Math.max(52, y - 35 - t * 116),
              1.32 * (1 - t) + 0.18,
              notes[(i + s.offset) % 6],
            ),
          )
          .join("")
      );
    },
  },
);

const cells = Array.from({ length: 15 }, (_, i) => [
  305 + (i % 5) * 140,
  125 + 135 * Math.floor(i / 5),
]);
const noteOf = (s, i) => s.pitches[Math.floor(i / 5)];
function put(s, g) {
  const ids = cells.flatMap(([x, y], i) =>
    segment(x, y, g.prevX ?? g.x, g.prevY ?? g.y, g.x, g.y) < 61 ? [i] : [],
  );
  for (const i of ids) {
    if (g.touched.includes(i)) continue;
    g.touched.push(i);
    if (g.fill == null) g.fill = !s.grid.includes(i);
    if (g.fill && !s.grid.includes(i)) {
      s.grid.push(i);
      g.sound?.(music(noteOf(s, i)));
    }
    if (!g.fill) s.grid = s.grid.filter((n) => n !== i);
  }
}
const musicBtn = [117, 410];
export const score = toy(
  "score",
  "小小作曲家",
  "night",
  rect(-70, -48, 139, 96, 16, "#494875", ink, 5) +
    many(12, (i) =>
      rect(
        -60 + (i % 4) * 31,
        -38 + Math.floor(i / 4) * 27,
        27,
        23,
        6,
        [2, 5, 7, 8].includes(i) ? notes[i % 6] : "#8789bc",
      ),
    ) +
    note(57, 3, 1.64),
  {
    backdrop:
      twilight +
      rect(221, 34, 733, 452, 37, "#342f5e", "#efb887", 8) +
      many(5, (i) => arrow(305 + i * 140, 30, 0, 0.57)),
    playCaption: "小曲子响起来啦！点方块可以停下来。",
    init: (n) => ({
      grid: [],
      pitches: [
        [5, 3, 0],
        [4, 2, 1],
        [5, 2, 0],
      ][n % 3],
      column: -1,
    }),
    hit: (s, x, y) =>
      (s.grid.length > 0 && near(x, y, ...musicBtn, 96)) ||
      choose(x, y, cells, 86, 81) >= 0,
    hint: (s) => (s.grid.length ? [...musicBtn, 0, 0] : [305, 260, 0, 0]),
    begin(s, g) {
      s.column = -1;
      g.play = near(g.x, g.y, ...musicBtn, 96);
      g.touched = [];
      if (!g.play) put(s, g);
    },
    move(s, g) {
      if (!g.play) put(s, g);
    },
    release(s, g) {
      if (g.play) {
        if (!tap(g) || !s.grid.length) return false;
        if (g.wasPlaying) return stopMusic(s, g);
        s.duration = 2250;
        s.result = "song";
        s.complete = true;
        s.playing = true;
        s.silent = true;
      } else {
        if (!g.touched.length) return false;
        s.cue = +!!s.grid.length;
        s.duration = 260;
        s.result = g.fill ? "write" : "erase";
        s.complete = false;
        s.silent = g.fill;
        s.sound = "pop";
      }
      return true;
    },
    animate(s, t, sound) {
      if (!s.playing) return;
      if (t >= 1) {
        s.column = -1;
        s.playing = false;
        return;
      }
      const column = Math.floor(t * 5);
      if (column !== s.column) {
        s.column = column;
        for (const i of s.grid)
          if (i % 5 === column) sound?.(music(noteOf(s, i)));
      }
    },
    paint(s, r) {
      const beat = s.playing ? Math.abs(Math.sin(s.p * Math.PI * 5)) : 0;
      return (
        r(
          111,
          222 - 54 * beat,
          0.81,
          s.playing ? 13 * Math.sin(s.p * 10 * Math.PI) : 4,
          6,
          !!beat,
        ) +
        playButton(...musicBtn, 1.17, !!s.grid.length, s.playing) +
        (s.column >= 0
          ? rect(
              240 + 140 * s.column,
              54,
              130,
              413,
              26,
              "#fffab356",
              "#ffdf84",
              6,
            )
          : "") +
        cells
          .map(([x, y], i) => {
            const enabled = s.grid.includes(i),
              on = enabled && i % 5 === s.column;
            const c = notes[noteOf(s, i)];
            return at(
              x,
              y,
              on ? 1.13 : 1,
              rect(-57, -49, 114, 110, 24, "#201d41") +
                rect(
                  -57,
                  -56,
                  114,
                  107,
                  24,
                  enabled ? c : "#565387",
                  enabled ? cream : "#908bb8",
                  4,
                ) +
                (enabled ? note(0, 0, 1.4, cream) : dot(0, 0, 11, c)) +
                (on ? glint(36, -34, 1.3) : ""),
            );
          })
          .join("")
      );
    },
  },
);

const swarm = [
  [364, 325],
  [598, 211],
  [831, 333],
];
const bugColors = ["#ff8fa0", "#fada67", "#83e8d4"];
const fly = (x, y, k, c, on, big = false) =>
  at(
    x,
    y,
    k,
    (on
      ? dot(0, 3, 112, c + "50") +
        dot(0, 3, 92, c + "99") +
        glint(-68, 46, 1.24)
      : "") +
      oval(-47, -18, 40, 24, "#dbedffbb", ink) +
      oval(47, -18, 40, 24, "#dbedffbb", ink) +
      oval(0, 30, 49, 57, on ? cream : c, ink, 5) +
      stroke("M-36 38Q-25 67 0 70", "#fff7ca", 8) +
      stroke("M-8-44L-25-81M8-44L25-81", ink, 5) +
      dot(-25, -81, 8, c, ink) +
      dot(25, -81, 8, c, ink) +
      dot(0, -22, 47, "#695684", ink) +
      oval(0, -14, 40, 32, "#f5c58b", ink) +
      smile(0, -14, 1.03, on) +
      (big ? star(0, 42, 0.61) : ""),
  );
const leader = [149, 146];
const tunes = [
  [0, 2],
  [1, 0, 2],
  [2, 1, 2, 0],
  [2, 1],
  [0, 1, 0],
  [1, 2, 0, 1],
];
function flash(s) {
  s.sequence = tunes[s.round % tunes.length];
  s.cursor = 0;
  s.showing = true;
  s.on = -1;
  s.cue = 1;
  s.duration = (s.sequence.length + 0.72) * 620;
  s.complete = false;
  s.beat = -1;
}
export const echo = toy(
  "echo",
  "萤火回声",
  "night",
  fly(-26, -6, 0.65, bugColors[1], false, true) +
    fly(44, 20, 0.44, bugColors[2], false) +
    glint(52, -33, 1.4),
  {
    backdrop: twilight,
    init: () => ({ cursor: 0, on: -1 }),
    playCaption: "先看看，谁先亮起来？",
    deferPrompt: true,
    hit: (s, x, y) =>
      near(x, y, ...leader, 138, 142) ||
      (s.cue === 1 && !s.showing && choose(x, y, swarm, 114, 124) >= 0),
    hint(s) {
      return s.cue === 1
        ? [...swarm[s.sequence[s.cursor]], 0, 0]
        : [...leader, 0, 0];
    },
    begin(s, g) {
      g.listen = near(g.x, g.y, ...leader, 138, 142);
      g.i = choose(g.x, g.y, swarm, 114, 124);
    },
    release(s, g) {
      if (!tap(g)) return false;
      if (g.listen) {
        if (s.complete) s.round++;
        flash(s);
        s.result = "show";
        s.sound = "pickup";
      } else {
        if (g.i !== s.sequence[s.cursor]) {
          s.on = -1;
          s.suggest = true;
          s.duration = 360;
          s.result = "glow";
          s.sound = "tap";
        } else {
          s.suggest = false;
          s.on = g.i;
          s.cursor++;
          s.complete = s.cursor === s.sequence.length;
          s.cue = s.complete ? 2 : 1;
          s.sound = music(g.i * 2);
          s.duration = 510;
          s.result = s.complete ? "chorus" : "echo";
        }
      }
      return true;
    },
    animate(s, p, sound) {
      if (!s.showing) return;
      const k = p * (s.sequence.length + 0.72) - 0.32,
        beat = Math.floor(k);
      s.on =
        k >= 0 && k < s.sequence.length && k - beat < 0.74
          ? s.sequence[beat]
          : -1;
      if (s.on >= 0 && s.beat !== beat) {
        s.beat = beat;
        sound?.(music(s.on * 2));
      }
      if (p === 1) {
        s.showing = false;
        s.on = -1;
        s.suggest = false;
      }
    },
    paint(s, r) {
      return (
        r(142, 387, 0.75, 3, 5, s.complete) +
        (!s.showing ? oval(...leader, 126, 124, "#ffd88136", cream, 5) : "") +
        fly(...leader, 1.28, "#ffbf5a", false, true) +
        (s.showing ? note(250, 64, 1.23) : "") +
        swarm
          .map(([x, y], i) => {
            const lit = s.complete || (i === s.on && (s.showing || s.p < 0.83));
            return (
              (!s.showing && s.cue === 1
                ? oval(x, y, 106, 106, "none", "#fffbdab0", 5)
                : "") +
              fly(x, y, lit ? 1.08 : 1, bugColors[i], lit) +
              (lit ? note(x + 76, y - 69, 1.05, cream) : "") +
              (s.suggest && !s.showing && s.sequence[s.cursor] === i
                ? glint(x - 57, y + 72, 1.65)
                : "")
            );
          })
          .join("") +
        (s.sequence
          ? s.sequence
              .map((i, j) =>
                dot(
                  576 + (j - (s.sequence.length - 1) / 2) * 55,
                  469,
                  18,
                  j < s.cursor ? bugColors[i] : "#484570",
                  cream,
                ),
              )
              .join("")
          : "")
      );
    },
  },
);

const bandX = [317, 567, 820];
const sliders = [429, 347, 267];
const rhythm = [
  [
    [0, 4, 8],
    [0, 2, 4, 6, 8, 10],
  ],
  [
    [2, 6, 10],
    [1, 3, 5, 7, 9, 11],
  ],
  [
    [0, 3, 6, 9],
    [0, 2, 3, 5, 6, 8, 9, 11],
  ],
];
const bandAnimals = (i, x, y, level, beat, active) => {
  const wing = active ? 19 : 0;
  const head = [
    dot(-44, -38, 26, "#c68161", ink) +
      dot(44, -38, 26, "#c68161", ink) +
      dot(-44, -38, 14, "#ffd19c") +
      dot(44, -38, 14, "#ffd19c") +
      dot(0, 0, 61, "#e39b72", ink) +
      oval(0, 13, 42, 33, "#ffe2b5") +
      smile(0, 5, 1.42, active),
    line(
      "M-54-13L-68-66-17-43Q0-49 17-43L68-66 54-13Q84 46 0 53Q-84 46-54-13Z",
      "#f8c574",
      ink,
      5,
    ) +
      stroke("M-37 7L-66 0M-38 17L-63 23M37 7L66 0M38 17L63 23", ink, 4) +
      smile(0, 7, 1.39, active),
    dot(0, 0, 57, "#93d3ca", ink) +
      oval(0, 12, 48, 40, "#fff1bd", ink) +
      smile(0, 2, 1.44, active) +
      line("M-12 13L0 2 12 13 0 21Z", "#ff9764", ink, 3) +
      flower(34, -50, 0.52),
  ][i];
  const drum =
    rect(-73, 67, 146, 62, 17, "#f47b75", ink, 5) +
    stroke("M-59 80L-32 118 0 83 32 118 59 79", cream, 8) +
    oval(0, 68, 73, 22, "#ffdf95", ink, 5) +
    many(2, (j) =>
      at(
        j ? 82 : -82,
        44,
        0.91,
        stroke("M0 16V-42", ink, 9) + dot(0, -42, 15, "#ffd584", ink),
        j ? -78 - wing : 78 + wing,
      ),
    );
  const shakers =
    many(2, (j) =>
      at(
        j ? 71 : -71,
        76,
        1,
        stroke("M0 22V-22", ink, 15) +
          oval(0, -33, 26, 38, j ? "#74d8b4" : "#e28fba", ink) +
          stroke("M-18-34H18", cream, 8),
        (j ? 1 : -1) * (21 + wing),
      ),
    ) + star(0, 78, 0.75);
  const keys =
    rect(-91, 66, 182, 48, 15, "#8c5e75", ink) +
    many(5, (j) =>
      rect(
        -84 + j * 34,
        59 + (active && j === beat % 5 ? 9 : 0),
        32,
        66 - j * 3,
        9,
        notes[j],
        ink,
        4,
      ),
    );
  return group(
    x,
    y,
    oval(0, 60, 62, 63, "#ffcd99", ink) +
      head +
      [drum, shakers, keys][i] +
      (active ? note(82, -39, 1.07, notes[i * 2]) : "") +
      (level ? glint(-82, -50, 0.96) : ""),
  );
};
const handles = (s) => s.levels.map((level, i) => [bandX[i], sliders[level]]);
export const band = toy(
  "band",
  "小小乐队",
  "rose",
  at(-26, -16, 0.56, bandAnimals(0, 0, 0, 1, 0, true)) +
    at(36, -11, 0.52, bandAnimals(1, 0, 0, 1, 0, false)) +
    note(62, -32, 1.1),
  {
    backdrop:
      twilight +
      rect(219, 214, 699, 282, 34, "#6e578b", "#ffdb8f", 7) +
      many(3, (i) =>
        group(
          bandX[i],
          0,
          rect(-16, 256, 32, 187, 14, "#3f365c", ink) +
            many(3, (j) =>
              stroke("M-38 " + sliders[j] + "h76", "#ffcd8690", 6),
            ) +
            note(61, 265, 0.65) +
            note(85, 245, 0.65) +
            note(62, 347, 0.64) +
            stroke("M50 429h28", "#ffdc97", 7),
        ),
      ),
    init: (n) => ({ levels: [0, 0, 0], beat: -1, pitch: n % 3 }),
    playCaption: "听听朋友们的声音。点方块可以停下来。",
    deferPrompt: true,
    hit: (s, x, y) =>
      choose(x, y, handles(s), 105, 87) >= 0 ||
      (near(x, y, 111, 403, 95) && s.levels.some(Boolean)),
    hint(s) {
      const i = s.levels.indexOf(0);
      return i < 0 ? [111, 403, 0, 0] : [bandX[i], 429, 0, -161];
    },
    begin(s, g) {
      g.i = choose(g.x, g.y, handles(s), 105, 87);
      s.beat = -1;
    },
    move(s, g) {
      if (g.i >= 0)
        s.grip = [g.i, clamp(sliders[g.base.levels[g.i]] + g.dy, 267, 429)];
    },
    release(s, g) {
      if (g.i >= 0) {
        const level = s.levels[g.i];
        s.levels[g.i] = tap(g)
          ? (level + 1) % 3
          : Math.round((429 - s.grip[1]) / 81);
        delete s.grip;
        if (level === s.levels[g.i]) return false;
      } else if (!tap(g)) return false;
      else if (g.wasPlaying) return stopMusic(s, g);
      const count = s.levels.filter(Boolean).length;
      s.playing = count > 0;
      s.cue = count === 3 ? 2 : +s.playing;
      s.duration = s.playing ? 3480 : 150;
      s.complete = count > 1;
      s.result = s.complete ? "band" : count ? "solo" : "quiet";
      s.silent = s.playing;
      s.sound = "tap";
      return true;
    },
    animate(s, p, sound) {
      if (!s.playing) return;
      if (p === 1) {
        s.playing = false;
        s.beat = -1;
        return;
      }
      const beat = Math.floor(p * 12);
      if (s.beat === beat) return;
      s.beat = beat;
      s.levels.forEach((level, i) => {
        if (level && rhythm[i][level - 1].includes(beat))
          sound?.(
            [
              "press",
              "cut",
              music((s.pitch + [0, 0, 2, 3, 0, 2, 4, 0, 3, 2, 0, 0][beat]) % 6),
            ][i],
          );
      });
    },
    paint(s, r) {
      return (
        r(
          109,
          210,
          0.83,
          s.playing ? Math.sin(s.p * 12 * Math.PI) * 9 : -6,
          6,
          s.playing,
        ) +
        playButton(111, 403, 1.08, s.levels.some(Boolean), s.playing) +
        s.levels
          .map((level, i) => {
            const active = level && rhythm[i][level - 1].includes(s.beat);
            const y = s.grip?.[0] === i ? s.grip[1] : sliders[level];
            return (
              bandAnimals(
                i,
                bandX[i],
                active ? 85 : 99,
                level,
                s.beat,
                active,
              ) +
              (y > 396 ? arrow(bandX[i], 319, -90, 0.82) : "") +
              stroke("M" + bandX[i] + " " + y + "V429", notes[2 * i], 15) +
              group(
                bandX[i],
                y,
                dot(0, 4, 40, "#ca806f", ink) +
                  dot(0, 0, 40, notes[i * 2], ink) +
                  stroke("M-14-6L0-19 14-6M-14 6L0 19 14 6", ink, 6),
              )
            );
          })
          .join("")
      );
    },
  },
);
