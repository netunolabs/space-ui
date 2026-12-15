import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMessageCircle } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import type { DateInput } from "./chat-format"
import { DetailBox } from "./detail-box"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowStatus,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const comments: [string, string][] = [
  ["@ana.souza", "Amei o kit! Chega antes do dia 24?"],
  ["@carol.mendes", "Comprei pra minha mãe, ela vai amar"],
  ["@julia_f", "Tem versão sem perfume?"],
  ["@bruna.lima", "O sérum é o mesmo do kit de novembro?"],
  ["@patricia.r", "Achei caro pelo tamanho"],
  ["@mari.costa", "Que embalagem linda!"],
  ["@lu.andrade", "Frete grátis pra Recife?"],
  ["@fernanda.s", "Já pedi o meu, chegou em 2 dias"],
  ["@rafa.oliveira", "Dá pra trocar o hidratante pelo protetor?"],
  ["@thais.m", "Melhor presente de amigo secreto"],
  ["@gabi.nunes", "Vocês entregam em Portugal?"],
  ["@leticia.p", "O cupom NATAL10 vale no kit?"],
  ["@camila.t", "Usei a semana toda, pele outra"],
  ["@isa.rocha", "Tem no site ou só no app?"],
  ["@bia.santos", "Quanto tempo dura o sérum?"],
  ["@nat.alves", "Comprei dois, um pra mim"],
]

function CommentList({
  items,
  more,
}: {
  items: [string, string][]
  more?: number
}) {
  return (
    <ul className="grid text-[13px] leading-5 text-muted-foreground">
      {items.map(([user, text], index) => (
        <li key={`${index}-${user}`} className="flex min-w-0 gap-2 py-0.5">
          <span className="shrink-0 font-medium text-foreground">{user}</span>
          <span className="min-w-0">{text}</span>
        </li>
      ))}
      {more ? (
        <li className="py-0.5 text-xs leading-5 text-faint-foreground">
          e mais {more} comentários
        </li>
      ) : null}
    </ul>
  )
}

type CommentsRowProps = {
  verb: string
  object: string
  status?: WorkRowStatus
  duration?: number
  startedAt?: DateInput
  children: React.ReactNode
}

/* A caixa entra no painel de uma linha de trabalho aberta, como na conversa. */
function CommentsRow({
  verb,
  object,
  status = "done",
  duration,
  startedAt,
  children,
}: CommentsRowProps) {
  return (
    <WorkRowRoot status={status} collapsible defaultOpen>
      <WorkRowHeader>
        <WorkRowIcon icon={IconMessageCircle} />
        <WorkRowTitle title={`${verb} ${object}`}>
          <WorkRowVerb>{verb}</WorkRowVerb>{" "}
          <WorkRowObject>{object}</WorkRowObject>
        </WorkRowTitle>
        <WorkRowDuration seconds={duration} startedAt={startedAt} />
      </WorkRowHeader>
      <WorkRowPanel>{children}</WorkRowPanel>
    </WorkRowRoot>
  )
}

const meta = {
  title: "AI Chat/Trabalho/Caixa de detalhe",
  component: DetailBox,
  tags: ["autodocs"],
  args: { label: "Comentários lidos", nested: true },
  argTypes: {
    size: {
      control: "select",
      options: ["summary", "detail", "reasoning", "delegation"],
    },
    status: { control: "select", options: ["ready", "loading", "error"] },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DetailBox>

export default meta
type Story = StoryObj<typeof meta>

const box = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=detail-box]") as HTMLElement

const scroller = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(
    "[data-slot=detail-box-scroll]",
  ) as HTMLElement

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )

const distanceToEnd = (element: HTMLElement) =>
  element.scrollHeight - element.scrollTop - element.clientHeight

/* Sem transbordar não há esmaecido, região nem parada de Tab. */
export const Fits: Story = {
  name: "Cabe",
  render: (args) => (
    <CommentsRow verb="Leu" object="3 comentários do Reels Rotina da noite">
      <DetailBox {...args}>
        <CommentList
          items={[
            ["@ana.souza", "Qual a ordem certa, sérum antes do hidratante?"],
            ["@julia_f", "Uso toda noite, minha pele mudou"],
            ["@isa.rocha", "Tem no site ou só no app?"],
          ]}
        />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const area = scroller(canvasElement)
    await expect(area).not.toHaveAttribute("tabindex")
    await expect(area).not.toHaveAttribute("role")
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await expect(fade(canvasElement, "bottom")).not.toHaveAttribute(
      "data-shown",
    )
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* Rola até 240px: esmaece só o lado que transborda e entra no Tab para rolar pelo teclado. */
export const Scrolls: Story = {
  name: "Rola com esmaecido em cima e embaixo",
  args: { size: "summary" },
  render: (args) => (
    <CommentsRow
      verb="Leu"
      object="148 comentários do carrossel Kit Natal"
      duration={9}
    >
      <DetailBox {...args}>
        <CommentList items={comments.slice(0, 14)} more={134} />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Comentários lidos",
    })
    await expect(region.getBoundingClientRect().height).toBe(240)
    await expect(region).toHaveAttribute("tabindex", "0")
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.scrollTop = (region.scrollHeight - region.clientHeight) / 2
    await waitFor(() =>
      expect(fade(canvasElement, "top")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown")
    await expect(fade(canvasElement, "top")).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    region.scrollTop = region.scrollHeight
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).not.toHaveAttribute("data-shown"),
    )
    region.scrollTop = (region.scrollHeight - region.clientHeight) / 2
    region.blur()
  },
}

function LiveComments(args: React.ComponentProps<typeof DetailBox>) {
  const [count, setCount] = React.useState(8)
  const [startedAt] = React.useState(() => Date.now() - 4000)
  React.useEffect(() => {
    if (count >= 40) return
    const id = window.setTimeout(() => setCount((value) => value + 1), 500)
    return () => window.clearTimeout(id)
  }, [count])
  const items = Array.from(
    { length: count },
    (_, index) => comments[index % comments.length] as [string, string],
  )
  return (
    <CommentsRow
      verb="Lendo"
      object={`${count} comentários do carrossel Kit Natal`}
      status="running"
      startedAt={startedAt}
    >
      <DetailBox {...args}>
        <CommentList items={items} />
      </DetailBox>
    </CommentsRow>
  )
}

/* Chegam comentários e a caixa segue o fim; rolou para cima, para de seguir até voltar ao fim. */
export const Following: Story = {
  name: "Acompanhando o fim ao vivo",
  args: { size: "summary", follow: true, label: "Comentários chegando" },
  render: (args) => <LiveComments {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await canvas.findByRole(
      "region",
      { name: "Comentários chegando" },
      { timeout: 4000 },
    )
    const area = scroller(canvasElement)
    const rows = () => area.querySelectorAll("li").length
    const nextRow = async () => {
      const seen = rows()
      await waitFor(() => expect(rows()).toBeGreaterThan(seen), {
        timeout: 2000,
      })
      await frames()
    }
    await nextRow()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
    area.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await nextRow()
    await expect(area.scrollTop).toBe(0)
    await expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown")
    area.scrollTop = area.scrollHeight
    await waitFor(() => expect(distanceToEnd(area)).toBeLessThanOrEqual(4))
    await nextRow()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
  },
}

/* A última linha chega no mesmo render em que o ao vivo acaba, como a resposta de uma delegação. */
function LastComment(args: React.ComponentProps<typeof DetailBox>) {
  const [count, setCount] = React.useState(14)
  return (
    <div className="grid justify-items-start gap-2">
      <CommentsRow verb="Leu" object="15 comentários do Reels Kit Natal">
        <DetailBox {...args} follow={count < 15}>
          <CommentList items={comments.slice(0, count)} />
        </DetailBox>
      </CommentsRow>
      <button type="button" onClick={() => setCount(15)}>
        Terminar
      </button>
    </div>
  )
}

/* Quem estava no fim vê o que chega junto com o fim do `follow`. */
export const FollowEndsWithLastLine: Story = {
  name: "Última linha chega com o fim do ao vivo",
  args: { size: "summary", label: "Comentários chegando" },
  render: (args) => <LastComment {...args} />,
  play: async ({ canvas }) => {
    const area = await canvas.findByRole("region", {
      name: "Comentários chegando",
    })
    await waitFor(() => expect(distanceToEnd(area)).toBeLessThanOrEqual(4))
    await userEvent.click(canvas.getByRole("button", { name: "Terminar" }))
    await expect(area.querySelectorAll("li")).toHaveLength(15)
    await frames()
    await frames()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
  },
}

/* O esqueleto só aparece depois do atraso, com fade, e o leitor ouve "Carregando". */
export const Loading: Story = {
  name: "Carregando (esqueleto)",
  args: { status: "loading", loadingDelay: 600 },
  render: (args) => (
    <CommentsRow
      verb="Leu"
      object="148 comentários do carrossel Kit Natal"
      duration={9}
    >
      <DetailBox {...args} />
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status", { name: "Carregando" })
    await expect(status).not.toHaveAttribute("data-visible")
    await waitFor(() => expect(getComputedStyle(status).opacity).toBe("1"), {
      timeout: 3000,
    })
    await expect(status).toHaveAttribute("data-visible")
    await expect(getComputedStyle(status).animationName).toBe("fade")
    await expect(getComputedStyle(status).animationDuration).toBe("0.2s")
    const bars = status.querySelectorAll("[data-slot=skeleton]")
    await expect(bars).toHaveLength(3)
    await expect(bars[1]?.getBoundingClientRect().width).toBeLessThan(
      bars[0]?.getBoundingClientRect().width ?? 0,
    )
    for (const bar of bars) {
      await expect(getComputedStyle(bar).animationName).toBe("pulse")
      await expect(getComputedStyle(bar).animationDuration).toBe("2s")
    }
    await expect(canvasElement.textContent).not.toMatch(/carregando/i)
  },
}

/* Mede na página quanto o esqueleto esperou: o efeito de layout roda antes do timer, que nasce num useEffect. */
function TimedLoading(args: React.ComponentProps<typeof DetailBox>) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const frame = ref.current
    if (!frame) return
    const start = performance.now()
    const watch = new MutationObserver(() => {
      if (!frame.querySelector("[data-slot=detail-box-skeleton][data-visible]"))
        return
      frame.dataset.waited = String(Math.floor(performance.now() - start))
      watch.disconnect()
    })
    watch.observe(frame, { attributes: true, subtree: true })
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={ref} data-testid="timed">
      <CommentsRow
        verb="Leu"
        object="148 comentários do carrossel Kit Natal"
        duration={9}
      >
        <DetailBox {...args} />
      </CommentsRow>
    </div>
  )
}

/* Sem `loadingDelay`, o esqueleto espera os 150 ms do padrão: um carregamento mais rápido não pisca. */
export const DefaultDelay: Story = {
  name: "Carregando no atraso padrão (150 ms)",
  args: { status: "loading" },
  render: (args) => <TimedLoading {...args} />,
  play: async ({ canvas }) => {
    const frame = canvas.getByTestId("timed")
    await waitFor(() => expect(frame.dataset.waited).toBeDefined())
    const waited = Number(frame.dataset.waited)
    await expect(waited).toBeGreaterThanOrEqual(145)
    await expect(waited).toBeLessThan(300)
    await expect(
      canvas.getByRole("status", { name: "Carregando" }),
    ).toHaveAttribute("data-visible")
  },
}

const manyComments = Array.from(
  { length: 40 },
  (_, index) => comments[index % comments.length] as [string, string],
)

/* A delegação traz as linhas de outro agente: o teto sobe para 640px antes de rolar. */
export const DelegationCap: Story = {
  name: "Teto da delegação (640px)",
  args: { size: "delegation", label: "Trabalho de Controle de verba" },
  render: (args) => (
    <CommentsRow verb="Leu" object="40 comentários do Reels Kit Natal">
      <DetailBox {...args}>
        <CommentList items={manyComments} />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Trabalho de Controle de verba",
    })
    await expect(getComputedStyle(region).maxHeight).toBe("640px")
    await expect(region.getBoundingClientRect().height).toBe(640)
    await expect(region.scrollHeight).toBeGreaterThan(640)
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
  },
}

type RetryingCommentsProps = React.ComponentProps<typeof DetailBox> & {
  outcome: "ready" | "error"
}

function RetryingComments({ outcome, ...args }: RetryingCommentsProps) {
  const [status, setStatus] = React.useState(args.status ?? "error")
  const retry = () => {
    args.onRetry?.()
    setStatus("loading")
    window.setTimeout(setStatus, 700, outcome)
  }
  return (
    <CommentsRow
      verb="Leu"
      object="148 comentários do carrossel Kit Natal"
      duration={9}
    >
      <DetailBox {...args} status={status} onRetry={retry}>
        <CommentList items={comments.slice(0, 11)} more={137} />
      </DetailBox>
    </CommentsRow>
  )
}

/* O erro é anunciado; a nova tentativa que falha volta ao erro com o foco ainda na caixa. */
export const Failed: Story = {
  name: "Erro com 'Tentar de novo'",
  args: { status: "error", size: "summary", onRetry: fn() },
  render: (args) => <RetryingComments {...args} outcome="error" />,
  play: async ({ args, canvas, canvasElement }) => {
    const message = canvas.getByRole("alert")
    await expect(message).toHaveTextContent(
      "Não deu para carregar os detalhes.",
    )
    await expect(message.parentElement).toHaveClass("text-status-danger-text")
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(retry.getBoundingClientRect().height).toBe(28)
    await expect(retry).toHaveAttribute("data-variant", "raised")
    await expect(getComputedStyle(retry).borderTopWidth).toBe("0px")
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("status", { name: "Carregando" }),
    ).toBeInTheDocument()
    await expect(box(canvasElement)).toHaveFocus()
    await canvas.findByRole("alert", undefined, { timeout: 2000 })
    await expect(box(canvasElement)).toHaveFocus()
    await expect(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    ).toBeVisible()
    box(canvasElement).blur()
  },
}

/* "Tentar de novo" carrega na hora; o foco vai para a caixa e não se perde com o botão. */
export const RetryLoads: Story = {
  name: "Tentar de novo carrega",
  args: { status: "error", size: "summary", onRetry: fn() },
  render: (args) => <RetryingComments {...args} outcome="ready" />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("status", { name: "Carregando" }),
    ).toBeInTheDocument()
    await expect(box(canvasElement)).toHaveFocus()
    await canvas.findByText("@carol.mendes", undefined, { timeout: 2000 })
    await expect(box(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("alert")).toBeNull()
    box(canvasElement).blur()
  },
}
