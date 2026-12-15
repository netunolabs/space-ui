import { Button } from "@/components/ui/button"

import { sampleImages } from "../../.storybook/samples"
import { ChatCard } from "../chat-card"
import { formatCount, formatDayTime } from "../chat-format"
import { PersonAvatar } from "../person-avatar"
import { StatusLabel } from "../status-label"

const photo = sampleImages[7]

type ScenePostCardProps = {
  /** O "Abrir" do cartão: leva o post ao painel lateral. */
  onOpen?: () => void
}

function ScenePostCard({ onOpen }: ScenePostCardProps) {
  return (
    <ChatCard className="@container max-w-124">
      <div className="flex gap-3 p-2.5 @max-sm:flex-col @max-sm:gap-2.5">
        <img
          src={photo.src}
          alt="Foto 1 do carrossel do Kit Natal"
          className="h-35 w-28 shrink-0 rounded-lg object-cover @max-sm:h-33 @max-sm:w-full"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="flex min-w-0 items-center gap-1.5">
            <PersonAvatar name="lumicosmeticos" size={16} />
            <span className="font-medium">lumicosmeticos</span>
            <span className="truncate text-xs text-muted-foreground">
              Instagram · carrossel com {formatCount(4, "foto", "fotos")}
            </span>
          </p>
          <p className="line-clamp-3 leading-5 @max-sm:line-clamp-2">
            Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias
            úteis e já vai embalado. Garanta o seu pelo link da bio.
          </p>
          <p className="leading-5 text-status-info-text @max-sm:hidden">
            #KitNatal #PresenteDeNatal
          </p>
          <div className="mt-auto flex min-w-0 items-center gap-2">
            <StatusLabel status="draft" />
            <span className="truncate text-xs text-muted-foreground tabular-nums @max-md:hidden">
              sai {formatDayTime("2026-12-10T18:00:00-03:00")}
            </span>
            <Button
              variant="outline"
              size="compact"
              className="ml-auto font-normal"
              aria-label="Abrir o post no painel"
              onClick={onOpen}
            >
              Abrir
            </Button>
          </div>
        </div>
      </div>
    </ChatCard>
  )
}

export { ScenePostCard }
