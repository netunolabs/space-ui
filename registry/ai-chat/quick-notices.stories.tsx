import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarPlus,
  IconDots,
  IconLink,
  IconPlayerPlay,
} from "@tabler/icons-react"
import type { ToastOptions } from "@ui-sdk/react/toast"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { createToaster, Toaster } from "@/components/ui/toast"

import { AgentAvatar } from "./agent-avatar"
import { formatDayTime } from "./chat-format"
import { Duration } from "./chat-time"
import { withHover } from "./fixtures/css-state"
import { IconAction } from "./icon-action"
import {
  createNotices,
  NoticeCenter,
  type NoticeItem,
  type NoticesToaster,
  QuickNotices,
  type QuickNoticesProps,
} from "./quick-notices"

const NOW = new Date("2026-12-10T14:32:00-03:00").getTime()

const SCHEDULED = `Post agendado para ${formatDayTime("2026-12-11T18:00:00-03:00")}`

const REFUSED =
  "O Instagram recusou as respostas para @ana.paula, @dudacosta e @marimakeup porque os comentários foram apagados antes do envio."

const LONG = {
  title: "3 respostas não foram publicadas",
  description: `${REFUSED} As outras 29 foram publicadas.`,
}

const LONG_TOAST = `${REFUSED} As outras 29 respostas foram publicadas normalmente. Se quiser, o Community manager pode mandar uma mensagem direta para essas três pessoas com o cupom do Kit Natal.`

const HISTORY: NoticeItem[] = [
  { id: "long", type: "warning", ...LONG, createdAt: NOW - 2 * 60_000 },
  {
    id: "scheduled",
    type: "success",
    title: SCHEDULED,
    description: "Carrossel do Kit Natal no Instagram @lumicosmeticos.",
    createdAt: NOW - 14 * 60_000,
  },
  {
    id: "report",
    type: "info",
    title: "Relatório exportado",
    description: "Desempenho do Kit Natal, 1 a 9 dez. Planilha com 48 linhas.",
    createdAt: new Date("2026-12-09T18:05:00-03:00").getTime(),
  },
]

const retry = fn()
const view = fn()
const undo = fn()

const meta = {
  title: "AI Chat/Estados/Avisos rápidos",
  component: QuickNotices,
  subcomponents: { NoticeCenter },
  tags: ["autodocs"],
  args: { onSeeMore: fn() },
  parameters: {
    docs: { story: { inline: false, iframeHeight: 360 } },
  },
  beforeEach: () => {
    retry.mockClear()
    view.mockClear()
    undo.mockClear()
  },
} satisfies Meta<typeof QuickNotices>

export default meta
type Story = StoryObj<typeof meta>

const page = within(document.body)

const toastOf = (title: string) =>
  page
    .queryAllByText(title)
    .map((node) => node.closest<HTMLElement>("li"))
    .find(Boolean) ?? null

const announced = (priority: "polite" | "assertive") =>
  document.querySelector(
    `[data-ui-sdk-announcer="${priority === "polite" ? "" : "assertive"}"]`,
  )?.textContent ?? ""

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type DemoProps = QuickNoticesProps & {
  notice: ToastOptions<React.ReactNode> & { title: string }
  toaster?: NoticesToaster
  children?: React.ReactNode
}

const CLOSE = "li:not([inert]) [aria-label='Fechar aviso']"

function focusWhenShown(selector: string, frames = 20) {
  const target = document.querySelector<HTMLElement>(selector)
  if (target) target.focus()
  else if (frames > 0)
    requestAnimationFrame(() => focusWhenShown(selector, frames - 1))
}

/* Mostra o aviso ao abrir, com id fixo para o StrictMode não dobrar. Fechado, "Mostrar de novo"
   aparece com o foco; ao reabrir, o foco volta ao X do aviso. */
function NoticeDemo({ notice, toaster: given, children, ...props }: DemoProps) {
  const [toaster] = React.useState(() => given ?? createNotices())
  const [closed, setClosed] = React.useState(false)
  const again = React.useRef<HTMLButtonElement>(null)
  const show = React.useCallback(() => {
    setClosed(false)
    toaster({
      id: "demo",
      duration: Number.POSITIVE_INFINITY,
      ...notice,
      onDismiss: () => setClosed(true),
    })
  }, [toaster, notice])
  React.useEffect(() => {
    show()
    return () => toaster.dismiss()
  }, [show, toaster])
  React.useEffect(() => {
    if (closed) again.current?.focus()
  }, [closed])
  return (
    <div className="grid gap-3">
      {children}
      {closed && (
        <Button
          ref={again}
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={() => {
            show()
            focusWhenShown(CLOSE)
          }}
        >
          <IconPlayerPlay aria-hidden="true" />
          Mostrar de novo
        </Button>
      )}
      <QuickNotices toaster={toaster} {...props} />
    </div>
  )
}

const closeAndReopen = async (title: string) => {
  await userEvent.click(page.getByRole("button", { name: "Fechar aviso" }))
  await waitFor(() => expect(toastOf(title)).toBeNull())
  await reopen(title)
}

const reopen = async (title: string) => {
  const again = await page.findByRole("button", { name: "Mostrar de novo" })
  await waitFor(() => expect(again).toHaveFocus())
  await userEvent.click(again)
  await waitFor(() => expect(toastOf(title)).toBeVisible())
  const close = page.getByRole("button", { name: "Fechar aviso" })
  await waitFor(() => expect(close).toHaveFocus())
  expect(page.queryByRole("button", { name: "Mostrar de novo" })).toBeNull()
  close.blur()
}

const INFO = { type: "info", title: "Link da mensagem copiado" } as const

export const Info: Story = {
  name: "Informação",
  render: (args) => <NoticeDemo {...args} notice={INFO} />,
  play: async () => {
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    const region = page.getByRole("region", { name: "Avisos" })
    expect(region).toHaveAttribute("data-side", "bottom")
    expect(toastOf(INFO.title)).toHaveAttribute("data-type", "info")
    expect(
      toastOf(INFO.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "default")
    expect(page.queryByRole("button", { name: "Mostrar de novo" })).toBeNull()
    await closeAndReopen(INFO.title)
  },
}

/* No ui-sdk o `className` pode ser função do estado da região: a classe dela soma com as da pilha. */
export const ClassNameFromState: Story = {
  name: "Classe que depende do estado",
  render: (args) => (
    <NoticeDemo
      {...args}
      notice={INFO}
      className={(state) => `notices-on-${state.side}`}
    />
  ),
  play: async () => {
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    const region = page.getByRole("region", { name: "Avisos" })
    await expect(region).toHaveClass("notices-on-bottom")
    await expect(region).toHaveClass("fixed")
  },
}

const SUCCESS = {
  type: "success",
  title: "Instagram conectado",
  description: "@lumicosmeticos já pode ser usado por todos os agentes.",
} as const

export const Success: Story = {
  name: "Sucesso",
  render: (args) => <NoticeDemo {...args} notice={SUCCESS} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SUCCESS.title)).toBeVisible())
    expect(
      toastOf(SUCCESS.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "success")
    await waitFor(() =>
      expect(announced("polite")).toContain("Instagram conectado"),
    )
    expect(announced("assertive")).not.toContain("Instagram conectado")
  },
}

const WARNING = {
  type: "warning",
  title: "Créditos de imagem acabando",
  description:
    "Restam 12 de 200 créditos este mês. Eles renovam em 1º de janeiro.",
} as const

export const Warning: Story = {
  name: "Aviso",
  render: (args) => <NoticeDemo {...args} notice={WARNING} />,
  play: async () => {
    await waitFor(() => expect(toastOf(WARNING.title)).toBeVisible())
    expect(
      toastOf(WARNING.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
    await closeAndReopen(WARNING.title)
  },
}

const ERROR = {
  type: "error",
  title: "Não deu para exportar o relatório",
  description: "O Meta Ads não respondeu. Nada se perdeu.",
  action: { label: "Tentar de novo", onAction: () => retry() },
} as const

export const Failure: Story = {
  name: "Erro",
  render: (args) => <NoticeDemo {...args} notice={ERROR} />,
  play: async () => {
    await waitFor(() => expect(toastOf(ERROR.title)).toBeVisible())
    expect(
      toastOf(ERROR.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "danger")
    await waitFor(() => expect(announced("assertive")).toContain(ERROR.title))
    await userEvent.click(page.getByRole("button", { name: "Tentar de novo" }))
    expect(retry).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf(ERROR.title)).toBeNull())
    await reopen(ERROR.title)
  },
}

const LOADING = {
  type: "loading",
  title: "Exportando o relatório do Kit Natal…",
  description: "Leva uns 30 s. Pode continuar usando a Netuno.",
  duration: undefined,
} as const

function LoadingDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() => createNotices(300))
  return <NoticeDemo {...props} toaster={toaster} notice={LOADING} />
}

/* A fila deste exemplo some em 300 ms: o carregando fica até ser trocado. */
export const Loading: Story = {
  name: "Carregando (não some sozinho)",
  render: (args) => <LoadingDemo {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(LOADING.title)).toBeVisible())
    expect(
      toastOf(LOADING.title)?.querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await wait(900)
    expect(toastOf(LOADING.title)).toBeVisible()
  },
}

/* "Desfazer" troca o aviso no lugar, sem fechar; "Ver" fecha e leva ao post. */
function UndoDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() =>
    createNotices(Number.POSITIVE_INFINITY),
  )
  const scheduled: DemoProps["notice"] = React.useMemo(() => {
    const again = (): ToastOptions<React.ReactNode> => ({
      type: "info",
      title: "Agendamento desfeito",
      description: "O carrossel voltou para os rascunhos.",
      action: {
        label: "Agendar de novo",
        dismiss: false,
        onAction: () => void toaster.update("demo", notice),
      },
      cancel: undefined,
    })
    const notice: DemoProps["notice"] = {
      type: "success",
      title: SCHEDULED,
      description: "Carrossel do Kit Natal no Instagram @lumicosmeticos.",
      action: {
        label: "Desfazer",
        dismiss: false,
        onAction: () => {
          undo()
          toaster.update("demo", again())
        },
      },
      cancel: { label: "Ver", onCancel: () => view() },
    }
    return notice
  }, [toaster])
  return <NoticeDemo {...props} toaster={toaster} notice={scheduled} />
}

export const WithAction: Story = {
  name: "Com ação (Desfazer, Ver)",
  render: (args) => <UndoDemo {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    await userEvent.click(page.getByRole("button", { name: "Desfazer" }))
    expect(undo).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf("Agendamento desfeito")).toBeVisible())
    expect(page.queryByRole("button", { name: "Ver" })).toBeNull()
    await userEvent.click(page.getByRole("button", { name: "Agendar de novo" }))
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    await userEvent.click(page.getByRole("button", { name: "Ver" }))
    expect(view).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeNull())
    await reopen(SCHEDULED)
  },
}

function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex h-12 w-full items-center gap-2 pr-2.5 pl-4 text-sm">
      <AgentAvatar hue="netuno" size={16} />
      <span className="font-medium">Community manager</span>
      <span className="ml-auto flex gap-0.5">
        {children}
        <IconAction label="Mais opções" icon={IconDots} />
      </span>
    </div>
  )
}

const LONG_NOTICE = {
  type: "warning",
  title: LONG.title,
  description: LONG_TOAST,
} as const

const SCHEDULED_SHORT = {
  type: "success",
  title: SCHEDULED,
  action: { label: "Desfazer", onAction: () => undo() },
} as const

/* "Ver mais" abre a central, onde o aviso aparece inteiro. */
function SeeMoreDemo({ onSeeMore, ...props }: QuickNoticesProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <NoticeDemo
      {...props}
      notice={LONG_NOTICE}
      onSeeMore={(notice) => {
        onSeeMore?.(notice)
        setOpen(true)
      }}
    >
      <div className="w-full max-w-[600px] rounded-xl bg-background ring-1 ring-border">
        <TopBar>
          <NoticeCenter
            notices={HISTORY.slice(0, 1)}
            now={NOW}
            open={open}
            onOpenChange={setOpen}
          />
        </TopBar>
      </div>
    </NoticeDemo>
  )
}

export const LongText: Story = {
  name: "Texto longo com 'Ver mais'",
  render: (args) => <SeeMoreDemo {...args} />,
  play: async ({ args }) => {
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    const description = page.getByText(LONG_TOAST)
    expect(description.scrollHeight).toBeGreaterThan(description.clientHeight)
    await userEvent.click(page.getByRole("button", { name: "Ver mais" }))
    expect(args.onSeeMore).toHaveBeenCalledWith(
      expect.objectContaining({ title: LONG.title }),
    )
    const center = await page.findByRole("dialog", { name: "Avisos" })
    await waitFor(() =>
      expect(within(center).getByText(LONG.description)).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const swapped = createNotices(Number.POSITIVE_INFINITY)

const SHORT_TOAST = "As outras 29 respostas foram publicadas."

/* A descrição trocada no mesmo aviso mede de novo: curta, o "Ver mais" some; longa, ele volta. */
export const SeeMoreFollowsText: Story = {
  name: "'Ver mais' acompanha a descrição trocada",
  render: (args) => (
    <NoticeDemo {...args} toaster={swapped} notice={LONG_NOTICE} />
  ),
  play: async () => {
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    const seeMore = () => page.queryByRole("button", { name: "Ver mais" })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: SHORT_TOAST })
    await waitFor(() => expect(page.getByText(SHORT_TOAST)).toBeVisible())
    await waitFor(() => expect(seeMore()).toBeNull())
    swapped.update("demo", { description: LONG_TOAST })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: `${LONG_TOAST} ${SHORT_TOAST}` })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: SHORT_TOAST })
    await waitFor(() => expect(seeMore()).toBeNull())
  },
}

function MobileFrame(props: QuickNoticesProps) {
  return (
    <div className="mx-auto h-[210px] w-[360px] overflow-hidden rounded-b-xl border-x border-b border-border bg-background">
      <div className="border-b border-border">
        <TopBar />
      </div>
      <div className="p-4">
        <NoticeDemo {...props} className="w-[328px]" notice={SCHEDULED_SHORT}>
          <div className="grid gap-2.5 text-sm leading-[22px]">
            <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-[9px]">
              Responde os comentários de ontem
            </p>
            <p className="flex min-h-7 items-center px-2 text-muted-foreground">
              Trabalhou por&nbsp;
              <Duration seconds={70} />
            </p>
          </div>
        </NoticeDemo>
      </div>
    </div>
  )
}

const expectTopCenter = () => {
  const region = page.getByRole("region", { name: "Avisos" })
  expect(region).toHaveAttribute("data-side", "top")
  expect(region).toHaveAttribute("data-align", "center")
  expect(region.getBoundingClientRect().top).toBe(56)
}

export const Mobile: Story = {
  name: "No celular: no topo, embaixo da barra",
  parameters: { layout: "fullscreen" },
  render: (args) => <MobileFrame {...args} placement="top-center" />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    expectTopCenter()
  },
}

const NARROW = "(max-width: 639px)"

const narrow = { matches: false, listeners: new Set<() => void>() }

/* O Chromium do teste tem 1024px: a consulta do celular vira uma chave que o play liga. */
function fakeNarrowScreen() {
  narrow.matches = false
  narrow.listeners.clear()
  const real = window.matchMedia.bind(window)
  const fake = {
    media: NARROW,
    get matches() {
      return narrow.matches
    },
    addEventListener: (_: string, listener: () => void) =>
      narrow.listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      narrow.listeners.delete(listener),
  } as unknown as MediaQueryList
  const spy = spyOn(window, "matchMedia").mockImplementation((query) =>
    query === NARROW ? fake : real(query),
  )
  return () => spy.mockRestore()
}

/* Com `placement="auto"`, abaixo de 640px a pilha sai do canto de baixo e vai para o topo, centrada. */
export const MobileAuto: Story = {
  name: "No celular: vai sozinho para o topo abaixo de 640px",
  parameters: { layout: "fullscreen" },
  beforeEach: fakeNarrowScreen,
  render: (args) => <MobileFrame {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    const region = page.getByRole("region", { name: "Avisos" })
    expect(region).toHaveAttribute("data-side", "bottom")
    expect(region).toHaveAttribute("data-align", "end")
    narrow.matches = true
    for (const notify of narrow.listeners) notify()
    await waitFor(() => expect(region).toHaveAttribute("data-side", "top"))
    expectTopCenter()
  },
}

const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

/* Um dedo arrastando o aviso: o ui-sdk segue os pointer events, que o play dispara em 5 passos. */
async function swipe(element: HTMLElement, dy: number) {
  const box = element.getBoundingClientRect()
  const at = (step: number): PointerEventInit => ({
    bubbles: true,
    pointerId: 7,
    pointerType: "touch",
    isPrimary: true,
    button: 0,
    buttons: 1,
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2 + (dy * step) / 5,
  })
  element.dispatchEvent(new PointerEvent("pointerdown", at(0)))
  for (let step = 1; step <= 5; step++) {
    element.dispatchEvent(new PointerEvent("pointermove", at(step)))
    await nextFrame()
  }
  element.dispatchEvent(new PointerEvent("pointerup", { ...at(5), buttons: 0 }))
}

/* No topo, arrastar para cima dispensa; para baixo, o aviso volta ao lugar. */
export const MobileSwipe: Story = {
  name: "No celular: arrastar para dispensar",
  parameters: { layout: "fullscreen" },
  render: (args) => <MobileFrame {...args} placement="top-center" />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    const notice = toastOf(SCHEDULED) as HTMLElement
    await swipe(notice, 60)
    await waitFor(() => expect(notice).not.toHaveAttribute("data-swiping"))
    expect(notice.style.getPropertyValue("--toast-swipe-y")).toBe("")
    expect(toastOf(SCHEDULED)).toBeVisible()
    await swipe(notice, -60)
    await waitFor(() =>
      expect(notice).toHaveAttribute("data-swipe-direction", "up"),
    )
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeNull())
    await reopen(SCHEDULED)
  },
}

/* Os avisos de verdade: 4 s na tela, parados enquanto o mouse ou o foco estão em cima. */
function LiveDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() => createNotices())
  return (
    <div className="flex min-h-72 items-start gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toaster.success(SCHEDULED, {
            action: { label: "Desfazer", onAction: () => undo() },
          })
        }
      >
        <IconCalendarPlus aria-hidden="true" />
        Agendar post
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toaster.info("Link da mensagem copiado")}
      >
        <IconLink aria-hidden="true" />
        Copiar link da mensagem
      </Button>
      <QuickNotices toaster={toaster} {...props} />
    </div>
  )
}

export const Live: Story = {
  name: "Ao vivo: some em 4 s, pausa em cima",
  render: (args) => <LiveDemo {...args} />,
  play: async () => {
    await userEvent.click(
      page.getByRole("button", { name: "Copiar link da mensagem" }),
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    await userEvent.hover(toastOf(INFO.title) as HTMLElement)
    await wait(4400)
    expect(toastOf(INFO.title)).toBeVisible()
    await userEvent.unhover(toastOf(INFO.title) as HTMLElement)
    await userEvent.hover(page.getByRole("button", { name: "Agendar post" }))
    await waitFor(() => expect(toastOf(INFO.title)).toBeNull(), {
      timeout: 6000,
    })
  },
}

/* O foco num botão do aviso também segura o tempo: F6 leva até o aviso e Tab ao X. */
export const LiveFocus: Story = {
  name: "Ao vivo: o foco também segura o aviso",
  render: (args) => <LiveDemo {...args} />,
  play: async () => {
    await userEvent.click(
      page.getByRole("button", { name: "Copiar link da mensagem" }),
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    await userEvent.keyboard("{F6}")
    await waitFor(() =>
      expect(toastOf(INFO.title)).toContainElement(
        document.activeElement as HTMLElement,
      ),
    )
    await userEvent.tab()
    expect(page.getByRole("button", { name: "Fechar aviso" })).toHaveFocus()
    await wait(4400)
    expect(toastOf(INFO.title)).toBeVisible()
    await userEvent.keyboard("{F6}")
    expect(toastOf(INFO.title)).not.toContainElement(
      document.activeElement as HTMLElement,
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeNull(), {
      timeout: 6000,
    })
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const kitToasts = createToaster({ duration: Number.POSITIVE_INFINITY })
const chatNotices = createNotices(Number.POSITIVE_INFINITY)

const EXPIRING = "O acesso ao Meta Ads expira em 3 dias"
const EDIT_FAILED = "Não deu para editar a mensagem"
const REPLIED = "Respostas da caixinha publicadas"

/* O Toaster vem antes, então o ui-sdk sozinho daria o F6 sempre aos Avisos, montados por último. */
function TwoRegionsDemo(props: QuickNoticesProps) {
  return (
    <div className="flex min-h-72 items-start">
      <Button variant="outline" size="sm">
        Editar a mensagem
      </Button>
      <Toaster toaster={kitToasts} align="start" />
      <QuickNotices {...props} toaster={chatNotices} />
    </div>
  )
}

const focusIn = (title: string) =>
  waitFor(() =>
    expect(toastOf(title)).toContainElement(
      document.activeElement as HTMLElement,
    ),
  )

/* Com as duas pilhas abertas, o F6 vai ao toast mais novo e o segundo F6 volta, mesmo se outro chega. */
export const SharedShortcut: Story = {
  name: "F6 com o Toaster do kit na mesma tela",
  render: (args) => <TwoRegionsDemo {...args} />,
  play: async () => {
    kitToasts.dismiss()
    chatNotices.dismiss()
    const origin = page.getByRole("button", { name: "Editar a mensagem" })
    chatNotices.warning(EXPIRING)
    await waitFor(() => expect(toastOf(EXPIRING)).toBeVisible())
    kitToasts.error(EDIT_FAILED)
    await waitFor(() => expect(toastOf(EDIT_FAILED)).toBeVisible())
    origin.focus()
    await userEvent.keyboard("{F6}")
    await focusIn(EDIT_FAILED)
    chatNotices.success(REPLIED)
    await waitFor(() => expect(toastOf(REPLIED)).toBeVisible())
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(origin).toHaveFocus())
    await userEvent.keyboard("{F6}")
    await focusIn(REPLIED)
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(origin).toHaveFocus())
    kitToasts.dismiss()
    chatNotices.dismiss()
    origin.blur()
  },
}

function CenterFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[480px] w-[600px] max-w-full">
      <div className="rounded-xl bg-background ring-1 ring-border">
        <TopBar>{children}</TopBar>
      </div>
    </div>
  )
}

const COPIED: NoticeItem = {
  id: "copied",
  type: "info",
  title: "Link da mensagem copiado",
  createdAt: NOW - 30_000,
}

function CenterDemo({ initial }: { initial: NoticeItem[] }) {
  const [items, setItems] = React.useState(initial)
  return (
    <CenterFrame>
      <NoticeCenter
        notices={items}
        now={NOW}
        defaultOpen
        onDismiss={(id) => setItems((all) => all.filter((n) => n.id !== id))}
        onClear={() => setItems([])}
      />
    </CenterFrame>
  )
}

export const CenterEmpty: Story = {
  name: "Central vazia",
  render: () => <CenterDemo initial={[COPIED]} />,
  play: async () => {
    const center = await page.findByRole("dialog", { name: "Avisos" })
    await userEvent.click(
      within(center).getByRole("button", { name: "Limpar tudo" }),
    )
    await waitFor(() =>
      expect(within(center).getByText("Nenhum aviso ainda")).toBeVisible(),
    )
    expect(within(center).getByRole("button", { name: "Fechar" })).toHaveFocus()
    expect(
      within(center).getByRole("button", { name: "Limpar tudo" }),
    ).toBeDisabled()
    within(center).getByRole("button", { name: "Fechar" }).blur()
  },
}

export const CenterItems: Story = {
  name: "Central com itens",
  render: () => <CenterDemo initial={[COPIED, ...HISTORY]} />,
  play: async () => {
    const writeText = spyOn(
      navigator.clipboard,
      "writeText",
    ).mockResolvedValue()
    const center = await page.findByRole("dialog", { name: "Avisos" })
    expect(within(center).getAllByRole("listitem")).toHaveLength(4)
    await waitFor(() =>
      expect(within(center).getByText("há 2 min")).toBeVisible(),
    )
    expect(within(center).getByText("ontem, 18:05")).toBeVisible()
    const [first, second] = within(center).getAllByRole("listitem")
    const actionsOf = (item: HTMLElement) =>
      within(item).getByRole("button", { name: "Copiar aviso" })
        .parentElement as HTMLElement
    const shown = (item: HTMLElement) =>
      getComputedStyle(actionsOf(item)).opacity
    expect(shown(first)).toBe("0")
    expect(shown(second)).toBe("0")
    await withHover(second, () => {
      expect(shown(second)).toBe("1")
      expect(shown(first)).toBe("0")
    })
    within(first).getByRole("button", { name: "Copiar aviso" }).focus()
    expect(shown(first)).toBe("1")
    expect(shown(second)).toBe("0")
    await userEvent.hover(second)
    await userEvent.click(
      within(second).getByRole("button", { name: "Copiar aviso" }),
    )
    expect(writeText).toHaveBeenCalledWith(`${LONG.title}\n${LONG.description}`)
    await userEvent.click(
      within(first).getByRole("button", { name: "Dispensar aviso" }),
    )
    await waitFor(() =>
      expect(within(center).getAllByRole("listitem")).toHaveLength(3),
    )
    expect(within(center).queryByText(COPIED.title)).toBeNull()
    expect(
      within(center).getAllByRole("button", { name: "Dispensar aviso" })[0],
    ).toHaveFocus()
    await userEvent.unhover(second)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
