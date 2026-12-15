import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconAlertCircle,
  IconChartBar,
  IconEye,
  IconPlayerPlay,
  IconVolume,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { ShineIcon, ShineText } from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { formatCurrency, formatPercent } from "./chat-format"
import { Duration } from "./chat-time"
import { CopyAction } from "./icon-action"
import { IconBox } from "./icon-box"
import {
  type AgentStatus,
  type Announcement,
  AnnouncementBadge,
  AnnouncementLog,
  LiveAnnouncer,
  type LiveAnnouncerProps,
  type ReplyMode,
} from "./live-announcer"
import { firstSentence, readyAnnouncement } from "./live-announcer.text"
import { StatusDot, type StatusTone } from "./status-dot"
import { WorkingIndicator } from "./working-indicator"

const BUDGET = `${formatCurrency(400)} por dia`
const REQUEST = `aumentar o orçamento da campanha Kit Natal em ${BUDGET}`
const APPLIED = `Apliquei a mudança. O Kit Natal passa a gastar ${formatCurrency(1200)} por dia.`
const APPLIED_FULL = `${APPLIED.slice(0, -1)} a partir de hoje, 15:00. Vou acompanhar o custo por compra até domingo.`
const REFUSED = `Tudo bem, não mexi no orçamento. O Kit Natal continua com ${formatCurrency(800)} por dia.`
const LOST = "a Órbita perdeu o acesso ao Meta Ads"

const meta = {
  title: "AI Chat/Estados/Anúncios para leitor de tela",
  component: LiveAnnouncer,
  tags: ["autodocs"],
  args: {
    agentName: "Mídia paga",
    status: "idle",
    onAnnounce: fn(),
    onLatestReply: fn(),
    onPendingRequest: fn(),
  },
} satisfies Meta<typeof LiveAnnouncer>

export default meta
type Story = StoryObj<typeof meta>

/* No lugar do item do agente na barra lateral. */
function AgentRow({ dot, pulse }: { dot?: StatusTone; pulse?: boolean }) {
  return (
    <div className="flex h-8 items-center gap-2 rounded-lg bg-surface-recessed px-2.5 text-sm">
      <AgentAvatar hue="mare" size={16} />
      <span className="flex-1">Mídia paga</span>
      {dot && <StatusDot tone={dot} pulse={pulse} className="mr-1" />}
    </div>
  )
}

/* No lugar do pedido de aprovação, que é de outro lote. */
function Approval({ children }: { children?: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 rounded-[14px] bg-surface-raised px-3 py-2 text-[13px] leading-[18px] ring-1 ring-border">
      <p className="flex items-center gap-1.5 font-medium text-status-warning-text">
        <StatusDot tone="warning" />
        Aprovação necessária
      </p>
      <p>Aumentar o orçamento do Kit Natal em {BUDGET}</p>
      {children}
    </div>
  )
}

function Spoken({ last }: { last?: Announcement }) {
  return (
    <div className="grid gap-1.5 border-t border-border-subtle bg-surface-raised px-3 pt-2.5 pb-3">
      <p className="flex items-center gap-1.5 text-xs leading-4 text-muted-foreground">
        <IconVolume aria-hidden="true" stroke={1.75} className="size-3.5" />O
        leitor de tela fala
        <AnnouncementBadge
          priority={last?.priority ?? "none"}
          className="ml-auto"
        />
      </p>
      <p data-slot="spoken" className="text-[13px] leading-[18px]">
        {last
          ? `“${last.text}”`
          : "Silêncio. O texto da conversa nunca é lido enquanto chega."}
      </p>
    </div>
  )
}

type CardProps = LiveAnnouncerProps & {
  screen: React.ReactNode
  dot?: StatusTone
  pulse?: boolean
}

/* Abre parado e passa ao estado da story: só uma mudança é anunciada, como na conversa. */
function StateCard({
  status,
  screen,
  dot,
  pulse,
  onAnnounce,
  ...props
}: CardProps) {
  const [current, setCurrent] = React.useState<AgentStatus>("idle")
  const [last, setLast] = React.useState<Announcement>()
  React.useEffect(() => setCurrent(status), [status])
  return (
    <LiveAnnouncer
      {...props}
      status={current}
      onAnnounce={(announcement) => {
        onAnnounce?.(announcement)
        setLast(announcement)
      }}
      className="grid w-[330px] max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border"
    >
      <div className="grid min-h-[100px] content-start gap-2 p-3">
        <AgentRow dot={dot} pulse={pulse} />
        {screen}
      </div>
      <Spoken last={last} />
    </LiveAnnouncer>
  )
}

const region = (canvas: HTMLElement, priority: "polite" | "assertive") =>
  canvas.querySelector(`[data-slot=live-region][data-priority=${priority}]`)
    ?.textContent ?? ""

const spoken = (canvas: HTMLElement) =>
  canvas.querySelector("[data-slot=spoken]")?.textContent ?? ""

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const press = (target: Element, init: KeyboardEventInit) => {
  const event = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    altKey: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

export const Idle: Story = {
  name: "Parado",
  render: (args) => (
    <StateCard
      {...args}
      screen={
        <p className="px-0.5 text-sm leading-[22px] text-faint-foreground">
          Trabalhou por <Duration seconds={88} />
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await wait(300)
    expect(args.onAnnounce).not.toHaveBeenCalled()
    expect(region(canvasElement, "polite")).toBe("")
    expect(region(canvasElement, "assertive")).toBe("")
    expect(spoken(canvasElement)).toContain("Silêncio")
    const inside = within(canvasElement).getByText(/Trabalhou por/)
    expect(press(inside, { code: "KeyA", key: "å" }).defaultPrevented).toBe(
      false,
    )
    expect(press(inside, { code: "End", key: "End" }).defaultPrevented).toBe(
      false,
    )
    expect(args.onPendingRequest).not.toHaveBeenCalled()
    expect(args.onLatestReply).not.toHaveBeenCalled()
  },
}

const mainReply = fn()
const sideReply = fn()

/* Duas conversas na página e o foco no body: o Alt+End age numa só. */
export const TwoConversations: Story = {
  name: "Duas conversas na mesma página",
  render: (args) => (
    <div className="flex gap-4 text-sm">
      <LiveAnnouncer {...args} reply={APPLIED} onLatestReply={mainReply}>
        <p>Conversa principal</p>
      </LiveAnnouncer>
      <LiveAnnouncer {...args} reply={REFUSED} onLatestReply={sideReply}>
        <p>Conversa do painel</p>
      </LiveAnnouncer>
    </div>
  ),
  play: async () => {
    mainReply.mockClear()
    sideReply.mockClear()
    ;(document.activeElement as HTMLElement | null)?.blur()
    const event = press(document.body, { code: "End", key: "End" })
    expect(event.defaultPrevented).toBe(true)
    expect(mainReply.mock.calls.length + sideReply.mock.calls.length).toBe(1)
  },
}

export const Working: Story = {
  name: "Trabalhando (anunciado uma vez)",
  args: { status: "working" },
  render: (args) => (
    <StateCard
      {...args}
      dot="info"
      pulse
      screen={
        <p className="px-0.5 text-sm leading-[22px]">
          <ShineText>Trabalhando…</ShineText>
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        "Mídia paga está trabalhando.",
      ),
    )
    await wait(300)
    expect(args.onAnnounce).toHaveBeenCalledOnce()
    expect(args.onAnnounce).toHaveBeenCalledWith(
      expect.objectContaining({ priority: "polite" }),
    )
    expect(within(canvasElement).getByText("Espera a vez")).toBeVisible()
  },
}

export const StillWorking: Story = {
  name: "Ainda trabalhando (a cada 30 s)",
  args: { status: "working", stillWorkingInterval: 1000 },
  parameters: {
    docs: {
      description: { story: "Aqui o intervalo é de 1 s; o padrão é 30 s." },
    },
  },
  render: (args) => (
    <StateCard
      {...args}
      dot="info"
      pulse
      screen={
        <p className="flex items-center gap-2 px-0.5 text-sm leading-[22px]">
          <ShineIcon icon={IconChartBar} />
          <ShineText>Consultando o Meta Ads</ShineText>
          <Duration seconds={34} className="text-faint-foreground" />
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await waitFor(
      () =>
        expect(region(canvasElement, "polite")).toBe(
          "Mídia paga ainda está trabalhando.",
        ),
      { timeout: 3000 },
    )
    expect(args.onAnnounce).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ text: "Mídia paga está trabalhando." }),
    )
    expect(spoken(canvasElement)).toBe("“Mídia paga ainda está trabalhando.”")
  },
}

const COST = `O custo caiu ${formatPercent(2.4)} vs. a semana passada.`

/* O que a primeira frase lê de cada resposta: a marcação do markdown e os títulos ficam de fora. */
const FIRST_SENTENCES = [
  [
    "Separei as 3 legendas:\n\n1. **Afetiva:** Natal é cuidar.",
    "Separei as 3 legendas.",
  ],
  [`**Apliquei a mudança.** ${APPLIED.slice(20)}`, "Apliquei a mudança."],
  ["**Apliquei a mudança.**\n\nO resto segue.", "Apliquei a mudança."],
  [
    "## Resumo\n\nPausei os 2 conjuntos mais caros. O resto segue.",
    "Pausei os 2 conjuntos mais caros.",
  ],
  ["Resumo\n======\n\nPausei os 2 conjuntos.", "Pausei os 2 conjuntos."],
  ["**Resumo**\n\nPausei os 2 conjuntos.", "Pausei os 2 conjuntos."],
  ["***\n\nPausei os 2 conjuntos.", "Pausei os 2 conjuntos."],
  ["```js\nconst x = 1\n```\n\nRodei o código.", "Rodei o código."],
  [`${COST} Mantive.`, COST],
  [
    "- Pausei o [conjunto 2](https://example.com) e o `meta_api`\n- Mantive o resto",
    "Pausei o conjunto 2 e o meta_api.",
  ],
  ["O custo foi 2 * 3 por clique", "O custo foi 2 * 3 por clique."],
] as const

export const Ready: Story = {
  name: "Resposta pronta",
  args: { status: "done", reply: APPLIED, suggestions: 2 },
  render: (args) => (
    <StateCard
      {...args}
      dot="success"
      screen={<p className="px-0.5 text-sm leading-[22px]">{APPLIED}</p>}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        "Resposta pronta: Apliquei a mudança. 2 sugestões.",
      ),
    )
    expect(region(canvasElement, "assertive")).toBe("")
    for (const [reply, said] of FIRST_SENTENCES)
      expect(firstSentence(reply)).toBe(said)
    expect(
      readyAnnouncement("Separei:\n\n1. **Afetiva**\n2. Direta", {
        mode: "full",
        suggestions: 1,
      }),
    ).toBe("Resposta pronta: Separei. Afetiva. Direta. 1 sugestão.")
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(""), {
      timeout: 6500,
    })
  },
}

export const NeedsApproval: Story = {
  name: "Aprovação necessária",
  args: { status: "waiting", request: REQUEST },
  render: (args) => <StateCard {...args} dot="warning" screen={<Approval />} />,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "assertive")).toBe(
        `Aprovação necessária: ${REQUEST}.`,
      ),
    )
    expect(region(canvasElement, "polite")).toBe("")
    expect(within(canvasElement).getByText("Interrompe")).toBeVisible()
  },
}

export const Blocked: Story = {
  name: "Erro bloqueante",
  args: {
    status: "error",
    error: `${LOST}. Reconecte a conta para continuar.`,
  },
  render: (args) => (
    <StateCard
      {...args}
      dot="danger"
      screen={
        <p className="flex items-center gap-2.5 px-0.5 text-sm leading-[22px]">
          <IconBox icon={IconAlertCircle} tone="danger" />A Órbita perdeu o
          acesso ao Meta Ads
        </p>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "assertive")).toBe(
        `Erro: ${LOST}. Reconecte a conta para continuar.`,
      ),
    )
    expect(within(canvasElement).getByText("Interrompe")).toBeVisible()
  },
}

/* Dentro do LiveAnnouncer, o useCopy (e qualquer useAnnouncer) fala pela mesma região, sem montar outra. */
export const SharedRegion: Story = {
  name: "Outro componente fala pela mesma região",
  args: { status: "done", reply: APPLIED },
  render: (args) => (
    <StateCard
      {...args}
      dot="success"
      screen={
        <div className="grid justify-items-start gap-1 px-0.5 text-sm leading-[22px]">
          <p>{APPLIED}</p>
          <CopyAction
            size="xs"
            text={APPLIED}
            label="Copiar resposta"
            announcement="Resposta copiada"
            className="-ml-1"
          />
        </div>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        "Resposta pronta: Apliquei a mudança.",
      ),
    )
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar resposta" })
    await userEvent.click(copy)
    expect(write).toHaveBeenCalledWith(APPLIED)
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe("Resposta copiada."),
    )
    expect(spoken(canvasElement)).toBe("“Resposta copiada.”")
    expect(canvasElement.querySelector("[data-slot=copy-announcer]")).toBeNull()
    expect(canvas.queryByRole("status")).toBeNull()
    write.mockRestore()
    copy.blur()
    await userEvent.unhover(copy)
    await waitFor(
      () => expect(copy).toHaveAttribute("data-copy-state", "idle"),
      { timeout: 3000 },
    )
  },
}

/* No lugar da conversa: o indicador de trabalho e um botão que fala pela mesma região. */
function IndicatorScreen() {
  const [visible, setVisible] = React.useState(true)
  const [turn, setTurn] = React.useState(1)
  const { announce } = useAnnouncer()
  return (
    <div className="grid gap-2 px-0.5 text-sm leading-[22px]">
      <WorkingIndicator
        visible={visible}
        announcement="Mídia paga está trabalhando"
        turnId={turn}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button
          variant="outline"
          size="xs"
          aria-pressed={!visible}
          onClick={() => setVisible((shown) => !shown)}
        >
          Esconder o indicador
        </Button>
        <Button variant="outline" size="xs" onClick={() => setTurn(turn + 1)}>
          Próximo turno
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => announce("Rascunho salvo")}
        >
          Salvar rascunho
        </Button>
      </div>
    </div>
  )
}

/* O indicador que some desfaz a própria frase na região do app, sem esperar os 5 s; o que outro componente disse depois fica. */
export const IndicatorHidden: Story = {
  name: "O indicador some e a região esvazia",
  render: (args) => (
    <StateCard {...args} dot="info" screen={<IndicatorScreen />} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const said = "Mídia paga está trabalhando."
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(said))
    const toggle = canvas.getByRole("button", { name: "Esconder o indicador" })
    await userEvent.click(toggle)
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(""), {
      timeout: 300,
    })
    await userEvent.click(toggle)
    await userEvent.click(canvas.getByRole("button", { name: "Próximo turno" }))
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(said))
    await userEvent.click(
      canvas.getByRole("button", { name: "Salvar rascunho" }),
    )
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe("Rascunho salvo."),
    )
    await userEvent.click(toggle)
    await wait(200)
    expect(region(canvasElement, "polite")).toBe("Rascunho salvo.")
    toggle.blur()
  },
}

type Turn = {
  status: AgentStatus
  turnId: number
  label: string
  reply?: string
  suggestions?: number
}

const dots: Partial<Record<AgentStatus, StatusTone>> = {
  working: "info",
  waiting: "warning",
  done: "success",
}

type ViewProps = Pick<ScriptProps, "turn" | "approve" | "answer"> & {
  onDecide: (approved: boolean) => void
}

function TurnView({ turn, approve, answer, onDecide }: ViewProps) {
  if (turn.status === "working")
    return (
      <p className="flex items-center gap-2">
        <ShineIcon icon={IconChartBar} />
        <ShineText>{turn.label}</ShineText>
      </p>
    )
  if (turn.status === "waiting")
    return (
      <Approval>
        <span className="mt-1.5 flex gap-1.5">
          <Button ref={approve} size="xs" onClick={() => onDecide(true)}>
            Aprovar
          </Button>
          <Button variant="ghost" size="xs" onClick={() => onDecide(false)}>
            Recusar
          </Button>
        </span>
      </Approval>
    )
  if (turn.status === "done")
    return (
      <p
        ref={answer}
        tabIndex={-1}
        className="rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        {turn.reply}
      </p>
    )
  return <p className="text-faint-foreground">Nenhum trabalho em andamento</p>
}

type ScriptProps = {
  turn: Turn
  onTurn: React.Dispatch<React.SetStateAction<Turn>>
  onStart: () => void
  approve: React.RefObject<HTMLButtonElement | null>
  answer: React.RefObject<HTMLParagraphElement | null>
}

/* O turno acelerado: as passagens de vez e os recibos vão pelo useAnnouncer da base, que fala pela
   região do LiveAnnouncer. */
function TurnScreen({ turn, onTurn, onStart, approve, answer }: ScriptProps) {
  const { announce, region } = useAnnouncer()
  const timers = React.useRef<number[]>([])
  const later = (ms: number, run: () => void) =>
    timers.current.push(window.setTimeout(run, ms))
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const start = () => {
    timers.current.forEach(clearTimeout)
    onStart()
    onTurn((t) => ({
      status: "working",
      turnId: t.turnId + 1,
      label: "Trabalhando…",
    }))
    later(400, () => {
      onTurn((t) => ({ ...t, label: "Consultando o Meta Ads" }))
      announce("Controle de verba entrou na conversa.")
    })
    later(2600, () => onTurn((t) => ({ ...t, status: "waiting" })))
  }
  const decide = (approved: boolean) => {
    if (approved) {
      announce("Aprovado. Mídia paga voltou a trabalhar.")
      onTurn((t) => ({
        ...t,
        status: "working",
        label: "Alterando o orçamento",
      }))
      later(900, () =>
        onTurn((t) => ({
          ...t,
          status: "done",
          reply: APPLIED_FULL,
          suggestions: 2,
        })),
      )
    } else {
      announce("Recusado.")
      onTurn((t) => ({ ...t, status: "done", reply: REFUSED, suggestions: 1 }))
    }
  }
  return (
    <div className="grid content-start gap-2.5 p-4">
      <p className="flex items-center gap-1.5 text-xs leading-4 text-muted-foreground">
        <IconEye aria-hidden="true" stroke={1.75} className="size-3.5" />
        Na tela
      </p>
      <AgentRow dot={dots[turn.status]} pulse={turn.status === "working"} />
      <div className="grid min-h-[120px] content-start gap-2 px-0.5 text-sm leading-[22px]">
        <TurnView
          turn={turn}
          approve={approve}
          answer={answer}
          onDecide={decide}
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        onClick={start}
      >
        <IconPlayerPlay aria-hidden="true" />
        Simular um turno
      </Button>
      {region}
    </div>
  )
}

const SCALE = 15

/* Um turno inteiro e o registro do que foi lido; o registro mostra o tempo de verdade × 15. */
function LiveTurn({
  onAnnounce,
  onLatestReply,
  onPendingRequest,
  ...props
}: LiveAnnouncerProps) {
  const [turn, setTurn] = React.useState<Turn>({
    status: "idle",
    turnId: 0,
    label: "",
  })
  const [entries, setEntries] = React.useState<Announcement[]>([])
  const [mode, setMode] = React.useState<ReplyMode>("first-sentence")
  const approve = React.useRef<HTMLButtonElement>(null)
  const answer = React.useRef<HTMLParagraphElement>(null)
  const since = entries[0]?.at ?? 0
  const modeLabel = React.useId()
  return (
    <LiveAnnouncer
      {...props}
      status={turn.status}
      turnId={turn.turnId}
      reply={turn.reply}
      suggestions={turn.suggestions}
      request={REQUEST}
      replyMode={mode}
      stillWorkingInterval={2000}
      onAnnounce={(announcement) => {
        onAnnounce?.(announcement)
        setEntries((all) => [...all, announcement])
      }}
      onPendingRequest={() => {
        onPendingRequest?.()
        approve.current?.focus()
      }}
      onLatestReply={() => {
        onLatestReply?.()
        answer.current?.focus()
      }}
      className="grid w-[792px] max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border"
    >
      <div className="grid sm:grid-cols-2">
        <TurnScreen
          turn={turn}
          onTurn={setTurn}
          onStart={() => setEntries([])}
          approve={approve}
          answer={answer}
        />
        <AnnouncementLog
          entries={entries.map((entry) => ({
            ...entry,
            at: since + (entry.at - since) * SCALE,
          }))}
          since={since}
          empty="Nada ainda. Aperte “Simular um turno”."
          className="border-t border-border-subtle bg-surface-raised p-4 sm:border-t-0 sm:border-l"
        />
      </div>
      <div className="grid gap-2 border-t border-border-subtle px-4 py-3 text-[13px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span id={modeLabel}>Quando a resposta termina:</span>
          <SegmentedControl<ReplyMode>
            aria-labelledby={modeLabel}
            value={mode}
            onValueChange={(value) => value && setMode(value)}
            className="h-8"
          >
            <SegmentedControlItem value="first-sentence">
              Avisar com a primeira frase
            </SegmentedControlItem>
            <SegmentedControlItem value="full">
              Ler a resposta inteira
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-1.5">
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>⌥</Kbd>
              <Kbd>End</Kbd>
            </KbdGroup>
            vai para a última resposta
          </span>
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>⌥</Kbd>
              <Kbd>A</Kbd>
            </KbdGroup>
            vai para o pedido pendente
          </span>
        </p>
      </div>
    </LiveAnnouncer>
  )
}

const logged = (canvas: HTMLElement) =>
  Array.from(
    canvas.querySelectorAll(
      "[data-slot=announcement-log] li > span:nth-child(2)",
    ),
    (node) => node.textContent,
  )

export const Live: Story = {
  name: "Ao vivo: um turno inteiro e o registro do que foi lido",
  render: (args) => <LiveTurn {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "Simular um turno" }),
    )
    const approve = await canvas.findByRole(
      "button",
      { name: "Aprovar" },
      { timeout: 4000 },
    )
    expect(logged(canvasElement)).toEqual([
      "Mídia paga está trabalhando.",
      "Controle de verba entrou na conversa.",
      "Mídia paga ainda está trabalhando.",
      `Aprovação necessária: ${REQUEST}.`,
    ])
    expect(canvasElement.querySelector("[data-slot=announcer]")).toBeNull()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    expect(args.onPendingRequest).toHaveBeenCalledOnce()
    expect(approve).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(logged(canvasElement).at(-1)).toBe(
        "Resposta pronta: Apliquei a mudança. 2 sugestões.",
      ),
    )
    expect(
      logged(canvasElement).filter(
        (text) => text === "Mídia paga está trabalhando.",
      ),
    ).toHaveLength(1)
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    expect(args.onLatestReply).toHaveBeenCalledOnce()
    expect(canvas.getByText(/Vou acompanhar o custo por compra/)).toHaveFocus()
    const heard = logged(canvasElement).length
    await userEvent.click(
      canvas.getByRole("radio", { name: "Ler a resposta inteira" }),
    )
    await wait(300)
    expect(logged(canvasElement)).toHaveLength(heard)
    await userEvent.click(
      canvas.getByRole("button", { name: "Simular um turno" }),
    )
    await userEvent.click(
      await canvas.findByRole("button", { name: "Recusar" }, { timeout: 4000 }),
    )
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        `Recusado. Resposta pronta: ${REFUSED} 1 sugestão.`,
      ),
    )
    const log = canvasElement.querySelector("[data-slot=announcement-log] ol")
    expect(log).toHaveAttribute("data-overflow")
    expect(log).toHaveAttribute("tabindex", "0")
    await waitFor(() =>
      expect(
        (log?.scrollHeight ?? 0) -
          (log?.scrollTop ?? 0) -
          (log?.clientHeight ?? 0),
      ).toBeLessThanOrEqual(1),
    )
    await wait(300)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
