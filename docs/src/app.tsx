import { Route, Routes } from "react-router"

import { Toaster } from "@/components/ui/toast"

import { Shell } from "./layout/shell"
import {
  ChatComponentRoute,
  GeneralComponentRoute,
} from "./pages/component-page"
import { ChatOverview, GeneralOverview } from "./pages/components-overview"
import { Installation } from "./pages/installation"
import { Introduction } from "./pages/introduction"
import { NotFound } from "./pages/not-found"
import { QuickStart } from "./pages/quick-start"

export function App() {
  return (
    <>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Introduction />} />
          <Route path="quick-start" element={<QuickStart />} />
          <Route path="installation" element={<Installation />} />
          <Route path="components" element={<GeneralOverview />} />
          <Route path="components/ai-chat" element={<ChatOverview />} />
          <Route
            path="components/ai-chat/:slug"
            element={<ChatComponentRoute />}
          />
          <Route path="components/:slug" element={<GeneralComponentRoute />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
