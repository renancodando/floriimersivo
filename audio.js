// Synthesize the film's chords, arpeggios and keyboard sounds locally.
// Scheduling one phrase at a time lets a pause or seek stop all notes together.
let context;
let output;
let origin;
let cursor;
const events = [];
const chords = [
  [50, 57, 62, 65, 69],
  [46, 53, 60, 65, 69],
  [41, 48, 60, 64, 69],
  [48, 55, 62, 64, 67],
];
for (let bar = 0; bar < 19; bar++) {
  const notes = chords[bar === 18 ? 2 : bar % 4];
  notes.forEach((pitch, i) =>
    events.push([bar * 4 + i * 0.09, pitch, 0.058, 7, 0.23]),
  );
  [2, 3, 4, 3, 2, 4].forEach((index, i) => {
    for (let echo = 0; echo < 3; echo++)
      events.push([
        bar * 4 + i * 0.5 + echo * 0.34,
        notes[index] + 12,
        0.046 * 0.36 ** echo,
        3,
        0.011,
      ]);
  });
}
for (const [time, pitch] of [
  [37.9, 79],
  [41.8, 81],
  [44, 76],
  [45, 79],
  [47.5, 77],
  [47.7, 81],
  [47.9, 84],
  [52.1, 81],
  [52.3, 86],
  [72.5, 77],
  [72.7, 81],
  [72.9, 84],
]) {
  events.push([time, pitch, 0.06, 1.2, 0.004]);
}
for (let i = 0; i < 60; i++)
  events.push([25.15 + i * 0.156, 81 + (i % 5), 0.045, 0.05, 0.001]);
events.sort((a, b) => a[0] - b[0]);

export function stopMusic() {
  if (!output) return;
  output.gain.setTargetAtTime(0, context.currentTime, 0.018);
  const old = output;
  setTimeout(() => old.disconnect(), 120);
  output = null;
}
export function startMusic(time) {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  context.resume();
  output = context.createGain();
  output.connect(context.destination);
  origin = context.currentTime - time;
  output.gain.setValueAtTime(0.65, context.currentTime);
  output.gain.linearRampToValueAtTime(
    0.65,
    Math.max(context.currentTime, origin + 74),
  );
  output.gain.linearRampToValueAtTime(0, origin + 76);
  cursor = events.findIndex((event) => event[0] >= time);
}
export function scheduleMusic() {
  if (!output || cursor < 0) return;
  while (
    cursor < events.length &&
    origin + events[cursor][0] < context.currentTime + 0.4
  ) {
    const [time, key, level, length, attack] = events[cursor++];
    const start = Math.max(context.currentTime, origin + time);
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.frequency.value = 440 * 2 ** ((key - 69) / 12);
    voice.connect(envelope).connect(output);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    voice.start(start);
    voice.stop(start + length);
  }
}
