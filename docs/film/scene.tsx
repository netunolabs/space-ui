import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "../src/app.css"
import "./scene.css"

import { type ComponentType, createElement } from "react"
import { createRoot } from "react-dom/client"
import { MemoryRouter } from "react-router"

import { Toaster } from "@/components/ui/toast"
import AgentFacesProduct from "../src/demos/products/agent-faces"
import SchedulePostProduct from "../src/demos/products/schedule-post"
import WorkspaceProduct from "../src/demos/products/workspace"
import { Studio } from "../src/demos/studio/studio"
import { type FilmName, filmName, filmTheme } from "./films"

const products: Record<FilmName, ComponentType> = {
  general: SchedulePostProduct,
  app: WorkspaceProduct,
  "ai-chat": () => <Studio agentId="social" />,
  faces: AgentFacesProduct,
}

document.documentElement.dataset.theme = filmTheme()

const root = document.getElementById("root")
if (root)
  createRoot(root).render(
    <MemoryRouter>
      {createElement(products[filmName()])}
      <Toaster />
    </MemoryRouter>,
  )
