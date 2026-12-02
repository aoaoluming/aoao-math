let manifest = window.__AOAO_AUDIO__ || {},
  current = null,
  token = 0,
  muted = false,
  ctx;
if (!window.__AOAO_AUDIO__)
  fetch("./assets/audio/manifest.json")
    .then((r) => r.json())
    .then((m) => (manifest = m))
    .catch(() => {});
export function mute(v) {
  muted = v;
  if (v) stop();
}
export function stop() {
  token++;
  if (current) {
    current.pause();
    current = null;
  }
  globalThis.speechSynthesis?.cancel();
}
export function unlock() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
  } catch {}
}
export function tone(good = true) {
  if (muted) return;
  try {
    unlock();
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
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
  if (muted) return;
  try {
    unlock();
    const at = ctx.currentTime;
    const notes =
      kind === "sparkle"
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
      g.connect(ctx.destination);
      o.type = kind === "horn" ? "triangle" : "sine";
      const t = at + i * 0.07;
      o.frequency.setValueAtTime(frequency, t);
      o.frequency.exponentialRampToValueAtTime(
        frequency * (kind === "water" ? 0.45 : 1.2),
        t + 0.12,
      );
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.start(t);
      o.stop(t + 0.23);
    });
  } catch {}
}
export async function say(text) {
  stop();
  const id = token;
  if (muted) return;
  const file = manifest[text];
  if (file) {
    await new Promise((resolve) => {
      const a = new Audio(
        file.startsWith("data:") ? file : "./assets/audio/" + file,
      );
      current = a;
      a.onended = resolve;
      a.onerror = resolve;
      a.play().catch(() => {
        document.dispatchEvent(new CustomEvent("audio-blocked"));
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
}
