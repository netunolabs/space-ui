"use client"

import { type Icon, IconBrain } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import type { DateInput } from "./chat-format"
import { ChatProse } from "./chat-prose"
import { DetailBox } from "./detail-box"
import {
  STATUS_WORDS,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowNested,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import {
  hasContent,
  SpentVerb,
  spentTitle,
  useWorkOpen,
  WorkMeta,
  type WorkOpenProps,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type ReasoningStatus = "running" | "done" | "stopped"

type ReasoningRowProps = WorkRootAttrs &
  WorkOpenProps & {
    status?: ReasoningStatus
    /** Segundos do raciocínio terminado; até 1 s, a linha diz só "Pensou". */
    duration?: number
    /** Início do raciocínio em andamento: o tempo aparece a partir de 2 s. */
    startedAt?: DateInput
    now?: DateInput
    /** IconBrain por padrão; `null` tira o ícone, como no indicador de trabalho. */
    icon?: Icon | null
    /** O texto do raciocínio, já renderizado. Só existe no DOM com a linha aberta. */
    children?: React.ReactNode
  }

const VERB = { running: "Pensando…", done: "Pensou" }

/* Um trecho de raciocínio: abre sozinho enquanto o texto chega e recolhe quando termina. */
function ReasoningRow({
  status = "done",
  duration,
  startedAt,
  now,
  icon = IconBrain,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: ReasoningRowProps) {
  const running = status === "running"
  const body = hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(running, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const spent = { verb: VERB, running, duration }
  return (
    <WorkRowRoot
      status={status}
      collapsible={body}
      open={body ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader>
        {icon && <WorkRowIcon icon={icon} />}
        <WorkRowTitle
          title={workTitle([spentTitle(spent)], STATUS_WORDS[status])}
        >
          <SpentVerb {...spent} />
        </WorkRowTitle>
        <WorkMeta status={status} startedAt={startedAt} now={now} />
      </WorkRowHeader>
      {body && (
        <WorkRowPanel>
          <WorkRowNested variant="deep">
            <DetailBox label="Raciocínio" size="reasoning" follow={running}>
              <ChatProse className="text-[13px] leading-5 text-muted-foreground">
                {children}
              </ChatProse>
            </DetailBox>
          </WorkRowNested>
        </WorkRowPanel>
      )}
    </WorkRowRoot>
  )
}

type ReasoningImageProps = {
  alt?: string
  /** O `node` do react-markdown: não vai para o DOM. */
  node?: unknown
  className?: string
}

/* Uma imagem no raciocínio vira texto, como o `components.img` do react-markdown. */
function ReasoningImage({ alt, className }: ReasoningImageProps) {
  return (
    <span data-slot="reasoning-image" className={cn(className)}>
      [Imagem: {alt || "sem descrição"}]
    </span>
  )
}

export type { ReasoningImageProps, ReasoningRowProps, ReasoningStatus }
export { ReasoningImage, ReasoningRow }
