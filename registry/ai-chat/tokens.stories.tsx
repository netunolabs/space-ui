import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconCopy,
  IconHistory,
  IconMicrophone,
  IconRefresh,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, waitFor } from "storybook/test"

import { AgentAvatar, type AgentHue, agentHueStyle } from "./agent-avatar"
import { StatusDot, type StatusTone } from "./status-dot"

const meta = {
  title: "AI Chat/Tela/Tokens do chat",
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/* A razão é medida na página: a cor calculada de cada amostra sobre o fundo de verdade. */
type RGBA = [number, number, number, number]
let context: CanvasRenderingContext2D | null = null

function paint(colors: string[]): RGBA {
  if (!context) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    context = canvas.getContext("2d", { willReadFrequently: true })
  }
  if (!context) return [0, 0, 0, 0]
  context.clearRect(0, 0, 1, 1)
  for (const color of colors) {
    context.fillStyle = "black"
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
  }
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a]
}

const transparent = (color: string) =>
  !color || color === "transparent" || color === "rgba(0, 0, 0, 0)"

function backdrop(element: Element | null) {
  const layers: string[] = []
  for (let node = element; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor
    if (transparent(color)) continue
    layers.unshift(color)
    if (paint([color])[3] === 255) break
  }
  return layers
}

function luminance([r, g, b]: RGBA) {
  const channel = (value: number) => {
    const v = value / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(color: string, under: string[]) {
  const a = luminance(paint([...under, color]))
  const b = luminance(paint(under))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const ratioText = (ratio: number) =>
  `${(Math.floor(ratio * 10) / 10).toFixed(1).replace(".", ",")}:1`

function verdict(ratio: number, kind: "text" | "mark") {
  if (kind === "mark") return ratio >= 3 ? "passa 3:1" : "abaixo de 3:1"
  if (ratio >= 4.5) return "passa AA"
  return ratio >= 3 ? "só texto grande" : "só apoio"
}

type Kind = "text" | "mark"

/* Mede a amostra que casa com `selector`; `mark` lê o fundo (ponto), não o texto. */
function useContrast(
  box: React.RefObject<HTMLElement | null>,
  kind: Kind,
  selector = "[data-sample]",
) {
  const [ratio, setRatio] = React.useState<number>()
  React.useLayoutEffect(() => {
    const sample = box.current?.querySelector(selector)
    if (!sample) return
    const style = getComputedStyle(sample)
    const color = kind === "mark" ? style.backgroundColor : style.color
    const under = backdrop(kind === "mark" ? sample.parentElement : sample)
    setRatio(contrast(color, under))
  }, [box, kind, selector])
  return ratio
}

function Ratio({
  ratio,
  kind,
  label,
}: {
  ratio: number | undefined
  kind: Kind
  label?: string
}) {
  return (
    <span
      data-ratio={ratio}
      data-kind={kind}
      className="text-[11px] leading-4 text-muted-foreground tabular-nums"
    >
      {ratio === undefined ? null : (
        <>
          {label && `${label} `}
          <b className="font-medium text-foreground">{ratioText(ratio)}</b>{" "}
          {verdict(ratio, kind)}
        </>
      )}
    </span>
  )
}

function Measured({
  kind = "text",
  children,
  className,
}: {
  kind?: Kind
  children: React.ReactNode
  className?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const ratio = useContrast(box, kind)
  return (
    <div ref={box} className={cn("grid min-w-0 gap-0.5", className)}>
      {children}
      <Ratio ratio={ratio} kind={kind} />
    </div>
  )
}

function Token({ name, use }: { name: string; use: string }) {
  return (
    <div className="min-w-0">
      <span className="block font-mono text-xs leading-4 text-foreground">
        {name}
      </span>
      <span className="block text-xs leading-4 text-muted-foreground">
        {use}
      </span>
    </div>
  )
}

/* Cada amostra nos dois temas, lado a lado: o `data-theme` vale para o trecho. */
function Pair({
  caption,
  children,
}: {
  caption: string
  children: React.ReactNode
}) {
  return (
    <figure className="grid w-[min(1040px,calc(100vw-2rem))] gap-2">
      <figcaption className="text-xs text-muted-foreground">
        {caption}
      </figcaption>
      <div className="grid grid-cols-2 gap-3">
        {(["light", "dark"] as const).map((theme) => (
          <div
            key={theme}
            data-theme={theme}
            className="min-w-0 rounded-xl bg-background px-4 pt-3.5 pb-4 text-sm text-foreground ring-1 ring-border"
          >
            <p className="mb-1.5 text-xs text-muted-foreground">
              {theme === "light" ? "Claro" : "Escuro"}
            </p>
            {children}
          </div>
        ))}
      </div>
    </figure>
  )
}

const row =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,190px)] items-start gap-3 border-t border-border-subtle py-2.5"

const tiers = [
  {
    token: "--foreground",
    use: "Texto corrido, títulos e nomes",
    sample: <span className="font-medium">Mídia paga</span>,
  },
  {
    token: "--muted-foreground",
    use: "Linhas de trabalho e texto secundário",
    sample: (
      <span className="text-muted-foreground">Leu 3 campanhas no Meta Ads</span>
    ),
  },
  {
    token: "--faint-foreground",
    use: "Trabalho terminado, hora e teclas. Nunca o único sinal de nada",
    sample: <span className="text-faint-foreground">Pensou por 4 s</span>,
  },
]

const info = {
  token: "--status-info",
  use: "Links e destaque",
  sample: (
    <span className="w-fit text-status-info underline decoration-status-info/40 underline-offset-3">
      Ver a campanha no Meta Ads
    </span>
  ),
}

function Tier({ tier }: { tier: (typeof tiers)[number] }) {
  return (
    <div className={row}>
      <Measured>
        {React.cloneElement(tier.sample, { "data-sample": "" })}
      </Measured>
      <Token name={tier.token} use={tier.use} />
    </div>
  )
}

function TextTiers() {
  return (
    <>
      {tiers.map((tier) => (
        <Tier key={tier.token} tier={tier} />
      ))}
      <div className={row}>
        <Measured>
          <span data-sample="" className="inline-flex gap-2.5 text-icon">
            <IconCopy aria-hidden="true" stroke={1.75} className="size-4" />
            <IconRefresh aria-hidden="true" stroke={1.75} className="size-4" />
            <IconMicrophone
              aria-hidden="true"
              stroke={1.75}
              className="size-4"
            />
            <IconHistory aria-hidden="true" stroke={1.75} className="size-4" />
          </span>
        </Measured>
        <Token name="--icon" use="Ícones, um pouco mais leves que o texto" />
      </div>
      <Tier tier={info} />
    </>
  )
}

export const TextLevels: Story = {
  name: "Níveis de texto",
  render: () => (
    <Pair caption="Níveis de texto, nos dois temas. A razão de contraste é medida na própria página, sobre o fundo.">
      <TextTiers />
    </Pair>
  ),
  play: async ({ canvasElement }) => {
    const ratios = await measured(canvasElement)
    await expect(ratios).toHaveLength(10)
    for (const ratio of ratios) await expect(ratio).toBeGreaterThanOrEqual(4.5)
  },
}

const ring = "ring-1 ring-border ring-inset"

const surfaces = [
  {
    token: "--background",
    use: "Fundo de tudo, sem área tingida",
    bg: cn("bg-background", ring),
    text: "Aqui estão as opções",
  },
  {
    token: "--surface-recessed",
    use: "Balão, bloco para copiar, miniaturas",
    bg: "bg-surface-recessed",
    text: "Cria 3 legendas",
  },
  {
    token: "--surface-raised",
    use: "Faixas e cartões acima do composer",
    bg: cn("bg-surface-raised font-medium", ring),
    text: "Aprovar verba",
  },
  {
    token: "--accent",
    use: "Hover em linhas, botões e itens",
    bg: "bg-accent font-medium",
    text: "Copiar",
  },
  {
    token: "--state-active",
    use: "Aberto, pressionado, escolhido",
    bg: "bg-state-active font-medium",
    text: "Legendas de Natal",
  },
  {
    token: "--sidebar",
    use: "Sidebar e painel lateral",
    bg: cn("bg-sidebar font-medium", ring),
    text: "Pesquisa de pauta",
  },
  {
    token: "--popover",
    use: "Menus e popovers, com sombra",
    bg: "bg-popover font-medium shadow-popover",
    text: "Nova conversa",
  },
  {
    token: "muted sobre recuado",
    use: "Pior caso do texto secundário",
    bg: "bg-surface-recessed text-muted-foreground",
    text: "Leu 48 comentários",
  },
]

function Surfaces() {
  return (
    <div className="grid grid-cols-3 gap-x-2.5 gap-y-3 pt-1">
      {surfaces.map((surface) => (
        <Measured key={surface.token}>
          <div
            className={cn(
              "flex h-13 min-w-0 items-center rounded-lg px-2.5",
              surface.bg,
            )}
          >
            <span data-sample="" className="truncate">
              {surface.text}
            </span>
          </div>
          <Token name={surface.token} use={surface.use} />
        </Measured>
      ))}
      <div className="grid min-w-0 content-start gap-0.5">
        <div className="flex h-13 flex-col justify-center gap-2.5 rounded-lg bg-background px-3 ring-1 ring-border ring-inset">
          <i className="block h-px bg-border" />
          <i className="block h-px bg-border-subtle" />
          <i className="block h-px bg-input" />
        </div>
        <Token
          name="--border · --border-subtle · --input"
          use="Linhas, linhas dentro de cartões, campos"
        />
      </div>
    </div>
  )
}

export const SurfaceLevels: Story = {
  name: "Superfícies",
  render: () => (
    <Pair caption="Superfícies: fundo, recuado, elevado, hover e ativo. Embaixo de cada uma, o texto principal sobre ela.">
      <Surfaces />
    </Pair>
  ),
  play: async ({ canvasElement }) => {
    const ratios = await measured(canvasElement)
    await expect(ratios).toHaveLength(16)
    for (const ratio of ratios) await expect(ratio).toBeGreaterThanOrEqual(4.5)
  },
}

const statuses: {
  tone: StatusTone
  text: string
  tint: string
  textClass: string
  tintClass: string
}[] = [
  {
    tone: "info",
    text: "Trabalhando agora",
    tint: "Consultando o Meta Ads",
    textClass: "text-status-info-text",
    tintClass: "bg-status-info/12 text-status-info-text",
  },
  {
    tone: "success",
    text: "+R$ 400/dia",
    tint: "Publicado",
    textClass: "text-status-success-text",
    tintClass: "bg-status-success/12 text-status-success-text",
  },
  {
    tone: "warning",
    text: "Aguardando sua aprovação",
    tint: "Aprovação necessária",
    textClass: "text-status-warning-text",
    tintClass: "bg-status-warning/12 text-status-warning-text",
  },
  {
    tone: "danger",
    text: "Falhou",
    tint: "Acesso expirado",
    textClass: "text-status-danger-text",
    tintClass: "bg-status-danger/12 text-status-danger-text",
  },
]

function StatusLine({ status }: { status: (typeof statuses)[number] }) {
  const box = React.useRef<HTMLDivElement>(null)
  const mark = useContrast(box, "mark", "[data-sample=mark]")
  const text = useContrast(box, "text", "[data-sample=text]")
  return (
    <div ref={box} className="grid min-w-0 gap-0.5">
      <span className="flex items-center gap-2">
        <StatusDot
          data-sample="mark"
          tone={status.tone}
          pulse={status.tone === "info"}
        />
        <span
          data-sample="text"
          className={cn("font-medium tabular-nums", status.textClass)}
        >
          {status.tone === "success" && (
            <IconArrowUp
              aria-hidden="true"
              className="mr-0.5 inline size-3.5 align-[-2px]"
            />
          )}
          {status.text}
        </span>
      </span>
      <span className="text-[11px] leading-4 text-muted-foreground">
        <Ratio ratio={mark} kind="mark" label="ponto" /> ·{" "}
        <Ratio ratio={text} kind="text" label="texto" />
      </span>
    </div>
  )
}

function Statuses() {
  return (
    <>
      {statuses.map((status) => (
        <div
          key={status.tone}
          className="grid grid-cols-2 items-start gap-3 border-t border-border-subtle py-2.5"
        >
          <StatusLine status={status} />
          <Measured>
            <span
              data-sample=""
              className={cn(
                "inline-flex h-6 w-fit items-center rounded-sm px-2 text-[13px]",
                status.tintClass,
              )}
            >
              {status.tint}
            </span>
          </Measured>
        </div>
      ))}
    </>
  )
}

export const StatusLevels: Story = {
  name: "Status em ponto, texto e fundo de 12%",
  render: () => (
    <Pair caption="Status em ponto, texto e fundo de 12%. O texto usa os tokens que passam 4,5:1; o ponto precisa de 3:1.">
      <Statuses />
    </Pair>
  ),
  play: async ({ canvasElement }) => {
    const texts = await measured(canvasElement, "text")
    const marks = await measured(canvasElement, "mark")
    await expect(texts).toHaveLength(16)
    await expect(marks).toHaveLength(8)
    for (const ratio of texts) await expect(ratio).toBeGreaterThanOrEqual(4.5)
    for (const ratio of marks) await expect(ratio).toBeGreaterThanOrEqual(3)
  },
}

const agents: { hue: AgentHue; name: string }[] = [
  { hue: "netuno", name: "Community manager" },
  { hue: "mare", name: "Mídia paga" },
  { hue: "nebulosa", name: "Controle de verba" },
  { hue: "saturno", name: "Pesquisa de pauta" },
  { hue: "aurora", name: "Revisor de textos" },
  { hue: "marte", name: "Exportação de dados" },
]

const radii = [
  { size: "6px", use: "Pílulas, código, teclas", className: "rounded-sm" },
  { size: "8px", use: "Botões elevados", className: "rounded-md" },
  { size: "10px", use: "Linhas, miniaturas", className: "rounded-lg" },
  { size: "14px", use: "Composer, balão, menus", className: "rounded-xl" },
]

const shadows = [
  {
    token: "--control-shadow",
    use: "Botões elevados",
    label: "Copiar",
    className: "rounded-md shadow-control",
  },
  {
    token: "--popover-shadow",
    use: "Menus e popovers",
    label: "Menu",
    className: "rounded-xl bg-popover shadow-popover",
  },
  {
    token: "--composer-shadow",
    use: "O composer, preso embaixo",
    label: "Peça algo…",
    className: "rounded-xl shadow-composer",
  },
]

function Shapes() {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 pt-2 pb-2.5">
        {agents.map((agent) => (
          <Measured key={agent.hue}>
            <span
              className="flex h-8 min-w-0 items-center gap-2 rounded-lg bg-(--agent)/12 px-2.5 font-medium shadow-[inset_2px_0_0_var(--agent)]"
              style={agentHueStyle(agent.hue)}
            >
              <AgentAvatar hue={agent.hue} />
              <span data-sample="" className="truncate">
                {agent.name}
              </span>
            </span>
          </Measured>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2.5 border-t border-border-subtle py-2.5">
        {radii.map((radius) => (
          <div key={radius.size}>
            <div
              className={cn(
                "mb-1 h-10 bg-surface-recessed ring-1 ring-border ring-inset",
                radius.className,
              )}
            />
            <Token name={radius.size} use={radius.use} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3.5 border-t border-border-subtle pt-3 pb-0.5">
        {shadows.map((shadow) => (
          <div key={shadow.token}>
            <div
              className={cn(
                "mb-1 grid h-11 place-items-center bg-background text-xs text-muted-foreground",
                shadow.className,
              )}
            >
              {shadow.label}
            </div>
            <Token name={shadow.token} use={shadow.use} />
          </div>
        ))}
      </div>
    </>
  )
}

export const AgentsRadiiShadows: Story = {
  name: "Cor do agente, raios e sombras",
  render: () => (
    <Pair caption="Cor do agente (só no planeta, em linhas de 2px e em fundos de 12%, nunca no texto), raios e sombras.">
      <Shapes />
    </Pair>
  ),
  play: async ({ canvasElement }) => {
    const ratios = await measured(canvasElement)
    await expect(ratios).toHaveLength(12)
    for (const ratio of ratios) await expect(ratio).toBeGreaterThanOrEqual(4.5)
  },
}

async function measured(root: HTMLElement, kind?: "text" | "mark") {
  const selector = kind ? `[data-kind=${kind}]` : "[data-kind]"
  await waitFor(() =>
    expect(root.querySelector(`${selector}:not([data-ratio])`)).toBeNull(),
  )
  return [...root.querySelectorAll<HTMLElement>(selector)].map((element) =>
    Number(element.dataset.ratio),
  )
}
