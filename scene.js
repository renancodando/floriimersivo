import { illustration } from "./botany.js";
import { write } from "./handwriting.js";
import { drawTunnel } from "./tunnel.js";
import { products } from "./products.js";
const stage = document.querySelector(".stage");
const get = (s) => stage.querySelector(s);
for (const product of products) {
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `<div class="photo"><canvas data-kind="${product.kind}" style="object-fit:${product.kind === 2 ? "contain" : "cover"}"></canvas></div><h3>${product.name}</h3>${product.description}<p class="price">R$ ${(product.price / 100).toLocaleString("pt-BR", { minimumFractionDigits: product.price % 100 ? 2 : 0 })}</p>`;
  const quote = document.createElement("section");
  quote.className = "quote";
  quote.textContent = product.quote;
  get("#slides").append(quote, card);
  const tag = document.createElement("button");
  tag.textContent = product.feeling;
  tag.dataset.time = product.time;
  get(".tags").append(tag);
}

const cards = [...document.querySelectorAll(".card")];
document
  .querySelectorAll("canvas[data-kind]")
  .forEach((c) => illustration(c, Number(c.dataset.kind)));

const parts = Array.from({ length: 95 }, (_, i) => {
  const el = document.createElement("div");
  if (i < 32) el.className = "petal";
  if (i < 32)
    el.style.cssText =
      "position:absolute;left:0;top:0;border-radius:95% 12% 75% 22%;background:radial-gradient(ellipse at 18% 14%,#ffe1bb,#ed7282 38%,#79112d 82%);clip-path:ellipse(42% 25% at 50% 50%)";
  else el.className = "dot";
  el.style.left = "0";
  el.style.top = "0";
  stage.append(el);
  return el;
});
const wreath = Array.from({ length: 12 }, (_, i) => {
  const leaf = document.createElement("canvas");
  leaf.width = leaf.height = 300;
  leaf.getContext("2d").drawImage(get(".rose"), 0, 0, 300, 300);
  leaf.className = "orbit";
  stage.append(leaf);
  return leaf;
});
const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
let previous = -1;
export function paint(real) {
  drawTunnel(real);

  stage.dataset.panel =
    real < 25
      ? ""
      : real < 38
        ? "letter"
        : real < 48
          ? "cart"
          : real < 53
            ? "review"
            : real < 72
              ? "phone"
              : "";
  // The handwriting scene adds eight seconds to the original timeline.
  const t =
    real < 25 ? real : real < 36 ? 25 + ((real - 25) * 3) / 11 : real - 8;
  if (real >= 23 && real <= 39) write(real);

  if (real < 1.9 || previous < 1.9)
    illustration(get(".rose"), 1, Math.min(1, 0.14 + real * 0.46));
  previous = real;
  const e = (a, b) => ease((t - a) / (b - a));
  function move(el, x, y, s, r, alpha) {
    if (alpha === 0 && el.style.opacity === "0") return;
    el.style.transform =
      "translate(" +
      x +
      "px," +
      y +
      "px) scale(" +
      s +
      ") rotate(" +
      r +
      "deg)";
    el.style.opacity = alpha;
  }
  const zoom = e(2.2, 4.9),
    out = e(22.7, 25.3);
  const transition = e(9.1, 11.2);
  move(
    get(".about"),
    0,
    250 * (1 - e(3.4, 5)) - 380 * transition,
    0.78 + 0.22 * e(3.4, 5) + transition * 0.36,
    0,
    e(3.3, 4.7) * (1 - e(9.1, 10.5)),
  );
  move(
    get(".window canvas"),
    -45 * e(3.4, 10.5),
    0,
    1.02 + 0.27 * e(3.4, 10.5),
    0,
    1,
  );
  move(
    get(".garden"),
    -35 + 65 * Math.sin(t * 0.28),
    10,
    1.26 + 0.25 * zoom - 0.18 * out,
    0,
    0.7,
  );
  move(get(".ring"), 0, 0, 0.78 + 0.22 * e(0, 2) + zoom * 2, 0, 1 - e(2, 3.6));
  move(
    get(".rose"),
    0,
    18 * Math.sin(t * 1.5),
    1.36 - 0.42 * e(-0.5, 2) + zoom ** 2 * 4,
    -14 + 6 * t,
    1 - e(3.18, 4.42),
  );
  move(
    get(".hero"),
    0,
    65 * (1 - e(0, 1)) - 340 * zoom,
    1,
    0,
    1 - e(2.2, 3.35),
  );
  move(
    get(".catalog"),
    0,
    80 * (1 - e(9.55, 11.1)) - 100 * out,
    1,
    0,
    e(9.65, 11.05) * (1 - out),
  );
  get(".catalog").inert = t < 10.5 || t > 22.6;
  get("#slides").inert = t < 10.5 || t > 22.6;
  const page = e(13.95, 15.6) + e(18.15, 19.8);
  cards.forEach((c, i) => {
    const d = i - page;
    c.tabIndex = Math.abs(d) <= 0.5 ? 0 : -1;
    const active = Math.max(0, 1 - Math.abs(d));
    const tag = document.querySelectorAll(".tags button")[i];
    tag.style.color = "rgba(255,209,182," + (0.48 + 0.52 * active) + ")";
    tag.style.borderBottom = "2px solid rgba(255,196,170," + active + ")";
    move(
      document.querySelectorAll(".quote")[i],
      d * 170,
      0,
      1,
      0,
      e(10.7, 11.5) * active ** 4 * (1 - e(22.6, 23.5)),
    );
    c.style.transform =
      "perspective(1400px) translate3d(" +
      d * 584 +
      "px," +
      (600 * (1 - e(9.65, 11.35)) + 9 * Math.sin(t * 1.7) + out * 260) +
      "px," +
      (-Math.abs(d) * 225 + out * 350) +
      "px) rotateY(" +
      -d * 30 +
      "deg)";
    c.style.opacity = e(9.8, 11.1) * (1 - e(22.8, 24.5));
    c.querySelector("canvas").style.transform =
      "scale(" + (1.045 + 0.04 * Math.sin(t * 1.25)) + ")";
  });
  get(".bar").style.width = (612 * t) / 68 + "px";
  const lift = e(22, 23.7),
    drop = e(23.7, 25.1),
    send = e(30, 31.9),
    finish = e(39.5, 41.1);
  move(
    get(".flight"),
    135 * drop,
    -90 * lift - 300 * drop,
    0.9 + 0.6 * lift - 0.99 * drop,
    -12 * lift + 29 * drop,
    e(22, 22.8) * (1 - drop),
  );
  move(
    get(".letter"),
    0,
    320 * (1 - drop) - 400 * send,
    0.65 + 0.35 * drop - 0.76 * send,
    9 * (1 - drop) - 19 * send,
    e(23.45, 24.8) * (1 - send),
  );

  const fold = e(28.5, 29.6);
  get(".paper").style.opacity = 1 - e(29.02, 29.42);

  get(".paper").style.transform =
    "translateY(" + 160 * fold + "px) rotateX(" + -67 * fold + "deg)";
  get(".flap").style.transform =
    "rotateX(" + 178 * (1 - e(29.05, 29.94)) + "deg)";
  get(".flap").style.opacity = e(28.7, 29.1);
  move(get(".seal"), 0, 0, e(29.7, 30.12), 0, e(29.7, 30.12));
  const cart = e(30.5, 32.1);
  const panel = get(".cart");
  panel.style.transform =
    "perspective(1300px) translate3d(" +
    470 * (1 - cart) +
    "px," +
    (260 * (1 - cart) - 180 * finish) +
    "px," +
    (-700 * (1 - cart) + 620 * finish) +
    "px) rotateY(" +
    (-56 * (1 - cart) + 64 * finish) +
    "deg)";
  panel.style.opacity = cart * (1 - finish);
  const count = t < 33.8 ? 1 : 2,
    sub = count * products[2].price,
    freight = t >= 36;
  const money = (c) => "R$ " + (c / 100).toFixed(2).replace(".", ",");
  get("#qty").textContent = count;
  get("#line").textContent = get("#sub").textContent = money(sub);
  get("#cep").textContent = "29295-000".slice(
    0,
    Math.floor(9 * e(34.55, 35.8)),
  );
  get("#place").textContent = freight
    ? "Piúma · 16 dez. · manhã"
    : "Informe o CEP";
  get("#shipping").textContent = freight ? "A confirmar" : "A calcular";
  get("#discount").textContent = t >= 37 ? "Pix" : "Escolher";
  get("#total").textContent = money(sub);
  get(".pay").textContent = t < 37 ? "Escolher pagamento" : "Continuar com Pix";
  const tap = t < 35 ? 33.8 : t < 38 ? 37 : t < 42 ? 39.5 : 44.1;
  if (Math.abs(t - tap) < 0.38) {
    const target =
      t < 35 ? get("#qty") : t < 42 ? get(".pay") : get(".review .pay");
    const box = target.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    const scale = bounds.width / 720;
    const pulse = e(tap - 0.28, tap + 0.35);
    move(
      get(".touch"),
      (box.x - bounds.x + box.width / 2) / scale - 42 + (t < 35 ? 65 : 0),
      (box.y - bounds.y + box.height / 2) / scale - 42,
      0.34 + pulse,
      0,
      Math.sin(pulse * Math.PI),
    );
  } else get(".touch").style.opacity = 0;
  const review = e(39.7, 41.2),
    phone = e(44.1, 46.5),
    close = e(63.6, 65.6);
  const summary = get(".review");
  summary.style.transform =
    "perspective(1100px) translate3d(" +
    (-420 * (1 - review) + 360 * phone) +
    "px,0," +
    (-400 * (1 - review) + 400 * phone) +
    "px) rotateY(" +
    (70 * (1 - review) - 72 * phone) +
    "deg)";
  summary.style.opacity = review * (1 - phone);
  const device = get(".phone");
  device.style.transform =
    "perspective(1300px) translate3d(0," +
    (390 * (1 - phone) - 100 * close) +
    "px," +
    (-650 * (1 - phone) + 55 * e(46, 49) + 720 * close) +
    "px) rotateY(" +
    (-72 * (1 - phone) + 80 * close) +
    "deg) rotateZ(" +
    -14 * (1 - phone) +
    "deg)";
  device.style.opacity = phone * (1 - close);
  const bubble = get(".bubble");
  if (t >= 44 && t <= 66) {
    const distance = bubble.offsetHeight - get(".tape").offsetHeight;
    bubble.style.transform =
      "translateY(" +
      -distance *
        (0.26 * e(48, 50.8) + 0.36 * e(52.5, 56) + 0.38 * e(57.4, 60.9)) +
      "px)";
  }
  move(get(".confirm"), 0, 120 * (1 - close), 1, 0, close);
  move(
    get(".end"),
    0,
    70 * (1 - close),
    0.38 + 0.53 * close + 0.035 * Math.sin(t * 2),
    18 * (1 - close),
    close,
  );
  const moments = [0.65, 3.67, 10, 14.7, 19, 23.65, 30.75, 40.25, 45.15, 64.45];
  const nearest = moments.reduce((a, b) =>
    Math.abs(t - a) < Math.abs(t - b) ? a : b,
  );
  const travel = (t - nearest) / 1.24;
  wreath.forEach((leaf, i) => {
    const phase = travel + (i % 3) * 0.14;
    const visibility = Math.max(0, 1 - Math.abs(phase));
    if (!visibility) {
      leaf.style.opacity = 0;
      return;
    }
    const angle = (i * Math.PI) / 6 + phase * 1.3 + nearest;
    const radius = 310 + phase * 290 + phase * phase * 165;
    move(
      leaf,
      radius * Math.cos(angle),
      radius * 1.49 * Math.sin(angle),
      0.3 + (phase + 1) ** 2 * 0.93,
      angle * 57 + 75,
      visibility * 0.97,
    );
  });

  parts.forEach((el, i) => {
    const petal = i < 32;
    const a = i * 2.39996 + t * (petal ? 0.34 : 0.09);
    const rush =
      send * 0.8 +
      finish * 1.1 +
      drop * 0.7 +
      zoom * 1.12 +
      out * 1.12 +
      transition * 0.95 +
      page * 0.33;
    const z = (i * 0.618 + t * 0.07 + rush) % 1;
    const radius = (petal ? 215 : 52) + z * z * 690;
    const size = petal ? 20 + z * z * 240 : 2 + 4 * z;
    const x = 360 + radius * Math.cos(a),
      y = 560 + 1.48 * radius * Math.sin(a) + 90 * Math.sin(t + i);
    el.style.width = size + "px";
    el.style.height = size + "px";
    move(
      el,
      x - size / 2,
      y - size / 2,
      1,
      t * 55 + i * 34,
      Math.sin(z * Math.PI) *
        (petal ? 0.92 : 0.8) *
        (y > 140 && y < 1170 && x > 40 && x < 680 ? 0.12 : 1),
    );
  });
}
