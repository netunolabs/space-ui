import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  type FlowPhase,
  type FlowTask,
  MultiAgentFlow,
  MultiAgentFlowCard,
  MultiAgentFlowStack,
} from "./multi-agent-flow"

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const agents = {
  research: { name: "Pesquisa de público", hue: "saturno" },
  community: { name: "Community manager", hue: "netuno" },
  reviewer: { name: "Revisor de textos", hue: "aurora" },
  paidMedia: { name: "Mídia paga", hue: "mare" },
  budget: { name: "Controle de verba", hue: "nebulosa" },
} satisfies Record<string, FlowTask["agent"]>

const research: FlowPhase = {
  id: "pesquisa",
  title: "Pesquisa",
  tasks: [
    {
      agent: agents.research,
      text: "levantou o público do Sérum C",
      status: "done",
      duration: 38,
    },
    {
      agent: agents.research,
      text: "comparou 3 concorrentes",
      status: "done",
      duration: 41,
    },
  ],
}

const writing = (
  live: FlowTask["status"],
  next: FlowTask["status"],
): FlowPhase => ({
  id: "textos",
  title: "Textos",
  tasks: [
    {
      agent: agents.community,
      text: "escreveu o roteiro do Reels",
      status: "done",
      duration: 54,
    },
    {
      agent: agents.reviewer,
      text: live === "done" ? "escreveu 4 legendas" : "escrevendo 4 legendas",
      status: live,
      startedAt: secondsAgo(47),
      duration: 47,
    },
    {
      agent: agents.reviewer,
      text: "revisar os anúncios",
      status: next,
      duration: 32,
    },
  ],
})

const media = (
  first: FlowTask["status"],
  second: FlowTask["status"],
): FlowPhase => ({
  id: "midia",
  title: "Mídia",
  tasks: [
    {
      agent: agents.paidMedia,
      text:
        first === "failed"
          ? "montar 3 conjuntos: a conta do Meta Ads perdeu a permissão"
          : "montar 3 conjuntos",
      status: first,
      duration: 62,
    },
    {
      agent: agents.budget,
      text: "dividir R$ 9.000,00 entre os conjuntos",
      status: second,
      duration: 20,
    },
  ],
})

const running = [
  research,
  writing("running", "queued"),
  media("queued", "queued"),
]
const finished = [research, writing("done", "done"), media("done", "done")]
const failed = [research, writing("done", "done"), media("failed", "paused")]
const stopped = [
  research,
  writing("paused", "queued"),
  media("queued", "queued"),
]

const queued = running.map((step) => ({
  ...step,
  tasks: step.tasks.map((task) => ({ ...task, status: "queued" as const })),
}))

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const widths = {
  card: "w-[752px]",
  row: "w-[min(784px,calc(100vw-2rem))]",
  phone: "w-[360px]",
}

const meta = {
  title: "AI Chat/Trabalho/Fluxo com vários agentes",
  component: MultiAgentFlowCard,
  tags: ["autodocs"],
  args: {
    name: "Lançamento Sérum C",
    status: "running",
    phases: running,
    startedAt: secondsAgo(267),
    now,
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["queued", "running", "done", "failed", "stopped"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          widths[(parameters.width as keyof typeof widths) ?? "card"],
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiAgentFlowCard>

export default meta
type Story = StoryObj<typeof meta>

const strip = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLElement>("[data-slot=flow-strip] > span"),
  ).map((segment) => segment.dataset.state)

const segment = (root: HTMLElement, state: string) =>
  root.querySelector(
    `[data-slot=flow-strip] > [data-state=${state}]`,
  ) as HTMLElement

const phase = (root: HTMLElement, title: string) =>
  within(root).getByRole("button", { name: new RegExp(`^${title}`) })

/* Na conversa abre sozinha: a fase com alguém trabalhando vem aberta, as outras fechadas. */
export const Running: Story = {
  name: "Rodando (fases e agentes)",
  parameters: { width: "row" },
  render: (args) => (
    <MultiAgentFlow
      {...args}
      verb={{ running: "Montando campanha:", done: "Montou a campanha:" }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = canvas.getByRole("button", { name: /^Montando campanha:/ })
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await expect(row).toHaveTextContent(/\(3\/7 etapas\), 3 de 7 etapas/)
    await expect(row).toHaveTextContent(/4\smin\s27\ss/)
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Montando campanha: Lançamento Sérum C, 3 de 7 etapas",
    )
    await expect(phase(canvasElement, "Pesquisa")).toHaveAccessibleName(
      "Pesquisa , 2 de 2, concluída",
    )
    await expect(phase(canvasElement, "Pesquisa")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await expect(phase(canvasElement, "Textos")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    const live = canvasElement.querySelector(
      "[data-slot=plan-task][data-status=running]",
    ) as HTMLElement
    await expect(live).toHaveTextContent(/em andamento$/)
    await expect(live.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(
      canvas.getByText("revisar os anúncios").closest("li"),
    ).toHaveTextContent(/na fila$/)
    await userEvent.click(phase(canvasElement, "Pesquisa"))
    await waitFor(() =>
      expect(canvas.getByText("comparou 3 concorrentes")).toBeVisible(),
    )
    phase(canvasElement, "Pesquisa").focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText("comparou 3 concorrentes")).toBeNull(),
    )
    phase(canvasElement, "Pesquisa").blur()
  },
}

/* No cartão acima do composer fica fechado; o clique abre as fases. */
export const RunningCard: Story = {
  name: "Rodando no cartão acima do composer",
  play: async ({ canvas, canvasElement }) => {
    const card = canvas.getByRole("button", {
      name: "Fluxo: Lançamento Sérum C, 3 de 7 etapas",
    })
    await expect(card).toHaveAttribute("aria-expanded", "false")
    await expect(card).toHaveAttribute("data-slot", "multi-agent-flow-trigger")
    await expect(strip(canvasElement)).toEqual(["done", "active", "upcoming"])
    const pulse = getComputedStyle(segment(canvasElement, "active"))
    await expect(pulse.animationName).toBe("pulse")
    await expect(pulse.animationDuration).toBe("2s")
    await expect(
      getComputedStyle(segment(canvasElement, "done")).animationName,
    ).toBe("none")
    await expect(card).toHaveTextContent(/3\/7/)
    await userEvent.click(card)
    await expect(card).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText("escrevendo 4 legendas")).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(card).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvas.queryByText("escrevendo 4 legendas")).toBeNull(),
    )
    card.blur()
  },
}

/* Concluído: só o cabeçalho, com o selo verde, o tempo total e a faixa cheia. */
export const Done: Story = {
  name: "Concluído",
  args: { status: "done", phases: finished, duration: 760 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvas.getByText("Fluxo: Lançamento Sérum C, concluído, 7 de 7 etapas"),
    ).toHaveClass("sr-only")
    await expect(canvas.getByText("Concluído")).toBeInTheDocument()
    await expect(strip(canvasElement)).toEqual(["done", "done", "done"])
    await expect(
      canvasElement.querySelector("[data-slot=multi-agent-flow-card]"),
    ).toHaveTextContent(/12\smin\s40\ss/)
  },
}

/* Falhou: abre direto e só na fase que travou, com o agente em vermelho e o seguinte parado. */
export const Failed: Story = {
  name: "Falhou",
  args: { status: "failed", phases: failed, duration: 545 },
  play: async ({ canvas, canvasElement }) => {
    const card = canvas.getByRole("button", {
      name: "Fluxo: Lançamento Sérum C, falhou na etapa 6 de 7",
    })
    await expect(card).toHaveAttribute("aria-expanded", "true")
    await expect(strip(canvasElement)).toEqual(["done", "done", "failed"])
    await expect(
      canvasElement.querySelectorAll("[data-slot=plan-phase]"),
    ).toHaveLength(1)
    await expect(phase(canvasElement, "Mídia")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    const broken = canvasElement.querySelector(
      "[data-slot=plan-task][data-status=failed]",
    ) as HTMLElement
    await expect(broken).toHaveTextContent(/perdeu a permissão/)
    await expect(broken).toHaveTextContent(/falhou$/)
    await expect(
      canvasElement.querySelector("[data-slot=plan-task][data-status=paused]"),
    ).toHaveTextContent(/parado$/)
    await userEvent.click(card)
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-slot=plan-phases]")).toBeNull(),
    )
    await userEvent.click(card)
    await waitFor(() =>
      expect(canvas.getByText(/perdeu a permissão/)).toBeVisible(),
    )
    card.blur()
  },
}

/* Interrompido pela pessoa: o selo neutro e a fase em que parou em cinza na faixa. */
export const Stopped: Story = {
  name: "Interrompido",
  args: { status: "stopped", phases: stopped, duration: 330 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvas.getByText("Fluxo: Lançamento Sérum C, cancelado na etapa 4 de 7"),
    ).toHaveClass("sr-only")
    await expect(canvas.getByText("Cancelado")).toBeInTheDocument()
    await expect(strip(canvasElement)).toEqual(["done", "stopped", "upcoming"])
  },
}

/* Com movimento reduzido o segmento ativo da faixa para de pulsar; a cor ainda diz qual fase roda. */
export const ReducedMotion: Story = {
  name: "Faixa parada com movimento reduzido",
  decorators: [
    (Story) => (
      <div data-motion="reduce">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(strip(canvasElement)).toEqual(["done", "active", "upcoming"])
    const active = segment(canvasElement, "active")
    await expect(getComputedStyle(active).animationName).toBe("none")
    await expect(getComputedStyle(active).opacity).toBe("1")
    await expect(getComputedStyle(active).backgroundColor).not.toBe(
      getComputedStyle(segment(canvasElement, "upcoming")).backgroundColor,
    )
  },
}

/* Na fila: o cartão com o selo "Na fila" e a faixa vazia; na conversa, a linha fechada, sem brilho. */
export const Queued: Story = {
  name: "Na fila",
  parameters: { width: "row" },
  args: { status: "queued", phases: queued, startedAt: undefined },
  render: (args) => (
    <div className="grid gap-3">
      <MultiAgentFlowCard {...args} data-testid="card" />
      <MultiAgentFlow {...args} data-testid="row" />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card")
    await expect(within(card).queryByRole("button")).toBeNull()
    await expect(
      within(card).getByText("Fluxo: Lançamento Sérum C, na fila, 7 etapas"),
    ).toHaveClass("sr-only")
    await expect(within(card).getByText("Na fila")).toBeVisible()
    await expect(within(card).getByText("0/7")).toBeVisible()
    await expect(strip(card)).toEqual(["upcoming", "upcoming", "upcoming"])
    const row = within(canvas.getByTestId("row")).getByRole("button")
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(row).toHaveTextContent(
      /^Na fila: Lançamento Sérum C\(0\/7 etapas\), 0 de 7 etapas/,
    )
    await expect(row.querySelector("[data-slot=work-row-status]")).toBeNull()
    await expect(
      row.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await expect(
      row.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Na fila: Lançamento Sérum C, 7 etapas")
  },
}

/* Na conversa, a linha que terminou vem fechada: a palavra do estado e o tempo total; abre para ver as fases. */
export const FinishedRows: Story = {
  name: "Concluído, falhou e interrompido na conversa",
  parameters: { width: "row" },
  args: { startedAt: undefined },
  render: (args) => (
    <div className="grid gap-1">
      <MultiAgentFlow
        {...args}
        status="done"
        phases={finished}
        duration={760}
      />
      <MultiAgentFlow
        {...args}
        status="failed"
        phases={failed}
        duration={545}
      />
      <MultiAgentFlow
        {...args}
        status="stopped"
        phases={stopped}
        duration={330}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [done, broken, halted] = canvas.getAllByRole("button")
    for (const row of [done, broken, halted])
      await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(done).toHaveTextContent(
      /^Rodou o fluxo Lançamento Sérum C\(7\/7 etapas\), 7 de 7 etapas/,
    )
    await expect(done).toHaveTextContent(/12\smin\s40\ss/)
    await expect(done?.querySelector("[data-slot=work-row-status]")).toBeNull()
    await expect(within(broken as HTMLElement).getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(broken).toHaveTextContent(/^Rodar o fluxo/)
    await expect(
      within(halted as HTMLElement).getByText("interrompido"),
    ).toHaveAttribute("data-tone", "neutral")
    await expect(
      canvasElement.querySelectorAll("[data-slot=work-row-title]")[2],
    ).toHaveAttribute(
      "title",
      "Rodar o fluxo Lançamento Sérum C, cancelado na etapa 4 de 7",
    )
    await userEvent.click(broken as HTMLElement)
    await waitFor(() =>
      expect(canvas.getByText(/perdeu a permissão/)).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText(/perdeu a permissão/)).toBeNull(),
    )
    ;(broken as HTMLElement).blur()
  },
}

const showAll = fn()

/* Dois rodando: o da frente, estático, com a contagem e duas bordas atrás; o clique mostra todos. */
export const Stacked: Story = {
  name: "Vários fluxos empilhados",
  render: (args) => (
    <MultiAgentFlowStack
      onShowAll={showAll}
      flows={[
        args,
        {
          name: "Black Friday de dezembro",
          phases: [media("running", "queued")],
          startedAt: secondsAgo(40),
          now,
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    showAll.mockClear()
    const card = canvas.getByRole("button", {
      name: "2 fluxos rodando. Na frente: Lançamento Sérum C, 3 de 7 etapas",
    })
    await expect(card).not.toHaveAttribute("aria-expanded")
    await expect(card).toHaveTextContent(/\+1 fluxo/)
    const stack = canvasElement.querySelector(
      "[data-slot=multi-agent-flow-stack]",
    ) as HTMLElement
    await expect(
      stack.querySelectorAll(":scope > span[aria-hidden=true]"),
    ).toHaveLength(2)
    await expect(getComputedStyle(stack).paddingTop).toBe("10px")
    await expect(
      canvasElement.querySelectorAll("[data-slot=multi-agent-flow-card]"),
    ).toHaveLength(1)
    await userEvent.click(card)
    await expect(showAll).toHaveBeenCalledOnce()
    await userEvent.keyboard("{Enter}")
    await expect(showAll).toHaveBeenCalledTimes(2)
    await expect(canvas.queryByText("escrevendo 4 legendas")).toBeNull()
    card.blur()
  },
}

/* A fase que começa a rodar abre sozinha e a que termina recolhe. */
function NextPhase(props: React.ComponentProps<typeof MultiAgentFlow>) {
  const [moved, setMoved] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setMoved, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <MultiAgentFlow
      {...props}
      phases={
        moved
          ? [research, writing("done", "done"), media("running", "queued")]
          : running
      }
    />
  )
}

export const NextPhaseStarts: Story = {
  name: "Próxima fase começa",
  parameters: { width: "row" },
  render: (args) => <NextPhase {...args} />,
  play: async ({ canvasElement }) => {
    await expect(phase(canvasElement, "Textos")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(phase(canvasElement, "Mídia")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await waitFor(() =>
      expect(phase(canvasElement, "Mídia")).toHaveAttribute(
        "aria-expanded",
        "true",
      ),
    )
    await expect(phase(canvasElement, "Textos")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
  },
}

/* Em 360px o nome trunca e o resto da linha cabe: contagem, pílula, selo, tempo e faixa. */
export const Mobile: Story = {
  name: "No celular",
  parameters: { width: "phone" },
  render: (args) => (
    <div className="grid gap-3">
      <MultiAgentFlowStack
        flows={[
          args,
          {
            name: "Black Friday de dezembro",
            phases: [media("running", "queued")],
          },
        ]}
      />
      <MultiAgentFlowCard
        {...args}
        status="done"
        phases={finished}
        duration={760}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("+1 fluxo")).toBeVisible()
    await expect(canvas.getByText("Concluído")).toBeVisible()
    for (const card of canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=multi-agent-flow-card]",
    )) {
      await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
      const bar = card.querySelector("[data-slot=flow-strip]") as HTMLElement
      await expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(
        card.getBoundingClientRect().right,
      )
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}
