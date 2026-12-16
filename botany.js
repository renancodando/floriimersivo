export function illustration(canvas, kind, bloom = 1) {
  const size = kind === 0 ? 900 : kind === 1 ? 760 : 570;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.scale(size / 600, size / 600);
  ctx.translate(300, 300);
  const tau = 2 * Math.PI;
  function path(d, fill, edge, width = 1) {
    const shape = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }
  function gradient(x, y, u, v, colors) {
    const g = ctx.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  }
  function leaf(x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    path(
      "M0 0 Q-60 -42 12 -119 Q57 -47 0 0",
      gradient(-40, -20, 35, -60, ["#0c2d22", "#4e8261", "#214836"]),
      "#a8b78799",
    );
    path("M0 0 Q-3 -57 12 -119", null, "#ecda9e88");
    for (let i = 1; i < 7; i++)
      path(
        "M 2 " +
          -14 * i +
          " q -14 -7 -20 -22 M 2 " +
          -14 * i +
          " q 13 -4 23 -21",
        null,
        "#d8e5a336",
        0.8,
      );
    ctx.restore();
  }
  function flower(x, y, r, hue, twist, open = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(twist);
    ctx.scale(r / 100, r / 100);
    for (let ring = 0; ring < 6; ring++) {
      const count = 10 - ring,
        length = (99 - ring * 15) * (0.55 + 0.45 * open),
        w = length * (0.49 + ring * 0.055);
      ctx.save();
      ctx.rotate(ring * 0.7 + open * 0.52);
      for (let j = 0; j < count; j++) {
        ctx.rotate(tau / count);
        const shade = 6 * Math.sin(2 * j + ring);
        const color = (s, l) =>
          "hsl(" + hue + " " + s + "% " + (l + shade) + "%)";
        const fill = gradient(0, 0, 0, -length, [
          color(75, 12),
          color(73, 31),
          color(75, 49),
          color(88, 73),
          color(94, 86),
        ]);
        ctx.save();
        ctx.scale(w / 50, length / 100);
        path(
          "M0 0 C-5 -20 -62 -46 -44 -84 Q-38 -104 -10 -96 Q33 -117 47 -80 C58 -43 18 -26 0 0",
          fill,
          color(77, 73),
          0.68,
        );
        path(
          "M-43 -83 Q-34 -106 -11 -96 Q23 -106 42 -87 Q13 -96 -7 -89 Q-27 -97 -43 -83",
          "#fff6e531",
        );
        for (let v = -3; v <= 3; v++)
          path(
            "M0 -8 Q" + v * 6 + " -64 " + v * 11 + " -87",
            null,
            "#ffe3c718",
            0.55,
          );
        ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4,
        d = Math.sqrt(i) * 2;
      ctx.fillStyle = i % 2 ? "#ffdb8f" : "#db803c";
      ctx.beginPath();
      ctx.arc(d * Math.cos(a), d * Math.sin(a), 1.6, 0, tau);
      ctx.fill();
    }
    ctx.restore();
  }
  if (kind === 0) {
    const bg = ctx.createRadialGradient(350, 245, 5, 290, 300, 405);
    bg.addColorStop(0, "#61735b");
    bg.addColorStop(0.52, "#163d32");
    bg.addColorStop(1, "#051b1b");
    ctx.fillStyle = bg;
    ctx.fillRect(-300, -300, 600, 600);
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4;
      leaf(265 * Math.cos(a), 270 * Math.sin(a), a - 0.98, 1.6);
    }
    for (let i = 0; i < 240; i++) {
      ctx.beginPath();
      ctx.fillStyle = "#fff0bd25";
      ctx.arc(
        Math.sin(i * 12) * 295,
        Math.sin(i * 7) * 295,
        1 + (i % 5),
        0,
        tau,
      );
      ctx.fill();
    }
  } else if (kind === 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      leaf(157 * Math.sin(a), -157 * Math.cos(a), a + 0.2, 1.1);
    }
    flower(0, 0, 245, 350, 0.3, bloom);
  } else {
    const colors =
      kind === 2
        ? [350, 345, 356, 2]
        : kind === 3
          ? [5, 330, 17, 9]
          : [33, 270, 26, 316];
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4;
      path(
        "M0 165 Q" +
          90 * Math.sin(a) +
          " 15 " +
          168 * Math.sin(a) +
          " " +
          (-55 - 125 * Math.cos(a)),
        null,
        "#689269",
        5,
      );
      leaf(142 * Math.sin(a), -65 - 110 * Math.cos(a), a + 0.23, 1.12);
    }
    if (kind === 4)
      path(
        "M-105 30 Q-112 109 -131 212 Q-110 268 112 233 Q143 185 105 30Z",
        gradient(-120, 0, 130, 0, ["#6a8986", "#e8dcc3", "#9cb9aa", "#335551"]),
        "#ffdfb8",
        3,
      );
    else {
      path(
        "M-231 -25 L45 278 L235 -33 Z",
        gradient(-200, 30, 140, 170, ["#99734d", "#fce6c2", "#b58b64"]),
        "#ffedce",
        3,
      );
      path(
        "M-12 157 Q-146 67 -102 176 Q-78 214 0 165 Q105 211 100 139 Q76 87 -12 157 M-11 158 L-92 260 L-47 248 L4 165 L47 277 L77 248 L10 157",
        "#c46369",
        "#ffb999",
        3,
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9;
      flower(
        159 * Math.sin(a),
        -64 - 124 * Math.cos(a),
        65 + 19 * Math.sin(i + 1),
        colors[i % 4],
        a,
      );
    }
    flower(-48, -94, 99, colors[0], 1);
    flower(60, -32, 92, colors[1], 2);
    flower(-56, 26, 73, colors[2], 0);
  }
}
