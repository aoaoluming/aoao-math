// Original, synthesized foley and stylized small-animal voices. No sampled recordings.
// The same renderer is used live and by the offline listening-preview script.
export const effectSpecs = {
  "carrot-launch": {
    duration: 0.26,
    frequency: 680,
    end: 170,
    noise: 0.65,
    filter: 1500,
    level: 0.09,
    cooldown: 160,
  },
  "carrot-boom": {
    duration: 0.62,
    frequency: 135,
    end: 42,
    noise: 0.52,
    filter: 1800,
    level: 0.3,
    cooldown: 120,
  },
  "carrot-thud": {
    duration: 0.2,
    frequency: 140,
    end: 65,
    noise: 0.28,
    filter: 950,
    level: 0.09,
    cooldown: 150,
  },
  pickup: { duration: 0.12, frequency: 520, end: 760, level: 0.025 },
  place: { duration: 0.13, frequency: 260, end: 170, noise: 0.22, level: 0.04 },
  return: { duration: 0.16, frequency: 390, end: 260, level: 0.025 },
  // A single soft pitched sweep for fabric, without the friction noise
  // used when dragging objects along a hard surface.
  silk: {
    duration: 0.22,
    frequency: 465,
    end: 700,
    level: 0.022,
    cooldown: 320,
  },
  slide: { duration: 0.09, noise: 1, filter: 620, level: 0.024, cooldown: 190 },
  rub: { duration: 0.14, noise: 1, filter: 1250, level: 0.033, cooldown: 125 },
  cut: { duration: 0.12, noise: 1, filter: 2200, level: 0.035, cooldown: 100 },
  press: { duration: 0.17, frequency: 240, end: 130, noise: 0.3, level: 0.035 },
  rope: { duration: 0.15, frequency: 460, end: 190, noise: 0.18, level: 0.03 },
  roll: { duration: 0.12, noise: 1, filter: 290, level: 0.028, cooldown: 170 },
  unload: {
    duration: 0.24,
    frequency: 190,
    end: 105,
    noise: 0.4,
    level: 0.038,
  },
  duck: { duration: 0.31, voice: "squeak", level: 0.095, cooldown: 180 },
  "bunny-ear": { duration: 0.44, voice: "chirp", level: 0.11, cooldown: 600 },
  "bunny-face": {
    duration: 0.38,
    voice: "snuffle",
    level: 0.12,
    cooldown: 650,
  },
  "bunny-belly": {
    duration: 0.62,
    voice: "burble",
    level: 0.12,
    cooldown: 850,
  },
  "bunny-munch": { duration: 0.28, voice: "crunch", level: 0.1, cooldown: 450 },
  "bunny-content": { duration: 0.52, voice: "coo", level: 0.11, cooldown: 800 },
};
export function renderEffect(ctx, destination, kind, at = ctx.currentTime) {
  const spec = effectSpecs[kind];
  if (!spec) return [];
  const length = Math.ceil(ctx.sampleRate * spec.duration),
    buffer = ctx.createBuffer(1, length, ctx.sampleRate),
    data = buffer.getChannelData(0);
  let phase = 0,
    noise = 0,
    previous = 0;
  for (let i = 0; i < length; i++) {
    const t = i / ctx.sampleRate,
      u = t / spec.duration,
      raw = Math.random() * 2 - 1;
    noise += 0.16 * (raw - noise);
    let sample = 0;
    if (spec.voice) {
      const v = spec.voice;
      if (v === "crunch") {
        const beat = t % 0.085,
          env = Math.exp(-beat * 65) * Math.min(1, beat / 0.003);
        sample = (raw - previous * 0.65) * env * 0.65;
        previous = raw;
      } else {
        const pitch =
          v === "squeak"
            ? 480 + 282 * Math.sin(u * Math.PI * 1.22)
            : v === "burble"
              ? 215 + 32 * Math.sin(t * 35)
              : v === "coo"
                ? 320 - 100 * u
                : v === "snuffle"
                  ? 440 + 95 * Math.sin(u * Math.PI)
                  : 480 + 180 * Math.sin(u * Math.PI * 1.3);
        phase +=
          (2 *
            Math.PI *
            pitch *
            (1 + 0.018 * Math.sin(t * 107) + 0.008 * noise)) /
          ctx.sampleRate;
        const pulses =
          v === "burble"
            ? 0.25 +
              0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 23), 2)
            : v === "chirp"
              ? t < 0.19
                ? 1
                : t < 0.24
                  ? 0.08
                  : 0.7
              : 1;
        // Harmonics with nasal resonances, breath and an irregular soft attack;
        // unlike interface beeps this is deliberately not a clean sine note.
        sample =
          (Math.sin(phase) * 0.45 +
            Math.sin(phase * 2 + 0.2) * 0.3 +
            Math.sin(phase * 3) * 0.15 +
            Math.sin(phase * 5) * 0.06 +
            noise * 0.16) *
          pulses;
      }
    } else {
      const f =
        (spec.frequency || 250) *
        Math.pow(
          (spec.end || spec.frequency || 250) / (spec.frequency || 250),
          u,
        );
      phase += (2 * Math.PI * f) / ctx.sampleRate;
      sample =
        Math.sin(phase) * (1 - (spec.noise || 0)) +
        noise * (spec.noise || 0) * 3;
    }
    const envelope =
      Math.min(1, t / 0.012) *
      Math.pow(Math.sin(Math.PI * Math.min(1, u)), spec.voice ? 0.7 : 1.4);
    data[i] = sample * envelope * spec.level;
  }
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  source.buffer = buffer;
  filter.type = spec.noise === 1 ? "bandpass" : "lowpass";
  filter.frequency.value = spec.filter || (spec.voice ? 3600 : 2800);
  filter.Q.value = 0.65;
  source.connect(filter);
  filter.connect(destination);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
  };
  source.start(at);
  source.stop(at + spec.duration + 0.01);
  return [source];
}
