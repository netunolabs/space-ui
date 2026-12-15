import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCalendarTime, IconChartBar } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ReasoningRow } from "./reasoning-row"
import { StepsSummary } from "./steps-summary"
import { type TurnDetail, TurnSummary } from "./turn-summary"
import { WorkRow } from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Trabalho/Resumo do turno",
  component: TurnSummary,
  tags: ["autodocs"],
  argTypes: {
    status: { control: "select", options: ["running", "done"] },
    detail: {
      control: "select",
      options: ["idle", "loading", "error", "ready"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TurnSummary>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const announcer = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=turn-summary-announcer]")

const loadingName = { name: "Carregando os detalhes" }

const answer = (
  <p className="mt-1 px-2 text-sm leading-[22px] text-foreground">
    Pronto. Montei o calendário de 14 a 20 de dezembro com 6 posts.
  </p>
)

const readPosts = {
  verb: { running: "Lendo", done: "Leu" },
  object: "32 posts do @lumicosmeticos",
}

const calendar = (
  <WorkRow
    icon={IconCalendarTime}
    verb="Montou"
    object="o calendário de 14 a 20 dez"
    duration={21}
  />
)

const turnRows = (
  <>
    <ReasoningRow duration={4}>
      <p>
        Seis posts na semana, sem repetir formato dois dias seguidos. Quinta e
        sexta à noite rendem mais salvamentos.
      </p>
    </ReasoningRow>
    <StepsSummary
      segments={[
        readPosts,
        {
          verb: { running: "Consultando", done: "Consultou" },
          object: "métricas de 12 posts",
        },
      ]}
    />
    <StepsSummary
      segments={[
        { verb: "Pesquisou", object: "3 termos" },
        { verb: "Abriu", object: "5 páginas" },
      ]}
    />
    {calendar}
  </>
)

/* O tempo corre na tinta do objeto e o verbo brilha. */
export const Running: Story = {
  name: "Trabalhando · 12 s (brilho)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 12_000)
    return (
      <TurnSummary {...args} status="running" startedAt={startedAt}>
        <StepsSummary segments={[readPosts]} />
        <StepsSummary
          status="running"
          current={{
            icon: IconChartBar,
            verb: "Consultando métricas de",
            object: "12 posts",
          }}
          segments={[]}
        />
      </TurnSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Trabalhando 12/ })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(
      button.querySelector("[data-slot=shine-text][data-active]"),
    ).not.toBeNull()
    const time = canvasElement.querySelector<HTMLElement>(
      "[data-slot=elapsed-time]",
    )
    await expect(getComputedStyle(time as HTMLElement).fontWeight).toBe("500")
    await waitFor(() => expect(time).toHaveTextContent(/1[34] s/), {
      timeout: 2500,
    })
  },
}

/* Apagado, só a resposta fica aberta. O mouse parado 80 ms sobre a linha pede o detalhe; de passagem, não. */
export const Done: Story = {
  name: "Trabalhou por 1 min 28 s (apagado)",
  args: { duration: 88, onLoad: fn() },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("idle")
    return (
      <>
        <TurnSummary
          {...args}
          detail={detail}
          onLoad={() => {
            args.onLoad?.()
            setDetail("ready")
          }}
        >
          {turnRows}
        </TurnSummary>
        {answer}
      </>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Trabalhou por 1 minuto e 28 segundos",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Trabalhou por 1 minuto e 28 segundos")
    await userEvent.hover(button)
    await userEvent.unhover(button)
    await new Promise((resolve) => window.setTimeout(resolve, 200))
    await expect(args.onLoad).not.toHaveBeenCalled()
    await userEvent.hover(button)
    await waitFor(() => expect(args.onLoad).toHaveBeenCalledOnce())
    await userEvent.unhover(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
  },
}

export const NoDuration: Story = {
  name: "Trabalhou (sem tempo)",
  args: {
    children: <StepsSummary segments={[{ verb: "Leu", object: "12 posts" }]} />,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: "Trabalhou" }),
    ).toBeVisible()
    await expect(canvasElement.querySelector("time")).toBeNull()
  },
}

/* Esqueleto mudo com nome para o leitor de tela, nunca o texto "Carregando…". */
export const Loading: Story = {
  name: "Expandido carregando",
  args: { duration: 88, defaultOpen: true, detail: "loading" },
  play: async ({ canvas, canvasElement }) => {
    const skeleton = canvas.getByRole("status", loadingName)
    await waitFor(() => expect(skeleton).toHaveAttribute("data-visible"))
    await expect(skeleton).toHaveAttribute("data-slot", "detail-box-skeleton")
    await expect(
      skeleton.querySelectorAll("[data-slot=skeleton]"),
    ).toHaveLength(3)
    await expect(canvas.queryByText(/Carregando/)).toBeNull()
    await expect(announcer(canvasElement)).toBeEmptyDOMElement()
  },
}

/* Abrir pelo teclado com o detalhe ainda `idle` pede o detalhe; o leitor ouve o carregamento e a chegada. */
export const LoadsOnOpen: Story = {
  name: "Abre e carrega o detalhe",
  args: { duration: 88, onLoad: fn() },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("idle")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onLoad={() => {
          args.onLoad?.()
          setDetail("loading")
          window.setTimeout(() => setDetail("ready"), 400)
        }}
      >
        {turnRows}
      </TurnSummary>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Trabalhou por 1 minuto e 28 segundos",
    })
    const live = announcer(canvasElement) as HTMLElement
    await expect(live).toHaveAttribute("aria-live", "polite")
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(args.onLoad).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toBeVisible(),
    )
    await waitFor(() =>
      expect(live).toHaveTextContent("Carregando os detalhes"),
    )
    await waitFor(() =>
      expect(canvas.getByText("o calendário de 14 a 20 dez")).toBeVisible(),
    )
    await waitFor(() => expect(live).toHaveTextContent("Detalhes carregados"))
    await expect(button).toHaveFocus()
    await expect(args.onLoad).toHaveBeenCalledOnce()
    button.blur()
  },
}

/* A linha aninhada com os resumos e as linhas do turno; o Tab entra nas linhas que abrem. Abre e fecha em 150 ms. */
export const Expanded: Story = {
  name: "Expandido",
  args: { duration: 88, defaultOpen: true },
  render: (args) => (
    <>
      <TurnSummary {...args}>{turnRows}</TurnSummary>
      {answer}
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = header(canvasElement) as HTMLElement
    await expect(row).toHaveAttribute("aria-expanded", "true")
    const nested = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-nested]",
    )
    await expect(getComputedStyle(nested as HTMLElement).rowGap).toBe("8px")
    await expect(canvas.getByText("o calendário de 14 a 20 dez")).toBeVisible()
    const panelOf = () =>
      row.parentElement?.querySelector<HTMLElement>(
        ":scope > [data-slot$=panel]",
      )
    const panel = panelOf() as HTMLElement
    const motion = getComputedStyle(panel)
    await expect(motion.transitionProperty).toBe("height, opacity")
    await expect(motion.transitionDuration).toBe("0.15s")
    await expect(motion.transitionTimingFunction).toBe(
      "cubic-bezier(0, 0, 0.2, 1)",
    )
    await userEvent.click(row)
    await waitFor(() => expect(panel).toHaveAttribute("data-ending-style"), {
      interval: 10,
    })
    await waitFor(() => expect(panelOf()).toBeNull())
    await userEvent.click(row)
    await waitFor(() =>
      expect(canvas.getByText("o calendário de 14 a 20 dez")).toBeVisible(),
    )
    await expect(row).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Pensou por 4 segundos" }),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* O botão elevado de 28px: o anel do --control-shadow e o ícone na cor --icon. */
export const LoadFailed: Story = {
  name: "Falhou ao carregar, com 'Tentar de novo'",
  args: { duration: 88, defaultOpen: true, detail: "error", onRetry: fn() },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Não deu para carregar os detalhes.").parentElement,
    ).toHaveClass("text-status-danger-text")
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(retry).toHaveAccessibleDescription(
      "Não deu para carregar os detalhes.",
    )
    await expect(retry.getBoundingClientRect().height).toBe(28)
    await expect(retry).toHaveAttribute("data-variant", "raised")
    const style = getComputedStyle(retry)
    await expect(style.paddingLeft).toBe("8px")
    await expect(style.borderTopWidth).toBe("0px")
    await expect(retry).toHaveClass("shadow-control")
    await expect(retry).not.toHaveClass("shadow-xs")
    await expect(style.boxShadow).not.toBe("none")
    const icon = retry.querySelector("svg") as SVGElement
    await expect(icon).toHaveClass("text-icon")
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    retry.blur()
  },
}

/* "Tentar de novo" carrega de verdade; o foco passa ao esqueleto e, com o detalhe, à lista. */
export const Retry: Story = {
  name: "Tentar de novo carrega o detalhe",
  args: { duration: 88, defaultOpen: true },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("error")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onRetry={() => {
          setDetail("loading")
          window.setTimeout(() => setDetail("ready"), 300)
        }}
      >
        <StepsSummary segments={[readPosts]} />
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(canvas.getByText("o calendário de 14 a 20 dez")).toBeVisible(),
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-nested]"),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* A nova tentativa falha de novo: o foco volta para o novo "Tentar de novo", nunca para o body. */
export const RetryFails: Story = {
  name: "Tentar de novo falha outra vez",
  args: { duration: 88, defaultOpen: true },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("error")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onRetry={() => {
          setDetail("loading")
          window.setTimeout(() => setDetail("error"), 300)
        }}
      >
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Tentar de novo" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Tentar de novo" }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement).blur()
  },
}

export const Older: Story = {
  name: "Atividade anterior para carregar",
  args: { duration: 400, defaultOpen: true, onLoadOlder: fn() },
  render: (args) => (
    <TurnSummary {...args}>
      <StepsSummary segments={[{ verb: "Escreveu", object: "6 legendas" }]} />
      {calendar}
    </TurnSummary>
  ),
  play: async ({ args, canvas }) => {
    const more = canvas.getByRole("button", {
      name: "Carregar atividade anterior",
    })
    await expect(more.getBoundingClientRect().height).toBe(24)
    await expect(
      (more.parentElement as HTMLElement).getBoundingClientRect().height,
    ).toBe(24)
    await userEvent.click(more)
    await expect(args.onLoadOlder).toHaveBeenCalledOnce()
    more.blur()
  },
}

/* Enquanto a Promise corre, o botão fica ocupado e desligado; as linhas antigas entram e o foco vai para elas. */
export const OlderLoads: Story = {
  name: "Carrega a atividade anterior",
  args: { duration: 400, defaultOpen: true, onLoadOlder: fn() },
  render: function Render(args) {
    const [older, setOlder] = React.useState(false)
    return (
      <TurnSummary
        {...args}
        onLoadOlder={
          older
            ? undefined
            : () => {
                args.onLoadOlder?.()
                return new Promise<void>((resolve) =>
                  window.setTimeout(() => {
                    setOlder(true)
                    resolve()
                  }, 400),
                )
              }
        }
      >
        {older && (
          <StepsSummary
            segments={[
              { verb: "Leu", object: "148 comentários" },
              { verb: "Consultou", object: "métricas de 20 posts" },
            ]}
          />
        )}
        <StepsSummary segments={[{ verb: "Escreveu", object: "6 legendas" }]} />
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const more = canvas.getByRole("button", {
      name: "Carregar atividade anterior",
    })
    await userEvent.click(more)
    await waitFor(() => expect(more).toHaveAttribute("aria-busy", "true"))
    await expect(more).toHaveAttribute("aria-disabled", "true")
    await expect(more).toHaveFocus()
    await userEvent.click(more)
    await userEvent.keyboard("{Enter}")
    await expect(args.onLoadOlder).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(canvas.getByText("148 comentários")).toBeVisible(),
    )
    await expect(canvas.queryByRole("button", { name: /Carregar/ })).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-nested]"),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}
