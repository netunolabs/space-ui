import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { BackgroundTask, BackgroundTasksCard } from "./background-task"
import { hoverValue } from "./fixtures/css-rules"

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const stopReels = fn()
const stopExport = fn()

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const widths = {
  card: "w-[752px]",
  row: "w-[min(784px,calc(100vw-2rem))]",
  phone: "w-[360px]",
}

const meta = {
  title: "AI Chat/Trabalho/Tarefa em segundo plano",
  component: BackgroundTask,
  tags: ["autodocs"],
  args: { verb: "Gerando", object: "o vídeo do Reels de Natal" },
  argTypes: {
    status: {
      control: "select",
      options: ["queued", "running", "waiting", "ready", "cancelled", "failed"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          widths[(parameters.width as keyof typeof widths) ?? "row"],
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BackgroundTask>

export default meta
type Story = StoryObj<typeof meta>

const task = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=background-task]") as HTMLElement

const mark = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=icon-box]") as HTMLElement

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[aria-live=polite]") as HTMLElement

/* Cancelar troca a linha na hora; o app passa a tarefa para `cancelled`. */
function CancellableVideo() {
  const [cancelled, setCancelled] = React.useState(false)
  if (cancelled)
    return (
      <BackgroundTask
        status="cancelled"
        verb="Gerar"
        object="o vídeo do Reels de Natal"
      />
    )
  return (
    <BackgroundTask
      verb="Gerando"
      object="o vídeo do Reels de Natal"
      meta="cerca de 3 min · etapa 2 de 3: legendas"
      progress={{ value: 2, max: 3 }}
      onCancel={() => setCancelled(true)}
    />
  )
}

/* Termina sozinha depois de montar: o aviso vem na troca, não na montagem. */
function FinishingVideo() {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setReady, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  if (!ready)
    return (
      <BackgroundTask
        verb="Gerando"
        object="o vídeo do Reels de Natal"
        progress={{ value: 3, max: 3 }}
      />
    )
  return (
    <BackgroundTask
      status="ready"
      object="Vídeo do Reels de Natal pronto"
      meta="15 s · 1080 × 1920"
      href="#reels-natal"
    />
  )
}

/* Na fila: o relógio, o motivo da espera e o Cancelar no fim. */
export const Queued: Story = {
  name: "Na fila",
  args: {
    status: "queued",
    verb: "Na fila:",
    object: "vídeo do Reels de Natal",
    meta: "começa depois do vídeo do Sérum C",
    onCancel: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(task(canvasElement)).toHaveAttribute("data-status", "queued")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Na fila: vídeo do Reels de Natal")
    await expect(canvasElement.querySelector("[role=progressbar]")).toBeNull()
    await expect(
      canvas.getByText("começa depois do vídeo do Sérum C"),
    ).toHaveAttribute("title", "começa depois do vídeo do Sérum C")
    const cancel = canvas.getByRole("button", { name: "Cancelar" })
    await userEvent.tab()
    await expect(cancel).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    cancel.blur()
  },
}

/* A barra conta as etapas para o leitor de tela; o sino liga e desliga o aviso. */
export const Running: Story = {
  name: "Rodando com previsão",
  args: {
    meta: "cerca de 3 min · etapa 2 de 3: legendas",
    progress: { value: 2, max: 3 },
    onCancel: fn(),
    onNotifyChange: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Gerando o vídeo do Reels de Natal",
    })
    await expect(bar).toHaveAttribute("aria-valuenow", "2")
    await expect(bar).toHaveAttribute("aria-valuetext", "etapa 2 de 3")
    await expect(canvas.getByText("Gerando")).toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=spinner]"),
    ).toBeInTheDocument()
    const bell = canvas.getByRole("button", {
      name: "Me avise quando ficar pronto",
    })
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "true")
    await expect(args.onNotifyChange).toHaveBeenLastCalledWith(true)
    await userEvent.unhover(bell)
    await expect(getComputedStyle(bell).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await userEvent.keyboard(" ")
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await expect(args.onNotifyChange).toHaveBeenLastCalledWith(false)
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Cancelar" })).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    canvas.getByRole("button", { name: "Cancelar" }).blur()
  },
}

/* Espera um horário: o relógio, a frase inteira no tom do verbo e o link ao lado. */
export const Waiting: Story = {
  name: "Esperando até um horário",
  args: {
    status: "waiting",
    verb: "Vou conferir o CPA amanhã às 9h, depois de 24 h de dados",
    object: undefined,
    link: { href: "#agendadas", label: "Ver agendadas" },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(task(canvasElement)).toHaveAttribute("data-status", "waiting")
    const link = canvas.getByRole("link", { name: "Ver agendadas" })
    await expect(link).not.toHaveAttribute("target")
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText(/^Vou conferir o CPA/)).not.toHaveAttribute(
      "data-active",
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* Pronta: a linha inteira vira o link do resultado e o leitor de tela ouve a troca. */
export const Ready: Story = {
  name: "Pronta (vira link)",
  render: () => <FinishingVideo />,
  play: async ({ canvas, canvasElement }) => {
    await expect(live(canvasElement)).toHaveTextContent("")
    const link = await canvas.findByRole(
      "link",
      { name: "Vídeo do Reels de Natal pronto" },
      { timeout: 2000 },
    )
    await expect(link).toHaveAttribute("href", "#reels-natal")
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "success")
    await expect(canvasElement.querySelector("[role=progressbar]")).toBeNull()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Vídeo do Reels de Natal pronto",
      ),
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* Cancelar troca a linha, deixa o foco nela e avisa o leitor de tela. */
export const Cancelled: Story = {
  name: "Cancelada",
  render: () => <CancellableVideo />,
  play: async ({ canvas, canvasElement }) => {
    await expect(live(canvasElement)).toHaveTextContent("")
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "cancelled"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.queryByRole("progressbar")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "finished")
    await expect(canvas.getByText("cancelado")).toBeVisible()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Gerar o vídeo do Reels de Natal, cancelado",
      ),
    )
    task(canvasElement).blur()
  },
}

/* Tentar de novo volta a tarefa para a fila; o foco fica na linha e não se perde com o botão. */
function RetryingVideo(props: React.ComponentProps<typeof BackgroundTask>) {
  const [retried, setRetried] = React.useState(false)
  if (retried)
    return (
      <BackgroundTask
        ref={props.ref}
        status="queued"
        verb="Na fila:"
        object="vídeo do Reels de Natal"
      />
    )
  return (
    <BackgroundTask
      {...props}
      onRetry={() => {
        props.onRetry?.()
        setRetried(true)
      }}
    />
  )
}

const failedArgs = {
  status: "failed",
  verb: "Gerar",
  meta: "a música escolhida não tem licença para anúncios",
} as const

/* Falhou: o X e a palavra em vermelho, o motivo e o Tentar de novo. */
export const Failed: Story = {
  name: "Falhou",
  args: { ...failedArgs, onRetry: fn(), onCancel: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "danger")
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(canvas.queryByRole("button", { name: "Cancelar" })).toBeNull()
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(retry.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(retry).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRetry).toHaveBeenCalledOnce()
    retry.blur()
  },
}

export const RetryKeepsFocus: Story = {
  name: "Tentar de novo volta para a fila",
  args: { ...failedArgs, onRetry: fn() },
  render: (args) => <RetryingVideo {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "queued"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    task(canvasElement).blur()
  },
}

const appRef = React.createRef<HTMLDivElement>()

/* Um `ref` do app vai junto com o da tarefa: o foco ainda volta para a linha depois do Tentar de novo. */
export const RetryWithAppRef: Story = {
  name: "Tentar de novo com ref do app",
  args: { ...failedArgs, onRetry: fn() },
  render: (args) => <RetryingVideo {...args} ref={appRef} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(appRef.current).toBe(task(canvasElement))
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "queued"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    task(canvasElement).blur()
  },
}

const indicatorOf = (bar: HTMLElement) =>
  bar.querySelector<HTMLElement>(
    "[data-slot=progress-indicator]",
  ) as HTMLElement

/* Sem a etapa, a barra corre indeterminada, de um lado a outro em 1,5 s, e o leitor ouve "em andamento". */
export const RunningIndeterminate: Story = {
  name: "Rodando sem previsão",
  args: { progress: {} },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Gerando o vídeo do Reels de Natal",
    })
    await expect(bar).not.toHaveAttribute("aria-valuenow")
    await expect(bar).toHaveAttribute("aria-valuetext", "em andamento")
    const sweep = getComputedStyle(indicatorOf(bar))
    await expect(sweep.animationName).toBe("sweep")
    await expect(sweep.animationDuration).toBe("1.5s")
    await expect(sweep.animationIterationCount).toBe("infinite")
  },
}

/* Com movimento reduzido a varredura para: a barra fica parada na metade, e a ARIA continua a mesma. */
export const RunningIndeterminateReduced: Story = {
  name: "Rodando sem previsão, com movimento reduzido",
  args: { progress: {} },
  decorators: [
    (Story) => (
      <div data-motion="reduce">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Gerando o vídeo do Reels de Natal",
    })
    await expect(bar).toHaveAttribute("aria-valuetext", "em andamento")
    const fill = indicatorOf(bar)
    await expect(getComputedStyle(fill).animationName).toBe("none")
    const track = fill.parentElement as HTMLElement
    await expect(fill.getBoundingClientRect().width).toBeCloseTo(
      track.getBoundingClientRect().width / 2,
      0,
    )
    await expect(canvas.getByText("Gerando")).toHaveAttribute("data-active")
    await expect(
      getComputedStyle(canvas.getByText("Gerando")).animationName,
    ).toBe("none")
  },
}

const channels = [
  { value: "app", label: "No app" },
  { value: "celular", label: "No celular" },
  { value: "email", label: "Por e-mail" },
]

/* Com canais, o sino abre um menu marcável; com algum canal, o sino toca. */
export const NotifyChannels: Story = {
  name: "Me avise, com canais",
  args: {
    meta: "cerca de 3 min · etapa 2 de 3: legendas",
    progress: { value: 2, max: 3 },
    onCancel: fn(),
    notifyMenu: { channels, defaultValue: ["app"], onValueChange: fn() },
  },
  play: async ({ args, canvas, canvasElement }) => {
    const bell = canvas.getByRole("button", {
      name: "Me avise quando ficar pronto",
    })
    await expect(bell).not.toHaveAttribute("aria-pressed")
    await expect(
      bell.querySelector("svg")?.classList.contains("tabler-icon-bell-ringing"),
    ).toBe(true)
    await userEvent.click(bell)
    const page = within(canvasElement.ownerDocument.body)
    const phone = await page.findByRole("menuitemcheckbox", {
      name: "No celular",
    })
    await expect(
      page.getByRole("menuitemcheckbox", { name: "No app" }),
    ).toHaveAttribute("aria-checked", "true")
    await userEvent.click(phone)
    await expect(args.notifyMenu?.onValueChange).toHaveBeenLastCalledWith([
      "app",
      "celular",
    ])
    await expect(phone).toHaveAttribute("aria-checked", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bell).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await expect(
      await page.findByRole("menuitemcheckbox", { name: "Por e-mail" }),
    ).toHaveAttribute("aria-checked", "false")
  },
}

/* No cartão acima do composer, cada tarefa tem o tempo e o Parar com o nome dela. */
export const Card: Story = {
  name: "No cartão acima do composer",
  parameters: { width: "card" },
  render: () => (
    <BackgroundTasksCard
      now={now}
      tasks={[
        {
          id: "reels",
          text: "Gerando o vídeo do Reels de Natal",
          startedAt: secondsAgo(114),
          onStop: stopReels,
        },
        {
          id: "export",
          text: "Exportação de dados: relatório de novembro em planilha",
          agent: { hue: "marte" },
          startedAt: secondsAgo(56),
          onStop: stopExport,
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    stopReels.mockClear()
    stopExport.mockClear()
    const card = canvasElement.querySelector(
      "[data-slot=background-tasks-card]",
    ) as HTMLElement
    await expect(card).toHaveTextContent(/^Em segundo plano2/)
    const rows = within(card).getAllByRole("listitem")
    await expect(rows).toHaveLength(2)
    await expect(rows[0]).toHaveTextContent(/1\smin\s54\ss/)
    await expect(rows[1]).toHaveTextContent(/56\ss/)
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Parar: Gerando o vídeo do Reels de Natal",
      }),
    )
    await expect(stopReels).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Parar: Exportação de dados: relatório de novembro em planilha",
      }),
    )
    await expect(stopExport).toHaveBeenCalledOnce()
    const stop = canvas.getByRole("button", {
      name: "Parar: Gerando o vídeo do Reels de Natal",
    })
    await expect(getComputedStyle(stop).fontSize).toBe("12px")
    await expect(getComputedStyle(stop).textDecorationLine).toBe("none")
    await expect(hoverValue(stop, "text-decoration-line")).toBe("underline")
    await expect(hoverValue(stop, "color")).toMatch(/status-danger/)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Em 360px o texto da tarefa trunca e o tempo e o Parar ficam inteiros. */
export const CardMobile: Story = {
  name: "Cartão no celular",
  parameters: { width: "phone" },
  render: () => (
    <BackgroundTasksCard
      now={now}
      tasks={[
        {
          id: "reels",
          text: "Gerando o vídeo do Reels de Natal",
          startedAt: secondsAgo(114),
          onStop: fn(),
        },
        {
          id: "export",
          text: "Exportação de dados: relatório de novembro em planilha",
          agent: { hue: "marte" },
          startedAt: secondsAgo(56),
          onStop: fn(),
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const rows = canvas.getAllByRole("listitem")
    for (const row of rows) {
      await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
    }
    const stops = canvas.getAllByRole("button", { name: /^Parar: / })
    await expect(stops).toHaveLength(2)
    for (const stop of stops) {
      await expect(stop.getBoundingClientRect().height).toBe(24)
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

const STOPPABLE = [
  {
    id: "reels",
    text: "Gerando o vídeo do Reels de Natal",
    startedAt: secondsAgo(114),
  },
  {
    id: "export",
    text: "Exportação de dados: relatório de novembro em planilha",
    agent: { hue: "marte" as const },
    startedAt: secondsAgo(56),
  },
  {
    id: "replies",
    text: "Community manager: respondendo 18 perguntas da caixinha",
    agent: { hue: "netuno" as const },
    startedAt: secondsAgo(12),
  },
]

function StoppableCard({ moveFocus }: { moveFocus?: boolean }) {
  const [tasks, setTasks] = React.useState(STOPPABLE)
  const composer = React.useRef<HTMLInputElement>(null)
  React.useLayoutEffect(() => {
    if (moveFocus && tasks.length < STOPPABLE.length) composer.current?.focus()
  }, [moveFocus, tasks.length])
  return (
    <div className="grid gap-2">
      <BackgroundTasksCard
        now={now}
        tasks={tasks.map((task) => ({
          ...task,
          onStop: () =>
            setTasks((current) => current.filter(({ id }) => id !== task.id)),
        }))}
      />
      <input
        ref={composer}
        aria-label="Mensagem"
        className="h-9 rounded-md px-2 ring-1 ring-border"
      />
    </div>
  )
}

const stopOf = (text: string) => ({ name: `Parar: ${text}` })

/* A linha que sai com o foco passa o foco ao Parar seguinte e, na última, ao anterior. */
export const CardStopFocus: Story = {
  name: "Cartão: o Parar leva o foco à linha vizinha",
  parameters: { width: "card" },
  render: () => <StoppableCard />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", stopOf(STOPPABLE[1].text)).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", stopOf(STOPPABLE[2].text)),
      ).toHaveFocus(),
    )
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2)
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", stopOf(STOPPABLE[0].text)),
      ).toHaveFocus(),
    )
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* A app que move o foco depois que a linha sai manda nele: o cartão só age com o foco no body. */
export const CardStopFocusByApp: Story = {
  name: "Cartão: o foco que a app move fica onde ela pôs",
  parameters: { width: "card" },
  render: () => <StoppableCard moveFocus />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", stopOf(STOPPABLE[0].text)).focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2)
    /* O cartão decide num microtask agendado no commit; este entra na fila depois dele. */
    await new Promise<void>((resolve) => queueMicrotask(resolve))
    await expect(
      canvas.getByRole("textbox", { name: "Mensagem" }),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}
