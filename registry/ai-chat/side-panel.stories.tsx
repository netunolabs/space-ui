import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChartBar, IconLayoutSidebar, IconPhoto } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, screen, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { AgentHeader, type AgentProfile } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCompact } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ConversationColumn } from "./conversation-column"
import { sceneComposer } from "./fixtures/chat-scene"
import { ScenePostCard } from "./fixtures/scene-post-card"
import { IconAction } from "./icon-action"
import {
  SidePanel,
  type SidePanelItem,
  SidePanelLayout,
  type SidePanelLayoutProps,
  SidePanelToggle,
  useSidePanel,
} from "./side-panel"

const CAPTION =
  "Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis e já vai embalado. Garanta o seu pelo link da bio, que o estoque é limitado."
const SHORT_CAPTION =
  "Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis e já vai embalado."

const photo = sampleImages[7]

const community: AgentProfile = { name: "Community manager", hue: "netuno" }

type Look = "closed" | "beside" | "phone" | "folded"

/* O "Abrir" do cartão abre o post ao lado e leva o foco à aba. A conversa abre no topo para mostrar o texto e o cartão. */
function PostTurn() {
  const { show } = useSidePanel()
  return (
    <ConversationColumn
      label="Conversa com Community manager"
      initialScroll="top"
    >
      <AgentMessage agentName="Community manager">
        <p>A legenda responde as duas dúvidas dos comentários:</p>
        <ScenePostCard onOpen={show} />
      </AgentMessage>
    </ConversationColumn>
  )
}

/* Fora do `folded`, os botões ficam à vista mesmo com a conversa estreita pelo painel. */
function Header({ look }: { look: Look }) {
  if (look === "folded")
    return (
      <AgentHeader
        agent={community}
        folded
        title="Legendas de Natal"
        onNewConversation={fn()}
      />
    )
  if (look === "phone")
    return (
      <AgentHeader
        agent={community}
        folded={false}
        leading={
          <IconAction
            label="Mostrar a barra lateral"
            icon={IconLayoutSidebar}
            side="bottom"
            iconClassName="size-[18px] text-muted-foreground"
          />
        }
      />
    )
  return (
    <AgentHeader
      agent={community}
      folded={false}
      title="Legendas de Natal"
      onNewConversation={fn()}
      onOpenHistory={look === "closed" ? fn() : undefined}
    />
  )
}

function Dots() {
  return (
    <div aria-hidden="true" className="flex justify-center gap-1">
      {[0, 1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={cn(
            "size-1.5 rounded-full",
            dot === 0 ? "bg-foreground" : "bg-input",
          )}
        />
      ))}
    </div>
  )
}

function panelItems(phone: boolean): SidePanelItem[] {
  return [
    {
      value: "post",
      label: phone ? "Post" : "Post do Kit Natal",
      icon: IconPhoto,
      content: (
        <>
          <img
            src={photo.src}
            alt="Foto 1 de 4 do carrossel do Kit Natal"
            className={cn(
              "aspect-4/5 w-full justify-self-center rounded-[10px] object-cover",
              phone ? "max-w-70" : "max-w-55",
            )}
          />
          <Dots />
          <p className="leading-5">{phone ? SHORT_CAPTION : CAPTION}</p>
          <p className="leading-5 text-status-info-text">
            {phone
              ? "#KitNatal #PresenteDeNatal"
              : "#KitNatal #PresenteDeNatal #LumiCosméticos"}
          </p>
        </>
      ),
    },
    {
      value: "metrics",
      label: "Métricas",
      icon: IconChartBar,
      content: (
        <p className="text-muted-foreground">
          Alcance de {formatCompact(12400)} contas
        </p>
      ),
    },
  ]
}

const onSizeChange = fn()
const onSizeCommit = fn()
const onOpenChange = fn()

type FrameProps = Omit<Partial<SidePanelLayoutProps>, "children"> & {
  look?: Look
  width?: number
  height?: number
  items?: SidePanelItem[]
}

/* O `panel` do `ChatScreen` monta o `SidePanelLayout` e liga o botão do `AgentHeader`. Sem largura, o quadro ocupa a página. */
function Frame({
  look = "beside",
  width,
  height,
  items,
  ...layout
}: FrameProps) {
  const page = width === undefined
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden bg-background text-sm",
        page
          ? "h-dvh w-screen"
          : "max-w-[calc(100vw-2rem)] rounded-xl ring-1 ring-border",
      )}
      style={page ? undefined : { width, height }}
    >
      <ChatScreen
        mobile={look === "phone"}
        header={<Header look={look} />}
        composer={
          look === "phone"
            ? undefined
            : sceneComposer({
                label: "Mensagem para o Community manager",
                placeholder: "Peça algo ao Community manager…",
                agentName: "o Community manager",
              })
        }
        panel={<SidePanel items={items ?? panelItems(look === "phone")} />}
        panelLayout={{
          onOpenChange,
          onSizeChange,
          onSizeCommit,
          presentation: "inline",
          ...layout,
        }}
      >
        <PostTurn />
      </ChatScreen>
    </div>
  )
}

/* Fechado, o painel fica com largura zero e `inert`, fora da árvore de acessibilidade. */
const aside = () => {
  const element = screen.queryByRole("complementary", {
    name: "Painel lateral",
  })
  return element?.closest("[inert]") ? null : element
}
const toggle = () => screen.getByRole("button", { name: "Painel lateral" })
const handle = () =>
  screen.getByRole("separator", { name: "Largura do painel lateral" })
const tab = (name: string) => screen.getByRole("tab", { name })
const layoutRoot = () =>
  document.querySelector<HTMLElement>("[data-slot=side-panel-layout]")
const width = (element: Element | null) =>
  Math.round(element?.getBoundingClientRect().width ?? 0)
const transitions = () =>
  document.getAnimations().filter((a) => a instanceof CSSTransition)
const widthMotion = () =>
  transitions().filter(
    (t) => (t as CSSTransition).transitionProperty === "flex-basis",
  )

/* A transição de largura dura 200 ms; a medida e a captura esperam ela parar. */
const settled = async (element: Element | null, expected: number) => {
  await waitFor(() => expect(transitions()).toHaveLength(0))
  await waitFor(() => expect(width(element)).toBe(expected))
}

async function openFromPost() {
  await userEvent.click(
    screen.getByRole("button", { name: "Abrir o post no painel" }),
  )
}

const meta = {
  title: "AI Chat/Tela/Painel lateral",
  component: SidePanelLayout,
  tags: ["autodocs"],
  args: { children: null },
} satisfies Meta<typeof SidePanelLayout>

export default meta
type Story = StoryObj<typeof meta>

/* Fechado, a conversa ocupa tudo; o botão do topo abre e fecha, e a largura anima 200 ms. */
export const Closed: Story = {
  name: "Fechado",
  render: () => <Frame look="closed" width={1040} height={400} />,
  play: async () => {
    await expect(aside()).toBeNull()
    await expect(toggle()).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    const [motion] = widthMotion()
    await expect(motion?.effect?.getComputedTiming().duration).toBe(200)
    await expect(toggle()).toHaveAttribute("aria-pressed", "true")
    await expect(toggle()).toHaveAttribute("aria-controls", aside()?.id)
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeNull())
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    toggle().blur()
  },
}

/* Metade da largura; setas andam 16 px e Esc fecha. Como no protótipo, o botão do topo fica pressionado e o X do painel fecha. */
export const OpenBeside: Story = {
  name: "Aberto ao lado (50%)",
  render: () => <Frame width={960} height={480} defaultOpen />,
  play: async () => {
    const panel = aside()
    await expect(panel).toBeVisible()
    await settled(panel, 480)
    await expect(toggle()).toHaveAttribute("aria-pressed", "true")
    await expect(toggle().closest("[data-slot=agent-header]")).not.toBeNull()
    await expect(
      screen.getByRole("button", { name: "Fechar painel" }),
    ).toBeVisible()
    await expect(handle()).toHaveAttribute(
      "aria-valuetext",
      "Painel com 50% da largura",
    )
    handle().focus()
    await userEvent.keyboard("{ArrowLeft}")
    await settled(panel, 496)
    await userEvent.keyboard("{ArrowRight}")
    await settled(panel, 480)
    await userEvent.click(tab("Métricas"))
    await expect(tab("Métricas")).toHaveAttribute("aria-selected", "true")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(tab("Post do Kit Natal")).toHaveAttribute(
      "aria-selected",
      "true",
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    await openFromPost()
    await waitFor(() => expect(aside()).toBeVisible())
    await waitFor(() => expect(tab("Post do Kit Natal")).toHaveFocus())
    await settled(aside(), 480)
    tab("Post do Kit Natal").blur()
  },
}

/* Home vai ao mínimo de 320 px e End ao máximo; arrastar muda a largura e a linha acende sob o ponteiro. */
export const Resizing: Story = {
  name: "Redimensionando",
  render: () => <Frame width={720} height={300} defaultOpen />,
  play: async () => {
    const panel = aside()
    await settled(panel, 360)
    handle().focus()
    await userEvent.keyboard("{Home}")
    await settled(panel, 320)
    await expect(handle()).toHaveAttribute(
      "aria-valuetext",
      "Painel com 44% da largura",
    )
    await userEvent.keyboard("{End}")
    await settled(panel, 400)
    await expect(onSizeChange).toHaveBeenCalled()
    onSizeCommit.mockClear()
    const box = handle().getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle(), coords: { x, y } },
      { target: handle(), coords: { x: x + 40, y } },
      { keys: "[/MouseLeft]", target: handle(), coords: { x: x + 40, y } },
    ])
    await settled(panel, 360)
    await expect(onSizeCommit).toHaveBeenCalledTimes(1)
    handle().blur()
    const moved = handle().getBoundingClientRect()
    await userEvent.pointer({
      target: handle(),
      coords: { x: moved.left + moved.width / 2, y },
    })
    await waitFor(() => expect(handle()).toHaveAttribute("data-hovering"))
  },
}

const content = () =>
  document.querySelector<HTMLElement>("aside[data-slot=side-panel]")
const closeButton = () => screen.getByRole("button", { name: "Fechar painel" })

/* O conteúdo tem a largura do painel, sem rolagem de lado: o X e o fim das linhas ficam à vista. */
async function fitsPanel() {
  const box = content()?.parentElement ?? null
  await expect(width(content())).toBe(width(box))
  await expect(box?.scrollLeft).toBe(0)
  await expect(closeButton().getBoundingClientRect().right).toBeLessThanOrEqual(
    box?.getBoundingClientRect().right ?? 0,
  )
}

/* Num layout de 560 px a conversa fica com 320 px, e o painel com o resto: o conteúdo segue o painel. */
export const NarrowLayout: Story = {
  name: "Layout estreito",
  render: () => <Frame width={560} height={360} />,
  play: async () => {
    await openFromPost()
    await waitFor(() => expect(tab("Post do Kit Natal")).toHaveFocus())
    await settled(aside(), 240)
    await fitsPanel()
    tab("Post do Kit Natal").blur()
  },
}

/* Com `minSize` de 240 px, Home leva o painel a 240 px; fechando, o conteúdo guarda a largura e a borda o corta. */
export const SmallMinSize: Story = {
  name: "minSize pequeno",
  render: () => <Frame width={960} height={360} defaultOpen minSize="240px" />,
  play: async () => {
    handle().focus()
    await userEvent.keyboard("{Home}")
    await settled(aside(), 240)
    await fitsPanel()
    const panel = content()
    const box = panel?.parentElement ?? null
    await userEvent.click(closeButton())
    await waitFor(() => {
      expect(width(box)).toBeLessThan(240)
      expect(width(box)).toBeGreaterThan(0)
      expect(width(panel)).toBe(240)
    })
    await settled(box, 0)
    await waitFor(() => expect(panel?.style.width).toBe(""))
    await expect(toggle()).toHaveFocus()
    toggle().blur()
  },
}

/* Num celular de 360 px, "auto" vira gaveta pela direita, com o fundo escurecido; Esc fecha. */
export const MobileDrawer: Story = {
  name: "Gaveta no celular",
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Celular",
          styles: { width: "360px", height: "560px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <Frame look="phone" defaultOpen presentation="auto" />,
  play: async () => {
    const drawer = await screen.findByRole("dialog", { name: "Painel lateral" })
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "drawer")
    await expect(drawer).toHaveAttribute("data-slot", "side-panel")
    await waitFor(() => expect(drawer).toBeVisible())
    const backdrop = document.querySelector(".bg-backdrop")
    await expect(getComputedStyle(backdrop as Element).backgroundColor).toMatch(
      /^rgba\((0|10), (0|10), (0|10), 0\.(3|55)\)$/,
    )
    await userEvent.click(tab("Métricas"))
    await expect(screen.getByText("Alcance de 12,4 mil contas")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(toggle()).toHaveFocus())
    await userEvent.click(toggle())
    const reopened = await screen.findByRole("dialog", {
      name: "Painel lateral",
    })
    await expect(toggle()).toHaveAttribute("aria-controls", reopened.id)
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0))
    await waitFor(() =>
      expect(Math.round(reopened.getBoundingClientRect().right)).toBe(
        window.innerWidth,
      ),
    )
    await expect(width(reopened)).toBe(306)
    await expect(tab("Post")).toHaveAttribute("aria-selected", "true")
    await expect(tab("Post")).toHaveFocus()
    tab("Post").blur()
  },
}

/* Sem nada aberto, o painel mostra só o título, o X e um vazio tracejado; sem abas, abrir leva o foco ao X. */
export const Empty: Story = {
  name: "Vazio",
  render: () => <Frame width={720} height={300} defaultOpen items={[]} />,
  play: async () => {
    await expect(aside()).toBeVisible()
    await expect(screen.getByText("Nada aberto aqui")).toBeVisible()
    const close = () => screen.getByRole("button", { name: "Fechar painel" })
    await userEvent.click(close())
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    await openFromPost()
    await waitFor(() => expect(close()).toHaveFocus())
    await expect(close()).toHaveAttribute("data-slot", "icon-action")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    await settled(aside(), 360)
    toggle().blur()
    const log = screen.getByRole("log")
    log.scrollTo({ top: 0 })
    await waitFor(() => expect(log.scrollTop).toBe(0))
  },
}

/* Com movimento reduzido (o `data-motion` do app ou a preferência do sistema), abrir e fechar não anima a largura. */
export const ReducedMotion: Story = {
  name: "Sem animação com movimento reduzido",
  render: () => (
    <div data-motion="reduce">
      <Frame width={720} height={300} />
    </div>
  ),
  play: async () => {
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    await expect(widthMotion()).toHaveLength(0)
    await expect(width(aside())).toBe(360)
    await userEvent.click(toggle())
    await expect(widthMotion()).toHaveLength(0)
    await waitFor(() => expect(aside()).toBeNull())
    toggle().blur()
  },
}

/* Girar o tablet troca a gaveta pelo painel ao lado: o rascunho do composer continua lá. */
export const SwitchPresentation: Story = {
  name: "Troca entre gaveta e ao lado sem perder o rascunho",
  render: function Render() {
    const [drawer, setDrawer] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-3">
        <Button
          variant="raised"
          size="compact"
          onClick={() => setDrawer(!drawer)}
        >
          {drawer ? "Mostrar ao lado" : "Mostrar como gaveta"}
        </Button>
        <Frame
          width={720}
          height={480}
          presentation={drawer ? "drawer" : "inline"}
        />
      </div>
    )
  },
  play: async () => {
    const draft = screen.getByRole("textbox", {
      name: "Mensagem para o Community manager",
    })
    await userEvent.type(draft, "Rascunho da resposta")
    await userEvent.click(
      screen.getByRole("button", { name: "Mostrar como gaveta" }),
    )
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "drawer")
    await expect(
      screen.getByRole("textbox", {
        name: "Mensagem para o Community manager",
      }),
    ).toBe(draft)
    await userEvent.click(toggle())
    const sheet = await screen.findByRole("dialog", { name: "Painel lateral" })
    await expect(width(sheet)).toBe(420)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(
      screen.getByRole("button", { name: "Mostrar ao lado" }),
    )
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "inline")
    await expect(
      screen.getByRole("textbox", {
        name: "Mensagem para o Community manager",
      }),
    ).toBe(draft)
    await expect(draft).toHaveValue("Rascunho da resposta")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const more = () => screen.getByRole("button", { name: "Mais opções" })

async function panelItem() {
  await userEvent.click(more())
  return screen.findByRole("menuitemcheckbox", { name: "Painel lateral" })
}

/* Dobrado, o botão do painel vira item marcável do ⋯, e o ⋯ recebe o foco quando o painel ou a gaveta fecham. */
export const FoldedHeader: Story = {
  name: "Topo dobrado abre pelo menu ⋯",
  render: function Render() {
    const [drawer, setDrawer] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-3">
        <Button
          variant="raised"
          size="compact"
          onClick={() => setDrawer(!drawer)}
        >
          {drawer ? "Mostrar ao lado" : "Mostrar como gaveta"}
        </Button>
        <Frame
          look="folded"
          width={720}
          height={300}
          presentation={drawer ? "drawer" : "inline"}
        />
      </div>
    )
  },
  play: async () => {
    await expect(
      document.querySelector("[data-slot=agent-header]"),
    ).toHaveAttribute("data-folded")
    await expect(
      screen.queryByRole("button", { name: "Painel lateral" }),
    ).toBeNull()
    const closed = await panelItem()
    await expect(closed).toHaveAttribute("aria-checked", "false")
    await userEvent.click(closed)
    await waitFor(() => expect(aside()).toBeVisible())
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(screen.getByRole("button", { name: "Fechar painel" }))
    await waitFor(() => expect(aside()).toBeNull())
    await expect(more()).toHaveFocus()
    await userEvent.click(await panelItem())
    await waitFor(() => expect(aside()).toBeVisible())
    const open = await panelItem()
    await expect(open).toHaveAttribute("aria-checked", "true")
    await userEvent.click(open)
    await waitFor(() => expect(aside()).toBeNull())
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(
      screen.getByRole("button", { name: "Mostrar como gaveta" }),
    )
    await userEvent.click(await panelItem())
    const sheet = await screen.findByRole("dialog", { name: "Painel lateral" })
    await waitFor(() => expect(sheet).toBeVisible())
    await waitFor(() =>
      expect(sheet.contains(document.activeElement)).toBe(true),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(more()).toHaveFocus())
    more().blur()
  },
}

const ownToggle = React.createRef<HTMLButtonElement>()

/* Num topo próprio, o ref de quem usa recebe o botão, e fechar pelo X ainda devolve o foco a ele. */
export const ToggleWithRef: Story = {
  name: "Botão num topo próprio, com ref",
  render: () => (
    <div className="flex h-[300px] w-[720px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="inline"
        defaultOpen
        panel={<SidePanel items={[]} />}
      >
        <div className="flex h-12 items-center justify-end border-b px-3">
          <SidePanelToggle ref={ownToggle} />
        </div>
      </SidePanelLayout>
    </div>
  ),
  play: async () => {
    await expect(ownToggle.current).toBe(toggle())
    await userEvent.click(screen.getByRole("button", { name: "Fechar painel" }))
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    toggle().blur()
  },
}

function TabButtons({ onPick }: { onPick: (tab: string) => void }) {
  const { show } = useSidePanel()
  const openAt = (tab: string) => {
    onPick(tab)
    show()
  }
  return (
    <div className="flex gap-2 p-3">
      <Button variant="raised" onClick={() => openAt("metrics")}>
        Ver as métricas
      </Button>
      <Button variant="raised" onClick={() => openAt("post")}>
        Ver o post
      </Button>
    </div>
  )
}

function ControlledTabs() {
  const [tab, setTab] = React.useState("post")
  return (
    <div className="flex h-[360px] w-[900px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="inline"
        panel={
          <SidePanel
            items={panelItems(false)}
            value={tab}
            onValueChange={setTab}
          />
        }
      >
        <TabButtons onPick={setTab} />
      </SidePanelLayout>
    </div>
  )
}

let consoleWarn: ReturnType<typeof spyOn> | undefined

/* A aba controlada não leva `defaultValue` junto, e o `show()` com o painel aberto foca a aba que acabou de ser escolhida. */
export const ControlledTab: Story = {
  name: "Aba controlada aberta pelo show()",
  render: () => <ControlledTabs />,
  beforeEach: () => {
    consoleWarn = spyOn(console, "warn")
    return () => consoleWarn?.mockRestore()
  },
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "Ver as métricas" }),
    )
    await waitFor(() => expect(aside()).not.toBeNull())
    await waitFor(() => expect(tab("Métricas")).toHaveFocus())
    await userEvent.click(screen.getByRole("button", { name: "Ver o post" }))
    await waitFor(() => expect(tab("Post do Kit Natal")).toHaveFocus())
    await expect(tab("Post do Kit Natal")).toHaveAttribute(
      "aria-selected",
      "true",
    )
    const doubled = (consoleWarn?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("`value` and `defaultValue`"),
    )
    await expect(doubled).toHaveLength(0)
    tab("Post do Kit Natal").blur()
  },
}
