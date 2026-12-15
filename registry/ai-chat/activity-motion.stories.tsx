import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconFileSpreadsheet,
  IconPhoto,
  IconSparkles,
  IconWorld,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  ShineIcon,
  ShineText,
  Skeleton,
  Spinner,
  SweepBar,
} from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { ElapsedTime } from "./chat-time"
import { withReducedMotion } from "./fixtures/css-state"
import { IconBox } from "./icon-box"
import { StatusDot } from "./status-dot"

const meta = {
  title: "AI Chat/Estados/Movimento de atividade",
  component: ShineText,
  tags: ["autodocs"],
  args: { children: "Consultando métricas no Meta Ads" },
} satisfies Meta<typeof ShineText>

export default meta
type Story = StoryObj<typeof meta>

function Surface({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className="grid min-h-28 w-[330px] max-w-full content-start gap-2.5 rounded-xl px-2 py-3 text-sm text-muted-foreground ring-1 ring-border"
      {...props}
    >
      {children}
    </div>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-7 items-center gap-2 px-2">{children}</div>
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2 text-xs leading-4 text-faint-foreground">{children}</p>
  )
}

const animationOf = (element: Element | null | undefined) =>
  element ? getComputedStyle(element).animationName : "none"

function useStartedAgo(seconds: number) {
  const [startedAt] = React.useState(() => Date.now() - seconds * 1000)
  return startedAt
}

export const TextShine: Story = {
  name: "Brilho em texto",
  render: function Render() {
    const row = useStartedAgo(4)
    const turn = useStartedAgo(72)
    return (
      <Surface>
        <Row>
          <IconBox icon={IconChartBar} />
          <ShineText>Consultando métricas no Meta Ads</ShineText>
          <ElapsedTime startedAt={row} className="text-faint-foreground" />
        </Row>
        <Row>
          <ShineText>
            Trabalhando há <ElapsedTime startedAt={turn} />
          </ShineText>
        </Row>
        <Caption>Linhas de trabalho e o resumo do turno.</Caption>
      </Surface>
    )
  },
  play: async ({ canvasElement }) => {
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(animationOf(shine)).toBe("shine")
    await expect(getComputedStyle(shine as Element).color).toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

export const IconShine: Story = {
  name: "Brilho em ícone",
  render: () => (
    <Surface>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconSparkles} />
        </IconBox>
        <ShineText>Pensando</ShineText>
      </Row>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconWorld} />
        </IconBox>
        <ShineText>Pesquisando tendências de skincare no Natal</ShineText>
      </Row>
      <Caption>O mesmo gradiente, como máscara sobre o ícone.</Caption>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector("[data-slot=shine-icon]")
    await expect(animationOf(icon)).toBe("shine-mask")
    await expect(icon).toHaveAttribute("aria-hidden", "true")
  },
}

export const Spin: Story = {
  name: "Giro (spinner)",
  render: function Render() {
    const startedAt = useStartedAgo(12)
    return (
      <Surface>
        <Row>
          <IconBox>
            <Spinner />
          </IconBox>
          <span>Gerando vídeo de 15 s para os Reels</span>
          <ElapsedTime
            startedAt={startedAt}
            className="text-faint-foreground"
          />
        </Row>
        <div className="px-2">
          <Button variant="outline" size="sm" disabled>
            <Spinner className="size-3.5" />
            Exportando relatório
          </Button>
        </div>
        <Caption>Onde não cabe texto com brilho: botões e avisos.</Caption>
      </Surface>
    )
  },
  play: async ({ canvasElement }) => {
    for (const spinner of canvasElement.querySelectorAll("[data-slot=spinner]"))
      await expect(animationOf(spinner)).toBe("spin")
  },
}

export const Pulse: Story = {
  name: "Pulso (esqueleto e ponto de status)",
  render: () => (
    <Surface>
      <div
        className="grid gap-2 px-2"
        role="img"
        aria-label="Carregando a resposta"
      >
        <Skeleton className="w-[92%]" />
        <Skeleton />
        <Skeleton className="w-[70%]" />
      </div>
      <div className="mx-2 flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-foreground">
        <AgentAvatar hue="mare" />
        <span className="min-w-0 flex-1 truncate font-medium">Mídia paga</span>
        <StatusDot pulse />
        <span className="sr-only">Trabalhando</span>
      </div>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      animationOf(canvasElement.querySelector("[data-slot=skeleton]")),
    ).toBe("pulse")
    await expect(
      animationOf(canvasElement.querySelector("[data-slot=status-dot]")),
    ).toBe("pulse")
  },
}

/* Mídia e cartões que ainda chegam: a faixa passa sobre o fundo recuado, sem pulsar. */
export const Shimmer: Story = {
  name: "Faixa (esqueleto de mídia)",
  render: () => (
    <Surface>
      <div
        className="grid grid-cols-4 gap-1.5 px-2"
        role="img"
        aria-label="Gerando 4 imagens"
      >
        {[0, 1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            variant="shimmer"
            className="aspect-4/5 h-auto rounded-lg"
          />
        ))}
      </div>
      <div
        className="grid gap-2 px-2"
        role="img"
        aria-label="Abrindo a prévia do arquivo"
      >
        <Skeleton variant="shimmer" className="w-[80%]" />
        <Skeleton variant="shimmer" className="w-[55%]" />
      </div>
      <Caption>Imagens geradas, prévias de arquivo e cartões.</Caption>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const skeletons = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=skeleton]",
    )
    await expect(skeletons).toHaveLength(6)
    for (const skeleton of skeletons) {
      await expect(skeleton).toHaveAttribute("data-variant", "shimmer")
      await expect(skeleton).toHaveClass("bg-surface-recessed")
      await expect(animationOf(skeleton)).toBe("none")
      await expect(getComputedStyle(skeleton).overflow).toBe("hidden")
      await expect(animationOf(skeleton.firstElementChild)).toBe("shimmer")
    }
  },
}

export const Sweep: Story = {
  name: "Varredura (barra sem fim definido)",
  render: () => (
    <Surface>
      <div className="grid gap-2 px-2">
        <div className="flex min-h-7 items-center gap-2">
          <IconBox icon={IconPhoto} />
          <span>Enviando 3 imagens</span>
          <span className="text-faint-foreground tabular-nums">4,8 MB</span>
        </div>
        <SweepBar label="Enviando 3 imagens" />
      </div>
      <div className="grid gap-2 px-2">
        <div className="flex min-h-7 items-center gap-2">
          <IconBox icon={IconFileSpreadsheet} />
          <span>Exportando dados do Kit Natal</span>
        </div>
        <SweepBar label="Exportando dados do Kit Natal" />
      </div>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Enviando 3 imagens" })
    await expect(bar).not.toHaveAttribute("aria-valuenow")
    await expect(animationOf(bar.firstElementChild)).toBe("sweep")
  },
}

/* `data-motion="reduce"` faz o mesmo que o `prefers-reduced-motion`: tudo parado, pelos dois caminhos. */
export const Reduced: Story = {
  name: "Movimento reduzido (parado)",
  render: () => (
    <Surface data-motion="reduce">
      <Row>
        <IconBox icon={IconChartBar} />
        <ShineText>Consultando métricas no Meta Ads</ShineText>
      </Row>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconSparkles} />
        </IconBox>
        <ShineText>Pensando</ShineText>
      </Row>
      <Row>
        <IconBox>
          <Spinner />
        </IconBox>
        <span>Gerando vídeo de 15 s</span>
      </Row>
      <div className="mx-2 flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-foreground">
        <AgentAvatar hue="mare" />
        <span className="min-w-0 flex-1 truncate font-medium">Mídia paga</span>
        <StatusDot pulse />
        <span className="sr-only">Trabalhando</span>
      </div>
      <div className="px-2">
        <SweepBar label="Enviando 3 imagens" />
      </div>
      <div className="grid gap-2 px-2" role="img" aria-label="Gerando a capa">
        <Skeleton />
        <Skeleton variant="shimmer" className="h-10" />
      </div>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const animated = canvasElement.querySelectorAll(
      "[data-slot=shine-text], [data-slot=shine-icon], [data-slot=spinner], [data-slot=status-dot], [data-slot=sweep-bar] > span, [data-slot=skeleton], [data-slot=skeleton-shimmer]",
    )
    await expect(animated.length).toBe(9)
    for (const element of animated)
      await expect(animationOf(element)).toBe("none")
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(getComputedStyle(shine as Element).color).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
    const bar = canvasElement.querySelector("[data-slot=sweep-bar]")
    const fill = bar?.firstElementChild?.getBoundingClientRect().width ?? 0
    await expect(fill).toBe((bar?.getBoundingClientRect().width ?? 0) / 2)
    const surface = canvasElement.querySelector("[data-motion]") as HTMLElement
    surface.removeAttribute("data-motion")
    await expect(animationOf(shine)).toBe("shine")
    await withReducedMotion(async () => {
      for (const element of animated)
        await expect(animationOf(element)).toBe("none")
    })
    await expect(animationOf(shine)).toBe("shine")
    surface.setAttribute("data-motion", "reduce")
  },
}

const setHidden = (hidden: boolean) => {
  if (hidden)
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    })
  else Reflect.deleteProperty(document, "hidden")
  document.dispatchEvent(new Event("visibilitychange"))
}

/* Fora da vista ou com a aba escondida, o brilho e o pulso congelam; rolando até a linha, eles voltam. */
export const Offscreen: Story = {
  name: "Fora da tela (pausado)",
  render: function Render() {
    const target = React.useRef<HTMLDivElement>(null)
    const [paused, setPaused] = React.useState(true)
    React.useEffect(() => {
      const shine = target.current?.querySelector("[data-slot=shine-text]")
      if (!shine) return
      const sync = () => setPaused(shine.hasAttribute("data-paused"))
      const watch = new MutationObserver(sync)
      watch.observe(shine, {
        attributes: true,
        attributeFilter: ["data-paused"],
      })
      sync()
      return () => watch.disconnect()
    }, [])
    return (
      <Surface>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a caixa que rola precisa do foco para rolar pelo teclado.
          tabIndex={0}
          aria-label="Caixa com rolagem: role para trazer a linha de trabalho"
          data-testid="scroller"
          className="mx-2 h-28 overflow-y-auto rounded-lg py-2 ring-1 ring-border ring-inset outline-ring focus-visible:outline-2"
        >
          <p className="h-30 px-2 text-xs text-faint-foreground">
            Role para baixo. A linha de trabalho está fora da vista e o brilho
            dela está parado.
          </p>
          <div ref={target}>
            <Row>
              <IconBox tone="inherit">
                <ShineIcon icon={IconChartBar} />
              </IconBox>
              <ShineText>Consultando métricas no Meta Ads</ShineText>
              <StatusDot pulse className="ml-auto" />
            </Row>
          </div>
          <div className="h-15" />
        </section>
        <p
          className="flex items-center gap-1.5 px-2 text-xs"
          aria-live="polite"
        >
          <StatusDot tone={paused ? "warning" : "success"} />
          {paused
            ? "Fora da vista: o brilho está pausado"
            : "Na vista: o brilho roda"}
        </p>
      </Surface>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
    await expect(getComputedStyle(shine as Element).animationPlayState).toBe(
      "paused",
    )
    const scroller = canvas.getByTestId("scroller")
    const pulse = scroller.querySelector("[data-slot=status-dot]")
    await waitFor(() => expect(pulse).toHaveAttribute("data-paused"))
    await expect(getComputedStyle(pulse as Element).animationPlayState).toBe(
      "paused",
    )
    scroller.scrollTop = scroller.scrollHeight
    await waitFor(() => expect(shine).not.toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).not.toHaveAttribute("data-paused"))
    await expect(
      await canvas.findByText("Na vista: o brilho roda"),
    ).toBeVisible()
    setHidden(true)
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).toHaveAttribute("data-paused"))
    setHidden(false)
    await waitFor(() => expect(shine).not.toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).not.toHaveAttribute("data-paused"))
    scroller.scrollTop = 0
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
  },
}

/* O destaque da mensagem depois de um salto some em 1,6 s; com `shots.settle: false`, a captura fica no quadro em que a story parou. */
export const Flash: Story = {
  name: "Destaque passageiro",
  parameters: { shots: { settle: false } },
  render: function Render() {
    const [lit, setLit] = React.useState(false)
    return (
      <Surface>
        <Row>
          <Button variant="raised" size="compact" onClick={() => setLit(true)}>
            Ir para o pedido
          </Button>
        </Row>
        <p
          data-testid="target"
          className={`mx-2 rounded-lg px-2 py-1.5 text-foreground ${lit ? "animate-flash reduced-motion:animate-none" : ""}`}
        >
          Aprovar o orçamento do Kit Natal
        </p>
      </Surface>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Ir para o pedido" }),
    )
    const target = canvas.getByTestId("target")
    await expect(animationOf(target)).toBe("flash")
    const [flash] = target.getAnimations()
    flash.pause()
    flash.currentTime = 300
    const probe = document.createElement("span")
    probe.className = "bg-accent"
    canvasElement.append(probe)
    const accent = getComputedStyle(probe).backgroundColor
    probe.remove()
    await expect(getComputedStyle(target).backgroundColor).toBe(accent)
    await expect(flash.playState).toBe("paused")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
