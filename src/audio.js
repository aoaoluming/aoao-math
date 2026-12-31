import { voicePlan } from "./voice-plan.js";
import { effectSpecs, renderEffect } from "./effect-voice.js";
let manifest = window.__AOAO_AUDIO__,
  current = null,
  finishReading = null,
  token = 0,
  muted = false,
  ctx,
  effectBus,
  instruments,
  performanceLevel,
  speaking = false;
const playingEffects = new Set(),
  pressedDrums = new Set(),
  lastEffect = new Map();
// Dedicated path for the player's sounds. A single existing note measures
// -39 dBFS over its 230 ms lifetime; median instruction level is -22.5 dBFS.
// Keep ordinary taps, animal sounds, speech and impacts on their own mix.
function connectInstruments() {
  const input = ctx.createGain();
  const level = ctx.createGain();
  level.gain.value = muted ? 0 : speaking ? 0.65 : 1;
  level.connect(ctx.destination);
  // Keep isolated notes linear. Bound only heavily overlapping hits (e.g.
  // several pads at once), without adding a look-ahead delay to touch.
  if (ctx.createWaveShaper) {
    const guard = ctx.createWaveShaper();
    guard.curve = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = i / 1024 - 1;
      const over = Math.abs(x) - 0.5;
      return over <= 0
        ? x
        : Math.sign(x) * (0.5 + 0.22 * Math.tanh(over / 0.22));
    });
    input.gain.value = 5.6;
    input.connect(guard);
    guard.connect(level);
  } else {
    input.gain.value = 2.5;
    input.connect(level);
  }
  instruments = input;
  performanceLevel = level;
}
function duckEffects() {
  if (performanceLevel)
    performanceLevel.gain.setTargetAtTime(
      muted ? 0 : speaking ? 0.65 : 1,
      ctx.currentTime,
      0.025,
    );
  if (effectBus)
    effectBus.gain.setTargetAtTime(
      muted ? 0 : speaking ? 0.22 : 1,
      ctx.currentTime,
      0.025,
    );
}
function stopEffects() {
  for (const node of playingEffects) {
    try {
      node.stop();
    } catch {}
  }
  playingEffects.clear();
  pressedDrums.clear();
  lastEffect.clear();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
window.addEventListener("pagehide", stop);
// The catalogue is only needed once someone asks for speech. The offline
// edition already has the same entries embedded in its single document.
let loading;
function loadVoices() {
  if (manifest) return Promise.resolve();
  loading ??= fetch("./assets/audio/manifest.json")
    .then((r) => {
      if (!r.ok) throw Error("Missing speech catalogue");
      return r.json();
    })
    .then((m) => {
      manifest = m;
    })
    .catch(() => {
      loading = null;
    });
  return loading;
}
export function mute(v) {
  muted = v;
  if (v) stop();
  duckEffects();
}
export function stopSpeech() {
  token++;
  finishReading?.(false);
  finishReading = null;
  speaking = false;
  if (current) {
    current.pause();
    current = null;
  }
  globalThis.speechSynthesis?.cancel();
  duckEffects();
}
export function stop() {
  stopSpeech();
  stopEffects();
}
export function unlock() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (!effectBus) {
      effectBus = ctx.createGain();
      effectBus.connect(ctx.destination);
      duckEffects();
    }
    ctx.resume().catch(() => {});
  } catch {}
}
export function tone(good = true) {
  if (muted || document.hidden) return;
  try {
    unlock();
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.connect(g);
    g.connect(effectBus);
    playingEffects.add(o);
    o.addEventListener(
      "ended",
      () => {
        playingEffects.delete(o);
        o.disconnect();
        g.disconnect();
      },
      { once: true },
    );
    o.type = "sine";
    o.frequency.setValueAtTime(good ? 620 : 330, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      good ? 980 : 440,
      ctx.currentTime + 0.18,
    );
    g.gain.setValueAtTime(0.07, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    o.start();
    o.stop(ctx.currentTime + 0.36);
  } catch {}
}
export function effect(kind = "tap") {
  return playEffect(kind, false);
}
// Several games use an ordinary foley sample as a drum or a shaker. Boost
// these only at their instrument call sites, never all uses of that sample.
export function instrument(kind) {
  return playEffect(kind, ["press", "cut", "pop", "pickup"].includes(kind));
}
// Direct finger taps can be closer together than the normal effect
// cooldown. Use the same instrument path and keep the eight-voice limit.
export function playDrum(kind) {
  if (!/^(?:moon-note-[0-2]|family-note-[0-5]|duet-fa)$/.test(kind))
    return false;
  return playEffect(kind, false, true);
}
function playEffect(kind, percussion, drum = false) {
  if (muted || document.hidden) return false;
  const now = performance.now(),
    spec = effectSpecs[kind],
    cooldownKey = percussion
      ? "kit-" + kind
      : kind.startsWith("bunny-")
        ? "bunny"
        : kind;
  if (
    !drum &&
    now - (lastEffect.get(cooldownKey) ?? -Infinity) < (spec?.cooldown ?? 90)
  )
    return false;
  if (drum && playingEffects.size >= 8 && pressedDrums.size) {
    const oldest = pressedDrums.values().next().value;
    oldest.stop();
    pressedDrums.delete(oldest);
    playingEffects.delete(oldest);
  }
  if (playingEffects.size >= 8) return false;
  if (!drum) lastEffect.set(cooldownKey, now);
  try {
    unlock();
    const at = ctx.currentTime;
    if (
      !instruments &&
      (drum || percussion || /^(moon|family)-note-/.test(kind))
    )
      connectInstruments();
    if (spec) {
      for (const node of renderEffect(
        ctx,
        percussion ? instruments : effectBus,
        kind,
        at,
      )) {
        playingEffects.add(node);
        node.addEventListener("ended", () => playingEffects.delete(node), {
          once: true,
        });
      }
      return true;
    }
    const moonNote = {
      "duet-fa": 349,
      "moon-note-0": 392,
      "moon-note-1": 494,
      "moon-note-2": 587,
      "family-note-0": 262,
      "family-note-1": 294,
      "family-note-2": 330,
      "family-note-3": 392,
      "family-note-4": 440,
      "family-note-5": 523,
    }[kind];
    const notes = moonNote
      ? [moonNote]
      : kind === "sparkle"
        ? [523, 659, 784]
        : kind === "horn"
          ? [220, 277]
          : kind === "water"
            ? [430, 280]
            : kind === "pop"
              ? [680]
              : [480];
    notes.forEach((frequency, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.connect(g);
      g.connect(moonNote || percussion ? instruments : effectBus);
      playingEffects.add(o);
      if (drum) pressedDrums.add(o);
      o.addEventListener(
        "ended",
        () => {
          playingEffects.delete(o);
          pressedDrums.delete(o);
          o.disconnect();
          g.disconnect();
        },
        { once: true },
      );
      o.type = kind === "horn" ? "triangle" : "sine";
      const t = at + i * 0.07;
      o.frequency.setValueAtTime(frequency, t);
      o.frequency.exponentialRampToValueAtTime(
        frequency * (moonNote ? 1 : kind === "water" ? 0.45 : 1.2),
        t + 0.12,
      );
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.start(t);
      o.stop(t + 0.23);
    });
    return true;
  } catch {
    return false;
  }
}
function mandarinVoices() {
  if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance)
    return [];
  return speechSynthesis
    .getVoices()
    .filter((v) => /^(?:zh|cmn)(?:[-_]Hans)?[-_]CN\b/i.test(v.lang));
}
function readAloud(text, voice, id) {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = 0.85;
    u.voice = voice;
    const timer = setTimeout(() => end(false), 15000);
    function end(ok) {
      clearTimeout(timer);
      if (finishReading === end) finishReading = null;
      resolve(ok);
    }
    u.onend = () => end(true);
    u.onerror = () => end(false);
    finishReading = end;
    if (id === token) speechSynthesis.speak(u);
    else end(false);
  });
}
export async function say(
  text,
  { preserveEffects = false, localText = "", recording = localText } = {},
) {
  if (preserveEffects) stopSpeech();
  else stop();
  const id = token;
  if (muted || document.hidden) return;
  speaking = true;
  duckEffects();
  try {
    // A tap just after launch can beat the static manifest. Wait briefly
    // without delaying an embedded clip or queuing speech after navigation.
    if (!manifest) {
      await Promise.race([
        loadVoices(),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      if (id !== token || muted || document.hidden) return;
    }
    // Only the anonymous prompt may use the system fallback below. An
    // account name needs a bundled clip or a local Mandarin synthesizer.
    const personal = recording ? voicePlan(recording, manifest || {}) : [];
    if (!personal.length && localText) {
      const local = mandarinVoices().find((v) => v.localService === true);
      if (local && (await readAloud(localText, local, id))) return;
      if (id !== token || muted || document.hidden) return;
    }
    const files = personal.length ? personal : voicePlan(text, manifest || {});
    let played = 0;
    for (const file of files) {
      if (id !== token || muted || document.hidden) return;
      const ended = await new Promise((resolve) => {
        // Clip names are hashes of the text. The same sentence can be in
        // yesterday's HTTP cache with a different narrator.
        const a = new Audio(
          file.startsWith("data:")
            ? file
            : "./assets/audio/" + file + "?voice=xiaoxiao-1",
        );
        current = a;
        const timer = setTimeout(() => end(false), 20000);
        function end(ok) {
          clearTimeout(timer);
          a.onended = a.onerror = null;
          if (finishReading === end) finishReading = null;
          if (!ok) a.pause();
          resolve(ok);
        }
        finishReading = end;
        a.onended = () => end(true);
        a.onerror = () => end(false);
        a.play().catch((error) => {
          if (id === token) {
            const unsupported =
              file.startsWith("data:") && error?.name === "NotSupportedError";
            document.dispatchEvent(
              new CustomEvent(
                unsupported ? "embedded-audio-unavailable" : "audio-blocked",
              ),
            );
          }
          end(false);
        });
      });
      if (!ended) break;
      played++;
      if (id !== token) return;
    }
    if (played && played === files.length) return;
    if (id !== token || muted || document.hidden) return;
    // An unavailable local file may still be read on an iPad with a Chinese voice.
    if (globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance) {
      const mandarin = mandarinVoices();
      const voice =
        mandarin.find((v) => /Xiaoxiao|晓晓/i.test(v.name)) ||
        mandarin.find((v) => v.default) ||
        mandarin[0] ||
        null;
      await readAloud(text, voice, id);
    }
  } finally {
    if (id === token) {
      speaking = false;
      current = null;
      duckEffects();
    }
  }
}
