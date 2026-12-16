import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "../src/app.css"
import "./stage.css"

import { createRoot } from "react-dom/client"
import { MemoryRouter } from "react-router"

import { Studio } from "../src/demos/studio/studio"
import { direct } from "./director"

function Stage() {
  return (
    <div id="world">
      <div id="backdrop" />
      <div id="window">
        <MemoryRouter>
          <Studio agentId="social" />
        </MemoryRouter>
      </div>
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
if (root) {
  createRoot(root).render(
    <>
      <Stage />
      <Cursor />
    </>,
  )
  direct()
}
