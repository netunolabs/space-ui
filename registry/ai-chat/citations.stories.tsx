import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandInstagram,
  IconChevronDown,
  IconCopy,
  IconDots,
  IconListNumbers,
  IconRefresh,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react"
import * as React from "react"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { ChatProse } from "./chat-prose"
import { ChatTime } from "./chat-time"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
  textWithSources,
} from "./citations"
import { IconAction } from "./icon-action"
import { MessageMenuCopyItem } from "./message-actions"

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Buscas por kit presente skincare",
    date: "2026-12-08",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
    excerpt: (
      <>
        Interesse de busca por <mark>kit presente skincare</mark> no Brasil nos
        últimos 7 dias, com alta de 340% sobre a semana anterior.
      </>
    ),
  },
  {
    kind: "social",
    site: "@belezaemcasa",
    origin: "Instagram · @belezaemcasa",
    title: "Unboxing do kit de Natal",
    metric: "1,2 mi visualizações",
    date: "2026-12-05",
    href: "https://www.instagram.com/belezaemcasa/",
    icon: IconBrandInstagram,
    openLabel: "Abrir no Instagram",
    excerpt: (
      <>
        Reels de 24 s abrindo um kit de skincare.{" "}
        <mark>Passou de 1,2 mi de visualizações</mark> em 3 dias.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Meta Ads",
    origin: "Meta Ads · Campanha Natal 2026",
    title: "CTR de 2,4%, com média da conta em 1,8%",
    summary: "Campanha Natal 2026 · CTR e cliques",
    date: "2026-12-03",
    excerpt: (
      <>
        CTR do link nos últimos 7 dias: <mark>2,4%</mark>, com 1.284 cliques e
        53,5 mil impressões.
      </>
    ),
  },
  {
    site: "revista.example.com",
    title: "Kits de beleza lideram a lista de presentes",
    date: "2026-12-02",
    href: "https://revista.example.com/presentes",
    offline: true,
    excerpt: (
      <>
        Pesquisa com 2 mil pessoas:{" "}
        <mark>kits de beleza lideram a lista de presentes</mark> de fim de ano.
      </>
    ),
  },
]

const meta = {
  title: "AI Chat/Mensagens/Fontes e citações",
  component: Citations,
  tags: ["autodocs"],
  args: {
    sources,
    children: null,
    onPinnedChange: fn(),
    onOpenSource: fn(),
  },
  /* A mensagem e a barra de ações são de outro lote; aqui, um esboço. A folga embaixo é do cartão. */
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-36">
      <Citations {...args}>
        <article className="px-2">
          <ChatProse>
            <p>
              Buscas por “kit presente skincare” subiram 340% na última semana
              <CitationMarker number={1} />. Um Reels de unboxing de kit de
              Natal passou de 1,2 mi de visualizações
              <CitationMarker number={2} />, e o CTR da sua campanha Natal 2026
              está em 2,4%, acima da média da conta
              <CitationMarker number={3} />. Uma matéria sobre presentes de
              beleza aponta a mesma tendência
              <CitationMarker number={4} />.
            </p>
          </ChatProse>
          <CitationList />
          <div className="mt-1 -ml-1 flex h-6 items-center gap-0.5">
            <IconAction size="xs" label="Copiar" icon={IconCopy} />
            <IconAction size="xs" label="Tentar de novo" icon={IconRefresh} />
            <IconAction
              size="xs"
              label="Tentar de novo com ajuste"
              icon={IconChevronDown}
              className="-ml-0.5 w-4"
            />
            <IconAction size="xs" label="Gostei" icon={IconThumbUp} />
            <IconAction size="xs" label="Não gostei" icon={IconThumbDown} />
            <IconAction size="xs" label="Mais ações" icon={IconDots} />
            <ChatTime date="2026-12-10T14:32:00-03:00" className="ml-1" />
          </div>
        </article>
      </Citations>
    </div>
  ),
} satisfies Meta<typeof Citations>

export default meta
type Story = StoryObj<typeof meta>

const marker = (n: number) =>
  document.querySelector(`[data-slot=citation-marker][data-citation="${n}"]`)
const cards = () => document.querySelectorAll("[data-slot=citation-card]")
const announcer = () =>
  document.querySelector("[data-slot=citations-announcer]") as HTMLElement

/* A frase repetida entra num nó novo da região: é assim que o leitor de tela a lê de novo. */
async function announcedAgain(text: string, before: Element | null) {
  await waitFor(() => {
    expect(announcer().firstElementChild).not.toBe(before)
    expect(announcer()).toHaveTextContent(text)
  })
  await expect(before?.isConnected ?? false).toBe(false)
}

/* O cartão só vale para a captura depois da transição de entrada. */
async function settled(name: string) {
  const card = await within(document.body).findByRole("group", { name })
  await waitFor(() => expect(card).not.toHaveAttribute("data-starting-style"))
  await Promise.all(card.getAnimations().map((motion) => motion.finished))
  return card
}

export const Collapsed: Story = {
  name: "Fontes recolhidas",
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Fontes (4)" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByRole("list")).toBeNull()
    const first = canvas.getByRole("link", {
      name: "Fonte 1: trends.google.com, Buscas por kit presente skincare",
    })
    await expect(first).toHaveTextContent("1")
    await expect(first.getBoundingClientRect().height).toBe(16)
    await expect(
      canvas.getByRole("link", {
        name: "Fonte 2: Instagram, @belezaemcasa, Unboxing do kit de Natal",
      }),
    ).toBeVisible()
    await expect(
      canvas.getByRole("link", { name: /^Fonte 3: dados da conta, Meta Ads/ }),
    ).toBeVisible()
    await expect(cards()).toHaveLength(0)
  },
}

/* A lista é uma lista de verdade; a fonte interna abre no painel e a fora do ar não é link. */
export const Expanded: Story = {
  name: "Fontes abertas",
  play: async ({ args, canvas, canvasElement }) => {
    const toggle = canvas.getByRole("button", { name: "Fontes (4)" })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const list = canvas.getByRole("list")
    const items = within(list).getAllByRole("listitem")
    await expect(items).toHaveLength(4)
    const google = within(items[0]).getByRole("link")
    await expect(google).toHaveAttribute("href", "https://trends.google.com/")
    await expect(google).toHaveAttribute("target", "_blank")
    await expect(items[1]).toHaveTextContent(
      "Unboxing do kit de Natal · 1,2 mi visualizações",
    )
    await userEvent.click(within(items[2]).getByRole("button"))
    await expect(args.onOpenSource).toHaveBeenCalledWith(sources[2], 3)
    await expect(within(items[3]).queryByRole("link")).toBeNull()
    await expect(items[3]).toHaveTextContent("Link fora do ar")
    await expect(items[0].getBoundingClientRect().height).toBe(28)
    const answer = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as Element
    await expect(textWithSources(answer, sources)).toBe(
      [
        "Buscas por “kit presente skincare” subiram 340% na última semana[1]. Um Reels de unboxing de kit de Natal passou de 1,2 mi de visualizações[2], e o CTR da sua campanha Natal 2026 está em 2,4%, acima da média da conta[3]. Uma matéria sobre presentes de beleza aponta a mesma tendência[4].",
        "",
        "Fontes",
        "[1] Buscas por kit presente skincare · trends.google.com · 8 dez · https://trends.google.com/",
        "[2] Unboxing do kit de Natal · Instagram · @belezaemcasa · 5 dez · https://www.instagram.com/belezaemcasa/",
        "[3] CTR de 2,4%, com média da conta em 1,8% · Meta Ads · Campanha Natal 2026 · 3 dez",
        "[4] Kits de beleza lideram a lista de presentes · revista.example.com · 2 dez · link fora do ar",
      ].join("\n"),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O cartão espera 300 ms; o foco do teclado também abre. */
export const MarkerHover: Story = {
  name: "Marcador em hover ou foco (abre em 300 ms)",
  play: async ({ canvas }) => {
    const second = marker(2) as HTMLElement
    await userEvent.hover(second)
    await new Promise((resolve) => setTimeout(resolve, 120))
    await expect(cards()).toHaveLength(0)
    const social = await settled("Fonte 2")
    await expect(social).toHaveTextContent("1,2 mi visualizações")
    await userEvent.unhover(second)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.tab()
    await expect(marker(1)).toHaveFocus()
    const card = await settled("Fonte 1")
    await expect(marker(1)).toHaveAttribute("data-open")
    await expect(card.querySelector("mark")).toHaveTextContent(
      "kit presente skincare",
    )
    await expect(
      within(card).getByRole("link", { name: "Abrir (abre numa aba nova)" }),
    ).toHaveAttribute("rel", "noopener noreferrer")
    await expect(card.getBoundingClientRect().width).toBe(320)
    await expect(canvas.queryByRole("list")).toBeNull()
  },
}

/* O clique fixa: o cartão fica sem o mouse em cima, o X fecha e devolve o foco ao número. */
export const Pinned: Story = {
  name: "Cartão fixado (clique no número)",
  play: async ({ args }) => {
    const second = marker(2) as HTMLElement
    await userEvent.click(second)
    let card = await settled("Fonte 2")
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(2)
    await expect(card).toHaveAttribute("data-pinned")
    await waitFor(() => expect(announcer()).toHaveTextContent("Fonte fixada"))
    await userEvent.unhover(second)
    await userEvent.hover(document.body)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await expect(card).toBeVisible()
    await userEvent.click(
      within(card).getByRole("button", { name: "Fechar a fonte" }),
    )
    await waitFor(() => expect(cards()).toHaveLength(0))
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(null)
    await expect(second).toHaveFocus()
    await new Promise((resolve) => setTimeout(resolve, 400))
    await expect(cards()).toHaveLength(0)
    const before = announcer().firstElementChild
    await userEvent.keyboard("{Enter}")
    card = await settled("Fonte 2")
    await expect(card).toHaveAttribute("data-pinned")
    await announcedAgain("Fonte fixada", before)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.click(second)
    await settled("Fonte 2")
    second.blur()
  },
}

const markerRef = React.createRef<HTMLAnchorElement>()

/* Com o ref do app no número, o X do cartão fixado ainda devolve o foco a ele, também no clique que não foca o botão (Safari). */
export const PinnedWithRef: Story = {
  name: "Cartão fixado, com o ref do app no número",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-36">
      <Citations {...args}>
        <ChatProse>
          <p>
            Buscas por “kit presente skincare” subiram 340% na última semana
            <CitationMarker ref={markerRef} number={1} />.
          </p>
        </ChatProse>
      </Citations>
    </div>
  ),
  play: async () => {
    const first = marker(1) as HTMLElement
    await expect(markerRef.current).toBe(first)
    await userEvent.click(first)
    const card = await settled("Fonte 1")
    first.blur()
    within(card).getByRole("button", { name: "Fechar a fonte" }).click()
    await waitFor(() => expect(cards()).toHaveLength(0))
    await expect(first).toHaveFocus()
    first.blur()
  },
}

export const Offline: Story = {
  name: "Fonte fora do ar",
  play: async () => {
    const dead = marker(4) as HTMLElement
    await expect(dead).toHaveAccessibleName(
      "Fonte 4: revista.example.com, Kits de beleza lideram a lista de presentes, link fora do ar",
    )
    await expect(dead.getAttribute("href")).toMatch(/^#.+-4$/)
    await userEvent.hover(dead)
    const card = await settled("Fonte 4")
    const title = within(card).getByText(
      "Kits de beleza lideram a lista de presentes",
    )
    await expect(title).toHaveClass("line-through")
    await expect(card).toHaveTextContent(
      "Link fora do ar. O trecho abaixo foi lido em 2 dez.",
    )
    await expect(within(card).queryByRole("link")).toBeNull()
  },
}

const unsafe: CitationSource[] = [
  { ...sources[0], href: "javascript:alert(1)" },
  { ...sources[1], href: "data:text/html,oi" },
]

/* Uma fonte com `javascript:` ou `data:` no href não vira link: o número aponta para a lista e a linha fica como texto. */
export const UnsafeHref: Story = {
  name: "Fonte com link inseguro",
  args: { sources: unsafe },
  play: async ({ canvas, canvasElement }) => {
    await expect(marker(1)?.getAttribute("href")).toMatch(/^#.+-1$/)
    await expect(marker(2)?.getAttribute("href")).toMatch(/^#.+-2$/)
    await userEvent.hover(marker(1) as HTMLElement)
    const card = await settled("Fonte 1")
    await expect(within(card).queryByRole("link")).toBeNull()
    await userEvent.unhover(marker(1) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.click(canvas.getByRole("button", { name: "Fontes (2)" }))
    const items = within(canvas.getByRole("list")).getAllByRole("listitem")
    await expect(within(items[0]).queryByRole("link")).toBeNull()
    await expect(within(items[1]).queryByRole("link")).toBeNull()
    const answer = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as Element
    await expect(textWithSources(answer, unsafe)).not.toMatch(
      /javascript:|data:/,
    )
  },
}

const byHost: CitationSource[] = [
  {
    site: "Relatórios",
    title: "Relatório de dezembro do Kit Natal",
    href: "/relatorios/dezembro",
  },
  {
    kind: "internal",
    site: "Meta Ads",
    title: "Campanha Natal 2026 no Gerenciador de Anúncios",
    href: "https://adsmanager.facebook.com/",
  },
]

/* A aba nova vem do host do link, não do tipo: o caminho relativo fica na aba; a interna sem painel e com link de fora sai dela, como "Abrir". */
export const TabByHost: Story = {
  name: "Aba nova pelo host do link",
  args: { sources: byHost, onOpenSource: undefined },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Fontes (2)" }))
    const items = within(canvas.getByRole("list")).getAllByRole("listitem")
    const report = within(items[0]).getByRole("link")
    await expect(report).toHaveAttribute("href", "/relatorios/dezembro")
    await expect(report).not.toHaveAttribute("target")
    await expect(report).not.toHaveAccessibleName(/abre numa aba nova/)
    const ads = within(items[1]).getByRole("link")
    await expect(ads).toHaveAttribute("target", "_blank")
    await expect(ads).toHaveAttribute("rel", "noopener noreferrer")
    await expect(ads).toHaveAccessibleName(/\(abre numa aba nova\)$/)
    await userEvent.hover(marker(1) as HTMLElement)
    const card = await settled("Fonte 1")
    const open = within(card).getByRole("link", { name: "Abrir" })
    await expect(open).not.toHaveAttribute("target")
    await expect(
      open.querySelector(".tabler-icon-external-link"),
    ).not.toBeInTheDocument()
    await userEvent.unhover(marker(1) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.hover(marker(2) as HTMLElement)
    const panelless = await settled("Fonte 2")
    const away = within(panelless).getByRole("link", {
      name: "Abrir (abre numa aba nova)",
    })
    await expect(
      away.querySelector(".tabler-icon-external-link"),
    ).toBeInTheDocument()
    await userEvent.unhover(marker(2) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
  },
}

/* Dado da conta: ícone de banco de dados e "Abrir no painel", que chama o app. */
export const Internal: Story = {
  name: "Fonte interna (dados da conta)",
  play: async ({ args }) => {
    await userEvent.hover(marker(3) as HTMLElement)
    const card = await settled("Fonte 3")
    await expect(card).toHaveTextContent(
      "Meta Ads · Campanha Natal 2026· 3 dez",
    )
    await expect(
      card.querySelector(".tabler-icon-database"),
    ).toBeInTheDocument()
    await userEvent.click(
      within(card).getByRole("button", { name: "Abrir no painel" }),
    )
    await expect(args.onOpenSource).toHaveBeenCalledWith(sources[2], 3)
    await expect(card).toBeVisible()
    const answer = document.querySelector("[data-slot=chat-prose]") as Element
    const copied = textWithSources(answer, sources)
    await expect(copied).toContain("acima da média da conta[3]. Uma matéria")
    await expect(copied).not.toContain("Abrir no painel")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const ANSWER =
  "Buscas por “kit presente skincare” subiram 340% na última semana. Um Reels de unboxing passou de 1,2 mi de visualizações."

/* A mensagem de verdade: o "Mais" ganha o item do app, que lê o texto com os marcadores na hora. */
function SourcedReply(args: React.ComponentProps<typeof Citations>) {
  const message = React.useRef<HTMLElement>(null)
  const withSources = () =>
    textWithSources(
      message.current?.querySelector("[data-slot=chat-prose]") as Element,
      sources.slice(0, 2),
    )
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-48">
      <Citations {...args} sources={sources.slice(0, 2)}>
        <AgentMessage
          ref={message}
          agentName="Pesquisa de pauta"
          sources={<CitationList className="m-0" />}
          actions={
            <AgentMessageActions
              text={ANSWER}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              plainText={ANSWER}
              moreItems={
                <MessageMenuCopyItem
                  text={withSources}
                  icon={IconListNumbers}
                  done="Copiado com as fontes"
                >
                  Copiar com fontes
                </MessageMenuCopyItem>
              }
            />
          }
        >
          <p>
            Buscas por “kit presente skincare” subiram 340% na última semana
            <CitationMarker number={1} />. Um Reels de unboxing passou de 1,2 mi
            de visualizações
            <CitationMarker number={2} />.
          </p>
        </AgentMessage>
      </Citations>
      <Toaster />
    </div>
  )
}

export const CopyWithSources: Story = {
  name: "Copiar com fontes (no menu “Mais”)",
  render: (args) => <SourcedReply {...args} />,
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(canvas.getByRole("button", { name: "Mais ações" }))
    const menu = await screen.findByRole("menu")
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Copiar como texto simples", "Copiar com fontes"])
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Copiar com fontes" }),
    )
    await expect(write).toHaveBeenCalledWith(
      [
        "Buscas por “kit presente skincare” subiram 340% na última semana[1]. Um Reels de unboxing passou de 1,2 mi de visualizações[2].",
        "",
        "Fontes",
        "[1] Buscas por kit presente skincare · trends.google.com · 8 dez · https://trends.google.com/",
        "[2] Unboxing do kit de Natal · Instagram · @belezaemcasa · 5 dez · https://www.instagram.com/belezaemcasa/",
      ].join("\n"),
    )
    await expect(await screen.findByText("Copiado com as fontes")).toBeVisible()
    write.mockRestore()
    await userEvent.click(canvas.getByRole("button", { name: "Mais ações" }))
    await waitFor(async () =>
      expect(await screen.findByRole("menu")).toBeVisible(),
    )
  },
}
