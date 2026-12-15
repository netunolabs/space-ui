import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { type CalendarPost, ContentCalendar } from "./content-calendar"

const agent = { name: "Community manager", hue: "netuno" as const }

const carousel: CalendarPost = {
  id: "carrossel",
  date: "2026-12-17",
  time: "18:00",
  platform: "instagram",
  title: "Carrossel Kit Natal",
  image: sampleImages[3],
  caption:
    "Três fotos do kit e a legenda “Presente que cuida de quem você ama”. Melhor horário da semana para a conta.",
  agent,
}

const week: CalendarPost[] = [
  {
    id: "reels",
    date: "2026-12-14",
    time: "18:00",
    platform: "instagram",
    title: "Reels Ritual da noite",
    agent,
  },
  {
    id: "enquete",
    date: "2026-12-15",
    time: "12:30",
    platform: "instagram",
    title: "Stories Enquete de presentes",
    agent,
  },
  {
    id: "live",
    date: "2026-12-15",
    time: "20:00",
    platform: "instagram",
    title: "Live com a dermatologista",
    status: "existing",
  },
  {
    id: "tutorial",
    date: "2026-12-16",
    time: "19:00",
    platform: "tiktok",
    title: "Tutorial do sérum",
    agent,
  },
  carousel,
  {
    id: "unboxing",
    date: "2026-12-18",
    time: "12:30",
    platform: "tiktok",
    title: "Unboxing do kit",
    image: sampleImages[0],
    agent,
  },
  {
    id: "frete",
    date: "2026-12-19",
    time: "10:00",
    platform: "instagram",
    title: "Último dia de frete grátis",
    agent,
  },
  {
    id: "bastidores",
    date: "2026-12-20",
    time: "11:00",
    platform: "linkedin",
    title: "Bastidores do fim de ano",
    status: "existing",
  },
]

const christmasLive: CalendarPost = {
  id: "live-natal",
  date: "2026-12-17",
  time: "18:00",
  platform: "instagram",
  title: "Live de Natal",
  status: "existing",
}

const meta = {
  title: "AI Chat/Mídia/Calendário de conteúdo",
  component: ContentCalendar,
  tags: ["autodocs"],
  args: {
    posts: week,
    weekStart: "2026-12-14",
    onMove: fn(),
    onApproveAll: fn(),
    onViewChange: fn(),
    onOpenPostChange: fn(),
    onPreview: fn(),
    onReschedule: fn(),
    onRemove: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContentCalendar>

export default meta
type Story = StoryObj<typeof meta>

const carouselName = (day: string, time = "18:00") =>
  `Instagram, ${day}, ${time}, Carrossel Kit Natal, proposto`

const moveHint =
  "Arraste ou use as setas: esquerda e direita mudam o dia, cima e baixo mudam a hora em 30 minutos."

/* As setas movem o post de dia e de hora, o foco fica nele e o leitor ouve "Movido para sexta, 18, 18:00". */
export const Proposed: Story = {
  name: "Proposto",
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Plano de 14 a 20 dez · 6 posts"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("table", { name: "Semana de 14 a 20 dez" }),
    ).toBeInTheDocument()
    const headers = canvas.getAllByRole("columnheader")
    await expect(headers.map((header) => header.textContent)).toEqual([
      "seg 14",
      "ter 15",
      "qua 16",
      "qui 17",
      "sex 18",
      "sáb 19",
      "dom 20",
    ])
    const slot = canvas.getByRole("button", {
      name: carouselName("quinta, 17"),
    })
    await expect(slot).toHaveAccessibleDescription(moveHint)
    slot.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "carrossel" }),
      { date: "2026-12-18", time: "18:00" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("sexta, 18") }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Movido para sexta, 18, 18:00",
    )
    await userEvent.keyboard("{ArrowLeft}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("quinta, 17") }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}")
    await expect(args.onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "carrossel" }),
      { date: "2026-12-17", time: "18:30" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: carouselName("quinta, 17", "18:30"),
        }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Movido para quinta, 17, 18:30",
    )
    await userEvent.keyboard("{ArrowUp}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("quinta, 17") }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("button", { name: "Aprovar todos" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O pedido sobrevive à troca de largura: o botão muda de lugar e continua em "Aprovação pedida". */
export const ApprovalRequested: Story = {
  name: "Aprovação pedida",
  play: async ({ args, canvas, canvasElement }) => {
    const frame = canvasElement.querySelector("[data-slot=content-calendar]")
      ?.parentElement as HTMLElement
    await userEvent.click(canvas.getByRole("button", { name: "Aprovar todos" }))
    await expect(args.onApproveAll).toHaveBeenCalledOnce()
    const requested = () =>
      canvas.getByRole("button", { name: "Aprovação pedida" })
    await expect(requested()).toHaveAttribute("aria-disabled", "true")
    frame.style.width = "360px"
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Lista" })).toBeChecked(),
    )
    await expect(requested()).toBeVisible()
    frame.style.width = ""
    await waitFor(() => expect(canvas.getByRole("table")).toBeVisible())
    requested().focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApproveAll).toHaveBeenCalledOnce()
    requested().blur()
  },
}

/* Quando o app aprova, o botão vira o rótulo: o foco que estava no botão vai para o rótulo, não cai no body. */
export const ApprovalDone: Story = {
  name: "Aprovação concluída",
  render: function Render(args) {
    const [posts, setPosts] = React.useState(args.posts)
    const approveAll = () => {
      args.onApproveAll?.()
      setPosts(
        posts.map((post) =>
          post.status ? post : { ...post, status: "approved" as const },
        ),
      )
    }
    return <ContentCalendar {...args} posts={posts} onApproveAll={approveAll} />
  },
  play: async ({ canvas }) => {
    const approve = canvas.getByRole("button", { name: "Aprovar todos" })
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByText("Aprovado · 6 agendados").closest("[tabindex]"),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O "+" some quando o dia ganha o post: o foco vai para o post novo. */
export const AddToEmptyDay: Story = {
  name: "Post novo num dia vazio",
  args: { posts: week.filter((post) => post.id !== "unboxing") },
  render: function Render(args) {
    const [posts, setPosts] = React.useState(args.posts)
    const addDraft = (date: string) => {
      args.onAddPost?.(date)
      const draft: CalendarPost = {
        id: `novo-${date}`,
        date,
        time: "12:00",
        platform: "tiktok",
        title: "Rascunho",
      }
      setPosts([...posts, draft])
    }
    return <ContentCalendar {...args} posts={posts} onAddPost={addDraft} />
  },
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "Adicionar post em sex 18" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "TikTok, sexta, 18, 12:00, Rascunho, proposto",
        }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

export const Approved: Story = {
  name: "Aprovado",
  args: {
    posts: week.map((post) =>
      post.status === "existing" ? post : { ...post, status: "approved" },
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Aprovado · 6 agendados")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Aprovar todos" }),
    ).not.toBeInTheDocument()
    const slot = canvas.getByRole("button", {
      name: "TikTok, sexta, 18, 12:30, Unboxing do kit, aprovado",
    })
    await expect(slot).toHaveAttribute("draggable", "false")
    await expect(slot).not.toHaveAccessibleDescription(moveHint)
  },
}

/* O que já estava agendado aparece apagado e sem ações; o dia vazio mostra o "+" ao passar o mouse. */
export const Existing: Story = {
  name: "Existente (contexto)",
  args: {
    posts: week.filter((post) => !["unboxing", "frete"].includes(post.id)),
    onAddPost: fn(),
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Plano de 14 a 20 dez · 4 posts"),
    ).toBeVisible()
    await expect(
      canvas.getByText(
        "Instagram, terça, 15, 20:00, Live com a dermatologista, já agendado",
      ),
    ).toHaveClass("sr-only")
    await expect(
      canvas.queryByRole("button", { name: /Live com a dermatologista/ }),
    ).not.toBeInTheDocument()
    const add = canvas.getByRole("button", { name: "Adicionar post em sex 18" })
    await expect(add).toHaveClass("opacity-0", "group-hover/day:opacity-100")
    await expect(getComputedStyle(add).opacity).toBe("0")
    add.focus()
    await waitFor(() => expect(getComputedStyle(add).opacity).toBe("1"))
    await userEvent.click(add)
    await expect(args.onAddPost).toHaveBeenCalledWith("2026-12-18")
    await userEvent.click(
      canvas.getByRole("button", { name: /Tutorial do sérum/ }),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar do plano" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "tutorial" }),
    )
    await expect(
      canvas.getByRole("heading", { name: "Plano de 14 a 20 dez · 3 posts" }),
    ).toHaveFocus()
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Tutorial do sérum saiu do plano",
    )
  },
}

export const Conflict: Story = {
  name: "Conflito",
  args: {
    posts: [
      ...week.filter((post) => post.id !== "carrossel"),
      { ...carousel, conflict: true },
      christmasLive,
    ],
    conflict: {
      message: "qui 17, 18:00: o carrossel bate com a Live de Natal.",
      resolveLabel: "Mover para 19:30",
      onResolve: fn(),
      onKeep: fn(),
    },
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: `${carouselName("quinta, 17")}, conflito de horário`,
      }),
    ).toBeInTheDocument()
    await userEvent.click(
      canvas.getByRole("button", { name: "Mover para 19:30" }),
    )
    await expect(args.conflict?.onResolve).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Manter" }))
    await expect(args.conflict?.onKeep).toHaveBeenCalledOnce()
  },
}

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/* Cada evento espera um quadro, como num arraste de verdade: o React renderiza entre eles. */
async function drag(source: Element, target: Element, drop: boolean) {
  const dataTransfer = new DataTransfer()
  const init = { bubbles: true, cancelable: true, dataTransfer }
  source.dispatchEvent(new DragEvent("dragstart", init))
  await frame()
  target.dispatchEvent(new DragEvent("dragover", init))
  await frame()
  if (drop) target.dispatchEvent(new DragEvent("drop", init))
}

/* Solta num dia e o post muda; a captura fica no meio de um arraste, com a prévia no sábado. */
export const Dragging: Story = {
  name: "Arrastando",
  play: async ({ args, canvas, canvasElement }) => {
    const day = (date: string) =>
      canvasElement.querySelector(`[data-date="${date}"]`) as Element
    await drag(
      canvas.getByRole("button", { name: /Tutorial do sérum/ }),
      day("2026-12-17"),
      true,
    )
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "tutorial" }),
      { date: "2026-12-17", time: "19:00" },
    )
    await waitFor(() =>
      expect(
        within(day("2026-12-17") as HTMLElement).getByRole("button", {
          name: /Tutorial do sérum/,
        }),
      ).toBeInTheDocument(),
    )
    canvas.getByRole("button", { name: /Tutorial do sérum/ }).focus()
    await userEvent.keyboard("{ArrowLeft}")
    const unboxing = canvas.getByRole("button", { name: /Unboxing do kit/ })
    await drag(unboxing, day("2026-12-19"), false)
    await waitFor(() =>
      expect(
        canvas.getByText("Solte para mover Unboxing do kit para sáb 19, 12:30"),
      ).toBeVisible(),
    )
    await expect(unboxing).toHaveClass("opacity-35")
    await expect(unboxing).toHaveAttribute("aria-disabled", "true")
  },
}

export const OpenPost: Story = {
  name: "Post aberto",
  args: { defaultOpenPostId: "carrossel" },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("quinta, 17"),
    })
    await expect(slot).toHaveAttribute("aria-expanded", "true")
    const detail = canvas.getByRole("region", { name: "Carrossel Kit Natal" })
    await expect(slot).toHaveAttribute("aria-controls", detail.id)
    await expect(detail).toHaveTextContent("Instagram · qui 17, 18:00")
    await expect(detail).toHaveTextContent("proposto pelo Community manager")
    const panel = within(detail)
    await userEvent.click(panel.getByRole("button", { name: "Abrir prévia" }))
    await expect(args.onPreview).toHaveBeenCalledWith(carousel)
    await userEvent.click(panel.getByRole("button", { name: "Mudar horário" }))
    await expect(args.onReschedule).toHaveBeenCalledWith(carousel)
    await userEvent.keyboard("{Escape}")
    await expect(detail).not.toBeInTheDocument()
    await expect(slot).toHaveFocus()
    await expect(slot).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenPostChange).toHaveBeenLastCalledWith(null)
    await userEvent.click(slot)
    await expect(slot).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await expect(slot).toHaveAttribute("aria-expanded", "false")
    await expect(slot).toHaveFocus()
    await userEvent.click(slot)
    await expect(args.onOpenPostChange).toHaveBeenLastCalledWith("carrossel")
  },
}

/* No celular a semana vira lista; "Semana" ainda abre a grade, com rolagem lateral. */
export const MobileList: Story = {
  name: "Lista no celular",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("14 a 20 dez · 6 posts")).toBeVisible()
    await expect(canvas.getByRole("radio", { name: "Lista" })).toBeChecked()
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument()
    await expect(canvas.getAllByRole("list")).toHaveLength(7)
    const item = canvas.getByRole("button", {
      name: carouselName("quinta, 17"),
    })
    await userEvent.click(item)
    await expect(item).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(item)
    await userEvent.click(canvas.getByRole("radio", { name: "Semana" }))
    await expect(args.onViewChange).toHaveBeenCalledWith("week")
    await expect(canvas.getByRole("table")).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("radio", { name: "Lista" }))
    await expect(
      canvas.getByRole("button", { name: "Aprovar todos" }),
    ).toBeVisible()
  },
}

/* Uma hora fora de HH:MM (vinda do app) não anda pelas setas de cima e de baixo: nada vira "NaN:NaN". */
export const MalformedTime: Story = {
  name: "Hora fora do formato",
  args: { posts: [{ ...carousel, time: "18h" }] },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("quinta, 17", "18h"),
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.keyboard("{ArrowUp}")
    await expect(args.onMove).not.toHaveBeenCalled()
    await expect(canvas.getByRole("status")).not.toHaveTextContent("NaN")
    await expect(slot).toHaveFocus()
    slot.blur()
  },
}

/* Minutos fora de 00 a 59 não são HH:MM: nenhuma seta move o post nem normaliza "10:75" para outra hora. */
export const OutOfRangeTime: Story = {
  name: "Hora fora da faixa",
  args: { posts: [{ ...carousel, time: "10:75" }] },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("quinta, 17", "10:75"),
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onMove).not.toHaveBeenCalled()
    await expect(slot).toHaveAccessibleName(carouselName("quinta, 17", "10:75"))
    await expect(slot).toHaveFocus()
    slot.blur()
  },
}

const morning: CalendarPost = {
  id: "bom-dia",
  date: "2026-12-17",
  time: "9:00",
  platform: "instagram",
  title: "Stories Bom dia",
  agent,
}

/* A hora de um dígito vira "09:00": abre o dia antes das 18:00 e anda pelas setas, em vez de ficar parada e no fim da coluna. */
export const SingleDigitHour: Story = {
  name: "Hora com um dígito",
  args: { posts: [carousel, morning] },
  play: async ({ args, canvas, canvasElement }) => {
    const day = canvasElement.querySelector(
      '[data-date="2026-12-17"]',
    ) as HTMLElement
    const slots = within(day).getAllByRole("button")
    await expect(slots.map((slot) => slot.textContent)).toEqual([
      "09:00 Stories Bom dia",
      "18:00 Carrossel Kit Natal",
    ])
    const slot = canvas.getByRole("button", {
      name: "Instagram, quinta, 17, 09:00, Stories Bom dia, proposto",
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "bom-dia" }),
      { date: "2026-12-17", time: "09:30" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "Instagram, quinta, 17, 09:30, Stories Bom dia, proposto",
        }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Numa resposta com `headingLevel={2}`, o plano vira h3 e o sumário de títulos não pula níveis. */
export const HeadingLevel: Story = {
  name: "Nível do título",
  args: { headingLevel: 3 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 3, name: /^Plano de / }),
    ).toBeVisible()
    await expect(canvas.queryByRole("heading", { level: 5 })).toBeNull()
  },
}
