import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandInstagram,
  IconMessageCircle,
  IconPencil,
  IconSend,
} from "@tabler/icons-react"
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { ActionApproval } from "./action-approval"
import { AgentAvatar } from "./agent-avatar"
import { AgentMessage, AgentMessageActions } from "./agent-message"
import { ChatCard } from "./chat-card"
import { ChatProseLink } from "./chat-prose"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "./citations"
import { IconBox } from "./icon-box"
import { type MetricStat, MetricsBlock } from "./metrics-block"
import {
  FeedbackPanel,
  FeedbackThumbs,
  ResponseFeedback,
} from "./response-feedback"
import { StatusLabel } from "./status-label"
import { TurnSummary } from "./turn-summary"
import { WorkRow, WorkRowPill } from "./work-row"

const meta = {
  title: "AI Chat/Mensagens/Mensagem do agente",
  component: AgentMessage,
  tags: ["autodocs"],
  args: { agentName: "Community manager", children: null },
  /* A avaliação da barra liga os polegares ao painel, que abre embaixo da mensagem. */
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <ResponseFeedback>
          <Story />
          <FeedbackPanel className="mx-2" />
        </ResponseFeedback>
      </div>
    ),
  ],
} satisfies Meta<typeof AgentMessage>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"

const OPTIONS = [
  "Presente que cuida de quem você ama. O Kit Natal Lumi chega pronto para presentear. #presentedenatal",
  "Frete grátis no Kit Natal até 20/12, e o seu presente chega em até 2 dias úteis. #presentedenatal",
  "Os kits com brinde estão acabando. Garanta o seu antes do dia 20. #presentedenatal",
]
const INTRO =
  "Fiz três opções. A primeira puxa pelo presente, a segunda pelo frete e a terceira pela urgência:"
const OUTRO =
  "As três têm menos de 150 caracteres. Quer que eu monte o carrossel com a primeira?"
const PLAIN = [INTRO, ...OPTIONS.map((o, i) => `${i + 1}. ${o}`), OUTRO].join(
  "\n",
)

function Actions({
  text = PLAIN,
  reveal,
}: {
  text?: string
  reveal?: "hover" | "always"
}) {
  return (
    <AgentMessageActions
      text={text}
      time={SENT}
      now={NOW}
      reveal={reveal}
      onRetry={() => {}}
      onRetryWith={() => {}}
      feedback={<FeedbackThumbs />}
      link="https://example.com/c/kit-natal#m-42"
      onQuote={() => {}}
      plainText={text}
    />
  )
}

function Options() {
  return (
    <>
      <p>{INTRO}</p>
      <ol>
        {OPTIONS.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ol>
      <p>{OUTRO}</p>
    </>
  )
}

const [, , , peak] = sampleImages

const stats: MetricStat[] = [
  {
    label: "Alcance",
    value: 48_200,
    previous: 43_036,
    kind: "compact",
    better: "up",
    unit: "pessoas",
  },
  {
    label: "Cliques no link",
    value: 1284,
    previous: 1189,
    kind: "number",
    better: "up",
  },
  { label: "CTR", value: 2.4, previous: 2.7, kind: "percent", better: "up" },
  { label: "Investido", value: 1234.56, kind: "currency-cents" },
]

/* A prévia compacta do post dentro da resposta, como no protótipo: a de feed (PostPreview) tem 400px de largura e não cabe aqui. */
function PostCard() {
  return (
    <ChatCard data-testid="post-card">
      <div className="flex min-w-0 gap-3 p-3">
        <img
          src={peak.src}
          alt="Capa do carrossel do Kit Natal"
          className="h-32.5 w-26 shrink-0 rounded-lg object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
            <IconBox icon={IconBrandInstagram} />
            <span className="font-medium text-foreground">@lumicosmeticos</span>
            <span className="truncate text-muted-foreground">
              · Carrossel, 3 imagens
            </span>
            <StatusLabel status="draft" className="ml-auto" />
          </div>
          <p className="line-clamp-3 text-sm leading-[22px]">{OPTIONS[0]}</p>
          <div className="mt-auto flex items-center gap-1.5">
            <Button variant="raised" size="compact">
              Abrir
            </Button>
            <Button variant="quiet" size="compact">
              Agendar
            </Button>
            <span className="truncate text-[13px] text-muted-foreground">
              Sugestão: sex, 11 dez, 18:00
            </span>
          </div>
        </div>
      </div>
    </ChatCard>
  )
}

function Blocks() {
  return (
    <>
      <p>O carrossel está pronto para revisar. Ficou assim no feed:</p>
      <PostCard />
      <p>
        E os números da campanha até agora, para comparar depois de publicar:
      </p>
      <MetricsBlock
        title="Kit Natal"
        stats={stats}
        now={NOW}
        updatedAt="2026-12-10T14:30:00-03:00"
        link={{
          label: "Abrir no Meta Ads",
          href: "https://adsmanager.facebook.com/",
        }}
      />
      <p>Se estiver tudo certo, é só aprovar:</p>
      <ActionApproval
        summary="Publicar no Instagram @lumicosmeticos"
        title="Publicar o carrossel no Instagram @lumicosmeticos agora"
        audience="Visível para 12,4 mil seguidores"
        approveLabel="Publicar 1 post"
        denyLabel="Não publicar"
        onApprove={() => {}}
        onDeny={() => {}}
      />
    </>
  )
}

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Buscas por kit presente skincare",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
  },
  {
    kind: "social",
    site: "@belezaemcasa",
    origin: "Instagram · @belezaemcasa",
    title: "Unboxing do kit de Natal",
    href: "https://www.instagram.com/belezaemcasa/",
    icon: IconBrandInstagram,
  },
  {
    kind: "internal",
    site: "Meta Ads",
    title: "Campanha Natal 2026",
  },
  {
    site: "revista.example.com",
    title: "Kits de beleza lideram a lista de presentes",
    href: "https://revista.example.com/presentes",
  },
]

const opacityOf = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector("[data-slot=message-actions]") as HTMLElement,
  ).opacity

/* Sem balão nem fundo: texto corrido na largura da coluna; as ações aparecem no hover ou no foco. */
export const Ready: Story = {
  name: "Pronta",
  render: () => (
    <AgentMessage agentName="Community manager" actions={<Actions />}>
      <Options />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 4,
        name: "Community manager disse",
      }),
    ).toHaveClass("sr-only")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(getComputedStyle(article).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(opacityOf(canvasElement)).toBe("0")
    await userEvent.tab()
    await waitFor(() => expect(opacityOf(canvasElement)).toBe("1"))
    await userEvent.tab({ shift: true })
  },
}

/* Escrevendo: `aria-busy`, o texto selecionável e a faixa das ações reservada, vazia. */
export const Streaming: Story = {
  name: "Escrevendo",
  render: () => (
    <AgentMessage agentName="Community manager" streaming actions={<Actions />}>
      <p>{INTRO}</p>
      <ol>
        <li>Presente que cuida de quem você ama. O Kit Natal</li>
      </ol>
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(article).toHaveAttribute("aria-busy", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
    const slot = article.lastElementChild as HTMLElement
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot.getBoundingClientRect().height).toBe(24)
    const intro = canvas.getByText(INTRO)
    await expect(getComputedStyle(intro).userSelect).not.toBe("none")
    await userEvent.tripleClick(intro)
    await expect(document.getSelection()?.toString()).toContain(
      "Fiz três opções",
    )
    document.getSelection()?.removeAllRanges()
  },
}

/* Os blocos ricos ficam no fluxo, na largura da coluna, com 12px acima e abaixo. */
export const WithBlocks: Story = {
  name: "Com blocos (post, métricas, aprovação)",
  render: () => (
    <AgentMessage agentName="Community manager" actions={<Actions />}>
      <Blocks />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const prose = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as HTMLElement
    const [post, metrics, approval] = [
      "[data-testid=post-card]",
      "[data-slot=metrics-block]",
      "[data-request=action-approval]",
    ].map((selector) => prose.querySelector(selector) as HTMLElement)
    for (const block of [post, metrics, approval]) {
      await expect(block.parentElement).toBe(prose)
      await expect(getComputedStyle(block).marginTop).toBe("12px")
      await expect(getComputedStyle(block).marginBottom).toBe("12px")
      await expect(block.getBoundingClientRect().width).toBe(
        prose.getBoundingClientRect().width,
      )
    }
    await expect(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    ).toBeVisible()
    await expect(approval.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    )
    await expect(post.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  },
}

/* As fontes entram entre o texto e a barra. */
export const WithSources: Story = {
  name: "Com fontes",
  render: () => (
    <Citations sources={sources}>
      <AgentMessage
        agentName="Pesquisa de pauta"
        actions={<Actions />}
        sources={<CitationList className="m-0" />}
      >
        <p>
          Buscas por “kit presente skincare” subiram 340% na última semana
          <CitationMarker number={1} />. Um Reels de unboxing de kit de Natal
          passou de 1,2 mi de visualizações
          <CitationMarker number={2} />, e o CTR da sua campanha Natal 2026 está
          em 2,4%, acima da média da conta
          <CitationMarker number={3} />. Uma matéria sobre presentes de beleza
          aponta a mesma tendência
          <CitationMarker number={4} />.
        </p>
      </AgentMessage>
    </Citations>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Pesquisa de pauta disse" }),
    ).toBeInTheDocument()
    await expect(
      canvas.getByRole("link", { name: /^Fonte 1: trends\.google\.com/ }),
    ).toBeVisible()
    const toggle = canvas.getByRole("button", { name: "Fontes (4)" })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(toggle)
    toggle.blur()
  },
}

function copySelection(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  const clipboard = new DataTransfer()
  const target = node instanceof Element ? node : node.parentElement
  target?.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  selection.removeAllRanges()
  return clipboard
}

/* Cmd+C numa resposta com fontes leva só o texto: sem o U+2060 nem os números grudados nas palavras. */
export const CopyWithSources: Story = {
  ...WithSources,
  name: "Copiar uma resposta com fontes",
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector(
      '[data-slot="agent-message"] p',
    ) as HTMLElement
    const copied = copySelection(text).getData("text/plain")
    await expect(copied).not.toContain("\u2060")
    await expect(copied).toContain("na última semana.")
    await expect(copied).toContain("visualizações, e o CTR")
  },
}

/* Colar num editor rico mantém o link, o negrito e a lista, também com só a palavra do link selecionada. */
export const CopyRichText: Story = {
  name: "Copiar uma resposta com link e lista",
  render: () => (
    <Citations sources={sources}>
      <AgentMessage agentName="Pesquisa de pauta">
        <p>
          Veja o{" "}
          <ChatProseLink href="https://exemplo.com/relatorio">
            relatório
          </ChatProseLink>{" "}
          da <strong>semana</strong>
          <CitationMarker number={1} />.
        </p>
        <ul>
          <li>Reels de unboxing</li>
          <li>Kits de Natal</li>
        </ul>
      </AgentMessage>
    </Citations>
  ),
  play: async ({ canvas, canvasElement }) => {
    const prose = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as HTMLElement
    const copied = copySelection(prose)
    await expect(copied.getData("text/plain")).toContain("- Kits de Natal")
    const html = copied.getData("text/html")
    await expect(html).toContain('href="https://exemplo.com/relatorio"')
    await expect(html).toContain("<strong>semana</strong>")
    await expect(html).toContain("<li>Kits de Natal</li>")
    await expect(html).not.toMatch(/\u2060|data-citation|<svg|abre numa aba/)
    const word = canvas.getByText("relatório").firstChild as Node
    await expect(copySelection(word).getData("text/html")).toMatch(
      /^<a [^>]*href="https:\/\/exemplo\.com\/relatorio"[^>]*>relatório<\/a>$/,
    )
  },
}

/* Na última resposta a barra fica sempre à vista; copiar leva o texto inteiro. */
export const HoverWithActions: Story = {
  name: "Hover com ações",
  render: () => (
    <AgentMessage
      agentName="Community manager"
      actions={<Actions reveal="always" />}
    >
      <Options />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(opacityOf(canvasElement)).toBe("1")
    const bar = canvasElement.querySelector(
      "[data-slot=message-actions]",
    ) as HTMLElement
    const names = within(bar)
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual([
      "Copiar",
      "Tentar de novo",
      "Tentar de novo com ajuste",
      "Gostei",
      "Não gostei",
      "Mais ações",
    ])
    await expect(bar.lastElementChild).toHaveTextContent("14:32")
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(PLAIN)
    write.mockRestore()
    await userEvent.unhover(copy)
    copy.blur()
    await expect(copy).toHaveAccessibleName("Copiado")
    await waitFor(() => expect(copy).toHaveAccessibleName("Copiar"), {
      timeout: 3000,
    })
  },
}

/* Dentro de um turno recolhido a mensagem não tem barra; a do fim do turno tem. */
export const InsideTurn: Story = {
  name: "Dentro de um turno recolhido (sem ações)",
  render: () => (
    <div className="flex flex-col gap-1">
      <TurnSummary duration={88} defaultOpen>
        <WorkRow
          icon={IconMessageCircle}
          verb="Leu"
          object="48 comentários do último post"
        />
        <AgentMessage agentName="Community manager" className="my-1">
          <p>
            Os comentários pedem opções de presente até R$ 150,00. Vou usar isso
            nas legendas.
          </p>
        </AgentMessage>
        <WorkRow icon={IconPencil} verb="Escreveu" object="3 legendas" />
      </TurnSummary>
      <AgentMessage
        agentName="Community manager"
        className="mt-4"
        actions={<Actions reveal="always" />}
      >
        <p>
          Pronto: as 3 legendas estão no rascunho do carrossel, com o frete
          grátis na segunda.
        </p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Trabalhou por 1 minuto e 28 segundos",
      }),
    ).toHaveAttribute("aria-expanded", "true")
    const [inner, last] = canvasElement.querySelectorAll<HTMLElement>(
      "article[data-slot=agent-message]",
    )
    await expect(inner.querySelector("[data-slot=message-actions]")).toBeNull()
    await expect(inner.lastElementChild?.getAttribute("aria-hidden")).toBeNull()
    await expect(
      last.querySelector("[data-slot=message-actions]"),
    ).toBeVisible()
  },
}

/* Depois de uma delegação, quem fala mudou: avatar, nome e hora acima do texto. */
export const WithSpeaker: Story = {
  name: "Com nome do agente (quem fala mudou)",
  render: () => (
    <div className="flex flex-col gap-4">
      <WorkRow
        icon={IconSend}
        verb="Pediu revisão ao"
        object={
          <WorkRowPill>
            <AgentAvatar hue="aurora" size={14} />
            Revisor de textos
          </WorkRowPill>
        }
      />
      <AgentMessage
        agentName="Revisor de textos"
        hue="aurora"
        showSpeaker
        time="2026-12-10T14:35:00-03:00"
        actions={<Actions />}
      >
        <p>
          Revisei as três legendas. Troquei “pronto para presentear” por
          “embrulhado para presente” na primeira, que soa mais natural.
        </p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    const speaker = canvas.getByRole("heading", {
      name: "Revisor de textos disse",
    })
    await expect(speaker).toBeVisible()
    await expect(speaker.querySelector("time")).toBeNull()
    const line = speaker.parentElement as HTMLElement
    await expect(line.querySelector("time")).toHaveTextContent("14:35")
    await expect(line.querySelector("[data-hue=aurora]")).toBeTruthy()
    await expect(getComputedStyle(speaker).fontSize).toBe("13px")
  },
}

/* O título entra no nível que a página do app pede, escondido ou com o nome à mostra. */
export const HeadingLevel: Story = {
  name: "Título no nível da página",
  render: () => (
    <div className="flex flex-col gap-4">
      <AgentMessage agentName="Community manager" headingLevel={3}>
        <p>Deixei as três legendas prontas para você escolher.</p>
      </AgentMessage>
      <AgentMessage
        agentName="Revisor de textos"
        hue="aurora"
        showSpeaker
        headingLevel={3}
      >
        <p>Revisei as três e troquei uma palavra na primeira.</p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "Community manager disse",
      }),
    ).toHaveClass("sr-only")
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "Revisor de textos disse",
      }),
    ).toBeVisible()
    await expect(canvas.queryByRole("heading", { level: 4 })).toBeNull()
  },
}
