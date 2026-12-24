// One octave of natural notes, played only in response to the child's input.
export const drums = [
  { label: "Do", sound: "family-note-0", name: "爱心", color: "#ffa6ac" },
  { label: "Re", sound: "family-note-1", name: "太阳", color: "#ffcf7c" },
  { label: "Mi", sound: "family-note-2", name: "树叶", color: "#beda89" },
  { label: "Fa", sound: "duet-fa", name: "水滴", color: "#83d4c2" },
  { label: "Sol", sound: "moon-note-0", name: "云朵", color: "#9dceff" },
  { label: "La", sound: "family-note-4", name: "小花", color: "#f2a7d5" },
  { label: "Si", sound: "moon-note-1", name: "星星", color: "#c6b3f5" },
  { label: "Do↑", sound: "family-note-5", name: "高音爱心", color: "#ffacba" },
];
export const rowSize = 12;
export const listenDelay = 1450;

// Find the entry point into each key in finger order, even if a rapid
// swipe delivered only its endpoints. Moving through air plays nothing.
export function crossedDrums(boxes, from, to) {
  const crossings = [];
  for (const [index, box] of boxes.entries()) {
    let start = 0,
      end = 1;
    for (const [a, b, lo, hi] of [
      [from.x, to.x, box.left, box.right],
      [from.y, to.y, box.top, box.bottom],
    ]) {
      if (a === b) {
        if (a < lo || a > hi) end = -1;
        continue;
      }
      const t1 = (lo - a) / (b - a),
        t2 = (hi - a) / (b - a);
      start = Math.max(start, Math.min(t1, t2));
      end = Math.min(end, Math.max(t1, t2));
    }
    if (start <= end) crossings.push({ index, position: start });
  }
  return crossings.sort((a, b) => a.position - b.position);
}

// The visible strings are a window into the session, not a recording limit.
// Only one timer and one small slice of the input are needed for any length.
export function createDuet({
  onHit,
  onState,
  onReply,
  silence,
  schedule = setTimeout,
  cancel = clearTimeout,
}) {
  let notes = [],
    previous = null,
    held = null,
    phase = "idle",
    auto = false;
  let timer = null,
    version = 0,
    dead = false,
    offset = 0;
  const lastPage = () =>
    Math.max(0, (Math.ceil(notes.length / rowSize) - 2) * rowSize);
  function stopTimer() {
    version++;
    if (timer !== null) cancel(timer);
    timer = null;
  }
  function later(fn, ms) {
    const stamp = version;
    timer = schedule(() => {
      if (dead || stamp !== version) return;
      timer = null;
      fn();
    }, ms);
  }
  function paint(next, active = notes.length - 1, from) {
    phase = next;
    offset = from ?? Math.max(0, (Math.floor(active / rowSize) - 1) * rowSize);
    onState({
      phase,
      auto,
      offset,
      active,
      total: notes.length,
      last: lastPage(),
      notes: notes.slice(offset, offset + rowSize * 2),
      canRestore: previous !== null && !notes.length,
    });
  }
  function ready() {
    paint(notes.length ? "ready" : "idle");
  }
  function respond() {
    if (dead || held || !notes.length) return;
    stopTimer();
    silence();
    const play = (i) => {
      paint("reply", i);
      onHit(notes[i].index, true);
      if (i + 1 < notes.length) {
        const gap = notes[i + 1].at - notes[i].at;
        later(() => play(i + 1), Math.max(108, Math.min(listenDelay, gap)));
      } else later(() => paint("again"), 340);
    };
    play(0);
    onReply(notes.length);
  }
  function stop(clear = false) {
    if (dead) return;
    stopTimer();
    silence();
    if (held) {
      notes = held.list;
      notes.length = held.size;
      held = null;
    }
    if (clear) {
      notes = [];
      previous = null;
    }
    ready();
  }
  return {
    take() {
      return notes.map(({ index, at }) => [
        index,
        Math.round(at - notes[0].at),
      ]);
    },
    load(take, now) {
      if (dead || held || !validTake(take)) return false;
      stop();
      auto = false;
      previous = null;
      notes = take.map(([index, at]) => ({
        index,
        at: now + at - take.at(-1)[1],
      }));
      ready();
      return true;
    },
    start() {
      if (dead || held) return false;
      stopTimer();
      // Roll back a cancelled stroke by length, without copying a long take.
      held = { list: notes, size: notes.length };
      if (phase !== "waiting" && phase !== "ready") silence();
      if (auto && (phase === "reply" || phase === "again")) notes = [];
      return true;
    },
    strike(index, at) {
      if (dead || !held || !drums[index] || !Number.isFinite(at)) return;
      notes.push({ index, at });
      paint("playing");
      onHit(index, false);
    },
    release() {
      if (dead || !held) return;
      held = null;
      if (notes.length) previous = null;
      if (!auto || !notes.length) {
        ready();
        return;
      }
      paint("waiting");
      later(respond, listenDelay);
    },
    rabbit() {
      if (dead || held) return;
      if (phase === "reply") stop();
      else respond();
    },
    toggleAuto() {
      if (dead || held) return;
      stopTimer();
      silence();
      auto = !auto;
      if (auto && notes.length) {
        paint("waiting");
        later(respond, listenDelay);
      } else ready();
    },
    newTake() {
      if (dead || held) return;
      stopTimer();
      silence();
      if (notes.length) {
        previous = notes;
        notes = [];
      } else if (previous) {
        notes = previous;
        previous = null;
      }
      ready();
    },
    browse(direction) {
      if (dead || held || !["ready", "again"].includes(phase)) return;
      const start = Math.max(
        0,
        Math.min(lastPage(), offset + Math.sign(direction) * rowSize),
      );
      paint(phase, notes.length - 1, start);
    },
    stop,
    dispose() {
      stop(true);
      dead = true;
    },
  };
}

export function validTake(take) {
  return (
    Array.isArray(take) &&
    take.length > 0 &&
    take.every(
      (p, i) =>
        Array.isArray(p) &&
        p.length === 2 &&
        Number.isInteger(p[0]) &&
        !!drums[p[0]] &&
        Number.isSafeInteger(p[1]) &&
        p[1] >= 0 &&
        (i ? p[1] >= take[i - 1][1] : p[1] === 0),
    )
  );
}
