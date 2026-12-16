import { startMusic, stopMusic, scheduleMusic } from "./audio.js";
import { products } from "./products.js";
import { illustration } from "./botany.js";
import { paint } from "./scene.js";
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
  $("#count").textContent = total;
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
let stop;
message.oninput = () => {
  $("#writing").textContent = message.value;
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
const slider = $("#time");
const play = $("#play");
const action = $("#action");
const stage = $(".stage");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 76;
const intro = 2.24;
let seconds = 0;
let frame;
let mode = "idle";
let maxScroll = 0;

function render(time) {
  seconds = Math.max(0, Math.min(time, duration));
  slider.value = seconds;
  slider.setAttribute("aria-valuetext", Math.round(seconds) + " segundos");
  stage.classList.toggle("resting", mode === "idle" && seconds < 2.7);
  paint(seconds);
  const inOrder = seconds >= 24 && seconds <= 71;
  $("#experience").classList.toggle("ordering", inOrder);
  action.textContent =
    seconds < 10.5
      ? "Ver catálogo ↓"
      : seconds < 22.6
        ? "Adicionar +"
        : seconds < 39
          ? "Escrever cartão"
          : "Fazer pedido";
}

function pause() {
  stopMusic();
  cancelAnimationFrame(frame);
  mode = "idle";
  stage.classList.toggle("resting", seconds < 2.7);
  play.textContent = seconds >= duration ? "Rever" : "Reproduzir";
  document.body.classList.remove("playing");
}
function position() {
  return Math.round((seconds / duration) * maxScroll);
}
function seek(time) {
  render(time);
  window.scrollTo(0, position());
}
function animate(target, kind) {
  pause();
  if (reduced.matches && kind !== "movie") {
    seek(target);
    return;
  }
  mode = kind;
  stage.classList.remove("resting");
  if (kind === "movie") startMusic(seconds);
  const start = performance.now(),
    from = seconds;
  const length =
    kind === "skip"
      ? Math.min(1.5, Math.abs(target - from) * 0.38)
      : Math.abs(target - from);
  if (kind === "movie") play.textContent = "Pausar";
  document.body.classList.toggle("playing", kind === "movie");
  function tick(now) {
    const progress = length
      ? Math.min(1, Math.max(0, now - start) / (length * 1000))
      : 1;
    const fraction =
      kind === "skip" ? progress * progress * (3 - 2 * progress) : progress;
    scheduleMusic();
    seek(from + (target - from) * fraction);
    if (progress < 1) frame = requestAnimationFrame(tick);
    else pause();
  }
  frame = requestAnimationFrame(tick);
}
function resize() {
  const width = innerWidth,
    height = innerHeight;
  const scale = Math.min(width / 720, height / 1280);
  stage.style.setProperty("--scale", scale);
  stage.style.setProperty("--wide", width / scale + "px");
  stage.style.setProperty("--high", height / scale + "px");
  maxScroll = document.documentElement.scrollHeight - height;
  seek(seconds);
}
function openCart() {
  pause();
  shop.showModal();
  shop.scrollTop = 0;
}
function add(i) {
  orderId = undefined;
  cart[i]++;
  update();
}
products.forEach((p, i) => {
  const choice = button("", () => add(i));
  const art = document.createElement("canvas");
  illustration(art, p.kind);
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
    if (selected() !== i) animate(products[i].time, "skip");
    else {
      add(i);
      openCart();
    }
  };
});
document.querySelectorAll("[data-time]").forEach((el) => {
  el.onclick = () => animate(Number(el.dataset.time), "skip");
});
$("#basket").onclick = openCart;
$("#return").onclick = () => {
  shop.close();
  animate(products[selected()].time, "skip");
};
action.onclick = () => {
  if (seconds < 10.5) {
    animate(products[0].time, "skip");
    return;
  }
  if (seconds < 22.6) add(selected());
  openCart();
  if (seconds >= 22.6 && seconds < 39 && subtotal()) message.focus();
};
$(".letter").onclick = () => {
  openCart();
  if (subtotal()) message.focus();
};
for (const panel of [$(".cart"), $(".review"), $(".phone")])
  panel.onclick = openCart;
play.onclick = () => {
  if (mode === "movie") {
    pause();
    return;
  }
  if (mode === "intro") pause();
  if (seconds >= duration - 0.01 || seconds <= intro + 0.01) seek(0);
  animate(duration, "movie");
};
slider.oninput = () => {
  pause();
  seek(Number(slider.value));
};
$("#experience").addEventListener("click", (event) => {
  if (mode === "movie" && !event.target.closest("button,input")) pause();
});
window.addEventListener("resize", resize);
window.addEventListener(
  "scroll",
  () => {
    if (shop.open || Math.abs(scrollY - position()) < 1.1) return;
    pause();
    render((duration * scrollY) / maxScroll);
  },
  { passive: true },
);
for (const event of ["wheel", "touchmove"]) {
  window.addEventListener(
    event,
    () => {
      if (mode !== "idle") pause();
    },
    { passive: true },
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
resize();
if (location.hash === "#catalogo") seek(products[0].time);
else if (location.hash === "#carrinho") {
  seek(42);
  openCart();
} else if (location.hash === "#sobre") seek(6);
else animate(intro, "intro");
