/// <reference types="vite/client" />
import landscape1 from "./samples/landscape-1.webp"
import landscape2 from "./samples/landscape-2.webp"
import landscape3 from "./samples/landscape-3.webp"
import landscape4 from "./samples/landscape-4.webp"
import landscape5 from "./samples/landscape-5.webp"
import landscape6 from "./samples/landscape-6.webp"
import landscape7 from "./samples/landscape-7.webp"
import landscape8 from "./samples/landscape-8.webp"

// The sample images of the stories: painted landscapes.
export const sampleImages = [
  {
    src: landscape1,
    alt: "Orange canyon at sunset, reflected in a river",
  },
  {
    src: landscape2,
    alt: "Pale beach with tall clouds and a cart on the sand",
  },
  {
    src: landscape3,
    alt: "White hot springs stepping down to a lake between mountains",
  },
  { src: landscape4, alt: "Pink peak at dawn among pine trees" },
  { src: landscape5, alt: "Red sky over a dark valley at dusk" },
  { src: landscape6, alt: "Green plain under a late afternoon sky" },
  { src: landscape7, alt: "Two people on a rock watching boats by moonlight" },
  { src: landscape8, alt: "Rock arch beside a blue sea" },
] as const
