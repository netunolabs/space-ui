import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { ReasoningImage, ReasoningRow } from "./reasoning-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Trabalho/Linha do raciocínio",
  component: ReasoningRow,
  tags: ["autodocs"],
  argTypes: {
    status: { control: "select", options: ["running", "done", "stopped"] },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReasoningRow>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const tone =
  "A pessoa quer tom leve e até 150 caracteres. O guia da marca evita a palavra barato."

const plan =
  "Vou partir das legendas de novembro que tiveram mais salvamentos: frase curta, um benefício e uma pergunta no fim. Três opções, uma sobre presente, uma sobre rotina e uma sobre o kit."

const thoughts = (
  <>
    <p>{tone}</p>
    <p>{plan}</p>
  </>
)

/* Sem texto ainda (o primeiro pedaço vazio do streaming), a linha é estática; o tempo só aparece depois de 1 s. */
export const Thinking: Story = {
  name: "Pensando (brilho, tempo depois de 1 s)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now())
    return (
      <ReasoningRow {...args} status="running" startedAt={startedAt}>
        {""}
      </ReasoningRow>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(canvasElement.querySelector("time")).toBeNull()
    await waitFor(
      () =>
        expect(canvasElement.querySelector("time")).toHaveTextContent("2 s"),
      { timeout: 3500 },
    )
    await expect(titleOf(canvasElement)).toHaveAttribute("title", "Pensando")
  },
}

const notes = [
  "O carrossel Kit Natal teve 48,2 mil de alcance e CPA de R$ 12,40.",
  "O Reels Rotina da noite salvou mais, mas o alcance caiu 12%.",
  "O público de interesse cansou: a frequência passou de 3,1.",
  "Quinta e sexta à noite rendem mais salvamentos.",
  "O guia pede emoji só no fim e nunca a palavra barato.",
  "A pergunta no fim puxa comentário; as três opções vão ter uma.",
  "Antes de mandar, confiro o limite de 150 caracteres de cada uma.",
  "Sigo com as três legendas e mostro o antes e depois.",
  "A de presente abre com a embalagem; a de rotina, com o sérum.",
  "A do kit fala do preço por item, sem dizer barato.",
  "Se a pessoa pedir mais curto, corto a pergunta do fim.",
]

const later = [
  "A legenda de rotina pode citar o passo a passo da noite.",
  "A de presente fecha com a pergunta sobre quem vai ganhar o kit.",
  "Falta só conferir as hashtags da campanha de dezembro.",
]

const atEnd = (box: HTMLElement) =>
  box.scrollTop + box.clientHeight >= box.scrollHeight - 1

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

/* Abre sozinha enquanto é a linha mais nova; a rolagem acompanha o texto até a pessoa rolar para cima. */
export const Streaming: Story = {
  name: "Pensando com o texto chegando",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 4000)
    const [count, setCount] = React.useState(0)
    return (
      <div className="grid gap-3">
        <ReasoningRow {...args} status="running" startedAt={startedAt}>
          {thoughts}
          {[...notes, ...later.slice(0, count)].map((line) => (
            <p key={line}>{line}</p>
          ))}
        </ReasoningRow>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          disabled={count >= later.length}
          onClick={() => setCount(count + 1)}
        >
          Chegar mais texto
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Pensando… 4 segundos/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText(tone)).toBeVisible()
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Raciocínio" }),
    )
    await waitFor(() => expect(atEnd(region)).toBe(true))
    const more = canvas.getByRole("button", { name: "Chegar mais texto" })
    await userEvent.click(more)
    await waitFor(() => expect(canvas.getByText(later[0])).toBeInTheDocument())
    await waitFor(() => expect(atEnd(region)).toBe(true))
    region.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await userEvent.click(more)
    await waitFor(() => expect(canvas.getByText(later[1])).toBeInTheDocument())
    await expect(region.scrollTop).toBe(0)
    more.blur()
  },
}

/* Terminada: apagada e recolhida. O texto só entra no DOM quando abre. */
export const Done: Story = {
  name: "Pensou por 3 s (apagada)",
  args: { status: "done", duration: 3, children: thoughts },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Pensou por 3 segundos",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Pensou por 3 segundos",
    )
    await expect(canvas.queryByText(tone)).toBeNull()
    await userEvent.click(button)
    await waitFor(() => expect(canvas.getByText(tone)).toBeVisible())
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText(tone)).toBeNull())
    button.blur()
  },
}

export const Quick: Story = {
  name: "Pensou (até 1 s, sem tempo)",
  args: {
    status: "done",
    duration: 0.8,
    children: <p>É só trocar a hashtag. Sigo com a legenda aprovada.</p>,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: "Pensou" })).toBeVisible()
    await expect(canvasElement.querySelector("time")).toBeNull()
    await expect(titleOf(canvasElement)).toHaveAttribute("title", "Pensou")
  },
}

/* Texto de 13px na linha funda; uma imagem do raciocínio vira "[Imagem: …]". Enter e Espaço alternam. */
export const Expanded: Story = {
  name: "Expandida",
  args: {
    status: "done",
    duration: 4,
    defaultOpen: true,
    onOpenChange: fn(),
    children: (
      <>
        {thoughts}
        <p>
          <ReasoningImage alt="foto do Kit Natal sobre a mesa" />
        </p>
      </>
    ),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    await expect(button).toHaveAttribute("aria-expanded", "true")
    const text = canvas.getByText(tone)
    await expect(getComputedStyle(text).fontSize).toBe("13px")
    await expect(
      canvas.getByText("[Imagem: foto do Kit Natal sobre a mesa]"),
    ).toBeVisible()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    button.blur()
  },
}

/* Mais alto que 320px, o texto rola numa região com parada de Tab e esmaecido embaixo. */
export const Long: Story = {
  name: "Expandida e longa",
  args: {
    status: "done",
    duration: 88,
    defaultOpen: true,
    children: (
      <>
        {thoughts}
        {notes.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Raciocínio" }),
    )
    await expect(region.getBoundingClientRect().height).toBe(320)
    await expect(
      canvas.getByRole("button", { name: "Pensou por 1 minuto e 28 segundos" }),
    ).toHaveTextContent(/^Pensou por 1\smin\s28\ss/)
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

export const Stopped: Story = {
  name: "Interrompida",
  args: {
    status: "stopped",
    duration: 12,
    children: (
      <p>
        Comparando o CPA do Kit Natal com o de novembro, o aumento veio do
        público de interesse
      </p>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("interrompido")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Pensou por 12 segundos: interrompido",
    )
    await expect(
      canvas.getByRole("button", {
        name: "Pensou por 12 segundos interrompido",
      }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* Recolhe ao terminar, a não ser que a pessoa tenha escolhido: a de baixo foi fechada e aberta de novo. */
export const Settles: Story = {
  name: "Recolhe ao terminar",
  render: function Render(args) {
    const [done, setDone] = React.useState(false)
    const row = {
      status: done ? ("done" as const) : ("running" as const),
      duration: done ? 4 : undefined,
    }
    return (
      <div className="grid gap-3">
        <ReasoningRow {...args} {...row} data-testid="untouched">
          {thoughts}
        </ReasoningRow>
        <ReasoningRow {...args} {...row} data-testid="chosen">
          <p>{plan}</p>
        </ReasoningRow>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          onClick={() => setDone(true)}
        >
          Terminar
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const [untouched, chosen] = ["untouched", "chosen"].map(
      (id) => header(canvas.getByTestId(id)) as HTMLElement,
    )
    await expect(untouched).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(chosen)
    await expect(chosen).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(chosen)
    await expect(chosen).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Terminar" }))
    await expect(untouched).toHaveAttribute("aria-expanded", "false")
    await expect(chosen).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.queryByText(tone)).toBeNull())
    await expect(canvas.getByText(plan)).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}
