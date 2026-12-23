import { Route, Routes } from "react-router"

import { Toaster } from "@/components/ui/toast"

import { Root } from "./layout/root"
import { Shell } from "./layout/shell"
import {
  AppComponentRoute,
  ChatComponentRoute,
  FacesComponentRoute,
  GeneralComponentRoute,
} from "./pages/component-page"
import {
  AppOverview,
  ChatOverview,
  FacesOverview,
  GeneralOverview,
} from "./pages/components-overview"
import { DemoPage } from "./pages/demo"
import { DemosPage } from "./pages/demos"
import { Home } from "./pages/home"
import { Installation } from "./pages/installation"
import { Introduction } from "./pages/introduction"
import { Licenses } from "./pages/licenses"
import { NotFound } from "./pages/not-found"
import { QuickStart } from "./pages/quick-start"

export function App() {
  return (
    <>
      <Routes>
        <Route element={<Root />}>
          <Route index element={<Home />} />
          <Route path="demo" element={<DemosPage />} />
          <Route path="demo/:slug" element={<DemoPage />} />
          <Route path="licenses" element={<Licenses />} />
          <Route element={<Shell />}>
            <Route path="introduction" element={<Introduction />} />
            <Route path="quick-start" element={<QuickStart />} />
            <Route path="installation" element={<Installation />} />
            <Route path="components" element={<GeneralOverview />} />
            <Route path="components/ai-chat" element={<ChatOverview />} />
            <Route
              path="components/ai-chat/:slug"
              element={<ChatComponentRoute />}
            />
            <Route path="components/app" element={<AppOverview />} />
            <Route
              path="components/app/:slug"
              element={<AppComponentRoute />}
            />
            <Route path="components/faces" element={<FacesOverview />} />
            <Route
              path="components/faces/:slug"
              element={<FacesComponentRoute />}
            />
            <Route
              path="components/:slug"
              element={<GeneralComponentRoute />}
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
