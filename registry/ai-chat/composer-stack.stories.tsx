import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconHandStop } from "@tabler/icons-react"
import type * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ComposerStack, StackCard } from "./composer-stack"
import {
  ModelFallbackCard,
  PlanModeCard,
  type StackTask,
  TasksCard,
} from "./composer-stack.cards"

const tasks: StackTask[] = [
  {
    id: "ler",
    label: "Ler os comentários dos últimos 30 dias",
    status: "done",
  },
  {
    id: "datas",
    label: "Checar as datas comemorativas de dezembro",
    status: "pending",
  },
  {
    id: "pautas",
    label: "Separar 3 pautas para a semana do Natal",
    status: "running",
  },
  {
    id: "salvos",
    label: "Levantar os posts com mais salvamentos",
    status: "done",
  },
  {
    id: "motivo",
    label: "Escrever o motivo de cada pauta",
    status: "pending",
  },
]

/* O composer é de outro lote: a caixa só marca onde a pilha se apoia. */
function Scene({
  children,
  hint = "Mande mais instruções ou espere terminar",
}: {
  children?: React.ReactNode
  hint?: string
}) {
  return (
    <div className="w-[min(100%,46rem)] p-4">
      {children}
      <div className="h-28 rounded-xl bg-background px-4 pt-3 text-sm text-faint-foreground shadow-composer ring-1 ring-border">
        {hint}
      </div>
    </div>
  )
}

/* A captura sai sem o anel de foco, como no protótipo; o foco já foi conferido antes. */
const blur = () => (document.activeElement as HTMLElement | null)?.blur()

const meta = {
  title: "AI Chat/Composer/Pilha acima do composer",
  component: ComposerStack,
  tags: ["autodocs"],
  args: { onStackedChange: fn() },
  render: (args) => (
    <Scene>
      <ComposerStack {...args} />
    </Scene>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof ComposerStack>

export default meta
type Story = StoryObj<typeof meta>

export const OneCollapsed: Story = {
  name: "Um cartão recolhido",
  args: {
    children: <TasksCard label="Tarefas da Pesquisa de pauta" tasks={tasks} />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region", {
      name: "Tarefas da Pesquisa de pauta",
    })
    const header = within(card).getByRole("button", { name: /Tarefas/ })
    await expect(header).toHaveAttribute("aria-expanded", "false")
    await expect(header).toHaveTextContent("2/5 concluídas")
    await expect(within(card).queryByRole("list")).toBeNull()
    await expect(header.getBoundingClientRect().height).toBe(36)
  },
}

export const Open: Story = {
  name: "Aberto",
  args: {
    children: <TasksCard label="Tarefas da Pesquisa de pauta" tasks={tasks} />,
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("button", { name: /Tarefas/ })
    await expect(header).toHaveAttribute("data-slot", "stack-card-header")
    await step("abre e o foco desce para a linha de recolher", async () => {
      await userEvent.click(header)
      await expect(header).toHaveAttribute("aria-expanded", "true")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Recolher tarefas" }),
        ).toHaveFocus(),
      )
    })
    await step("recolhe e o foco volta ao cabeçalho", async () => {
      await userEvent.keyboard("{Enter}")
      await expect(header).toHaveAttribute("aria-expanded", "false")
      await waitFor(() => expect(header).toHaveFocus())
    })
    await step("abre de novo pelo teclado", async () => {
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(canvas.getAllByRole("listitem")).toHaveLength(5),
      )
    })
    blur()
  },
}

const stackedCards = [
  <StackCard
    key="approval"
    label="Aprovação necessária"
    icon={IconHandStop}
    iconTone="warning"
    title="Aprovação necessária"
    summary="Publicar o carrossel Kit Natal no Instagram"
  />,
  <TasksCard key="tasks" label="Tarefas da Pesquisa de pauta" tasks={tasks} />,
  <ModelFallbackCard key="model" from="Opus 5.5" to="Sonnet 4.6" />,
]

export const PeekingEdges: Story = {
  name: "Vários com bordas aparecendo atrás",
  args: { defaultStacked: true, children: stackedCards },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const cards = canvas.getAllByRole("region")
    await expect(cards).toHaveLength(1)
    await expect(cards[0]).toHaveAccessibleName(
      "Aprovação necessária e mais 2 cartões",
    )
    const header = within(cards[0]).getByRole("button")
    await expect(header).toHaveAccessibleName(
      "Aprovação necessária Publicar o carrossel Kit Natal no Instagram e mais 2 cartões",
    )
    await expect(
      canvasElement.querySelectorAll(
        "[data-slot=composer-stack-peek] > [aria-hidden]",
      ),
    ).toHaveLength(2)
  },
}

/* Com um cartão atrás, a contagem falada fica no singular. */
export const PeekingOne: Story = {
  name: "Dois, com um cartão atrás",
  args: { defaultStacked: true, children: stackedCards.slice(0, 2) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region")
    await expect(card).toHaveAccessibleName(
      "Aprovação necessária e mais 1 cartão",
    )
    await expect(within(card).getByRole("button")).toHaveAccessibleName(
      "Aprovação necessária Publicar o carrossel Kit Natal no Instagram e mais 1 cartão",
    )
  },
}

export const StackExpanded: Story = {
  name: "Vários, abertos com um clique",
  args: { defaultStacked: true, children: stackedCards },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("button", { name: /mais 2/ })
    const controlled = (header.getAttribute("aria-controls") ?? "").split(" ")
    await expect(controlled).toHaveLength(2)
    for (const id of controlled)
      await expect(
        canvasElement.ownerDocument.getElementById(id),
      ).not.toBeVisible()
    header.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onStackedChange).toHaveBeenCalledWith(false)
    await expect(
      canvasElement.querySelectorAll("[data-slot=stack-card]"),
    ).toHaveLength(3)
    await waitFor(() =>
      expect(
        within(
          canvas.getByRole("region", { name: "Aprovação necessária" }),
        ).getByText("Publicar o carrossel Kit Natal no Instagram")
          .parentElement,
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("status", { name: "Modelo trocado" }),
    ).toBeVisible()
    await expect(canvas.queryByText("+2")).toBeNull()
    blur()
  },
}

export const AgentTasks: Story = {
  name: "Tarefas do agente (2/5)",
  args: {
    children: (
      <TasksCard
        label="Tarefas da Pesquisa de pauta"
        tasks={tasks}
        defaultOpen
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const items = canvas.getAllByRole("listitem")
    await expect(items.map((item) => item.dataset.status)).toEqual([
      "running",
      "pending",
      "pending",
      "done",
      "done",
    ])
    await expect(items[0]).toHaveTextContent(
      "Separar 3 pautas para a semana do Natal, em andamento",
    )
    await expect(items[4]).toHaveTextContent(/, feita$/)
    await expect(
      canvasElement.querySelector("[data-slot=shine-icon]"),
    ).not.toBeNull()
  },
}

export const PlanMode: Story = {
  name: "Modo planejamento ativo",
  args: { children: <PlanModeCard onExit={fn()} /> },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region", { name: "Modo planejamento" })
    await expect(card).toHaveTextContent(
      "Propõe o plano e espera o seu ok antes de agir",
    )
    const exit = within(card).getByRole("button", {
      name: "Sair do modo planejamento",
    })
    await expect(exit.getBoundingClientRect().width).toBe(36)
    await userEvent.click(exit)
    const onExit = (args.children as React.ReactElement<{ onExit: () => void }>)
      .props.onExit
    await expect(onExit).toHaveBeenCalledOnce()
    blur()
  },
}

export const ModelFallback: Story = {
  name: "Aviso de troca de modelo",
  args: {
    children: (
      <ModelFallbackCard from="Opus 5.5" to="Sonnet 4.6" onDismiss={fn()} />
    ),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole("status")
    await expect(status).toHaveTextContent(
      "Modelo trocado O Opus 5.5 está sobrecarregado, então usei o Sonnet 4.6 neste pedido",
    )
    await userEvent.click(
      within(status).getByRole("button", { name: "Dispensar" }),
    )
    const onDismiss = (
      args.children as React.ReactElement<{ onDismiss: () => void }>
    ).props.onDismiss
    await expect(onDismiss).toHaveBeenCalledOnce()
    blur()
  },
}

const manyTasks: StackTask[] = [
  ...tasks,
  {
    id: "horarios",
    label: "Ver os melhores horários de dezembro",
    status: "pending",
  },
  {
    id: "concorrentes",
    label: "Olhar os posts de Natal dos concorrentes",
    status: "pending",
  },
  {
    id: "hashtags",
    label: "Separar as hashtags de cada pauta",
    status: "pending",
  },
  { id: "resumo", label: "Mandar o resumo para a Ana", status: "pending" },
]

/* Com mais tarefas do que cabem, a lista rola e o Tab chega nela. */
export const ManyTasks: Story = {
  name: "Muitas tarefas (a lista rola)",
  args: {
    children: (
      <TasksCard
        label="Tarefas da Pesquisa de pauta"
        tasks={manyTasks}
        defaultOpen
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const list = await canvas.findByRole("region", { name: "Lista de tarefas" })
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    await expect(canvas.getAllByRole("listitem")).toHaveLength(9)
    canvas.getByRole("button", { name: /Tarefas/ }).focus()
    await userEvent.tab()
    await expect(list).toHaveFocus()
    blur()
  },
}

export const Empty: Story = {
  name: "Sem cartões (some)",
  args: { children: null },
  render: (args) => (
    <Scene hint="Peça algo à Mídia paga. Use @ para citar campanhas e posts">
      <ComposerStack {...args} />
    </Scene>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=composer-stack]"),
    ).toBeNull()
    await expect(within(canvasElement).queryByRole("region")).toBeNull()
  },
}
