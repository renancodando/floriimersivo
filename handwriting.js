const get = (selector) => document.querySelector(".letter " + selector);
const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
const keys = get(".keys");
for (const row of ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM", ", .↵"]) {
  const r = document.createElement("p");
  keys.append(r);
  for (const char of row) {
    const k = document.createElement("b");
    k.dataset.k = char;
    k.textContent = char === " " ? "espaço" : char;
    if (char === " ") k.style.width = "305px";
    r.append(k);
  }
}
const glyphs = {
  A: "M0 31 Q14 0 20 0 L23 31 M6 20 L26 18",
  C: "M26 7 C28 -7 3 1 3 21 Q3 39 25 25",
  L: "M5 26 Q24 1 15 0 Q7 -1 6 24 Q5 34 0 31 Q4 27 22 31",
  a: "M16 16 C8 6 -3 30 5 31 Q11 32 17 13 Q11 36 21 28",
  b: "M2 30 Q20 -4 12 0 Q6 1 3 25 C21 -3 23 35 6 31 Q3 29 20 24",
  c: "M16 17 Q14 7 5 17 Q-5 37 18 27",
  d: "M16 16 C7 5 -3 34 7 31 Q16 27 22 0 Q10 37 22 28",
  e: "M1 24 C24 21 15 5 6 16 Q-6 37 19 27",
  f: "M0 31 Q14 -10 17 3 Q17 9 9 15 Q1 53 7 42 Q11 36 6 23 L17 20",
  g: "M16 16 C5 4 -3 34 7 30 Q13 27 17 13 Q9 54 1 42 Q-2 38 20 26",
  h: "M2 31 Q19 0 12 0 Q7 0 2 31 Q20 0 16 23 Q13 36 22 27",
  i: "M7 13 Q-2 39 12 27 M10 6 l1 -1",
  m: "M1 31 L6 13 L3 28 Q20 0 13 29 Q29 0 24 24 Q22 35 30 28",
  n: "M1 31 L6 13 L3 28 Q21 1 16 24 Q13 35 22 27",
  o: "M14 13 C4 10 -3 32 7 31 C19 30 20 10 12 14 Q10 21 21 19",
  p: "M0 43 L9 13 L5 29 Q15 7 19 16 Q21 35 6 30 L22 27",
  q: "M16 16 C5 4 -3 34 7 30 Q13 27 17 13 L11 44",
  r: "M1 31 L6 13 L3 28 Q10 9 16 15",
  s: "M1 26 Q18 7 13 14 Q9 17 14 25 Q18 36 2 29 L19 27",
  t: "M14 3 Q-4 43 17 25 M1 15 L19 13",
  u: "M6 13 Q-4 47 17 13 Q10 35 22 27",
  ",": "M4 30 l-4 7",
  ".": "M3 30 l1 -1",
};
const sheet = get(".paper");
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.style = "position:absolute;inset:0;width:100%;height:100%";
sheet.append(svg);
const script = [];
[
  "Ana,",
  "obrigada por ficar",
  "quando eu precisei.",
  "Com carinho, Lia",
].forEach((line, j) => {
  let x = 40;
  for (const ch of line) {
    const y = 30 + j * 66;
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", glyphs[ch] || "M0 30 L12 30");
    path.setAttribute(
      "transform",
      "translate(" + x + " " + y + ") scale(1.32)",
    );
    path.setAttribute(
      "style",
      "fill:none;stroke:" +
        (ch === " " ? "none" : "#35251f") +
        ";stroke-width:2.25;stroke-linecap:round;stroke-linejoin:round",
    );
    svg.append(path);
    script.push({ ch, path, x, y });
    x +=
      1.32 *
      ({
        A: 28,
        C: 27,
        L: 24,
        m: 30,
        i: 12,
        " ": 13,
        ",": 10,
        ".": 9,
        r: 16,
        t: 17,
        c: 18,
        s: 17,
        f: 17,
      }[ch] || 20);
  }
  if (j < 3) script.push({ ch: "↵" });
});
// Sample each distinct stroke once, with all layout reads before CSS writes.
const shapes = new Map();
const segments = 24;
let nextGlyph = 0;
function sample(deadline) {
  while (nextGlyph < script.length) {
    if (deadline && deadline.timeRemaining() < 2) {
      requestIdleCallback(sample);
      return;
    }
    const glyph = script[nextGlyph++];
    if (!glyph.path) continue;
    if (!shapes.has(glyph.ch)) {
      const len = glyph.path.getTotalLength();
      const curve = Array.from({ length: segments + 1 }, (_, i) =>
        glyph.path.getPointAtLength((len * i) / segments),
      );
      shapes.set(glyph.ch, { len, curve });
    }
    Object.assign(glyph, shapes.get(glyph.ch));
  }
}
if (window.requestIdleCallback) requestIdleCallback(sample);
let initialized = false;
const pen = get(".stylo"),
  pocket = get(".pocket");
const letters = new Map(
  [...keys.querySelectorAll("b")].map((k) => [k.dataset.k, k]),
);
let pressed,
  previous = script.length;
export function write(real) {
  if (!initialized) {
    sample();
    for (const g of script)
      if (g.path) g.path.style.strokeDasharray = g.len + " " + g.len;
    initialized = true;
  }
  const speed = (real - 25.15) / 0.156;
  const pos = Math.floor(speed),
    frac = speed - pos;
  const key = script[pos]?.ch.toUpperCase();
  const lit = frac < 0.85 ? letters.get(key) : null;
  if (lit !== pressed) {
    pressed?.classList.remove("on");
    lit?.classList.add("on");
    pressed = lit;
  }
  for (
    let j = Math.max(0, Math.min(pos, previous));
    j <= Math.min(script.length - 1, Math.max(pos, previous));
    j++
  ) {
    const g = script[j];
    if (g.path)
      g.path.style.strokeDashoffset =
        g.len * (1 - Math.min(1, Math.max(0, speed - j)));
  }
  previous = pos;
  function tip(g, q) {
    const p = q * segments;
    const i = Math.min(segments - 1, Math.floor(p));
    const a = g.curve[i],
      b = g.curve[i + 1],
      f = p - i;
    return [
      g.x + (a.x + (b.x - a.x) * f) * 1.32,
      g.y + (a.y + (b.y - a.y) * f) * 1.32,
    ];
  }
  const index = Math.max(0, Math.min(script.length - 1, pos)),
    g = script[index];
  let x, y;
  if (g.path) [x, y] = tip(g, pos < 0 ? 0 : pos >= script.length ? 1 : frac);
  else {
    const a = tip(script[index - 1], 1),
      b = tip(script[index + 1], 0);
    x = a[0] + (b[0] - a[0]) * frac;
    y = a[1] + (b[1] - a[1]) * frac - 38 * Math.sin(Math.PI * frac);
  }
  const exit = ease((real - 34.55) / 0.62);
  pen.style.transform =
    "translate(" +
    (80 + x - 19.5 + 380 * exit) +
    "px," +
    (225 + y - 338 - 180 * exit) +
    "px) rotate(" +
    (29 + 4 * Math.sin(real * 3)) +
    "deg)";
  pen.style.opacity = ease((real - 24.7) / 0.45) * (1 - exit);
  const show = ease((real - 24.45) / 0.65) * (1 - ease((real - 34.8) / 0.77));
  keys.style.transform = "translateY(" + (1 - show) * 270 + "px)";
  keys.style.opacity = show;
  pocket.style.transform = "translateY(" + show * 93 + "px)";
}
