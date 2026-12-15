import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { AgentMessage } from "./agent-message"
import type { MediaItem } from "./image-viewer"
import { MentionPill } from "./mention-pill"
import {
  type FileAttachment,
  MessageAttachments,
  type MessageAttachmentsProps,
} from "./message-attachments"
import { VersionSwitcher } from "./message-versions"
import {
  type Delivery,
  UserMessage,
  UserMessageActions,
  type UserMessageActionsProps,
  type UserMessageProps,
} from "./user-message"

const meta = {
  title: "AI Chat/Mensagens/Mensagem da pessoa",
  component: UserMessage,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserMessage>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:31:00-03:00"
const SHORT = "Pode agendar o carrossel para sexta às 18h?"
const REQUEST =
  "Cria 3 opções de legenda para o carrossel do Kit Natal da @lumicosmeticos, tom leve, até 150 caracteres, com #presentedenatal."
const FREIGHT = "Inclui o frete grátis acima de R$ 150,00 nas três."
const BRIEFING = `Briefing: campanha de Natal 2026, Lumi Cosméticos

Objetivo
Vender 1.200 Kits Natal entre 1 e 24 de dezembro.
Meta de faturamento: R$ 178.800,00.

Produto
Kit Natal Lumi: sérum facial, hidratante e necessaire bordada.
Preço: R$ 149,00. Frete grátis acima de R$ 150,00 até 20/12.
Brinde para as primeiras 500 compras: mini protetor labial.

Público
Mulheres de 25 a 44 anos, capitais do Sudeste e do Sul.
Quem comprou na Lumi nos últimos 12 meses.
Quem segue perfis de skincare e de presentes.

Tom
Leve e acolhedor, sem exagero de emoji.
Falar de cuidado e de presente, não de desconto.
Evitar “imperdível” e “corre”.

Canais
Instagram: feed, Reels e stories.
Meta Ads: campanha de conversão com catálogo.
TikTok: dois vídeos de unboxing com criadoras.

Calendário
1 a 7 dez: aquecimento e bastidores da produção.
8 a 15 dez: lançamento do kit e depoimentos.
16 a 20 dez: frete grátis e prazo de entrega.
21 a 24 dez: última chamada e retirada na loja.

Orçamento
Meta Ads: R$ 12.000,00 no mês.
TikTok: R$ 3.500,00 para as criadoras.
Reserva: R$ 1.500,00 para impulsionar o que funcionar.

Peças
3 carrosséis, 6 Reels, 12 stories e 4 anúncios.
Fotos do kit na pasta Natal 2026 do banco da marca.
Tudo passa pela Marina antes de publicar.`

const edit = fn()
const retrySend = fn()

function Actions(props: Partial<UserMessageActionsProps> & { text: string }) {
  return (
    <UserMessageActions
      time={SENT}
      now={NOW}
      onEdit={edit}
      link="https://example.com/c/kit-natal#m-41"
      onQuote={() => {}}
      plainText={props.text}
      {...props}
    />
  )
}

const [canyon, , , , , , , arch] = sampleImages

const photos: MediaItem[] = [
  { ...canyon, name: "kit-natal-1.jpg", width: 560, height: 384 },
  { ...arch, name: "kit-natal-2.jpg", width: 560, height: 435 },
]

const briefing: FileAttachment = {
  name: "briefing-natal-2026.pdf",
  size: Math.round(2.4 * 1024 * 1024),
  type: "application/pdf",
}

function Attachments(props: Pick<MessageAttachmentsProps, "media" | "files">) {
  return <MessageAttachments from="person" {...props} />
}

const bubbleOf = (text: HTMLElement) =>
  text.closest("[data-slot=long-message]")?.firstElementChild as HTMLElement

const barOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=message-actions]") as HTMLElement

/* Balão cinza à direita, sem avatar nem nome; as ações aparecem com o foco ou o hover. */
export const Short: Story = {
  name: "Curta",
  render: () => <UserMessage text={SHORT} actions={<Actions text={SHORT} />} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", { level: 4, name: "Você disse" }),
    ).toHaveClass("sr-only")
    const bubble = bubbleOf(canvas.getByText(SHORT))
    const style = getComputedStyle(bubble)
    await expect(style.borderTopLeftRadius).toBe("14px")
    await expect(style.paddingLeft).toBe("14px")
    await expect(style.paddingTop).toBe("10px")
    await expect(bubble.getBoundingClientRect().right).toBe(
      canvasElement.querySelector("article")?.getBoundingClientRect().right,
    )
    const bar = barOf(canvasElement)
    await expect(getComputedStyle(bar).opacity).toBe("0")
    await userEvent.tab()
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
    await userEvent.tab({ shift: true })
  },
}

/* Mais de 15 linhas: recolhe com o fim esmaecido e "Mostrar mais" à direita. */
export const Long: Story = {
  name: "Longa recolhida com “Mostrar mais”",
  render: () => (
    <UserMessage text={BRIEFING} actions={<Actions text={BRIEFING} />} />
  ),
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "Mostrar mais" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    const body = canvas.getByText(/Briefing: campanha/)
    await expect(body.getBoundingClientRect().height).toBe(15 * 22)
    await expect(body).toHaveTextContent("Tudo passa pela Marina")
    await userEvent.click(more)
    await expect(more).toHaveAccessibleName("Mostrar menos")
    await expect(body.getBoundingClientRect().height).toBeGreaterThan(15 * 22)
    await userEvent.click(more)
    await expect(more).toHaveAttribute("aria-expanded", "false")
  },
}

/* A mensagem zera a margem do MessageAttachments: entre o balão e os anexos ficam só os 8px dela. */
export const WithAttachments: Story = {
  name: "Com anexos",
  render: () => (
    <UserMessage
      text={REQUEST}
      attachments={<Attachments media={photos} />}
      actions={<Actions text={REQUEST} />}
    />
  ),
  play: async ({ canvas }) => {
    const photo = canvas.getByRole("button", { name: "kit-natal-2.jpg" })
    const bubble = bubbleOf(canvas.getByText(REQUEST))
    await expect(photo.getBoundingClientRect().top).toBe(
      bubble.getBoundingClientRect().bottom + 8,
    )
    await expect(photo.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right,
    )
  },
}

/* Sem texto, o balão diz "Enviou anexos" em cinza. */
export const OnlyAttachments: Story = {
  name: "Só anexos (“Enviou anexos”)",
  render: () => (
    <UserMessage
      attachments={
        <Attachments media={photos.slice(0, 1)} files={[briefing]} />
      }
      actions={<Actions text="" />}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Enviou anexos")).toHaveClass(
      "text-muted-foreground",
    )
    await expect(
      canvas.getByRole("button", { name: "kit-natal-1.jpg" }),
    ).toBeVisible()
    await expect(
      canvas.getByText("briefing-natal-2026.pdf · 2,4 MB"),
    ).toBeVisible()
  },
}

/* Mandada com o agente trabalhando: a linha de 12px acima do balão diz que entrou. */
export const SentDuringWork: Story = {
  name: "Enviada durante o trabalho do agente",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="sent"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText("Enviada durante o trabalho")
    const bubble = bubbleOf(canvas.getByText(FREIGHT))
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bubble.getBoundingClientRect().top - 4,
    )
  },
}

/* Enquanto o agente não a recebe, a linha brilha. */
export const Joining: Story = {
  name: "Entrando no trabalho",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="joining"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Entrando no trabalho…")).toHaveAttribute(
      "data-active",
    )
  },
}

export const Rejected: Story = {
  name: "Não entrou no trabalho",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="rejected"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector(
      "[data-slot=user-message-work]",
    ) as HTMLElement
    await expect(label).toHaveTextContent("Não entrou no trabalho")
    await expect(label).toHaveClass("text-status-danger-text")
    await expect(label).toHaveAttribute("aria-live", "polite")
  },
}

/* Aparece na hora; só esmaece a 60% se o envio passar de 1 s, e não tem ações ainda. */
export const Sending: Story = {
  name: "Enviando (otimista)",
  render: () => (
    <UserMessage
      text={FREIGHT}
      delivery="sending"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = bubbleOf(canvas.getByText(FREIGHT))
    await expect(getComputedStyle(bubble).opacity).toBe("1")
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.queryByText("Enviando")).toBeNull()
    const slot = canvasElement.querySelector("article > div > :last-child")
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot?.getBoundingClientRect().height).toBe(24)
    await waitFor(() => expect(getComputedStyle(bubble).opacity).toBe("0.6"), {
      timeout: 2000,
    })
    await expect(canvas.getByText("Enviando")).toHaveClass("sr-only")
    await expect(
      canvas.getByText("Enviando").closest("[aria-live=polite]"),
    ).toBeTruthy()
  },
}

/* A falha fica embaixo do balão, em vermelho, com o "Tentar de novo". */
export const Failed: Story = {
  name: "Não enviada",
  render: () => (
    <UserMessage text={FREIGHT} delivery="failed" onRetrySend={retrySend} />
  ),
  play: async ({ canvas }) => {
    retrySend.mockClear()
    const note = canvas.getByText(/Não enviada/)
    await expect(note).toHaveClass("text-status-danger-text")
    await expect(note.closest("[aria-live=polite]")).toBeTruthy()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(retrySend).toHaveBeenCalledOnce()
  },
}

function RetryingMessage() {
  const attempts = React.useRef(0)
  const [delivery, setDelivery] = React.useState<Delivery>("failed")
  const retry = () => {
    attempts.current += 1
    const outcome = attempts.current === 1 ? "failed" : "sent"
    setDelivery("sending")
    window.setTimeout(() => setDelivery(outcome), 150)
  }
  return (
    <UserMessage
      text={FREIGHT}
      delivery={delivery}
      onRetrySend={retry}
      actions={<Actions text={FREIGHT} />}
    />
  )
}

/* O "Tentar de novo" sai ao reenviar: o foco fica na mensagem e volta ao botão se falhar de novo. */
export const RetryKeepsFocus: Story = {
  name: "Tentar de novo sem perder o foco",
  render: () => <RetryingMessage />,
  play: async ({ canvas, canvasElement }) => {
    const article = canvasElement.querySelector<HTMLElement>(
      "[data-slot=user-message]",
    )
    canvas.getByRole("button", { name: "Tentar de novo" }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(article).toHaveFocus()
    const again = await canvas.findByRole("button", { name: "Tentar de novo" })
    await waitFor(() => expect(again).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await expect(article).toHaveFocus()
    await waitFor(() =>
      expect(article).toHaveAttribute("data-delivery", "sent"),
    )
    await expect(article).toHaveFocus()
    article?.blur()
    await expect(article).not.toHaveAttribute("tabindex")
  },
}

/* Na fila, o balão esmaece e o espaço da barra fica guardado: quando sair, a conversa não pula. */
export const Queued: Story = {
  name: "Na fila (sem conexão)",
  render: () => (
    <UserMessage
      text={FREIGHT}
      delivery="queued"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      getComputedStyle(bubbleOf(canvas.getByText(FREIGHT))).opacity,
    ).toBe("0.6")
    const note = canvas.getByText("Na fila · sai quando a conexão voltar")
    await expect(note).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
    const slot = canvasElement.querySelector("article > div > :last-child")
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot?.getBoundingClientRect().height).toBe(24)
  },
}

/* A hora fica primeiro; a dica de cada botão abre embaixo. */
export const HoverWithActions: Story = {
  name: "Hover com ações",
  decorators: [
    (Story) => (
      <div className="pb-10">
        <Story />
      </div>
    ),
  ],
  render: () => <UserMessage text={SHORT} actions={<Actions text={SHORT} />} />,
  play: async ({ canvas }) => {
    edit.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Editar" })).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(edit).toHaveBeenCalledOnce()
    await userEvent.tab({ shift: true })
    const tip = await screen.findByRole("tooltip", { name: "Copiar" })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Numa coluna estreita o balão ocupa a largura toda e, no toque, as ações ficam à vista. */
export const Mobile: Story = {
  name: "No celular (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <UserMessage
      text={REQUEST}
      attachments={<Attachments media={photos} />}
      actions={<Actions text={REQUEST} touch />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = bubbleOf(canvas.getByText(REQUEST))
    await expect(bubble.getBoundingClientRect().width).toBe(360)
    const bar = barOf(canvasElement)
    await expect(getComputedStyle(bar).opacity).toBe("1")
    await expect(
      canvas.getByRole("button", { name: "Editar" }).getBoundingClientRect()
        .width,
    ).toBe(40)
  },
}

const EDITED = REQUEST.replace("tom leve", "tom divertido")

const THREAD = [
  {
    text: REQUEST,
    reply:
      "Fiz três opções em tom leve. A primeira puxa pelo presente, a segunda pelo frete e a terceira pela urgência.",
  },
  {
    text: EDITED,
    reply:
      "Fiz três opções em tom divertido. A primeira brinca com a dúvida do presente, a segunda com o frete e a terceira com o prazo.",
  },
]

/* Cada versão da pergunta leva a sua resposta: trocar a versão troca tudo o que vem abaixo. */
function EditedThread() {
  const [version, setVersion] = React.useState(1)
  const { text, reply } = THREAD[version]
  return (
    <div className="flex flex-col gap-5">
      <UserMessage
        text={text}
        versions={
          <VersionSwitcher
            value={version}
            count={THREAD.length}
            onValueChange={setVersion}
          />
        }
        actions={<Actions text={text} reveal="always" />}
      />
      <AgentMessage agentName="Community manager">
        <p>{reply}</p>
      </AgentMessage>
    </div>
  )
}

/* Editada: o seletor ‹ 2/2 › fica acima do balão, e Alt + ← → também troca com o foco na mensagem. */
export const EditedVersions: Story = {
  name: "Editada, com versões ‹ 2/2 ›",
  render: () => <EditedThread />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/2")
    const bubble = bubbleOf(canvas.getByText(EDITED))
    await expect(switcher.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bubble.getBoundingClientRect().top,
    )
    await expect(switcher.getBoundingClientRect().right).toBeCloseTo(
      bubble.getBoundingClientRect().right,
      0,
    )
    await expect(canvas.getByText(THREAD[1].reply)).toBeVisible()
    const back = canvas.getByRole("button", { name: "Versão anterior" })
    await userEvent.click(back)
    await expect(canvas.getByText(REQUEST)).toBeVisible()
    await expect(canvas.getByText(THREAD[0].reply)).toBeVisible()
    await expect(canvas.queryByText(THREAD[1].reply)).toBeNull()
    await expect(within(switcher).getByText("Versão 1 de 2")).toHaveClass(
      "sr-only",
    )
    await expect(
      canvasElement.querySelector("[data-slot=version-announcer]"),
    ).toHaveTextContent("Mostrando a versão 1 de 2")
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}")
    await expect(canvas.getByText(THREAD[1].reply)).toBeVisible()
    await expect(switcher).toHaveTextContent("2/2")
    back.blur()
  },
}

const messageRef = React.createRef<HTMLElement>()

function EditWithRef() {
  const [editing, setEditing] = React.useState(false)
  return (
    <UserMessage
      ref={messageRef}
      text={SHORT}
      editing={editing}
      editor={
        <button type="button" onClick={() => setEditing(false)}>
          Fechar o editor
        </button>
      }
      actions={
        <Actions text={SHORT} reveal="always" onEdit={() => setEditing(true)} />
      }
    />
  )
}

/* Com o ref do app na mensagem, o editor que sai com o foco ainda o devolve ao "Editar". */
export const WithRef: Story = {
  name: "Com o ref do app",
  render: () => <EditWithRef />,
  play: async ({ canvas, canvasElement }) => {
    await expect(messageRef.current).toBe(
      canvasElement.querySelector("[data-slot=user-message]"),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Editar" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Fechar o editor" }),
    )
    const pencil = canvas.getByRole("button", { name: "Editar" })
    await waitFor(() => expect(pencil).toHaveFocus())
    pencil.blur()
  },
}

const SERIALIZED =
  "Compare @campanha:Natal 2026 com @campanha:Black Friday 2026."

function MentionMessage(props: Pick<UserMessageProps, "onCopy">) {
  return (
    <UserMessage
      text="Compare a campanha Natal 2026 com a Black Friday 2026."
      actions={<Actions text={SERIALIZED} />}
      {...props}
    >
      Compare{" "}
      <MentionPill
        kind="campaign"
        label="Natal 2026"
        status="active"
        href="#campanha-natal-2026"
      />{" "}
      com{" "}
      <MentionPill
        kind="campaign"
        label="Black Friday 2026"
        status="ended"
        href="#campanha-black-friday-2026"
      />
      .
    </UserMessage>
  )
}

function copyBubble(bubble: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(bubble)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  const clipboard = new DataTransfer()
  bubble.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  selection.removeAllRanges()
  return clipboard.getData("text/plain")
}

/* A menção vira pílula dentro do balão; copiar o balão leva a forma serializada. */
export const WithMention: Story = {
  name: "Com menção",
  render: () => <MentionMessage />,
  play: async ({ canvas }) => {
    const pill = canvas.getByRole("link", {
      description: "Campanha: Natal 2026 · ativa",
    })
    const bubble = pill.closest("[data-slot=long-message]")
      ?.firstElementChild as HTMLElement
    await expect(bubble).toContainElement(pill)
    await expect(pill.getBoundingClientRect().height).toBe(22)
    await expect(getComputedStyle(pill).textDecorationLine).toBe("none")
    await expect(copyBubble(bubble)).toBe(SERIALIZED)
  },
}

const appCopy = fn()

/* O onCopy do app roda depois da limpeza: a cópia segue com as menções serializadas. */
export const WithAppOnCopy: Story = {
  name: "Com o onCopy do app",
  beforeEach: () => {
    appCopy.mockClear()
  },
  render: () => <MentionMessage onCopy={appCopy} />,
  play: async ({ canvas }) => {
    const pill = canvas.getByRole("link", {
      description: "Campanha: Natal 2026 · ativa",
    })
    const bubble = pill.closest("[data-slot=long-message]")
      ?.firstElementChild as HTMLElement
    await expect(copyBubble(bubble)).toBe(SERIALIZED)
    await expect(appCopy).toHaveBeenCalledOnce()
  },
}

/* O título do leitor de tela entra no nível que a página do app pede. */
export const HeadingLevel: Story = {
  name: "Título no nível da página",
  render: () => <UserMessage text={SHORT} headingLevel={3} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Você disse" }),
    ).toHaveClass("sr-only")
    await expect(canvas.queryByRole("heading", { level: 4 })).toBeNull()
  },
}
