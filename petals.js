// Eight angles of a falling petal and a fleck of pollen. Paint the tiny
// surfaces once and composite all drifting elements in one layer.
function sprite(i) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 112;
  const c = canvas.getContext("2d");
  if (i === 8) {
    const glow = c.createRadialGradient(56, 56, 0, 56, 56, 56);
    glow.addColorStop(0, "#fff9c7");
    glow.addColorStop(0.2, "#ffeaba");
    glow.addColorStop(0.28, "#fec67080");
    glow.addColorStop(1, "#ffc26c00");
    c.fillStyle = glow;
    c.fillRect(0, 0, 112, 112);
    return canvas;
  }
  const colors = c.createLinearGradient(29, 95, 81, 10);
  colors.addColorStop(0, "#e66a76");
  colors.addColorStop(0.44, i < 3 ? "#ff9092" : "#f18386");
  colors.addColorStop(1, i < 2 ? "#d95865" : "#921f2b");
  c.translate(56, 56);
  c.rotate(0.033 * i * i);
  c.scale([1, 0.92, 0.72, 0.47, 0.32, 0.26, 0.25, 0.2][i], 1);
  c.translate(-56, -56);
  const path = new Path2D(
    "M77 92 Q65 84 69 94 C-5 83 14 24 50 21 C97 5 91 59 77 92",
  );
  c.fillStyle = colors;
  c.fill(path);
  if (i > 1) {
    c.clip(path);
    c.fillStyle = "#881a286f";
    c.fill(new Path2D("M-4 97 Q28 76 50 21 L7 4Z"));
  }
  return canvas;
}
const art = Array.from({ length: 9 }, (_, i) => sprite(i));
const layer = document.createElement("canvas");
layer.className = "particle";
document.querySelector(".stage").append(layer);
const ctx = layer.getContext("2d");
let halfWidth, halfHeight, lastTime, lastRush;
function resize() {
  const scale = Math.min(innerWidth / 720, innerHeight / 1280);
  const width = Math.min(2200, innerWidth / scale);
  const height = Math.min(2200, innerHeight / scale);
  halfWidth = width / 2 + 3;
  halfHeight = height / 2 + 3;
  const res = Math.min(0.83, Math.sqrt(390000 / (width * height)));
  layer.style.width = width + "px";
  layer.style.height = height + "px";
  layer.style.left = (720 - width) / 2 + "px";
  layer.style.top = (1280 - height) / 2 + "px";
  layer.width = Math.round(width * res);
  layer.height = Math.round(height * res);
  ctx.setTransform(
    res,
    0,
    0,
    res,
    ((width - 720) * res) / 2,
    ((height - 1280) * res) / 2,
  );
}
resize();
let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resize();
    if (lastTime !== undefined) drift(lastTime, lastRush);
  }, 120);
});
export function drift(t, rush) {
  lastTime = t;
  lastRush = rush;
  ctx.clearRect(-1100, -1100, 3300, 3500);
  for (let i = 0; i < 95; i++) {
    const petal = i < 32;
    const a = i * 2.39996 + t * (petal ? 0.34 : 0.09);
    const z = (i * 0.618 + t * 0.07 + rush) % 1;
    const radius = (petal ? 215 : 52) + z * z * 690;
    const size = petal ? 20 + z * z * 240 : 4 * (2 + 4 * z);
    const x = 360 + radius * Math.cos(a);
    const y = 560 + 1.48 * radius * Math.sin(a) + 90 * Math.sin(t + i);
    if (
      Math.abs(x - 360) > halfWidth + size * 0.71 ||
      Math.abs(y - 640) > halfHeight + size * 0.71
    )
      continue;
    ctx.save();
    ctx.globalAlpha =
      Math.sin(z * Math.PI) *
      (petal ? 0.92 : 0.8) *
      (y > 140 && y < 1170 && x > 40 && x < 680 ? 0.12 : 1);
    ctx.translate(x, y);
    if (petal) ctx.rotate(((t * 55 + i * 34) * Math.PI) / 180);
    ctx.drawImage(art[petal ? i % 8 : 8], -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}
