/// <reference types="vite/client" />
import landscape1 from "./samples/landscape-1.webp"
import landscape2 from "./samples/landscape-2.webp"
import landscape3 from "./samples/landscape-3.webp"
import landscape4 from "./samples/landscape-4.webp"
import landscape5 from "./samples/landscape-5.webp"
import landscape6 from "./samples/landscape-6.webp"
import landscape7 from "./samples/landscape-7.webp"
import landscape8 from "./samples/landscape-8.webp"

// As imagens de exemplo das stories: paisagens pintadas, a direção de imagem da Netuno.
export const sampleImages = [
  {
    src: landscape1,
    alt: "Cânion alaranjado ao pôr do sol, refletido num rio",
  },
  {
    src: landscape2,
    alt: "Praia clara com nuvens altas e uma carroça na areia",
  },
  {
    src: landscape3,
    alt: "Fontes termais brancas descendo para um lago entre montanhas",
  },
  { src: landscape4, alt: "Pico rosado ao amanhecer entre pinheiros" },
  { src: landscape5, alt: "Céu vermelho sobre um vale escuro ao entardecer" },
  { src: landscape6, alt: "Planície verde sob um céu de fim de tarde" },
  { src: landscape7, alt: "Duas pessoas numa pedra olhando barcos ao luar" },
  { src: landscape8, alt: "Arco de rocha à beira de um mar azul" },
] as const
