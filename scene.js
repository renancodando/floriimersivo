import { drift } from "./petals.js";
import { write } from "./handwriting.js";
import { drawTunnel, warmTunnel } from "./tunnel.js";
import { featured as products } from "./products.js";
const stage = document.querySelector(".stage");
const cache = new Map();
const get = (s) => {
  if (!cache.has(s)) cache.set(s, stage.querySelector(s));
  return cache.get(s);
};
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

const tags = [...stage.querySelectorAll(".tags button")];
const quotes = [...stage.querySelectorAll(".quote")];
const photos = cards.map((card) => card.querySelector("canvas"));
const wreath = Array.from({ length: 12 }, (_, i) => {
  const el = document.createElement("canvas");
  el.className = "orbit";
  el.width = 0;
  el.hidden = true;
  el.dataset.kind = i % 3 ? 1 : 2;
  stage.append(el);
  return el;
});
// Retain just two masters between wipes, not twelve full backing stores.
const stamps = new Map();
let releaseTimer;
function releaseOrbits() {
  for (const leaf of wreath) if (leaf.hidden && leaf.width) leaf.width = 0;
}
function restore(leaf) {
  if (leaf.width) return;
  const stamp = stamps.get(leaf.dataset.kind);
  leaf.width = stamp.width;
  leaf.height = stamp.height;
  leaf.getContext("2d").drawImage(stamp, 0, 0);
}
const source = document.createElement("canvas");
const panels = ["letter", "cart", "review", "phone"];
const touch = get(".touch");
const distance = get(".bubble").offsetHeight - get(".tape").offsetHeight;

export function prepare(start) {
  const remaining = new Set([1, 2, 3, 4]);
  if (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !location.hash &&
    !scrollY
  ) {
    requestAnimationFrame(warmTunnel);
  }
  function place(kind, source) {
    for (const c of document.querySelectorAll(
      'canvas[data-kind="' + kind + '"]',
    )) {
      if (c.matches(".orbit")) {
        if (!stamps.has(c.dataset.kind)) {
          const stamp = document.createElement("canvas");
          stamp.width = 280;
          stamp.height = Math.round((280 * source.height) / source.width);
          stamp
            .getContext("2d", { willReadFrequently: true })
            .drawImage(source, 0, 0, 280, stamp.height);
          stamps.set(c.dataset.kind, stamp);
        }
        continue;
      }
      const size = c.matches(".cart canvas,#choices canvas")
        ? 210
        : source.width;
      c.width = size;
      c.height = Math.round((size * source.height) / source.width);
      c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
    }
    if (remaining.delete(kind) && remaining.size === 0)
      requestAnimationFrame(start);
  }
  async function fallback() {
    const { grow } = await import("./botany.js");
    await grow(place, false);
  }
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
    return fallback();
  try {
    const worker = new Worker(new URL("./nursery.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data: { kind, data, fallback: unsupported } }) => {
      if (unsupported) return fallback();
      source.width = data.width;
      source.height = data.height;
      source
        .getContext("2d", { willReadFrequently: true })
        .putImageData(data, 0, 0);
      place(kind, source);
      source.width = 0;
    };
    worker.onerror = () => {
      worker.terminate();
      fallback();
    };
  } catch {
    fallback();
  }
}
const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
let previousPanel, lastPage;
function visible(selector, show) {
  const el = get(selector);
  if (el.hidden === show) el.hidden = !show;
  return show;
}
function label(selector, value) {
  const node = get(selector);
  if (node.textContent !== String(value)) node.textContent = value;
}

export function paint(real, skipDust = false) {
  drawTunnel(real);

  const panelName =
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
  if (panelName !== previousPanel) {
    previousPanel = stage.dataset.panel = panelName;
    for (const p of panels) get("." + p).tabIndex = panelName === p ? 0 : -1;
  }
  // The handwriting scene adds eight seconds to the original timeline.
  const t =
    real < 25 ? real : real < 36 ? 25 + ((real - 25) * 3) / 11 : real - 8;
  const e = (a, b) => ease((t - a) / (b - a));
  function move(el, x, y, s, r, alpha) {
    if (alpha === 0) {
      if (el.style.opacity !== "0") el.style.opacity = 0;
      return;
    }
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
  if (visible(".about", t > 3.3 && t < 10.5)) {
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
  }
  move(
    get(".garden"),
    -35 + 65 * Math.sin(t * 0.28),
    10,
    1.26 + 0.25 * zoom - 0.18 * out,
    0,
    0.7,
  );
  if (visible(".ring", t < 3.6))
    move(
      get(".ring"),
      0,
      0,
      0.78 + 0.22 * e(0, 2) + zoom * 2,
      0,
      1 - e(2, 3.6),
    );
  if (visible(".rose", t < 4.42))
    move(
      get(".rose"),
      0,
      18 * Math.sin(t * 1.5),
      1.36 - 0.42 * e(-0.5, 2) + zoom ** 2 * 4,
      -14 + 6 * t,
      1 - e(3.18, 4.42),
    );
  if (visible(".hero", t < 3.35))
    move(
      get(".hero"),
      0,
      65 * (1 - e(0, 1)) - 340 * zoom,
      1,
      0,
      1 - e(2.2, 3.35),
    );
  const page = e(13.95, 15.6) + e(18.15, 19.8);
  const inCatalog = t > 9.65 && t < 25.3;
  visible("#slides", inCatalog);
  if (visible(".catalog", inCatalog)) {
    move(
      get(".catalog"),
      0,
      80 * (1 - e(9.55, 11.1)) - 100 * out,
      1,
      0,
      e(9.65, 11.05) * (1 - out),
    );
    for (const node of [get(".catalog"), get("#slides")]) {
      const inert = t < 10.5 || t > 22.6;
      if (node.inert !== inert) node.inert = inert;
    }

    const changed = lastPage !== page;
    lastPage = page;
    cards.forEach((c, i) => {
      const d = i - page;
      const activeIndex = Math.abs(d) <= 0.5 ? 0 : -1;
      if (c.tabIndex !== activeIndex) c.tabIndex = activeIndex;
      const active = Math.max(0, 1 - Math.abs(d));
      if (changed) {
        const tag = tags[i];
        tag.style.color = "rgba(255,209,182," + (0.48 + 0.52 * active) + ")";
        tag.style.borderBottomColor = "rgba(255,196,170," + active + ")";
      }
      move(
        quotes[i],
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
      photos[i].style.transform =
        "scale(" + (1.045 + 0.04 * Math.sin(t * 1.25)) + ")";
    });
  }
  get(".bar").style.transform = "scaleX(" + t / 68 + ")";
  const lift = e(22, 23.7),
    drop = e(23.7, 25.1),
    send = e(30, 31.9),
    finish = e(39.5, 41.1);
  if (visible(".flight", t > 22 && t < 25.1))
    move(
      get(".flight"),
      135 * drop,
      -90 * lift - 300 * drop,
      0.9 + 0.6 * lift - 0.99 * drop,
      -12 * lift + 29 * drop,
      e(22, 22.8) * (1 - drop),
    );
  if (visible(".letter", t > 23.45 && t < 31.9)) {
    write(real);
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
  }
  if (visible(".cart", t > 30.5 && t < 41.1)) {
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
    label("#qty", count);
    for (const sel of ["#line", "#sub", "#total"]) label(sel, money(sub));
    label("#cep", "29295-000".slice(0, Math.floor(9 * e(34.55, 35.8))));
    label("#place", freight ? "Piúma · 16 dez. · manhã" : "Informe o CEP");
    label("#shipping", freight ? "A confirmar" : "A calcular");
    label("#discount", t >= 37 ? "Pix" : "Escolher");
    label(".pay", t < 37 ? "Escolher pagamento" : "Continuar com Pix");
  }
  const tap = t < 35 ? 33.8 : t < 38 ? 37 : t < 42 ? 39.5 : 44.1;
  if (Math.abs(t - tap) < 0.38) {
    const target =
      t < 35 ? get("#qty") : t < 42 ? get(".pay") : get(".review .pay");
    if (touch.parentNode !== target) target.append(touch);
    const pulse = e(tap - 0.28, tap + 0.35);
    move(touch, t < 35 ? 65 : 0, 0, 0.34 + pulse, 0, Math.sin(pulse * Math.PI));
  } else touch.style.opacity = "0";
  const review = e(39.7, 41.2),
    phone = e(44.1, 46.5),
    close = e(63.6, 65.6);
  if (visible(".review", t > 39.7 && t < 46.5)) {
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
  }
  if (visible(".phone", t > 44.1 && t < 65.6)) {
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

    bubble.style.transform =
      "translateY(" +
      -distance *
        (0.26 * e(48, 50.8) + 0.36 * e(52.5, 56) + 0.38 * e(57.4, 60.9)) +
      "px)";
  }
  visible(".end", t > 63.6);
  if (visible(".confirm", t > 63.6)) {
    move(get(".confirm"), 0, 120 * (1 - close), 1, 0, close);
    move(
      get(".end"),
      0,
      70 * (1 - close),
      0.38 + 0.53 * close + 0.035 * Math.sin(t * 2),
      18 * (1 - close),
      close,
    );
  }
  const moments = [0.65, 3.67, 10, 14.7, 19, 23.65, 30.75, 40.25, 45.15, 64.45];
  const nearest = moments.reduce((a, b) =>
    Math.abs(t - a) < Math.abs(t - b) ? a : b,
  );
  const travel = (t - nearest) / 1.24;
  wreath.forEach((leaf, i) => {
    const phase = travel + (i % 3) * 0.14;
    const visibility = Math.max(0, 1 - Math.abs(phase));
    if (!visibility || real < 1.21) {
      if (!leaf.hidden) {
        leaf.hidden = true;
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(releaseOrbits, 1500);
      }
      return;
    }
    if (leaf.hidden) {
      restore(leaf);
      leaf.hidden = false;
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

  if (!skipDust)
    drift(
      t,
      send * 0.8 +
        finish * 1.1 +
        drop * 0.7 +
        zoom * 1.12 +
        out * 1.12 +
        transition * 0.95 +
        page * 0.33,
    );
}
