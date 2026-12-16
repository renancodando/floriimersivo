const $ = (selector) => document.querySelector(selector);
const products = [
  {
    name: "Rubi Intenso",
    feeling: "Amor",
    price: 22990,
    hue: 350,
    description: "Rosas rubi, folhagens e laço de cetim",
  },
  {
    name: "Fim de tarde",
    feeling: "Amizade",
    price: 15900,
    hue: 24,
    description: "Rosas em tons quentes de pêssego",
  },
  {
    name: "Cor de festa",
    feeling: "Gratidão",
    price: 12900,
    hue: 331,
    description: "Rosas rosadas com folhagens verdes",
  },
];
const money = (cents) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
function layer(parent, type, style) {
  const el = document.createElement("div");
  el.className = type;
  el.style.cssText = style;
  parent.append(el);
  return el;
}
function rose(parent, x, y, size, hue, turn, large = false) {
  const flower = layer(
    parent,
    "rose",
    `width:${size}%;aspect-ratio:1;left:${x}%;top:${y}%;--turn:${turn}deg`,
  );
  const count = large ? 41 : 24;
  for (let i = 0; i < count; i++) {
    const depth = i / count;
    const angle = i * 137.51 + Math.sin(i * 1.3) * 14;
    const length = 49 * Math.pow(1 - depth, 1.42) + 1.7;
    const light = 55 + 8 * Math.sin(i * 2) - depth * 19 + (hue === 24 ? 15 : 0);
    const edge = 38 + 17 * Math.sin(i * 3.6);
    layer(
      flower,
      "petal",
      `
      width:${length * (1.29 + depth * 0.63)}%;height:${length}%;
      --angle:${angle}deg;--lip:${7 + 14 * Math.cos(i) ** 2}%;
      --curve:${edge}% ${100 - edge}% 54% 48% / ${30 + 22 * Math.cos(i)}% 36% 68% 60%;
      --slant:${19 * Math.cos(i * 2)}deg;
      --mid:hsl(${hue} 78% ${light}%);--tip:hsl(${hue + 7} 95% ${light + 26}%)`,
    );
  }
  if (large) {
    for (let i = 0; i < 39; i++) {
      const r = 12 + 29 * Math.sin(i * 1.2) ** 2;
      layer(
        flower,
        "dew",
        `width:${0.5 + 1.9 * Math.cos(i * 9) ** 6}%;top:${50 + r * Math.sin(i * 5)}%;left:${50 + r * Math.cos(i * 5)}%`,
      );
    }
  }
}
function bouquet(parent, hue) {
  parent.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 10; i++)
    layer(parent, "leaf", `--angle:${i * 20 - 90}deg; height:38%`);
  for (const [x, y, d, offset] of [
    [29, 35, 33, -8],
    [66, 33, 37, 4],
    [49, 24, 34, 0],
    [21, 51, 27, 6],
    [78, 51, 26, -13],
    [41, 54, 38, 8],
    [61, 52, 34, -2],
  ]) {
    rose(parent, x, y, d, hue + offset, x * 3);
  }
}
for (let i = 0; i < 11; i++)
  layer($(".bloom"), "leaf", `--angle:${i * 32 + 4}deg`);
rose($(".bloom"), 50, 50, 86, 352, -8, true);
bouquet($(".still"), 346);
for (let i = 0; i < 16; i++) {
  layer(
    $(".garden"),
    "fleck",
    `left:${(i * 31 + 11) % 99}%;top:${(i * 47 + 17) % 95}%;width:${0.6 + (i % 4)}vw;rotate:${i * 63}deg;filter:blur(${i % 4}px);animation-delay:-${i}s`,
  );
}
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
function filter(feeling) {
  for (const tab of $("#filters").children)
    tab.setAttribute("aria-pressed", tab.textContent === feeling);
  for (const card of $("#products").children)
    card.hidden = feeling !== "Todos" && card.dataset.feeling !== feeling;
}
for (const feeling of ["Todos", ...products.map((p) => p.feeling)]) {
  $("#filters").append(button(feeling, () => filter(feeling)));
}
products.forEach((p, i) => {
  const card = document.createElement("article");
  card.dataset.feeling = p.feeling;
  card.innerHTML = `<div class="display"></div><h3>${p.name}</h3><p>${p.description}</p><p>${money(p.price)}</p>`;
  bouquet(card.firstChild, p.hue);
  card.append(
    button("Adicionar ao carrinho", () => {
      cart[i]++;
      update();
      $("#notice").innerHTML =
        `${cart[i]} × ${p.name} · <a href="#carrinho">Ver carrinho</a>`;
    }),
  );
  $("#products").append(card);
});
filter("Todos");
function update() {
  const total = cart.reduce((a, b) => a + b, 0);
  $("#count").textContent = total;
  $("#order").hidden = !total;
  $("#items").innerHTML = total
    ? ""
    : '<a href="#catalogo">Escolha um arranjo no catálogo ↑</a>';
  $("#notice").textContent = "";
  products.forEach((p, i) => {
    if (!cart[i]) return;
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML = `<strong>${p.name} · ${money(p.price)}</strong>`;
    for (const step of [-1, 1]) {
      const label = step === 1 ? "Adicionar" : "Retirar";
      const control = button(step === 1 ? "+" : "−", () => {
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
$("#back").onclick = () => $("dialog").close();
let orderId;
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
  $("dialog").showModal();
};
