import { effectSpecs, renderEffect } from "./effect-voice.js";
let manifest = window.__AOAO_AUDIO__ || {},
  current = null,
  token = 0,
  muted = false,
  ctx,
  effectBus,
  speaking = false;
const playingEffects = new Set(),
  lastEffect = new Map();
function duckEffects() {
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
  lastEffect.clear();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopEffects();
});
if (!window.__AOAO_AUDIO__)
  fetch("./assets/audio/manifest.json")
    .then((r) => r.json())
    .then((m) => (manifest = m))
    .catch(() => {});
export function mute(v) {
  muted = v;
  if (v) stop();
  duckEffects();
}
export function stopSpeech() {
  token++;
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
  if (muted) return;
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
  if (muted || document.hidden) return false;
  const now = performance.now(),
    spec = effectSpecs[kind],
    cooldownKey = kind.startsWith("bunny-") ? "bunny" : kind;
  if (now - (lastEffect.get(cooldownKey) ?? -Infinity) < (spec?.cooldown ?? 90))
    return false;
  if (playingEffects.size >= 8) return false;
  lastEffect.set(cooldownKey, now);
  try {
    unlock();
    const at = ctx.currentTime;
    if (spec) {
      for (const node of renderEffect(ctx, effectBus, kind, at)) {
        playingEffects.add(node);
        node.addEventListener("ended", () => playingEffects.delete(node), {
          once: true,
        });
      }
      return true;
    }
    const moonNote = {
      "moon-note-0": 392,
      "moon-note-1": 494,
      "moon-note-2": 587,
      "family-note-0":262,"family-note-1":294,"family-note-2":330,"family-note-3":392,"family-note-4":440,"family-note-5":523,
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
export async function say(text, { preserveEffects = false } = {}) {
  if (preserveEffects) stopSpeech();
  else stop();
  const id = token;
  if (muted) return;
  speaking = true;
  duckEffects();
  try {
    const file = manifest[text];
    if (file) {
      await new Promise((resolve) => {
        const a = new Audio(
          file.startsWith("data:") ? file : "./assets/audio/" + file,
        );
        current = a;
        a.onended = resolve;
        a.onerror = resolve;
        a.play().catch((error) => {
          // A replaced clip can reject after the next instruction has begun.
          if (id === token && current === a) {
            // Repeating a tap can unlock autoplay, but cannot make a media
            // engine support a data URL. Keep the gesture guide usable.
            const unsupported =
              file.startsWith("data:") && error?.name === "NotSupportedError";
            document.dispatchEvent(
              new CustomEvent(unsupported ? "embedded-audio-unavailable" : "audio-blocked"),
            );
          }
          resolve();
        });
        setTimeout(resolve, 20000);
      });
      return;
    }
    if (globalThis.speechSynthesis) {
      await new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "zh-CN";
        u.rate = 0.85;
        u.voice =
          speechSynthesis.getVoices().find((v) => v.lang.startsWith("zh")) ||
          null;
        u.onend = resolve;
        u.onerror = resolve;
        if (id === token) speechSynthesis.speak(u);
        setTimeout(resolve, 15000);
      });
    }
  } finally {
    if (id === token) {
      speaking = false;
      current = null;
      duckEffects();
    }
  }
}
