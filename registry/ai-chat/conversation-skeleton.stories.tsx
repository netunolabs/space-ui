import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChevronRight } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  ComposerSkeleton,
  ConversationCatchUp,
  ConversationLoadError,
  ConversationSkeleton,
  OlderMessages,
} from "./conversation-skeleton"

function Surface({
  children,
  wide = 792,
  padded = true,
}: {
  children: React.ReactNode
  wide?: 760 | 792
  padded?: boolean
}) {
  return (
    <div
      className={`max-w-[calc(100vw-2rem)] rounded-xl bg-background text-sm ring-1 ring-border ${wide === 760 ? "w-[760px]" : "w-[792px]"} ${padded ? "p-4" : ""}`}
    >
      {children}
    </div>
  )
}

const onLoad = fn()

type TurnProps = {
  ask: string
  worked: string
  reply: string
  askRef?: React.Ref<HTMLParagraphElement>
}

function Turn({ ask, worked, reply, askRef }: TurnProps) {
  return (
    <div className="grid gap-3.5">
      <p
        ref={askRef}
        tabIndex={askRef ? -1 : undefined}
        className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2 leading-[22px]"
      >
        {ask}
      </p>
      <div className="grid gap-1">
        <span className="flex min-h-7 items-center gap-0.5 px-2 text-faint-foreground">
          {worked}
          <IconChevronRight aria-hidden="true" className="size-3.5" />
        </span>
        <p className="-mt-1.5 px-2 leading-[22px]">{reply}</p>
      </div>
    </div>
  )
}

const RECENT = {
  ask: "Me traz 5 pautas para a semana do Natal",
  worked: "Trabalhou por 1 min 4 s",
  reply:
    "Separei 5 pautas, da mais salva para a menos. A primeira é um guia de presentes por faixa de preço.",
}

const meta = {
  title: "AI Chat/Estados/Carregando a conversa",
  component: ConversationSkeleton,
  tags: ["autodocs"],
} satisfies Meta<typeof ConversationSkeleton>

export default meta
type Story = StoryObj<typeof meta>

/* Nada nos primeiros 200 ms; depois, o esqueleto pulsa e o leitor ouve "Carregando a conversa". */
export const Skeleton: Story = {
  name: "Esqueleto (depois de 200 ms)",
  render: () => (
    <Surface>
      <ConversationSkeleton />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status", { name: "Carregando a conversa" })
    const bones = () => canvasElement.querySelectorAll("[data-slot=skeleton]")
    await expect(bones()).toHaveLength(0)
    await waitFor(() => expect(bones()).toHaveLength(12))
    await expect(status.firstElementChild?.getBoundingClientRect().height).toBe(
      48,
    )
  },
}

/* A conversa em cache aparece na hora; a busca das novas só fala depois de 1 s. */
export const CatchingUp: Story = {
  name: "Buscando as mensagens novas (depois de 1 s)",
  render: () => (
    <Surface>
      <Turn
        ask="Quais pautas de Natal rendem mais salvamentos?"
        worked="Trabalhou por 52 s"
        reply="As pautas de presente rendem 2,4 vezes mais salvamentos que as de bastidores. No Natal passado, o post “3 kits até R$ 150” teve 1.212 salvamentos."
      />
      <ConversationCatchUp />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status")
    await expect(status).toBeEmptyDOMElement()
    await waitFor(
      () =>
        expect(status).toHaveTextContent("Buscando as mensagens mais novas…"),
      { timeout: 2000 },
    )
  },
}

/* Ao rolar até o topo, a busca das antigas aparece no alto e é anunciada. */
export const LoadingOlder: Story = {
  name: "Carregando mensagens antigas",
  render: () => (
    <Surface>
      <OlderMessages state="loading" />
      <div className="mt-2">
        <Turn {...RECENT} />
      </div>
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Buscando mensagens antigas…",
    )
    await expect(
      canvasElement.querySelector("[data-slot=spinner]"),
    ).toBeInTheDocument()
  },
}

function OlderButtonDemo({
  regionRef,
}: {
  regionRef?: React.Ref<HTMLDivElement>
}) {
  const [state, setState] = React.useState<"idle" | "loading" | "start">("idle")
  const first = React.useRef<HTMLParagraphElement>(null)
  React.useEffect(() => {
    if (state === "start") first.current?.focus()
  }, [state])
  const load = () => {
    setState("loading")
    window.setTimeout(() => setState("start"), 600)
  }
  return (
    <Surface>
      <OlderMessages
        ref={regionRef}
        state={state}
        onLoad={load}
        startedAt="2026-12-03T22:12:00-03:00"
        timeZone="Europe/Lisbon"
      />
      {state === "start" && (
        <div className="mt-3.5">
          <Turn
            askRef={first}
            ask="Quero pautas de Natal para o Instagram da Lumi"
            worked="Trabalhou por 41 s"
            reply="Combinado. Vou olhar o que rendeu no Natal passado e trazer pautas com motivo e exemplo."
          />
        </div>
      )}
      <div className="mt-3.5">
        <Turn {...RECENT} />
      </div>
    </Surface>
  )
}

/* Sem rolagem automática, o botão busca as antigas: 28px, elevado, com a seta para cima. */
export const LoadOlderButton: Story = {
  name: "Botão 'Carregar mensagens antigas'",
  render: () => (
    <Surface>
      <OlderMessages onLoad={onLoad} />
      <div className="mt-3.5">
        <Turn {...RECENT} />
      </div>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Carregar mensagens antigas",
    })
    await expect(button.getBoundingClientRect().height).toBe(28)
    await userEvent.click(button)
    await expect(onLoad).toHaveBeenCalled()
    button.blur()
  },
}

/* A região viva troca o botão pela busca e pelo começo, no dia de Lisboa; o foco passa por ela até a primeira mensagem. */
export const LoadOlderFlow: Story = {
  name: "Carregar até o começo da conversa",
  render: () => <OlderButtonDemo />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Carregar mensagens antigas",
    })
    const region = canvas.getByRole("status")
    await expect(region).toContainElement(button)
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByRole("status")).toBe(region)
    await expect(region).toHaveTextContent("Buscando mensagens antigas…")
    await expect(region).toHaveFocus()
    const first = await canvas.findByText(
      "Quero pautas de Natal para o Instagram da Lumi",
    )
    await waitFor(() => expect(first).toHaveFocus())
    await expect(region).toHaveTextContent("Começo da conversa · sex, 4 dez")
    await expect(canvas.getByRole("status")).toBe(region)
  },
}

const olderRef = React.createRef<HTMLDivElement>()

/* Com o ref do app na região, o foco do botão que some ainda passa por ela. */
export const LoadOlderWithRef: Story = {
  name: "Carregar até o começo, com o ref do app",
  render: () => <OlderButtonDemo regionRef={olderRef} />,
  play: async (context) => {
    await expect(olderRef.current).toBe(
      context.canvasElement.querySelector("[data-slot=older-messages]"),
    )
    await LoadOlderFlow.play?.(context)
  },
}

const onRetry = fn()

/* Um alerta em vermelho, o que aconteceu e o botão para tentar de novo. */
export const Failed: Story = {
  name: "Falhou ao abrir",
  render: () => (
    <Surface padded={false}>
      <ConversationLoadError
        description="A conexão com a Órbita caiu no meio. Nada se perdeu."
        onRetry={onRetry}
      />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent("Não deu para abrir a conversa")
    await expect(alert).toHaveTextContent("Nada se perdeu.")
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await userEvent.click(retry)
    await expect(onRetry).toHaveBeenCalled()
    retry.blur()
  },
}

/* O lugar do composer, com 124px, enquanto ele carrega. */
export const ComposerLoading: Story = {
  name: "Composer carregando",
  render: () => (
    <Surface wide={760}>
      <ComposerSkeleton />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", {
      name: "Carregando a caixa de mensagem",
    })
    await expect(status.getBoundingClientRect().height).toBe(124)
  },
}
