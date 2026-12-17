import { products, featured } from "./products.js";

import { paint, prepare } from "./scene.js";
const $ = (selector) => document.querySelector(selector);
const money = (cents) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const cart = products.map(() => 0);
const subtotal = () =>
  products.reduce((sum, p, i) => sum + p.price * cart[i], 0);
function button(text, click) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = text;
  el.onclick = click;
  return el;
}
function update() {
  const total = cart.reduce((a, b) => a + b, 0);
  $("#count").textContent = total || "";
  $("#menu").setAttribute("aria-label", "Menu e carrinho, " + total + " itens");
  $("#basket").textContent = total ? "Carrinho · " + total : "Carrinho";
  $("#basket").setAttribute("aria-label", "Carrinho, " + total + " itens");
  $("#order").hidden = !total;
  $("#items").innerHTML = total ? "" : "Escolha um arranjo para começar.";

  products.forEach((p, i) => {
    if (!cart[i]) return;
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML = `<strong>${p.name} · ${money(p.price)}</strong>`;
    for (const step of [-1, 1]) {
      const label = step === 1 ? "Adicionar" : "Retirar";
      const control = button(step === 1 ? "+" : "−", () => {
        orderId = undefined;
        cart[i] += step;
        update();
        document.getElementById(label + i)?.focus({ preventScroll: true });
      });
      control.id = label + i;
      control.setAttribute("aria-label", label + " " + p.name);
      row.append(control);
      if (step === -1) row.append(String(cart[i]));
    }
    row.append(money(cart[i] * p.price));
    $("#items").append(row);
  });
  if (total)
    $("#items").insertAdjacentHTML(
      "beforeend",
      `<p aria-live="polite">Subtotal · ${money(subtotal())}</p>`,
    );
}
update();
const form = $("#order");
const fields = [
  ["COMPRADOR", "Nome", "WhatsApp"],
  [
    "DESTINATÁRIO",
    "Nome",
    "Telefone",
    "Ocasião",
    "Relação",
    "Surpresa",
    "Identificar remetente",
    "Contato",
  ],
  [
    "RECEBIMENTO",
    "CEP",
    "Rua",
    "Número",
    "Bairro",
    "Cidade/UF",
    "Complemento",
    "Referência",
    "Se ausente",
    "Data",
    "Período",
    "Observações",
  ],
  ["PAGAMENTO", "Forma"],
];
const options = {
  Surpresa: ["Sim", "Não"],
  "Identificar remetente": ["Sim", "Não"],
  Contato: ["Somente se necessário", "Pode ligar", "Somente mensagem"],
  "Se ausente": ["Contatar comprador", "Deixar na portaria", "Reagendar"],
  Período: ["Manhã", "Tarde"],
  Forma: ["Pix"],
};
function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
for (const [group, ...names] of fields) {
  const box = document.createElement("fieldset");
  box.innerHTML = `<legend>${group}</legend>`;
  for (const name of names) {
    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement(options[name] ? "select" : "input");
    input.name = group + "-" + name;
    input.required = !["Complemento", "Referência", "Observações"].includes(
      name,
    );
    if (options[name])
      options[name].forEach((v) => input.add(new Option(v, v)));
    else {
      input.maxLength = 90;
      input.pattern = ".*\\S.*";
      if (name === "Data") {
        input.type = "date";
        input.min = today();
      }
      if (name === "CEP") {
        input.inputMode = "numeric";
        input.pattern = "[0-9]{5}-?[0-9]{3}";
        input.placeholder = "29295-000";
      }
      if (["Telefone", "WhatsApp"].includes(name)) {
        input.type = "tel";
        input.placeholder = "DDD e número";
        input.oninput = () => input.setCustomValidity("");
        input.pattern = "(?:[^0-9]*[0-9]){10,13}[^0-9]*";
      }
    }
    if (!input.required) label.append(" (opcional)");
    label.append(input);
    box.append(label);
  }
  $("#details").append(box);
}
const message = form.elements["Cartão"];
let stop, penMotion;
message.oninput = () => {
  const pen = $("#pen");
  const start = reduced.matches ? null : pen.getBoundingClientRect();
  penMotion?.cancel();
  $("#writing").textContent = message.value;
  if (start) {
    const end = pen.getBoundingClientRect();
    const x = start.x - end.x,
      y = start.y - end.y;
    const returning = Math.abs(y) > 18;
    const frames = [{ transform: "translate(" + x + "px," + y + "px)" }];
    if (returning)
      frames.push({
        transform: "translate(" + x * 0.5 + "px," + (y * 0.5 - 15) + "px)",
      });
    frames.push({ transform: "translate(0,0)" });
    penMotion = pen.animate(frames, {
      duration: returning ? 210 : 105,
      easing: "cubic-bezier(.2,.65,.35,1)",
    });
  }
  $("#pen").classList.add("active");
  clearTimeout(stop);
  stop = setTimeout(() => $("#pen").classList.remove("active"), 320);
};
form.elements["Assinatura"].oninput = (event) =>
  ($("#sign").textContent = event.target.value);
$("#back").onclick = () => $("#preview").close();
let orderId;
form.addEventListener("input", () => {
  orderId = undefined;
});
form.onsubmit = (event) => {
  event.preventDefault();
  if (!subtotal()) return;
  orderId ??=
    "RNC" + crypto.getRandomValues(new Uint32Array(2)).join("").slice(0, 12);
  const data = new FormData(form);
  const lines = [
    `*PEDIDO DEMONSTRATIVO RNCWEB — ${orderId}*`,
    new Date().toLocaleString("pt-BR"),
    "",
    "Olá, RNCWEB! Quero solicitar um pedido demonstrativo.",
  ];
  products.forEach((p, i) => {
    if (cart[i])
      lines.push(`• ${cart[i]}x ${p.name} — ${money(cart[i] * p.price)}`);
  });
  lines.push("Subtotal: " + money(subtotal()));
  for (const [group, ...names] of fields) {
    lines.push("", `*${group}*`);
    if (group === "RECEBIMENTO") lines.push("Entrega");
    if (group === "PAGAMENTO") lines.push("Total final a confirmar");
    for (const name of names)
      lines.push(name + ": " + (data.get(group + "-" + name).trim() || "—"));
    if (group === "RECEBIMENTO") {
      lines.push(
        "Cartão: " + (message.value.trim() || "—"),
        "Assinatura: " + (data.get("Assinatura").trim() || "—"),
      );
    }
  }
  const proof = $("#proof").files[0];
  lines.push(
    "Beneficiário: Renan Pereira Fabres — Piúma/ES",
    proof
      ? "Comprovante selecionado: " +
          proof.name +
          " · sujeito à conferência na conversa."
      : "Comprovante não selecionado.",
    "Aguardar confirmação do total antes de pagar.",
    "Status: sem confirmação bancária.",
    "",
    "Demonstração • Desenvolvido por RNCWEB",
  );
  const text = lines.join("\n");
  $("pre").textContent = text;
  $("#send").href = "https://wa.me/?text=" + encodeURIComponent(text);
  $("#preview").showModal();
};

const shop = $("#shop");
const menu = $("#navigation");
const stage = $(".stage");
const experience = $("#experience");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const intro = 2.15,
  duration = 76;
let seconds = intro,
  target = intro,
  maxScroll = 1;
let frame = 0,
  last = 0,
  opening = false,
  ready = false;
let velocity = 0,
  settleTimer,
  fingerDown = false;
const transitions = [
  [2.65, 4.91, intro, 5.15],
  [9, 11.15, 8.68, 11.65],
  [13.62, 15.72, 13.1, 16.05],
  [17.95, 20, 17.4, 20.4],
  [22.1, 25.1, 21.5, 25.35],
  [38.3, 40.15, 37.96, 40.62],
  [47.4, 49.4, 46.9, 49.9],
  [52, 54.55, 51.65, 54.96],
  [71.1, 74.05, 70.8, 74.3],
];
// If a gesture ends inside a flower wipe, finish that transition once.
// Never take control while a finger is touching the screen.
function settle(direction) {
  if (
    !ready ||
    fingerDown ||
    opening ||
    shop.open ||
    menu.open ||
    collection.open ||
    document.hidden
  )
    return;
  const interval = transitions.find(([lo, hi]) => target >= lo && target <= hi);
  if (interval) go(interval[direction > 0 ? 3 : 2]);
}
window.addEventListener(
  "touchstart",
  () => {
    fingerDown = true;
  },
  { passive: true },
);
for (const name of ["touchend", "touchcancel"])
  window.addEventListener(
    name,
    (event) => {
      fingerDown = event.touches.length > 0;
      if (!fingerDown) armSettle();
    },
    { passive: true },
  );
let direction = 1;
function armSettle() {
  clearTimeout(settleTimer);
  if (!fingerDown) settleTimer = setTimeout(() => settle(direction), 250);
}

function resize() {
  const width = innerWidth,
    height = innerHeight;
  maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
  const scale = Math.min(width / 720, height / 1280);
  stage.style.setProperty("--scale", scale);
  stage.style.setProperty("--wide", width / scale + "px");
  stage.style.setProperty("--high", height / scale + "px");
}
function scrollTime() {
  return (
    intro + (duration - intro) * Math.min(1, Math.max(0, scrollY / maxScroll))
  );
}
// The native scroll position is the source of truth. No repeated scrollTo,
// including while the mobile browser changes the height of its toolbars.
let idleTimer,
  dustFrame = -Infinity;
const mobile = matchMedia("(pointer: coarse)");
function rest() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => stage.classList.add("quiet"), 6500);
}
function schedule() {
  if (
    ready &&
    !frame &&
    !document.hidden &&
    !shop.open &&
    !menu.open &&
    !collection.open
  )
    frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = 0;
  if (document.hidden || shop.open || menu.open || collection.open) {
    last = 0;
    return;
  }
  // A 120 Hz panel need not run the full scene twice per film frame.
  if (mobile.matches && last && now - last < 15) {
    schedule();
    return;
  }
  const dt = last ? Math.max(0, Math.min(0.025, (now - last) / 1000)) : 1 / 60;
  last = now;
  if (reduced.matches) seconds = target;
  else if (opening) seconds = Math.min(intro, seconds + dt);
  else {
    // Critically damped motion. Preserve velocity across scroll events and
    // limit catch-up after a missed frame without rounding the timeline.
    const delta = target - seconds;
    const omega = fingerDown ? 38 : 23;
    const decay = Math.exp(-omega * dt);
    const slope = velocity - omega * delta;
    const advance = delta + (slope * dt - delta) * decay;
    const limit = dt * Math.min(50, 10 + Math.abs(delta) * 2);
    const step = Math.max(-limit, Math.min(limit, advance));
    velocity =
      step === advance ? (velocity - omega * slope * dt) * decay : step / dt;
    seconds += step;
    if (
      Math.sign(target - seconds) !== Math.sign(delta) ||
      (Math.abs(target - seconds) < 0.002 && Math.abs(velocity) < 0.08)
    )
      seconds = target;
  }
  const atRest = seconds === target;
  stage.classList.toggle("resting", atRest && seconds === intro);
  // The translucent dust layer is independent of the foreground. Always
  // paint its exact final position and keep the foreground at display speed.
  const skipDust = mobile.matches && !atRest && now - dustFrame < 31;
  if (!skipDust) dustFrame = now;
  paint(seconds, skipDust);
  if (atRest) {
    rest();
    opening = false;
    velocity = 0;
    last = 0;
  } else schedule();
}
function followScroll() {
  const next = scrollTime();
  if (Math.abs(next - target) < 0.0001) return;

  clearTimeout(idleTimer);
  stage.classList.remove("quiet");
  direction = next > target ? 1 : -1;
  armSettle();
  opening = false;
  target = next;
  schedule();
}
function go(time, instant = false) {
  clearTimeout(settleTimer);
  menu.close();
  opening = false;

  const jump = instant || reduced.matches;
  window.scrollTo({
    top: (maxScroll * (time - intro)) / (duration - intro),
    behavior: jump ? "instant" : "smooth",
  });
  if (jump) {
    target = seconds = scrollTime();
    velocity = 0;
    schedule();
  } else {
    followScroll();
    schedule();
  }
}
function openCart() {
  menu.close();
  shop.showModal();
  shop.scrollTop = 0;
}
function add(i) {
  orderId = undefined;
  cart[i]++;
  update();
}
featured.forEach((p, i) => {
  const choice = button("", () => add(i));
  const art = document.createElement("canvas");
  art.dataset.kind = p.kind;
  const price = document.createElement("span");
  price.textContent = "+ " + money(p.price);
  choice.append(art, p.name, price);
  choice.setAttribute("aria-label", "Adicionar ao carrinho · " + p.name);
  $("#choices").append(choice);
});
function selected() {
  return seconds < 14.78 ? 0 : seconds < 18.98 ? 1 : 2;
}
document.querySelectorAll(".card").forEach((card, i) => {
  card.setAttribute("role", "button");
  card.tabIndex = 0;
  card.onkeydown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      card.click();
    }
  };
  card.onclick = () => {
    if (selected() !== i) go(products[i].time);
    else {
      add(i);
      openCart();
    }
  };
});
document.querySelectorAll("[data-time]").forEach((el) => {
  el.onclick = () => go(Number(el.dataset.time));
});
const collection = $("#collection");
let currentGroup = 0;
// Each collection contains one of each shape. Move the same four canvases
// between rows instead of reading the large stage surfaces on every tap.
const thumbnails = new Map();
function showCollection(group) {
  const changing = collection.open && group !== currentGroup;
  const direction = group > currentGroup ? 1 : -1;
  if (collection.open && !changing) return;
  currentGroup = group;
  const title = featured[group].feeling;
  $("#collectionTitle").textContent = title;
  $("#flowers").replaceChildren();
  [...$("#feelings").children].forEach((item, i) =>
    item.setAttribute("aria-pressed", i === group),
  );
  products.forEach((p, i) => {
    if (p.feeling !== title) return;
    const row = document.createElement("article");
    let canvas = thumbnails.get(p.kind);
    if (!canvas) {
      canvas = document.createElement("canvas");
      const original = stage.querySelector(
        'canvas[data-kind="' + p.kind + '"]',
      );
      canvas.width = 360;
      canvas.height = (360 * original.height) / original.width;
      canvas
        .getContext("2d")
        .drawImage(original, 0, 0, canvas.width, canvas.height);
      if (p.kind >= 3) canvas.style.objectFit = "cover";
      thumbnails.set(p.kind, canvas);
    }
    canvas.style.filter = "hue-rotate(" + (p.hue || 0) + "deg)";
    const info = document.createElement("div");
    info.innerHTML =
      "<h3>" +
      p.name +
      "</h3><p>" +
      p.description +
      "</p><strong>" +
      money(p.price) +
      "</strong>";
    const choose = button("+ Adicionar", () => {
      add(i);
      refreshCollection();
      if (!reduced.matches)
        choose.animate([{ scale: "1" }, { scale: ".96" }, { scale: "1" }], {
          duration: 190,
        });
    });
    choose.setAttribute("aria-label", "Adicionar " + p.name);
    choose.dataset.product = i;
    row.append(canvas, info, choose);
    $("#flowers").append(row);
  });
  refreshCollection();
  if (!collection.open) collection.showModal();
  if (changing && !reduced.matches) {
    const list = $("#flowers");
    list.getAnimations().forEach((a) => a.cancel());
    list.animate(
      [
        {
          opacity: 0.35,
          transform: "translate3d(" + direction * 24 + "px,0,0)",
        },
        { opacity: 1, transform: "none" },
      ],
      { duration: 265, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
  }
  collection.scrollTop = 0;
}
function refreshCollection() {
  $("#viewCart").textContent = "Ver carrinho · " + money(subtotal());
  for (const item of document.querySelectorAll("#flowers button")) {
    const qty = cart[item.dataset.product];
    item.textContent = qty
      ? "+ Adicionar · " + qty + " no carrinho"
      : "+ Adicionar";
  }
}
document.querySelectorAll(".tags button").forEach((tag, i) => {
  tag.onclick = () => showCollection(i);
  tag.setAttribute("aria-haspopup", "dialog");
  $("#feelings").append(button(featured[i].feeling, () => showCollection(i)));
});
collection.onclose = () => go(featured[currentGroup].time);
$("#viewCart").onclick = openCart;
$("#basket").onclick = openCart;
$("#return").onclick = () => {
  shop.close();
  if (!collection.open) go(products[selected()].time);
};
$("#menu").onclick = () => menu.showModal();
menu.onclose = shop.onclose = () => {
  if (collection.open) refreshCollection();
  resize();
  schedule();
};
menu.onclick = (event) => {
  if (event.target === menu) menu.close();
};
$(".letter").onclick = () => {
  openCart();
  if (subtotal()) message.focus();
};
for (const panel of [$(".cart"), $(".review"), $(".phone")])
  panel.onclick = openCart;
stage.addEventListener("keydown", (event) => {
  if (
    event.target.matches("section[role=button]:not(.card)") &&
    [" ", "Enter"].includes(event.key)
  ) {
    event.preventDefault();
    event.target.click();
  }
});
let resizeFrame = 0;
window.addEventListener("resize", () => {
  if (!resizeFrame)
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      resize();
      if (!shop.open && !menu.open && !collection.open) followScroll();
    });
});
window.addEventListener(
  "scroll",
  () => {
    if (!shop.open && !menu.open && !collection.open) followScroll();
  },
  { passive: true },
);
document.addEventListener("visibilitychange", () => {
  last = 0;
  if (document.hidden) {
    stage.classList.add("quiet");
    cancelAnimationFrame(frame);
    frame = 0;
  } else schedule();
});
resize();
const routes = {
  "#catalogo": 12.5,
  "#sobre": 6,
  "#carrinho": 42,
  "#cartao": 28,
};
if (routes[location.hash]) go(routes[location.hash], true);
prepare(() => {
  ready = true;
  target = scrollTime();
  opening = !reduced.matches && target === intro;
  seconds = opening ? 0 : target;
  paint(seconds);
  experience.classList.add("ready");
  if (location.hash === "#carrinho") openCart();
  schedule();
});
