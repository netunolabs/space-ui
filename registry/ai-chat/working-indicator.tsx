"use client"

import { IconPlayerStop } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { ShineText } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { useDelayed } from "./chat-hooks"
import { ReasoningRow } from "./reasoning-row"
import { hasContent } from "./work-row.helpers"

type WorkingIndicatorProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children"
> & {
  /** Mostra a linha. Esconda enquanto a conversa está parada, um pedido espera ou a última linha já mostra o verbo. */
  visible?: boolean
  /** "Trabalhando…" por padrão; ou o que o agente espera: "Esperando o Meta Ads responder…". */
  label?: string
  /** Depois de "Parar", até o agente confirmar. */
  stopping?: boolean
  /** O raciocínio que está chegando: a linha vira "Pensando…", que abre. */
  reasoning?: React.ReactNode
  /** Início do raciocínio: o tempo de "Pensando…" aparece a partir de 2 s. */
  reasoningStartedAt?: DateInput
  reasoningOpen?: boolean
  onReasoningOpenChange?: (open: boolean) => void
  /** Espera antes de aparecer, como os 1,5 s numa conversa vazia. */
  delay?: number
  /** O que o leitor de tela ouve ao aparecer: "Mídia paga está trabalhando". Cada texto toca uma vez por `turnId`. */
  announcement?: string
  /** Muda a cada turno: o mesmo anúncio volta a tocar no turno seguinte. */
  turnId?: string | number
}

/* Esconder e mostrar no mesmo turno não repete a frase; escondido, `announce("")` esvazia a região na hora. */
function useAnnounceOnce(
  shown: boolean,
  text: string | undefined,
  turnId: string | number | undefined,
) {
  const { announce, region } = useAnnouncer()
  const said = React.useRef<string | undefined>(undefined)
  const speaking = React.useRef(false)
  React.useEffect(() => {
    if (!shown) {
      if (speaking.current) announce("")
      speaking.current = false
      return
    }
    const key = `${turnId ?? ""}|${text ?? ""}`
    if (!text || said.current === key) return
    said.current = key
    speaking.current = true
    announce(text)
  }, [shown, text, turnId, announce])
  return region
}

/* Entra com altura e opacidade em 180 ms; ao sair, apaga e a altura cai de uma vez. */
const enter =
  "mt-3 grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity,margin-top] duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] starting:mt-0 starting:grid-rows-[0fr] starting:opacity-0"

const leave =
  "mt-0 grid-rows-[0fr] opacity-0 [transition:opacity_120ms_ease-out,grid-template-rows_0s_120ms,margin-top_0s_120ms]"

/* A linha do fim da conversa enquanto o agente trabalha e nenhuma outra mostra isso. Sem giro, só o brilho. */
function WorkingIndicator({
  visible = true,
  label = "Trabalhando…",
  stopping = false,
  reasoning,
  reasoningStartedAt,
  reasoningOpen,
  onReasoningOpenChange,
  delay = 0,
  announcement,
  turnId,
  ...props
}: WorkingIndicatorProps) {
  const shown = useDelayed(visible, delay)
  const announcer = useAnnounceOnce(shown, announcement, turnId)
  const thinking = hasContent(reasoning) && !stopping
  return (
    <div data-slot="working-indicator" {...props}>
      <div
        data-visible={shown || undefined}
        aria-hidden={!shown || undefined}
        inert={!shown}
        className={cn(
          "grid reduced-motion:transition-none",
          shown ? enter : leave,
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {thinking ? (
            <ReasoningRow
              status="running"
              icon={null}
              startedAt={reasoningStartedAt}
              open={reasoningOpen}
              defaultOpen={false}
              onOpenChange={onReasoningOpenChange}
            >
              {reasoning}
            </ReasoningRow>
          ) : (
            <p className="flex min-h-7 items-center gap-1.5 px-2 text-sm leading-5 font-normal text-muted-foreground">
              {stopping && (
                <IconPlayerStop
                  aria-hidden="true"
                  stroke={1.75}
                  className="size-3.5 shrink-0 text-icon"
                />
              )}
              <ShineText active={shown}>
                {stopping ? "Parada pedida" : label}
              </ShineText>
            </p>
          )}
        </div>
      </div>
      {announcer}
    </div>
  )
}

export type { WorkingIndicatorProps }
export { WorkingIndicator }
