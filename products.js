export const featured = [
  {
    name: "Cor de festa",
    feeling: "Amor",
    price: 12900,
    kind: 3,
    time: 12.5,
    description: "Rosas e flores do campo",
    quote: "“Ainda escolho você. Todo dia.”",
  },
  {
    name: "Fim de tarde",
    feeling: "Amizade",
    price: 15900,
    kind: 4,
    time: 16.7,
    description: "Arranjo em vaso",
    quote: "“Que sorte a minha ter você por perto.”",
  },
  {
    name: "Rubi Intenso",
    feeling: "Gratidão",
    price: 22990,
    kind: 2,
    time: 20.6,
    description: "Rosas, dálias e eucalipto",
    quote: "“Obrigada por ficar quando eu precisei.”",
  },
];

function variant(group, name, description, price, kind, hue) {
  return {
    feeling: featured[group].feeling,
    name,
    description,
    price,
    kind,
    hue,
  };
}
export const products = [
  ...featured,
  variant(0, "Primeiro beijo", "Rosa coral de haste única", 3990, 1, 0),
  variant(0, "Paixão", "Dálias e rosas com fita de cetim", 24900, 2, -14),
  variant(
    0,
    "Dois corações",
    "Rosas rosadas e flores lilás em vaso",
    18900,
    4,
    -28,
  ),
  variant(1, "Sol da manhã", "Rosa em tom de pêssego", 3490, 1, 29),
  variant(1, "Boas risadas", "Buquê de rosas e mosquitinhos", 11990, 3, 31),
  variant(1, "Encontro", "Dálias, rosas e folhagens com laço", 19900, 2, 26),
  variant(2, "Gentileza", "Rosa em tom de lavanda", 4290, 1, -65),
  variant(2, "Um abraço", "Rosas em papel kraft com laço", 13990, 3, -26),
  variant(
    2,
    "Doce memória",
    "Rosas e flores do campo em vaso de vidro",
    16900,
    4,
    15,
  ),
];
