import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, waitFor } from "storybook/test"

import {
  calendarDayDiff,
  DEFAULT_TIME_ZONE,
  formatBytes,
  formatDayMonthLong,
  formatMonthName,
  formatRelative,
  formatWeekday,
  formatWeekdayDay,
} from "./chat-format"
import { ChatTime, Duration, ElapsedTime } from "./chat-time"
import { type FileKind, fileKind, fileKindIcon } from "./file-kind"

const NOW = new Date("2026-12-10T14:31:00-03:00")
const ago = (seconds: number) => new Date(NOW.getTime() - seconds * 1000)

const meta = {
  title: "AI Chat/Base/Horário",
  component: ChatTime,
  tags: ["autodocs"],
  args: { date: NOW, format: "time" },
  argTypes: {
    format: {
      control: "select",
      options: ["time", "day", "day-time", "relative"],
    },
  },
} satisfies Meta<typeof ChatTime>

export default meta
type Story = StoryObj<typeof meta>

/* O `title` dá a data por extenso; o `dateTime`, o instante exato. */
export const Time: Story = {
  name: "Hora",
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("14:31")
    await expect(time).toHaveAttribute("dateTime", "2026-12-10T17:31:00.000Z")
    await expect(time).toHaveAttribute(
      "title",
      "quinta-feira, 10 de dezembro de 2026, 14:31",
    )
  },
}

export const Day: Story = {
  name: "Dia",
  args: { format: "day" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "qui, 10 dez",
    )
  },
}

/* Agendamentos e prazos: "sex, 11 dez, 18:00". */
export const DayTime: Story = {
  name: "Dia e hora",
  args: { date: new Date("2026-12-11T18:00:00-03:00"), format: "day-time" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "sex, 11 dez, 18:00",
    )
  },
}

/* Uma data sem hora, como a do DatePicker, é um dia do calendário: não volta para o dia anterior. */
export const DateOnly: Story = {
  name: "Data sem hora",
  args: { date: "2026-12-10", format: "day" },
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("qui, 10 dez")
    await expect(time).toHaveAttribute("dateTime", "2026-12-10")
    await expect(time).toHaveAttribute(
      "title",
      "quinta-feira, 10 de dezembro de 2026",
    )
  },
}

/* Um `createdAt` ruim não derruba a lista: o horário some e o resto continua. */
export const InvalidDate: Story = {
  name: "Data inválida",
  render: () => (
    <p className="flex items-center gap-1 text-sm" data-testid="meta">
      <span className="font-medium">@carol.lima</span>
      <ChatTime date="não é data" />
    </p>
  ),
  play: async ({ canvas }) => {
    const meta = canvas.getByTestId("meta")
    await expect(meta.querySelector("time")).toBeNull()
    await expect(meta).toHaveTextContent("@carol.lima")
  },
}

const relative = [
  { label: "Há 20 segundos", date: ago(20), expected: "agora" },
  { label: "Há 5 minutos", date: ago(5 * 60), expected: "há 5 min" },
  { label: "Há 2 horas", date: ago(2 * 3600), expected: "há 2 h" },
  { label: "Ontem", date: ago(24 * 3600), expected: "ontem, 14:31" },
  { label: "Semana passada", date: ago(7 * 24 * 3600), expected: "qui, 3 dez" },
]

export const Relative: Story = {
  name: "Relativo",
  render: () => (
    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-sm">
      {relative.map((item) => (
        <React.Fragment key={item.label}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd data-expected={item.expected}>
            <ChatTime date={item.date} format="relative" now={NOW} />
          </dd>
        </React.Fragment>
      ))}
    </dl>
  ),
  play: async ({ canvasElement }) => {
    for (const cell of canvasElement.querySelectorAll<HTMLElement>(
      "[data-expected]",
    ))
      await expect(cell).toHaveTextContent(cell.dataset.expected ?? "")
  },
}

/* Num metadado, como no pedido: "@carol.lima · há 20 min". */
export const InMeta: Story = {
  name: "Num metadado",
  render: () => (
    <p className="flex items-center gap-1 text-sm">
      <span className="font-medium">@carol.lima</span>
      <span aria-hidden="true" className="text-faint-foreground">
        ·
      </span>
      <ChatTime date={ago(20 * 60)} format="relative" now={NOW} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "há 20 min",
    )
  },
}

/* O tempo que corre: começou há 17 s e conta sozinho a cada segundo. */
export const Elapsed: Story = {
  name: "Tempo correndo",
  render: function Render() {
    const [startedAt] = React.useState(() => Date.now() - 17_000)
    return (
      <p className="text-sm text-muted-foreground">
        Gerando vídeo de 15 s para os Reels{" "}
        <ElapsedTime startedAt={startedAt} className="text-faint-foreground" />
      </p>
    )
  },
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent(/1[78] s/)
    await waitFor(() => expect(time).toHaveTextContent(/1[89] s/), {
      timeout: 2500,
    })
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      /1[89] segundos/,
    )
  },
}

/* Com o relógio injetado o número fica parado: bom para story e teste. */
export const ElapsedInjected: Story = {
  name: "Tempo com relógio injetado",
  render: () => (
    <p className="text-sm text-muted-foreground">
      Trabalhando há <ElapsedTime startedAt={ago(72)} now={NOW} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("1 min 12 s")
    await expect(time).toHaveAttribute("dateTime", "PT1M12S")
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      "1 minuto e 12 segundos",
    )
  },
}

/* Um início ou relógio inválido não mostra zero segundos nem fura o `min`: o tempo some, como na data inválida, e não conta. */
export const ElapsedInvalid: Story = {
  name: "Tempo com início inválido",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li data-testid="inicio">
        Gerando vídeo <ElapsedTime startedAt="não é data" now={NOW} />
      </li>
      <li data-testid="relogio">
        Lendo comentários <ElapsedTime startedAt={ago(30)} now="não é data" />
      </li>
      <li data-testid="minimo">
        Abrindo o banco de imagens{" "}
        <ElapsedTime startedAt="não é data" now={NOW} min={2} />
      </li>
      <li data-testid="ao-vivo">
        Publicando o carrossel <ElapsedTime startedAt="não é data" />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    for (const id of ["inicio", "relogio", "minimo", "ao-vivo"])
      await expect(canvas.getByTestId(id).querySelector("time")).toBeNull()
  },
}

/* O HTML do servidor hidrata 20 s depois: o tempo que corre e o relativo só aparecem no cliente, sem divergir do servidor. */
export const Hydrated: Story = {
  name: "Hidratado depois do servidor",
  render: () => <p data-testid="ssr" className="flex gap-2 text-sm" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    Date.now = () => realNow() + shift
    const tree = (
      <>
        <ElapsedTime startedAt={start - 12_000} />
        <ChatTime date={start - 50_000} format="relative" />
      </>
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    shift = 20_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(
          host.querySelector("[data-slot=elapsed-time]"),
        ).toHaveTextContent(/3[2-4] s/),
      )
      await expect(
        host.querySelector("[data-slot=chat-time]"),
      ).toHaveTextContent("há 1 min")
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}

/* A duração de uma etapa terminada; com `min`, some o que é curto demais. */
export const StaticDuration: Story = {
  name: "Duração",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li>
        Leu 48 comentários{" "}
        <Duration seconds={3} className="text-faint-foreground" />
      </li>
      <li>
        Consultou o Meta Ads{" "}
        <Duration seconds={88} className="text-faint-foreground" />
      </li>
      <li data-testid="curta">
        Abriu o banco de imagens <Duration seconds={1} min={2} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1 min 28 s")).toBeVisible()
    await expect(canvas.getByTestId("curta").querySelector("time")).toBeNull()
  },
}

/* Uma conta que deu NaN ou infinito (um início ausente, uma divisão por zero) some, como o ElapsedTime com data inválida, em vez de "0 s". */
export const DurationInvalid: Story = {
  name: "Duração inválida",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li data-testid="nan">
        Consultou o Meta Ads <Duration seconds={Number.NaN} />
      </li>
      <li data-testid="relogio">
        Mensagem de voz <Duration seconds={Number.NaN} format="clock" />
      </li>
      <li data-testid="infinito">
        Gerou o vídeo <Duration seconds={Number.POSITIVE_INFINITY} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    for (const id of ["nan", "relogio", "infinito"])
      await expect(canvas.getByTestId(id).querySelector("time")).toBeNull()
  },
}

/* O relógio de mídia: a tela mostra "0:42", o leitor ouve "42 segundos". */
export const Clock: Story = {
  name: "Duração em relógio",
  render: () => (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      Mensagem de voz
      <Duration
        seconds={42}
        format="clock"
        className="text-xs text-faint-foreground"
      />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time?.querySelector("[aria-hidden]")).toHaveTextContent("0:42")
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      "42 segundos",
    )
    await expect(time).toHaveAttribute("dateTime", "PT42S")
  },
}

const TZ = "America/Sao_Paulo"
const SP = { timeZone: TZ }
const THU = new Date("2026-12-17T12:00:00-03:00")
const SAT = new Date("2026-12-12T09:00:00-03:00")
const LATE = new Date("2026-12-11T01:30:00Z")

const formats = [
  ["formatWeekday(qui 17)", formatWeekday(THU, "short", SP), "qui"],
  ['formatWeekday(qui 17, "long")', formatWeekday(THU, "long", SP), "quinta"],
  ['formatWeekday(sáb 12, "long")', formatWeekday(SAT, "long", SP), "sábado"],
  ["formatWeekdayDay(qui 17)", formatWeekdayDay(THU, "short", SP), "qui 17"],
  [
    'formatWeekdayDay(qui 17, "long")',
    formatWeekdayDay(THU, "long", SP),
    "quinta, 17",
  ],
  ['formatMonthName("2026-11-03")', formatMonthName("2026-11-03"), "novembro"],
  [
    'formatDayMonthLong("2027-01-01")',
    formatDayMonthLong("2027-01-01"),
    "1º de janeiro",
  ],
  [
    'formatDayMonthLong("2026-12-24")',
    formatDayMonthLong("2026-12-24"),
    "24 de dezembro",
  ],
  ["formatBytes(245760)", formatBytes(245_760), "240 KB"],
  ["formatBytes(1258291)", formatBytes(1_258_291), "1,2 MB"],
  ["formatBytes(512)", formatBytes(512), "512 B"],
  [
    "formatRelative(ontem 18:05, agora)",
    formatRelative(new Date("2026-12-09T18:05:00-03:00"), NOW, SP),
    "ontem, 18:05",
  ],
  [
    "calendarDayDiff(agora, ontem 23:59)",
    String(calendarDayDiff(NOW, new Date("2026-12-09T23:59:00-03:00"), TZ)),
    "1",
  ],
  [
    "calendarDayDiff(01:30 UTC de 11 dez, agora)",
    String(calendarDayDiff(LATE, NOW, TZ)),
    "0",
  ],
  [
    'calendarDayDiff(01:30 UTC de 11 dez, agora, "UTC")',
    String(calendarDayDiff(LATE, NOW, "UTC")),
    "1",
  ],
  ["DEFAULT_TIME_ZONE", DEFAULT_TIME_ZONE, TZ],
] as const

const files: { name: string; type?: string; size: number; kind: FileKind }[] = [
  { name: "relatorio-novembro.pdf", size: 245_760, kind: "pdf" },
  { name: "metricas-kit-natal.xlsx", size: 1_258_291, kind: "sheet" },
  { name: "comentarios.csv", type: "text/plain", size: 18_432, kind: "sheet" },
  { name: "roteiro", type: "text/plain", size: 2_048, kind: "text" },
  { name: "bastidores.mov", size: 31_457_280, kind: "video" },
  { name: "locucao.m4a", size: 2_516_582, kind: "audio" },
  { name: "capa-kit-natal.png", size: 421_888, kind: "image" },
  { name: "fotos-natal.zip", size: 12_582_912, kind: "archive" },
  { name: "proposta.key", size: 8_388_608, kind: "other" },
]

const plainText = (text: string) => text.replace(/\u00a0/g, " ")

const cell = "border-b border-border-subtle py-1.5 pr-4"

function FormatTable() {
  return (
    <table className="w-full max-w-2xl border-collapse text-sm">
      <caption className="pb-2 text-left font-medium">
        Datas, bytes e dias (fuso {TZ})
      </caption>
      <tbody>
        {formats.map(([call, output, expected]) => (
          <tr key={call}>
            <td className={`${cell} font-mono text-xs text-muted-foreground`}>
              {call}
            </td>
            <td
              className={`${cell} tabular-nums`}
              data-output={output}
              data-expected={expected}
            >
              {output}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function FileTable() {
  return (
    <table className="w-full max-w-2xl border-collapse text-sm">
      <caption className="pb-2 text-left font-medium">Tipos de arquivo</caption>
      <tbody>
        {files.map((file) => {
          const kind = fileKind(file)
          const Glyph = fileKindIcon(kind)
          return (
            <tr key={file.name} data-file={file.name}>
              <td className={cell}>
                <span className="flex items-center gap-1.5">
                  <Glyph
                    aria-hidden="true"
                    stroke={1.75}
                    className="size-4 shrink-0 text-icon"
                  />
                  {file.name}
                </span>
              </td>
              <td className={cell} data-kind={kind} data-expected={file.kind}>
                {kind}
              </td>
              <td className={`${cell} text-right tabular-nums`}>
                {formatBytes(file.size)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/* Os formatos novos do chat-format, com data fixa e o fuso de Brasília; o espaço da unidade é o não separável. */
export const Formats: Story = {
  name: "Formatos",
  render: () => (
    <div className="grid gap-6">
      <FormatTable />
      <FileTable />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const outputs = canvasElement.querySelectorAll<HTMLElement>("[data-output]")
    await expect(outputs).toHaveLength(formats.length)
    for (const output of outputs)
      await expect(plainText(output.dataset.output ?? "")).toBe(
        output.dataset.expected,
      )
    await expect(formatBytes(245_760)).toBe("240\u00a0KB")
    const kinds = canvasElement.querySelectorAll<HTMLElement>("[data-kind]")
    await expect(kinds).toHaveLength(files.length)
    for (const kind of kinds)
      await expect(kind.dataset.kind).toBe(kind.dataset.expected)
    const pdf = canvasElement.querySelector(
      "[data-file='relatorio-novembro.pdf'] svg",
    )
    await expect(pdf).toHaveClass("tabler-icon-file-type-pdf")
    await expect(fileKindIcon("other")).not.toBe(fileKindIcon("pdf"))
  },
}
