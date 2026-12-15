import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChartBar, IconPencil } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const surface = "flex flex-col rounded-xl p-3 ring-1 ring-border"

const lastRow = (
  <WorkRow
    icon={IconChartBar}
    verb="Consultou"
    object="métricas de 3 campanhas no Meta Ads"
    duration={7}
  />
)

const meta = {
  title: "AI Chat/Trabalho/Indicador de trabalho",
  component: WorkingIndicator,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        {lastRow}
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkingIndicator>

export default meta
type Story = StoryObj<typeof meta>

const box = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=working-indicator] > div")

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=working-indicator] [aria-live]")

function Toggles({
  visible,
  onVisibleChange,
  onNextTurn,
}: {
  visible: boolean
  onVisibleChange: (visible: boolean) => void
  onNextTurn?: () => void
}) {
  return (
    <div className="mt-3 flex gap-2">
      <Button
        size="xs"
        variant="outline"
        aria-pressed={!visible}
        onClick={() => onVisibleChange(!visible)}
      >
        Esconder o indicador
      </Button>
      {onNextTurn && (
        <Button size="xs" variant="outline" onClick={onNextTurn}>
          Próximo turno
        </Button>
      )}
    </div>
  )
}

/* Sem giro, só o brilho. O leitor ouve uma vez por turno quem está trabalhando; esconder esvazia a região e mostrar não repete. */
export const Working: Story = {
  name: "Trabalhando",
  render: function Render(args) {
    const [visible, setVisible] = React.useState(true)
    const [turn, setTurn] = React.useState(1)
    return (
      <>
        <WorkingIndicator
          {...args}
          visible={visible}
          announcement="Mídia paga está trabalhando"
          turnId={turn}
        />
        <Toggles
          visible={visible}
          onVisibleChange={setVisible}
          onNextTurn={() => setTurn(turn + 1)}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const label = canvas.getByText("Trabalhando…")
    await waitFor(() => expect(label).toBeVisible())
    await expect(label).toHaveAttribute("data-active")
    const indicator = box(canvasElement) as HTMLElement
    await expect(indicator.querySelector("svg")).toBeNull()
    const entering = getComputedStyle(indicator)
    await expect(entering.transitionProperty).toBe(
      "grid-template-rows, opacity, margin-top",
    )
    await expect(entering.transitionDuration).toBe("0.18s")
    await expect(entering.transitionTimingFunction).toBe(
      "cubic-bezier(0.16, 1, 0.3, 1)",
    )
    const region = live(canvasElement) as HTMLElement
    await expect(region).toHaveAttribute("role", "status")
    await waitFor(() =>
      expect(region).toHaveTextContent("Mídia paga está trabalhando"),
    )
    const toggle = canvas.getByRole("button", { name: "Esconder o indicador" })
    await userEvent.click(toggle)
    await expect(indicator).toHaveAttribute("aria-hidden", "true")
    await waitFor(() => expect(region).toBeEmptyDOMElement(), { timeout: 300 })
    const leaving = getComputedStyle(indicator)
    await expect(leaving.transitionProperty).toBe(
      "opacity, grid-template-rows, margin-top",
    )
    await expect(leaving.transitionDuration).toBe("0.12s, 0s, 0s")
    await expect(leaving.transitionDelay).toBe("0s, 0.12s, 0.12s")
    await waitFor(() => expect(label).not.toBeVisible())
    await waitFor(() =>
      expect(indicator.getBoundingClientRect().height).toBe(0),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(label).toBeVisible())
    await new Promise((resolve) => window.setTimeout(resolve, 100))
    await expect(region).toBeEmptyDOMElement()
    const next = canvas.getByRole("button", { name: "Próximo turno" })
    await userEvent.click(next)
    await waitFor(() =>
      expect(region).toHaveTextContent("Mídia paga está trabalhando"),
    )
    const second = region.firstElementChild
    await userEvent.click(next)
    await waitFor(() => expect(region.firstElementChild).not.toBe(second))
    await expect(region).toHaveTextContent("Mídia paga está trabalhando")
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Com o raciocínio chegando, vira "Pensando…", que abre e fecha pelo teclado. */
export const Thinking: Story = {
  name: "Pensando (expansível)",
  args: {
    reasoning: (
      <p>
        O CPA do Kit Natal subiu 18% desde segunda. O público de interesse
        cansou: a frequência passou de 3,1. Vale testar o criativo novo antes de
        mexer na verba.
      </p>
    ),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Pensando…" })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByText(/O CPA do Kit Natal/)).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    button.blur()
  },
}

export const CustomLabel: Story = {
  name: "Rótulo próprio ('Esperando o Meta Ads responder')",
  args: { label: "Esperando o Meta Ads responder…" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("Esperando o Meta Ads responder…"),
    ).toHaveAttribute("data-active")
  },
}

/* Depois de "Parar": o quadrado de 14px e o brilho até o agente confirmar. */
export const Stopping: Story = {
  name: "Parando ('Parada pedida')",
  args: { stopping: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Parada pedida")).toHaveAttribute(
      "data-active",
    )
    const icon = box(canvasElement)?.querySelector("svg")
    await expect(icon?.getBoundingClientRect().width).toBe(14)
    await expect(canvas.queryByText("Trabalhando…")).toBeNull()
  },
}

function WritingRow() {
  const [startedAt] = React.useState(() => Date.now() - 5000)
  return (
    <WorkRow
      icon={IconPencil}
      verb={{ running: "Escrevendo", done: "Escreveu" }}
      object="3 legendas para o Kit Natal"
      status="running"
      startedAt={startedAt}
    />
  )
}

/* A última linha ao vivo já mostra o verbo: o indicador fica fechado, fora da árvore de acessibilidade. */
export const Hidden: Story = {
  name: "Escondido",
  args: { visible: false },
  decorators: [
    (Story) => (
      <>
        <WritingRow />
        <Story />
      </>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const indicator = box(canvasElement) as HTMLElement
    await expect(indicator).toHaveAttribute("aria-hidden", "true")
    await expect(indicator.getBoundingClientRect().height).toBe(0)
    await expect(canvas.getByText("Trabalhando…")).not.toBeVisible()
  },
}

/* Com movimento reduzido o rótulo fica parado, sem a faixa do brilho, e o indicador entra e sai sem transição. */
export const ReducedMotion: Story = {
  name: "Movimento reduzido (parado)",
  decorators: [
    (Story) => (
      <div data-motion="reduce" className="flex flex-col">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [visible, setVisible] = React.useState(true)
    return (
      <>
        <WorkingIndicator {...args} visible={visible} />
        <Toggles visible={visible} onVisibleChange={setVisible} />
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const label = canvas.getByText("Trabalhando…")
    await expect(label).toBeVisible()
    await expect(label).toHaveAttribute("data-active")
    const ink = getComputedStyle(label)
    await expect(ink.animationName).toBe("none")
    await expect(ink.backgroundImage).toBe("none")
    await expect(ink.color).not.toBe("rgba(0, 0, 0, 0)")
    const indicator = box(canvasElement) as HTMLElement
    await expect(getComputedStyle(indicator).transitionProperty).toBe("none")
    await userEvent.click(
      canvas.getByRole("button", { name: "Esconder o indicador" }),
    )
    await expect(getComputedStyle(indicator).transitionProperty).toBe("none")
    await expect(indicator.getBoundingClientRect().height).toBe(0)
    await expect(label).not.toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Numa conversa vazia, só aparece depois de 1,5 s de trabalho seguido. */
export const Delayed: Story = {
  name: "Na conversa vazia, depois de 1,5 s",
  args: { delay: 1500 },
  play: async ({ canvas, canvasElement }) => {
    await expect(box(canvasElement)).toHaveAttribute("aria-hidden", "true")
    await waitFor(
      () => expect(canvas.getByText("Trabalhando…")).toBeVisible(),
      { timeout: 2500 },
    )
  },
}
