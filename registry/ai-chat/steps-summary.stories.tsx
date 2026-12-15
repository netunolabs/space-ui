import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconMessageCircle,
  IconPalette,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { formatCompact } from "./chat-format"
import { StepsSummary } from "./steps-summary"
import { WorkRow, WorkRowLines } from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Trabalho/Resumo de etapas",
  component: StepsSummary,
  tags: ["autodocs"],
  args: {
    segments: [
      { verb: { running: "Lendo", done: "Leu" }, object: "48 comentários" },
      {
        verb: { running: "Consultando", done: "Consultou" },
        object: "métricas de 6 posts",
      },
    ],
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "waiting"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepsSummary>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const answer = (text: string) => (
  <p className="mt-1 px-2 text-sm leading-[22px] text-foreground">{text}</p>
)

const posts = [
  "carrossel Kit Natal",
  "Reels Rotina da noite",
  "post Sérum C",
  "Reels Presente em 3 passos",
  "carrossel Guia de presentes",
  "post Bastidores da fábrica",
]

const durations = [2, 2, undefined, 3, 2, undefined]

const commentsRow = (
  <WorkRow
    icon={IconMessageCircle}
    verb="Leu"
    object="48 comentários do carrossel Kit Natal"
    duration={3}
  />
)

const finishedSteps = (
  <>
    {commentsRow}
    {posts.map((post, index) => (
      <WorkRow
        key={post}
        icon={IconChartBar}
        verb="Consultou métricas do"
        object={post}
        duration={durations[index]}
      />
    ))}
  </>
)

/* O resumo é a fronteira: abre sozinho, fica no presente e o passo atual corre. */
export const Live: Story = {
  name: "Ao vivo no presente, com brilho",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 12_000)
    return (
      <StepsSummary
        {...args}
        status="running"
        segments={[
          { verb: { running: "Lendo", done: "Leu" }, object: "48 comentários" },
          {
            verb: { running: "Consultando", done: "Consultou" },
            object: "métricas de 4 posts",
          },
        ]}
      >
        {commentsRow}
        {posts.slice(0, 2).map((post) => (
          <WorkRow
            key={post}
            icon={IconChartBar}
            verb="Consultou métricas do"
            object={post}
            duration={2}
          />
        ))}
        <WorkRow
          icon={IconChartBar}
          verb={{
            running: "Consultando métricas do",
            done: "Consultou métricas do",
          }}
          object="post Sérum C"
          status="running"
          startedAt={startedAt}
        />
      </StepsSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Lendo 48 comentários, consultando métricas de 4 posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "live")
    const verbs = button.querySelectorAll("[data-slot=shine-text][data-active]")
    await expect(verbs).toHaveLength(2)
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    await expect(canvas.getByText("post Sérum C")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Lendo 48 comentários, consultando métricas de 4 posts",
    )
  },
}

const atEnd = (box: HTMLElement) =>
  box.scrollTop + box.clientHeight >= box.scrollHeight - 1

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

/* Ao vivo e mais alto que 240px: a caixa rola, acompanha o fim e solta quando a pessoa rola para cima. */
export const LiveScrolling: Story = {
  name: "Ao vivo, rolando e acompanhando o fim",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 4000)
    const [count, setCount] = React.useState(3)
    return (
      <div className="grid gap-3">
        <StepsSummary {...args} status="running">
          {finishedSteps}
          {posts.slice(0, count).map((post) => (
            <WorkRow
              key={post}
              icon={IconChartBar}
              verb="Consultou o alcance do"
              object={post}
              duration={2}
            />
          ))}
          <WorkRow
            icon={IconChartBar}
            verb={{
              running: "Consultando o alcance do",
              done: "Consultou o alcance do",
            }}
            object="Reels Presente em 3 passos"
            status="running"
            startedAt={startedAt}
          />
        </StepsSummary>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          disabled={count >= posts.length}
          onClick={() => setCount(count + 1)}
        >
          Mais um passo
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Etapas" }),
    )
    await expect(region.getBoundingClientRect().height).toBe(240)
    await waitFor(() => expect(atEnd(region)).toBe(true))
    await waitFor(() =>
      expect(fade(canvasElement, "top")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "bottom")).not.toHaveAttribute(
      "data-shown",
    )
    const more = canvas.getByRole("button", { name: "Mais um passo" })
    await userEvent.click(more)
    await waitFor(() =>
      expect(canvas.getAllByText(posts[3]).length).toBeGreaterThan(1),
    )
    await waitFor(() => expect(atEnd(region)).toBe(true))
    region.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await userEvent.click(more)
    await waitFor(() =>
      expect(canvas.getAllByText(posts[4]).length).toBeGreaterThan(1),
    )
    await expect(region.scrollTop).toBe(0)
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    more.blur()
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

/* Terminado, vai para o passado e apaga inteiro, logo acima da resposta. */
export const Done: Story = {
  name: "Concluído no passado (apagado)",
  args: { status: "done" },
  render: (args) => (
    <>
      <StepsSummary {...args}>
        {commentsRow}
        <WorkRow
          icon={IconChartBar}
          verb="Consultou métricas de"
          object="6 posts de dezembro"
          duration={9}
        />
      </StepsSummary>
      {answer(
        "Os comentários do Kit Natal estão bons: 41 elogios, 5 perguntas sobre entrega e 2 reclamações de preço. Separei as 5 perguntas para responder hoje.",
      )}
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Leu 48 comentários, consultou métricas de 6 posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await expect(canvas.queryByText("6 posts de dezembro")).toBeNull()
  },
}

export const Failed: Story = {
  name: "Com erro (não apaga)",
  args: { status: "error", failed: 1 },
  render: (args) => (
    <StepsSummary {...args}>
      {commentsRow}
      <WorkRow
        icon={IconChartBar}
        verb="Consultou métricas de"
        object="5 posts de dezembro"
        duration={8}
      />
      <WorkRow
        icon={IconChartBar}
        verb="Consultar métricas do"
        object="Reels Presente em 3 passos"
        status="error"
      />
    </StepsSummary>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Leu 48 comentários, consultou métricas de 6 posts (1 falhou)",
    })
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(canvas.getByText("(1 falhou)")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Leu 48 comentários, consultou métricas de 6 posts: 1 falhou",
    )
    await userEvent.click(button)
    await waitFor(() => expect(canvas.getByText("falhou")).toBeVisible())
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText("falhou")).toBeNull())
    button.blur()
  },
}

/* Sem linhas para mostrar, `{cond && linhas}` falso não vira um botão que abre vazio. */
export const NoDetail: Story = {
  name: "Sem detalhe para abrir",
  args: { status: "done", children: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("48 comentários")).toBeVisible()
  },
}

/* Só esperando: força total, sem botão. */
export const Waiting: Story = {
  name: "Só aguardando aprovação",
  args: {
    status: "waiting",
    segments: [
      { verb: "Aguardando aprovação para", object: "agendar 3 posts" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(canvas.getByText("agendar 3 posts")).toBeVisible()
  },
}

/* O passo atual no lugar da contagem, com o ícone e o tempo que corre. */
export const RollUp: Story = {
  name: "Linha única ao vivo (mostra o passo atual)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return (
      <StepsSummary
        {...args}
        status="running"
        current={{
          icon: IconPalette,
          verb: "Gerando",
          object: "imagem 2 de 4",
          startedAt,
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("imagem 2 de 4")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Gerando imagem 2 de 4")
    const time = canvasElement.querySelector("time") as HTMLElement
    const first = time.textContent
    await expect(first).toMatch(/^1[45]\ss/)
    await waitFor(() => expect(time.textContent).not.toBe(first), {
      timeout: 2500,
    })
  },
}

/* Cada passo numa linha sem recuo, dentro da caixa de até 240px. Enter e Espaço alternam. */
export const Expanded: Story = {
  name: "Expandido com cada passo",
  args: { status: "done", defaultOpen: true, onOpenChange: fn() },
  render: (args) => (
    <>
      <StepsSummary {...args}>{finishedSteps}</StepsSummary>
      {answer(
        "Os comentários do Kit Natal estão bons: 41 elogios, 5 perguntas sobre entrega e 2 reclamações de preço.",
      )}
    </>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText("post Bastidores da fábrica")).toBeVisible()
    const child = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-nested] > [data-slot=work-row] > [data-slot=work-row-header]",
    )
    await expect(getComputedStyle(child as HTMLElement).paddingLeft).toBe("0px")
    await expect(canvas.queryByRole("region")).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    button.blur()
  },
}

/* Um passo que abre o próprio detalhe tira a caixa de 240px: linha que abre não fica numa caixa que rola. */
export const ExpandableSteps: Story = {
  name: "Com um passo que abre (sem caixa)",
  args: { status: "done", defaultOpen: true },
  render: (args) => (
    <StepsSummary {...args}>
      {finishedSteps}
      {posts.slice(0, 3).map((post) => (
        <WorkRow
          key={post}
          icon={IconChartBar}
          verb="Consultou o alcance do"
          object={post}
          duration={2}
        />
      ))}
      <WorkRow
        icon={IconChartBar}
        verb="Consultou o alcance do"
        object="Reels Presente em 3 passos"
        duration={3}
      >
        <WorkRowLines>
          <p>
            <b>Alcance</b>: {formatCompact(31_700)}
          </p>
        </WorkRowLines>
      </WorkRow>
    </StepsSummary>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: /Reels Presente em 3 passos/ }),
    ).toHaveAttribute("aria-expanded", "false")
    const viewport = canvasElement.querySelector<HTMLElement>(
      "[data-slot=detail-box-scroll]",
    ) as HTMLElement
    await expect(getComputedStyle(viewport).maxHeight).toBe("none")
    await expect(viewport.getBoundingClientRect().height).toBeGreaterThan(240)
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* Ao terminar, recolhe sozinho; se a pessoa abriu ou fechou, a escolha dela fica. */
export const SettlesClosed: Story = {
  name: "Recolhe ao terminar",
  render: function Render(args) {
    const [done, setDone] = React.useState(false)
    return (
      <div className="grid gap-3">
        <StepsSummary {...args} status={done ? "done" : "running"}>
          {commentsRow}
        </StepsSummary>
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
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Terminar" }))
    await expect(header(canvasElement)).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await waitFor(() => expect(canvas.getAllByText("Leu")).toHaveLength(1))
    ;(document.activeElement as HTMLElement).blur()
  },
}
