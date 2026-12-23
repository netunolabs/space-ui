import "./stage.css"

import type { CSSProperties } from "react"
import { createRoot } from "react-dom/client"

import { direct } from "./director"
import { filmName, films, filmTheme } from "./films"

const name = filmName()
const film = films[name]
const theme = filmTheme()
document.documentElement.dataset.theme = theme

/* The product runs in a frame, so its dialogs, menus and toasts move with the camera like the rest of it. */
function Stage() {
  const backdrop = {
    "--painting": `url("/scenery/${film.painting}.jpg")`,
  } as CSSProperties
  return (
    <div id="world">
      <div id="backdrop" style={backdrop} />
      <iframe
        id="window"
        title={name}
        src={`./scene.html?film=${name}&theme=${theme}`}
        onLoad={({ currentTarget: { contentWindow } }) =>
          contentWindow && direct(film, contentWindow as typeof window)
        }
      />
    </div>
  )
}

function Cursor() {
  return (
    <svg id="cursor" viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M5 3.600 27.800 12.700a1.300 1.300 0 0 1-.100 2.450l-9.100 3.050a1.300 1.300 0 0 0-.820.820l-3.050 9.100a1.300 1.300 0 0 1-2.450.100L3.300 5.300A1.300 1.300 0 0 1 5 3.600Z"
        fill="#0a0a0a"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const root = document.getElementById("root")
if (root)
  createRoot(root).render(
    <>
      <Stage />
      <Cursor />
    </>,
  )
