import { paintRose, texture, randomSource, ramp } from "./rose.js";

function canvas(w, h = w) {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h);
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}

// Use the same folded bloom throughout the arrangements, changing only
// the palette, scale and orientation, like varieties in a cut-flower bed.
function cultivars(master) {
  const palettes = [
    "280309 74082f be124d e74472 fb829e ffe2d9",
    "431613 8e4324 cf7643 f49b6e ffd0a4 fff2d8",
    "15051e 210533 511169 803098 b870d9 f1caff",
    "672222 a44233 d4806c efb7a0 ffe1ce fff8eb",
  ];
  return palettes.map((palette) => {
    const el = canvas(192),
      c = el.getContext("2d", { willReadFrequently: true });
    c.fillStyle = ramp(c.createLinearGradient(0, 0, 192, 0), palette);
    c.fillRect(0, 0, 192, 1);
    const colors = c.getImageData(0, 0, 192, 1).data;
    c.clearRect(0, 0, 192, 1);
    c.drawImage(master, 0, 0, 192, 192);
    const pixels = c.getImageData(0, 0, 192, 192),
      a = pixels.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] < 1 || a[i + 1] > a[i]) continue;
      const k =
        Math.min(
          191,
          Math.max(0, Math.floor(0.31 * a[i] + 0.56 * a[i + 1] - 20)),
        ) * 4;
      a[i] = colors[k];
      a[i + 1] = colors[k + 1];
      a[i + 2] = colors[k + 2];
    }
    c.putImageData(pixels, 0, 0);
    return el;
  });
}
function bouquet(kind, roses) {
  const hand = kind === 2,
    vase = kind === 4;
  const surface = hand ? canvas(570, 690) : canvas(900, 450);
  const c = surface.getContext("2d", { willReadFrequently: true });
  const random = randomSource(410 + kind),
    tau = 2 * Math.PI;
  function stroke(d, color, width = 1) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(new Path2D(d));
  }
  function fill(d, color) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function gradient(x, y, u, v, stops) {
    return ramp(c.createLinearGradient(x, y, u, v), stops);
  }
  function radial(x, y, r, stops) {
    return ramp(c.createRadialGradient(x, y, 0, x, y, r), stops);
  }
  function transform(x, y, a, s, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    draw();
    c.restore();
  }
  function leaf(x, y, a, s, round = false) {
    transform(x, y, a, s, () => {
      const d = round
        ? "M0 2 C-45 -14 -17 -70 6 -54 Q39 -46 0 2"
        : "M0 0 Q-26 -39 5 -79 Q23 -24 0 0";
      fill(
        d,
        gradient(
          -17,
          0,
          18,
          -25,
          round ? "28301a 687051 979b73 49502c" : "26270e 536218 121602 72752b",
        ),
      );
      stroke("M0 0 Q-5 -22 4 -54", "#acb37299", 1.1);
    });
  }
  function rose(x, y, r, index, angle) {
    transform(x, y, angle, 1, () => {
      c.fillStyle = radial(0, 12, r * 1.25, "140505ff 1f0405eb 14020300");
      c.fillRect(-r * 1.27, -r * 1.27, 2.54 * r, 2.68 * r);
      c.drawImage(roses[index], -r, -r, 2 * r, 2 * r);
    });
  }
  function florets(x, y, n, r, purple) {
    for (let i = 0; i < n; i++) {
      const t = tau * random(),
        d = r * Math.sqrt(random()),
        X = x + d * Math.sin(t),
        Y = y + d * Math.cos(t);
      stroke(
        "M" +
          x +
          " " +
          (y + 32) +
          " Q" +
          (X + 3) +
          " " +
          (Y + 12) +
          " " +
          X +
          " " +
          Y,
        "#61602b",
        0.9,
      );
      transform(X, Y, t, 0.25 + random() * 0.78, () => {
        const color = purple
          ? i % 2
            ? "3e0b43 882e87 dd86cc"
            : "491f71 9262ac d4b9eb"
          : i % 2
            ? "8f632b e4c5a6 fffcf2"
            : "746246 d5c596 fff7df";
        c.fillStyle = radial(1, 2, 7, color);
        c.beginPath();
        for (let j = 0; j < 6; j++) {
          c.rotate(tau / 6);
          c.moveTo(0, 0);
          c.ellipse(0, -4, 2.4, 4, 0, 0, tau);
        }
        c.fill();
        c.beginPath();
        c.arc(0, 0, 1.6, 0, tau);
        c.fillStyle = "#d9aa55";
        c.fill();
      });
    }
  }
  function dahlia(x, y, size) {
    transform(x, y, 0, size, () => {
      const path = new Path2D("M0 0 Q-17 -18 -4 -36 Q8 -21 0 0");
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 18 - j; i++) {
          c.rotate(tau / (18 - j) + 0.02);
          c.save();
          c.translate(0, -39 + 6 * j);
          c.rotate((random() - 0.5) * 0.52);
          c.scale(1 - j * 0.09, 1 - j * 0.09);
          c.fillStyle = gradient(
            -9,
            -20,
            3,
            -19,
            i % 3
              ? "490020 230515 760822 ac1940"
              : "5b0020 420012 970827 e64e76",
          );
          c.fill(path);
          c.restore();
        }
      }
    });
  }
  if (!hand) {
    c.fillStyle = radial(596, 142, 508, "531038 3e072e 340622 23031c");
    c.fillRect(0, 0, 900, 450);
    c.fillStyle = gradient(0, 412, 0, 450, "23051a00 81274a4a 17071dba");
    c.fillRect(0, 402, 900, 48);
  }
  const X = hand ? 245 : 682,
    Y = hand ? 209 : vase ? 173 : 185;
  if (kind === 3) {
    fill(
      "M471 121 L697 169 L845 6 L875 77 L907 34 L903 262 L721 415 L577 366Z",
      gradient(519, 188, 887, 77, "754128 d59962 9c6a3f 512b1b e5b57d"),
    );
  }
  if (vase) {
    const jar =
      "M636 255 Q651 288 630 309 Q595 366 644 430 Q684 437 725 430 Q766 367 732 308 Q711 284 732 255Z";
    fill(
      jar,
      gradient(
        617,
        0,
        748,
        0,
        "5a476384 cab3bf85 381d33ba 674a41d5 381c31d6 988c93bd 665057",
      ),
    );
    c.save();
    c.clip(new Path2D(jar));
    c.fillStyle = gradient(
      610,
      0,
      745,
      0,
      "927e6999 34331aaa 77603677 31321199 918980bb",
    );
    c.fillRect(600, 352, 162, 82);
    c.fillStyle = "#1a151488";
    c.fillRect(635, 260, 95, 20);
    c.restore();
  }
  for (let i = 0; i < 47; i++) {
    const a = i * 2.4,
      x = X + Math.sin(a) * (94 + random() * 83),
      y = Y + Math.cos(a) * (48 + random() * 42);
    const bx = X + (random() - 0.5) * (hand ? 118 : 89) - (hand ? 36 : 0),
      by = hand ? 482 + random() * 58 : 426;
    stroke(
      "M" +
        bx +
        " " +
        by +
        " L" +
        (X + random() * 28 - 14) +
        " " +
        (Y + 127) +
        " L" +
        x +
        " " +
        y,
      gradient(bx, by, x, y, "b1a535 2c3107 78813b 161c04 899545"),
      2 + random() * 4,
    );
    leaf(
      x,
      y,
      a + 1.15 + random() * 1.7,
      0.53 + random() * 0.8,
      hand || kind === 3,
    );
  }
  if (vase) {
    stroke(
      "M641 431 Q599 355 634 310 Q650 281 636 255 L732 255 Q719 282 732 308 Q767 375 726 430 Q682 436 641 431",
      "#ffefec88",
      2,
    );
    stroke("M617 352 L749 352 M634 421 Q680 429 733 421", "#e8f7ff99", 2);
    stroke(
      "M628 374 Q617 346 642 306 M722 301 Q737 321 738 339 M733 403 L741 376",
      "#fffbffd0",
      6,
    );
    for (let i = 0; i < 12; i++) {
      const x = 541 + i * 25,
        y = 20 + random() * 70;
      stroke("M680 215 L" + x + " " + y, "#7d801e", 2);
      leaf(x, y + 12, (x - 683) / 242, 0.37);
      rose(x, y, 9 + random() * 11, i % 3 ? 2 : 3, random() * 2);
    }
    for (const [x, y] of [
      [577, 123],
      [609, 92],
      [552, 185],
      [739, 201],
      [791, 202],
      [584, 222],
      [817, 156],
      [683, 128],
    ])
      florets(x, y, 45, 38, true);
    rose(598, 147, 44, 2, -0.2);
    rose(745, 142, 49, 2, 0.5);
    rose(690, 226, 43, 1, -0.2);
    rose(661, 141, 53, 1, -0.5);
    for (const [x, y] of [
      [614, 176],
      [618, 233],
      [723, 79],
      [785, 203],
      [758, 228],
    ])
      florets(x, y, 21, 26, true);
  } else if (hand) {
    for (const [x, y] of [
      [116, 172],
      [310, 150],
      [374, 203],
      [102, 234],
      [241, 172],
      [270, 66],
      [224, 282],
    ])
      florets(x, y, 25, 46, false);
    rose(306, 122, 62, 3, 0.33);
    rose(118, 187, 34, 1, -0.26);
    rose(395, 153, 40, 1, 0.54);
    dahlia(193, 141, 0.98);
    dahlia(355, 249, 1.1);
    rose(278, 304, 44, 1, 0.17);
    rose(230, 225, 69, 3, -0.62);
    for (const [x, y] of [
      [236, 151],
      [141, 231],
      [175, 274],
      [329, 172],
      [110, 252],
    ])
      florets(x, y, 18, 32, false);
    const silk = "7e423b d99783 f6d1bd f6ddcf c8887b";
    fill(
      "M257 355 C373 441 300 471 526 541 Q487 595 422 567 C315 536 334 442 255 388Z",
      gradient(360, 565, 475, 427, silk),
    );
    fill(
      "M249 349 Q196 385 292 508 C318 557 296 640 375 674 L436 625 Q369 596 351 504 Q335 393 249 349",
      gradient(273, 543, 373, 501, silk),
    );
    fill(
      "M232 360 Q290 472 364 519 Q423 569 423 645 L473 626 Q461 557 397 534 Q341 465 260 349",
      gradient(368, 566, 421, 515, silk),
    );
    fill(
      "M210 331 Q239 346 270 329 L272 369 Q246 361 213 383Z",
      gradient(210, 331, 270, 368, "5a3022 d79f86 8e6157 d8aa9f 633936"),
    );
    for (let i = 0; i < 6; i++)
      stroke(
        "M215 " + (343 + 5 * i) + " L265 " + (324 + random() * 40),
        "#7437338f",
        1.4,
      );
  } else {
    for (const [x, y, r] of [
      [643, 96, 41],
      [749, 112, 53],
      [560, 147, 43],
      [819, 156, 49],
      [652, 159, 56],
      [602, 231, 56],
      [720, 223, 54],
      [782, 246, 42],
    ])
      rose(x, y, r, 0, random() * 1.6 - 0.8);
    for (const [x, y] of [
      [609, 195],
      [722, 174],
      [538, 210],
      [675, 287],
      [757, 270],
      [728, 69],
    ])
      florets(x, y, 18, 28, false);
    fill(
      "M468 128 Q511 269 674 347 L698 425 L579 359Z",
      gradient(515, 300, 580, 249, "a56f49 dbb07b 633718 311c0c"),
    );
    fill(
      "M903 182 Q808 296 644 368 L701 471 L805 458 L719 407 Q888 322 903 182",
      gradient(802, 271, 872, 356, "a67a4f e1ac76 513218 9a6243 c69469"),
    );
    for (let i = 0; i < 6; i++)
      stroke(
        "M676 " +
          (398 + i * 3) +
          " C554 337 609 465 685 407 C821 339 790 450 682 409 L609 466 M689 408 L740 468",
        i % 2 ? "#d3a373" : "#90592b",
        2,
      );
  }
  const sample = c.getImageData(0, 0, surface.width, surface.height);
  const a = sample.data;
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const n = (random() - 0.5) * (a[i + 1] < 23 ? 6 : 28);
    a[i] += n;
    a[i + 1] += n;
    a[i + 2] += n;
  }
  c.putImageData(sample, 0, 0);
  return surface;
}

export async function grow(publish, background = true) {
  const master = canvas(800);
  const ctx = master.getContext("2d", { willReadFrequently: true });
  paintRose(ctx);
  if (background) texture(ctx);
  const colors = cultivars(master);
  publish(1, master);
  for (const kind of [4, 2, 3]) {
    if (!background) await new Promise((done) => setTimeout(done, 32));
    publish(kind, bouquet(kind, colors));
  }
}
