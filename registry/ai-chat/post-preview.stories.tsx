import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import type { MediaItem } from "./image-viewer"
import { PostPreview } from "./post-preview"

const [canyon, , springs, peak, , , , arch] = sampleImages

const carousel: MediaItem[] = [
  { src: peak.src, alt: "Foto 1 do Kit Natal" },
  { src: canyon.src, alt: "Foto 2 do Kit Natal" },
  { src: arch.src, alt: "Foto 3 do Kit Natal" },
]

const caption =
  "Presente que cuida de quem você ama. Kit Natal Lumi com entrega em 2 dias úteis. #presentedenatal #skincare"

const longCaption = [
  "Presente que cuida de quem você ama. O Kit Natal Lumi traz sérum facial, hidratante e máscara de argila numa caixa pronta para presentear, com laço e cartão escrito à mão.",
  "O sérum tem vitamina C e niacinamida e deixa a pele com viço já na primeira semana. Use de manhã, antes do protetor solar, com duas ou três gotas no rosto limpo.",
  "O hidratante é leve, sem perfume, e funciona para pele mista e oleosa. Aplique de manhã e à noite, em movimentos de baixo para cima.",
  "A máscara de argila verde limpa os poros e controla a oleosidade. Use uma ou duas vezes por semana, deixe agir por dez minutos e enxágue com água morna.",
  "Tudo vegano, sem parabenos e testado por dermatologistas. As embalagens são recicláveis e a caixa do kit vira porta-joias.",
  "Entrega em 2 dias úteis nas capitais e frete grátis acima de R$ 150. Pedidos até 20 de dezembro chegam antes do Natal em todo o Sudeste.",
  "Quer montar o seu? No site dá para trocar o hidratante pelo protetor com cor ou pela água micelar, sem pagar a mais. E se a pessoa preferir outro presente, a troca é grátis até 15 de janeiro.",
  "Para presentear a equipe, temos desconto progressivo a partir de 5 kits e cartão personalizado com a sua mensagem. Fale com a gente pelo direct ou pelo WhatsApp do link na bio.",
  "Conta pra gente nos comentários: para quem você daria o Kit Natal Lumi? Vamos sortear 3 kits entre quem marcar duas amigas até domingo, 20 de dezembro. O resultado sai na segunda, 21, aqui no perfil, e a gente chama as ganhadoras pelo direct.",
  "Regulamento completo no link da bio. Sorteio válido para todo o Brasil, para maiores de 18 anos que sigam @lumicosmeticos. Não pedimos senha nem pagamento para entregar prêmios.",
  "Dica da nossa dermatologista: no calor, prefira texturas em gel e reaplique o protetor a cada duas horas, mesmo em dias nublados. O sérum entra antes do protetor, nunca depois, e a máscara fica para a noite, longe do sol.",
  "E para quem pergunta todo ano: sim, o kit chega embrulhado, com nota fiscal separada e sem preço à vista. Dá para mandar direto para a casa de quem vai ganhar, com o cartão escrito do jeito que você quiser.",
  "#presentedenatal #skincare #kitnatal #cuidadoscomapele #skincarebrasil #vitaminac #presentesdenatal #belezanatural #lumicosmeticos",
].join("\n\n")

/* A amostra do pico tem a moldura escura da pintura: o quadro do carrossel corta 4% de cada lado, como o protótipo. */
const cropCarousel =
  "[&_[data-slot=carousel-item]]:overflow-hidden [&_[data-slot=carousel-item]_img]:scale-108"

const meta = {
  title: "AI Chat/Mídia/Prévia de post",
  component: PostPreview,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className={cropCarousel}>
        <Story />
      </div>
    ),
  ],
  args: {
    handle: "lumicosmeticos",
    media: carousel,
    defaultCaption: caption,
    bestTime: "sex, 18h",
    onApprove: fn(),
    onSchedule: fn(),
    onPublishNow: fn(),
    onRequestChanges: fn(),
    onRetry: fn(),
    onShowDetails: fn(),
    onDownloadMedia: fn(),
    onOpenPanel: fn(),
    onWriteAlt: fn(),
    onFormatChange: fn(),
    onCaptionChange: fn(),
  },
} satisfies Meta<typeof PostPreview>

export default meta
type Story = StoryObj<typeof meta>

const mediaOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-slot="post-media"]')
const viewportOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-slot="carousel-viewport"]')

async function openedViewer() {
  const dialog = await screen.findByRole("dialog", { name: "Mídia do post" })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Draft: Story = {
  name: "Rascunho",
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByRole("article", {
        name: "Prévia do post no Instagram de @lumicosmeticos",
      }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector('[data-slot="status-dot"]'),
    ).toBeNull()
    const formats = canvas.getByRole("radiogroup", { name: "Formato do post" })
    const feed = within(formats).getByRole("radio", { name: "Feed" })
    const carousel = within(formats).getByRole("radio", { name: "Carrossel" })
    await expect(carousel).toBeChecked()
    await userEvent.click(feed)
    await expect(feed).toBeChecked()
    await expect(args.onFormatChange).toHaveBeenCalledWith("feed")
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("1 / 1")
    await userEvent.keyboard("{ArrowRight}")
    await expect(carousel).toBeChecked()
    await expect(carousel).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(
      within(formats).getByRole("radio", { name: "Reels" }),
    ).toBeChecked()
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("9 / 16")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onFormatChange).toHaveBeenLastCalledWith("carousel")
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("4 / 5")
    await userEvent.click(
      canvas.getByRole("button", { name: "Próxima imagem" }),
    )
    await expect(canvas.getByText("2/3")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Imagem anterior" }),
    )
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewportOf(canvasElement)?.scrollLeft).toBe(0))
    const viewport = viewportOf(canvasElement) as HTMLElement
    /* A mola da seta anterior pode ainda estar assentando e desfaz uma rolagem feita durante ela. */
    await waitFor(() => {
      viewport.scrollTo({ left: viewport.clientWidth, behavior: "instant" })
      expect(canvas.getByText("2/3")).toBeVisible()
    })
    await userEvent.click(
      canvas.getByRole("button", { name: "Imagem anterior" }),
    )
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewport.scrollLeft).toBe(0))
    await expect(canvas.getByText(/107\/2\.200 caracteres/)).toBeVisible()
    await expect(
      canvas.getByText(/2 hashtags · texto alternativo ok/),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Aprovar" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

export const Editing: Story = {
  name: "Editando a legenda",
  args: { defaultEditing: true },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: "Legenda do post" })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(canvas.getByText("107/2.200")).toBeVisible()
    await userEvent.type(field, " Corre!")
    await expect(canvas.getByText("114/2.200")).toBeVisible()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onCaptionChange).toHaveBeenCalledWith(`${caption} Corre!`)
    const edit = canvas.getByRole("button", { name: "Editar legenda" })
    await waitFor(() => expect(edit).toHaveFocus())
    await expect(canvas.getByText(/Corre!/)).toBeVisible()
    await userEvent.click(edit)
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Legenda do post" }),
      " Rascunho perdido",
    )
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByText(/Rascunho perdido/)).toBeNull()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Editar legenda" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Legenda do post" }),
      " Já!",
    )
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}")
    await expect(args.onCaptionChange).toHaveBeenLastCalledWith(
      `${caption} Corre! Já!`,
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Editar legenda" }),
    )
  },
}

export const OverLimit: Story = {
  name: "Acima do limite de caracteres",
  args: {
    media: [{ src: canyon.src, alt: "Kit Natal sobre a mesa" }],
    defaultCaption: longCaption,
    bestTime: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    const note =
      "Passou 41 caracteres do limite do Instagram. Corte para poder aprovar."
    const approve = canvas.getByRole("button", { name: "Aprovar" })
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve).toHaveAccessibleDescription(note)
    await expect(canvas.getByText(note)).toBeVisible()
    await expect(canvas.getByText("2.241/2.200 caracteres")).toBeVisible()
    await expect(canvas.queryByText(/#lumicosmeticos/)).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Ler mais da legenda" }),
    )
    await expect(canvas.getByText("#lumicosmeticos")).toBeVisible()
    await expect(
      canvasElement.querySelector('[data-slot="post-caption"]'),
    ).toHaveFocus()
    await userEvent.click(
      canvas.getByRole("button", { name: "Editar legenda" }),
    )
    const field = canvas.getByRole("textbox", { name: "Legenda do post" })
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="post-caption-editor"] [data-slot=announcer]',
      )
    await userEvent.clear(field)
    await waitFor(() => expect(live()).toHaveTextContent("Voltou ao limite"))
    await userEvent.paste(longCaption)
    await waitFor(() =>
      expect(live()).toHaveTextContent("Passou do limite em 41 caracteres"),
    )
    await expect(canvas.getByText("2.241/2.200")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect(
      canvas.getByRole("button", { name: "Aprovar" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

export const MissingAlt: Story = {
  name: "Sem texto alternativo",
  args: { media: [{ src: arch.src, alt: "" }] },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Sem texto alternativo")).toBeVisible()
    await expect(canvas.queryByText(/texto alternativo ok/)).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Escrever texto alternativo" }),
    )
    await expect(args.onWriteAlt).toHaveBeenCalledOnce()
  },
}

export const Pending: Story = {
  name: "Aguardando aprovação",
  args: {
    status: "pending",
    note: "Publica agora no Instagram de @lumicosmeticos, para 48,2 mil seguidores.",
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Aguardando aprovação")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Aprovar e publicar" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Pedir ajuste" }))
    await expect(args.onRequestChanges).toHaveBeenCalledOnce()
    const more = canvas.getByRole("button", { name: "Mais ações do post" })
    await userEvent.click(more)
    const download = await screen.findByRole("menuitem", {
      name: "Baixar mídia",
    })
    await waitFor(() => expect(download).toBeVisible())
    await expect(
      screen.queryByRole("menuitem", { name: "Pedir ajuste" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(
      canvas.queryByRole("button", { name: "Editar legenda" }),
    ).toBeNull()
  },
}

export const Approved: Story = {
  name: "Aprovado",
  args: {
    status: "approved",
    media: [{ src: canyon.src, alt: "Kit Natal sobre a mesa" }],
    note: "Aprovado por você hoje às 14:32. Falta escolher quando publicar.",
  },
  play: async ({ canvas, args }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await expect(canvas.getByText("Aprovado")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Agendar" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Publicar agora" }),
    )
    await expect(args.onPublishNow).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Copiar legenda" }),
    )
    await expect(write).toHaveBeenCalledWith(caption)
    await expect(
      await canvas.findByRole("button", { name: "Legenda copiada" }),
    ).toBeVisible()
    write.mockRestore()
  },
}

export const Scheduled: Story = {
  name: "Agendado",
  args: {
    status: "scheduled",
    scheduledAt: "2026-12-11T18:00:00-03:00",
    note: "Sai sex, 11 dez, às 18:00 (horário de Brasília). Dá para mudar até 17:45.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByText("Agendado · sex, 11 dez, 18:00"),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Mudar horário" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    viewportOf(canvasElement)?.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(canvas.getByText("2/3")).toBeVisible()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("2 / 3")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(viewportOf(canvasElement)).toHaveFocus())
    await userEvent.keyboard("{ArrowLeft}")
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewportOf(canvasElement)?.scrollLeft).toBe(0))
  },
}

/* Com o foco no viewport, o anel vem do ::after da moldura, desenhado por cima das fotos. */
export const MediaFocusRing: Story = {
  name: "Anel de foco por cima das fotos",
  play: async ({ canvasElement }) => {
    const frame = mediaOf(canvasElement) as HTMLElement
    const ring = () => getComputedStyle(frame, "::after").boxShadow
    await expect(ring()).toBe("none")
    const viewport = viewportOf(canvasElement) as HTMLElement
    viewport.focus({ focusVisible: true } as FocusOptions)
    await expect(viewport).toHaveFocus()
    await waitFor(() => expect(ring()).toContain("inset"))
    await expect(getComputedStyle(frame, "::after").zIndex).toBe("1")
    await expect(getComputedStyle(viewport).boxShadow).not.toContain("inset")
    viewport.blur()
  },
}

export const Published: Story = {
  name: "Publicado com as primeiras métricas",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Kit Natal com vapor e luz suave" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    updatedAt: "2026-12-11T13:40:00-03:00",
    metrics: [
      { label: "curtidas", value: 1200 },
      { label: "comentários", value: 86 },
      { label: "salvamentos", value: 14 },
      { label: "de alcance", value: 9800 },
    ],
    postUrl: "https://www.instagram.com/lumicosmeticos/",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvasElement.querySelector('[data-slot="status-label"]'),
    ).toHaveTextContent("Publicado")
    await expect(canvas.getByText("1,2 mil")).toBeVisible()
    await expect(canvas.getByText("9,8 mil")).toBeVisible()
    await expect(canvas.getByText(/há 20/)).toBeVisible()
    const link = canvas.getByRole("link", {
      name: "Ver no Instagram (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await userEvent.click(
      canvas.getByRole("button", { name: "Mais ações do post" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Baixar mídia" }),
    )
    await expect(args.onDownloadMedia).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "Mais ações do post" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Abrir no painel" }),
    )
    await expect(args.onOpenPanel).toHaveBeenCalledOnce()
  },
}

/* Um `postUrl` que não é da web, como `javascript:`, não vira o botão de ver na rede. */
export const PublishedUnsafeUrl: Story = {
  name: "Publicado com endereço inseguro",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Kit Natal com vapor e luz suave" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    postUrl: "javascript:alert(1)",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-slot="status-label"]'),
    ).toHaveTextContent("Publicado")
    await expect(canvas.queryByRole("link", { name: /Ver no/ })).toBeNull()
    await expect(canvas.queryByText(/Ver no/)).toBeNull()
  },
}

/* A aba nova vem do host, como no ChatProseLink: o link do próprio app abre ali, sem o ícone nem o aviso. */
export const PublishedOwnLink: Story = {
  name: "Publicado com link do próprio app",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Kit Natal com vapor e luz suave" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    postUrl: "/posts/kit-natal",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Ver no Instagram" })
    await expect(link).toHaveAttribute("href", "/posts/kit-natal")
    await expect(link).not.toHaveAttribute("target")
    await expect(link.querySelector(".tabler-icon-external-link")).toBeNull()
  },
}

/* O anúncio leva "Patrocinado" ao lado do @, como na rede. */
export const Sponsored: Story = {
  name: "Anúncio patrocinado",
  args: {
    sponsored: true,
    status: "pending",
    media: [{ src: canyon.src, alt: "Kit Natal sobre a mesa" }],
    note: "Anúncio de R$ 40/dia por 7 dias, para mulheres de 25 a 44 anos em São Paulo.",
  },
  play: async ({ canvas }) => {
    const label = canvas.getByText("Patrocinado")
    await expect(label).toBeVisible()
    await expect(label.previousElementSibling).toHaveTextContent(
      "lumicosmeticos",
    )
  },
}

export const Failed: Story = {
  name: "Falhou ao publicar",
  args: {
    status: "failed",
    retryLabel: "Reconectar e publicar",
    media: [{ src: arch.src, alt: "Kit Natal na pedra, com o mar ao fundo" }],
    note: "O Instagram recusou a publicação: a conexão com a conta expirou ontem.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.getByText("Falhou")).toBeVisible()
    await expect(
      canvasElement.querySelector(
        '[data-slot="status-label"] .tabler-icon-alert-triangle',
      ),
    ).not.toBeNull()
    await expect(
      canvas.getByText(/a conexão com a conta expirou/),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reconectar e publicar" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Ver detalhes" }))
    await expect(args.onShowDetails).toHaveBeenCalledOnce()
  },
}

export const MediaLoading: Story = {
  name: "Mídia carregando",
  args: { mediaPending: true, defaultFormat: "feed" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: "Carregando mídia" }),
    ).toBeVisible()
    const approve = canvas.getByRole("button", { name: "Aprovar" })
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve).toHaveAccessibleDescription(
      "Dá para aprovar quando a mídia terminar de carregar.",
    )
    await expect(canvas.getByRole("button", { name: "Agendar" })).toBeEnabled()
  },
}

/* Um caractere a mais: a nota e o anúncio falam no singular. */
export const OverLimitByOne: Story = {
  name: "Um caractere acima do limite",
  args: { limit: 106 },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByText(
        "Passou 1 caractere do limite do Instagram. Corte para poder aprovar.",
      ),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Editar legenda" }),
    )
    const field = canvas.getByRole("textbox", { name: "Legenda do post" })
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="post-caption-editor"] [data-slot=announcer]',
      )
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard("{Backspace}")
    await waitFor(() => expect(live()).toHaveTextContent("Voltou ao limite"))
    await userEvent.keyboard("s")
    await waitFor(() =>
      expect(live()).toHaveTextContent("Passou do limite em 1 caractere"),
    )
    await expect(live()).not.toHaveTextContent("caracteres")
    await userEvent.keyboard("{Escape}")
  },
}

/* Sem `defaultFormat`, o formato inicial é uma das abas que a prévia oferece. */
export const VerticalFormats: Story = {
  name: "Só formatos verticais",
  args: {
    formats: ["reels", "tiktok"],
    media: [{ src: springs.src, alt: "Kit Natal com vapor e luz suave" }],
  },
  play: async ({ canvas, canvasElement }) => {
    const formats = canvas.getByRole("radiogroup", { name: "Formato do post" })
    await expect(
      within(formats).getByRole("radio", { name: "Reels" }),
    ).toBeChecked()
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("9 / 16")
  },
}

/* Só da story: o app tira a última foto do carrossel, como quando ela é refeita. */
function Shrinking(args: React.ComponentProps<typeof PostPreview>) {
  const [media, setMedia] = React.useState(carousel)
  return (
    <div className="grid justify-items-start gap-3">
      <Button
        variant="raised"
        size="sm"
        onClick={() => setMedia(media.slice(0, -1))}
      >
        Tirar a última foto
      </Button>
      <PostPreview {...args} media={media} />
    </div>
  )
}

/* Na última foto, o carrossel encolhe: o contador, os pontos e o clique seguem a foto que sobrou no fim. */
export const MediaShrinks: Story = {
  name: "Carrossel perde a foto aberta",
  args: { onOpenMedia: fn() },
  render: (args) => <Shrinking {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    const next = canvas.getByRole("button", { name: "Próxima imagem" })
    await userEvent.click(next)
    await userEvent.click(next)
    await expect(canvas.getByText("3/3")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar a última foto" }),
    )
    await expect(canvas.getByText("2/2")).toBeVisible()
    const dots = canvasElement.querySelectorAll(
      '[data-slot="post-preview"] span.size-1\\.5.bg-foreground',
    )
    await expect(dots).toHaveLength(1)
    await userEvent.click(viewportOf(canvasElement) as HTMLElement)
    await expect(args.onOpenMedia).toHaveBeenCalledWith(1, carousel[1])
  },
}

/* Só da story: o app refaz a mídia com o visualizador aberto, e o botão de fora a entrega de volta. */
function Redoing(args: React.ComponentProps<typeof PostPreview>) {
  const [pending, setPending] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setPending(true)}>
          Refazer a mídia
        </Button>
        <Button variant="raised" size="sm" onClick={() => setPending(false)}>
          Entregar a mídia
        </Button>
      </div>
      <PostPreview {...args} mediaPending={pending} />
    </div>
  )
}

/* A mídia sai do visualizador aberto: ele fecha, o foco espera no quadro e volta ao carrossel, sem cair no body. */
export const MediaRedoneWhileOpen: Story = {
  name: "Mídia refeita com o visualizador aberto",
  render: (args) => <Redoing {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(viewportOf(canvasElement) as HTMLElement)
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Refazer a mídia", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    const waiting = canvas.getByRole("img", { name: "Carregando mídia" })
    await expect(waiting).toBeVisible()
    await waitFor(() => expect(waiting).toHaveFocus())
    fireEvent.click(canvas.getByRole("button", { name: "Entregar a mídia" }))
    await waitFor(() => expect(viewportOf(canvasElement)).toBeVisible())
    await waitFor(() => expect(viewportOf(canvasElement)).toHaveFocus())
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

type PublishingProps = React.ComponentProps<typeof PostPreview> & {
  delay?: number
}

/* Só da story: o app publica quando a pessoa aprova, como faria o servidor; com `delay`, a resposta demora. */
function Publishing({ delay, ...args }: PublishingProps) {
  const [status, setStatus] = React.useState(args.status)
  const publish = () => {
    args.onApprove?.()
    if (delay === undefined) return setStatus("published")
    return new Promise((resolve) => setTimeout(resolve, delay)).then(() =>
      setStatus("published"),
    )
  }
  return <PostPreview {...args} status={status} onApprove={publish} />
}

async function expectPublishedWithFocus(root: HTMLElement) {
  const post = root.querySelector('[data-slot="post-preview"]')
  await waitFor(() => expect(post).toHaveAttribute("data-status", "published"))
  await expect(post).toHaveFocus()
}

/* Aprovar troca os botões do post: o foco que estava em "Aprovar e publicar" fica no post, e não cai no body. */
export const ApprovedByKeyboard: Story = {
  name: "Aprovado pelo teclado",
  args: { status: "pending" },
  render: (args) => <Publishing {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Aprovar e publicar" }).focus()
    await userEvent.keyboard("{Enter}")
    await expectPublishedWithFocus(canvasElement)
    await expect(
      canvas.queryByRole("button", { name: "Aprovar e publicar" }),
    ).toBeNull()
  },
}

/* Com o Promise do `onApprove` correndo, o botão fica pendente: o segundo Enter não aprova de novo. */
export const SlowApproval: Story = {
  name: "Aprovação demorada, com Enter duas vezes",
  args: { status: "pending" },
  render: (args) => <Publishing {...args} delay={300} />,
  play: async ({ args, canvas, canvasElement }) => {
    const approve = canvas.getByRole("button", { name: "Aprovar e publicar" })
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(approve).toHaveAttribute("aria-busy", "true")
    await expectPublishedWithFocus(canvasElement)
  },
}
