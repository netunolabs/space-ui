import type { CSSProperties } from "react"

export type Painting = {
  id: string
  title: string
  author: string
  year: string
  source: string
  veil: number
  focus?: string
}

/* Public domain paintings from the brand gallery; the veil comes from each one's average brightness. */
export const paintings: Painting[] = [
  {
    id: "sierra-nevada",
    title: "Among the Sierra Nevada, California",
    author: "Albert Bierstadt",
    year: "1868",
    source:
      "https://commons.wikimedia.org/wiki/File:Albert_Bierstadt_-_Among_the_Sierra_Nevada,_California_-_Google_Art_Project.jpg",
    veil: 0.22,
  },
  {
    id: "pink-terraces",
    title: "Pink Terraces",
    author: "Charles Blomfield",
    year: "1886",
    source:
      "https://commons.wikimedia.org/wiki/File:Charles_Blomfield_-_Pink_Terraces_-_Google_Art_Project.jpg",
    veil: 0.24,
  },
  {
    id: "twilight",
    title: "Twilight in the Wilderness",
    author: "Frederic Edwin Church",
    year: "1860",
    source:
      "https://commons.wikimedia.org/wiki/File:Frederic_Edwin_Church_-_Twilight_in_the_Wilderness.jpg",
    veil: 0.08,
    focus: "60% center",
  },
  {
    id: "calm-sea",
    title: "Calm Sea",
    author: "Ivan Aivazovsky",
    year: "1887",
    source:
      "https://commons.wikimedia.org/wiki/File:Ruhige_See_by_Iwan_Aiwasowski,_1887.jpg",
    veil: 0.42,
  },
  {
    id: "zoroaster-peak",
    title: "Zoroaster Peak (Grand Canyon, Arizona)",
    author: "Thomas Moran",
    year: "1918",
    source:
      "https://commons.wikimedia.org/wiki/File:Thomas_Moran_-_Zoroaster_Peak_(1918).jpg",
    veil: 0.18,
  },
  {
    id: "white-terraces",
    title: "White Terraces, Rotomahana",
    author: "Charles Blomfield",
    year: "1897",
    source:
      "https://commons.wikimedia.org/wiki/File:Charles_Blomfield_-_White_Terraces,_Rotomahana_-_Google_Art_Project.jpg",
    veil: 0.28,
  },
  {
    id: "kanab-canyon",
    title: "Mist in Kanab Canyon, Utah",
    author: "Thomas Moran",
    year: "1892",
    source:
      "https://commons.wikimedia.org/wiki/File:Thomas_Moran_-_Mist_in_Kanab_Canyon,_Utah_-_Google_Art_Project.jpg",
    veil: 0.24,
  },
  {
    id: "natural-arch",
    title: "Arco naturale, Capri",
    author: "Thomas Fearnley",
    year: "1833",
    source:
      "https://commons.wikimedia.org/wiki/File:Thomas_Fearnley_-_Arco_naturale,_Capri_(c._1833).jpg",
    veil: 0.25,
  },
]

export function paintingFor(key: string): Painting {
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return paintings[hash % paintings.length]
}

export function paintingNamed(id: string): Painting {
  return paintings.find((painting) => painting.id === id) ?? paintingFor(id)
}

export function paintingStyle(painting: Painting): CSSProperties {
  return {
    "--painting": `url("/scenery/${painting.id}.jpg")`,
    "--painting-focus": painting.focus ?? "center",
    "--veil": painting.veil,
  } as CSSProperties
}
