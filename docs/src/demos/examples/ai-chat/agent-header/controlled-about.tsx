import { IconBrandGoogle, IconBrandInstagram } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { Button } from "@/components/ui/button"

const research: AgentProfile = {
  name: "Pesquisa de pauta",
  hue: "saturno",
  description:
    "Leio buscas, comentários e o que marcas parecidas postam, e trago pautas com o porquê de cada uma.",
  can: ["Ler buscas e comentários", "Montar as pautas da semana"],
  cannot: ["Publicar ou agendar posts", "Responder comentários"],
  accounts: [
    { icon: IconBrandInstagram, label: "@lumicosmeticos" },
    { icon: IconBrandGoogle, label: "Google Trends" },
  ],
  autonomy: "Só sugere: nada sai daqui sem você",
}

export default function AgentHeaderControlledAbout() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const [favorite, setFavorite] = useState(true)
  const [settingsVisits, setSettingsVisits] = useState(0)

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="h-80 overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={research}
          title="Pautas de dezembro"
          aboutOpen={aboutOpen}
          onAboutOpenChange={setAboutOpen}
          favorite={favorite}
          onFavoriteChange={setFavorite}
          onOpenSettings={() => setSettingsVisits((count) => count + 1)}
        />
        <div className="grid justify-items-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <p>Primeira conversa com a Pesquisa de pauta.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAboutOpen(true)}
          >
            O que este agente faz?
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {favorite ? "Nos favoritos" : "Fora dos favoritos"} · Ajustes abertos{" "}
        {settingsVisits} {settingsVisits === 1 ? "vez" : "vezes"}
      </p>
    </div>
  )
}
