import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { PlanChecklist, type PlanItem, PlanItemList } from "./plan-checklist"

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const weekPlan: PlanItem[] = [
  { id: "ler", text: "Ler as métricas da semana", status: "done" },
  { id: "escolher", text: "Escolher os 3 melhores posts", status: "active" },
  { id: "resumo", text: "Escrever o resumo", status: "pending" },
  {
    id: "pautas",
    text: "Sugerir pautas para a semana que vem",
    status: "pending",
  },
]

const meta = {
  title: "AI Chat/Trabalho/Checklist do plano",
  component: PlanChecklist,
  tags: ["autodocs"],
  args: { items: weekPlan, status: "running" },
  argTypes: {
    status: { control: "inline-radio", options: ["running", "done"] },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]",
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlanChecklist>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]") as HTMLElement

const item = (root: HTMLElement, status: string) =>
  root.querySelector<HTMLElement>(
    `[data-slot=plan-item][data-status=${status}]`,
  ) as HTMLElement

const glyphColor = (row: HTMLElement) =>
  getComputedStyle(row.querySelector("svg") as SVGElement).color

/* O verbo brilha, o item ativo vem no título e em destaque na lista; o corpo já abre. */
export const Updating: Story = {
  name: "Atualizando o plano (brilho)",
  args: {
    explanation:
      "Escolho pelos salvamentos, não pelas curtidas: é o que mais vendeu em novembro.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Atualizando o plano Escolher os 3 melhores posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(
      button.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(canvas.getByRole("list")).toBeVisible()
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByRole("list")).toBeNull())
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByRole("list")).toBeVisible())
    button.blur()
  },
}

/* Terminado, apaga e troca o item pela contagem; recolhido, a lista sai do DOM. */
export const Updated: Story = {
  name: "Plano atualizado (apagado)",
  args: {
    status: "done",
    items: [
      { id: "ler", text: "Ler as métricas da semana", status: "done" },
      { id: "escolher", text: "Escolher os 3 melhores posts", status: "done" },
      { id: "resumo", text: "Escrever o resumo", status: "active" },
      {
        id: "pautas",
        text: "Sugerir pautas para a semana que vem",
        status: "pending",
      },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Atualizou o plano 2 de 4 feitos",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      header(canvasElement).querySelector(
        "[data-slot=shine-text][data-active]",
      ),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Atualizou o plano: 2 de 4 feitos")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByRole("list")).toBeVisible())
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(button)
    await waitFor(() => expect(canvas.queryByRole("list")).toBeNull())
    button.blur()
  },
}

/* Um item sozinho: o quadrado vazio e apagado, e a palavra para o leitor de tela. */
export const ItemPending: Story = {
  name: "Item pendente",
  render: () => (
    <PlanItemList
      aria-label="Plano"
      items={[{ text: "Escrever o resumo", status: "pending" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "pending")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Escrever o resumo, pendente",
    )
    await expect(canvas.getByText(", pendente")).toHaveClass("sr-only")
    await expect(row).toHaveClass("text-muted-foreground")
    await expect(getComputedStyle(row).paddingTop).toBe("2px")
    await expect(row.querySelector("svg")?.getBoundingClientRect().width).toBe(
      14,
    )
  },
}

/* Em destaque: fundo da página com a sombra de controle, texto 500 com brilho. */
export const ItemActive: Story = {
  name: "Item em andamento",
  render: () => (
    <PlanItemList
      aria-label="Plano"
      items={[{ text: "Escolher os 3 melhores posts", status: "active" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "active")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Escolher os 3 melhores posts, em andamento",
    )
    await expect(row.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(getComputedStyle(row).boxShadow).not.toBe("none")
    await expect(getComputedStyle(row).fontWeight).toBe("500")
    await expect(getComputedStyle(row).paddingTop).toBe("4px")
  },
}

/* Feito: o quadrado marcado em verde e o texto riscado e apagado. */
export const ItemDone: Story = {
  name: "Item feito",
  render: () => (
    <PlanItemList
      aria-label="Plano"
      items={[{ text: "Ler as métricas da semana", status: "done" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "done")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Ler as métricas da semana, feito",
    )
    await expect(
      getComputedStyle(canvas.getByText("Ler as métricas da semana"))
        .textDecorationLine,
    ).toBe("line-through")
    await expect(row).toHaveClass("text-faint-foreground")
    await expect(glyphColor(row)).not.toBe(getComputedStyle(row).color)
  },
}

/* Uma etapa que falhou tinge a linha de vermelho e o cabeçalho conta a falha. */
export const ItemFailed: Story = {
  name: "Item falhou",
  args: {
    status: "done",
    defaultOpen: true,
    items: [
      {
        text: "Ler as métricas da semana no Instagram",
        status: "done",
      },
      { text: "Ler as métricas da semana no Meta Ads", status: "done" },
      {
        text: "Ler as métricas do TikTok: a conta pediu login de novo",
        status: "failed",
      },
      { text: "Escolher os 3 melhores posts", status: "active" },
      { text: "Escrever o resumo", status: "pending" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Atualizou o plano 2 de 5 feitos 1 falhou",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    const word = canvas.getByText("1 falhou")
    await expect(word).toHaveClass("text-status-danger-text")
    const row = item(canvasElement, "failed")
    await expect(row).toHaveTextContent(/pediu login de novo, falhou$/)
    await expect(row).toHaveClass("text-status-danger-text")
    await expect(getComputedStyle(row).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

/* Em 360px o cabeçalho usa o resumo curto; o item longo trunca e o `title` guarda o inteiro. */
export const Mobile: Story = {
  name: "No celular",
  parameters: { narrow: true },
  args: {
    items: [
      {
        text: "Ler as métricas da semana no Instagram e no Meta Ads",
        status: "done",
      },
      {
        text: "Escrever o resumo com os 3 melhores posts e o que eles têm em comum",
        summary: "Escrever o resumo",
        status: "active",
      },
      { text: "Sugerir pautas", status: "pending" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Atualizando o plano Escrever o resumo",
      }),
    ).toHaveAttribute("aria-expanded", "true")
    const heading = canvasElement.querySelector(
      "[data-slot=work-row-title]",
    ) as HTMLElement
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth)
    const text = item(canvasElement, "active").querySelector<HTMLElement>(
      "[data-slot=shine-text]",
    ) as HTMLElement
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    await expect(text).toHaveAttribute(
      "title",
      "Escrever o resumo com os 3 melhores posts e o que eles têm em comum",
    )
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

/* O plano que termina recolhe sozinho; o que volta a rodar abre de novo. */
function FinishingPlan(props: React.ComponentProps<typeof PlanChecklist>) {
  const [running, setRunning] = React.useState(true)
  React.useEffect(() => {
    const timer = window.setTimeout(setRunning, 400, false)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <div className="grid gap-2">
      <PlanChecklist {...props} status={running ? "running" : "done"} />
      <PlanChecklist {...props} status={running ? "done" : "running"} />
    </div>
  )
}

export const FinishesAndCollapses: Story = {
  name: "Termina e recolhe sozinho",
  render: (args) => <FinishingPlan {...args} />,
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole("button")
    await expect(first).toHaveAttribute("aria-expanded", "true")
    await expect(second).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(first).toHaveAttribute("aria-expanded", "false"))
    await expect(first).toHaveAccessibleName(/^Atualizou o plano/)
    await expect(second).toHaveAttribute("aria-expanded", "true")
    await expect(second).toHaveAccessibleName(/^Atualizando o plano/)
  },
}
