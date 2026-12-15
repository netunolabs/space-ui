import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandTiktok,
  IconMessageCircle,
  IconSearch,
  IconSun,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { type ContentIdea, ContentIdeas } from "./content-ideas"

const lastMinute: ContentIdea = {
  id: "ultima-hora",
  title: "Presentes de última hora",
  reason:
    "Buscas por “presente de última hora” sobem toda semana antes do Natal, e a Lumi entrega em 2 dias úteis.",
  evidence: [
    { icon: IconTrendingUp, label: "buscas +340% em 7 dias", source: 1 },
    { icon: IconUsers, label: "12 concorrentes postaram", source: 2 },
  ],
  fit: "high",
}

const secretSanta: ContentIdea = {
  id: "amigo-secreto",
  title: "Amigo secreto até R$ 100",
  reason:
    "O Kit Natal Mini custa R$ 89,90 e cabe no limite mais comum dos amigos secretos.",
  evidence: [
    { icon: IconSearch, label: "“amigo secreto até 100” +120%", source: 1 },
    { icon: IconMessageCircle, label: "38 perguntas no direct", source: 2 },
  ],
  fit: "high",
  saved: true,
}

const skincare: ContentIdea = {
  id: "skincare-calor",
  title: "Ritual de skincare para o calor",
  reason:
    "Dezembro com 34 °C em São Paulo: a rotina leve vira assunto e o hidratante sem óleo aparece.",
  evidence: [
    { icon: IconSun, label: "onda de calor até dom, 20", source: 1 },
    { icon: IconTrendingUp, label: "“skincare verão” +85%", source: 2 },
  ],
  fit: "medium",
  post: {
    title: "Reels Ritual da noite",
    scheduledAt: "2026-12-14T18:00:00-03:00",
  },
}

const grwm: ContentIdea = {
  id: "grwm-reveillon",
  title: "Get ready with me de Réveillon",
  reason:
    "Vídeos de preparação para a virada crescem no TikTok, mas o pico já passou.",
  evidence: [
    { icon: IconBrandTiktok, label: "4,1 mi de views na tag", source: 1 },
  ],
  fit: "medium",
  cooling: "Em queda desde ontem: buscas caíram 28%",
}

const packaging: ContentIdea = {
  id: "embalagem",
  title: "Embalagem de presente sustentável",
  fit: "low",
  discarded: true,
}

const meta = {
  title: "AI Chat/Mídia/Pautas sugeridas",
  component: ContentIdeas,
  tags: ["autodocs"],
  args: {
    ideas: [lastMinute],
    onCreatePost: fn(),
    onSavedChange: fn(),
    onDiscardedChange: fn(),
    onOpenPost: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContentIdeas>

export default meta
type Story = StoryObj<typeof meta>

/* Uma lista numerada; cada ação diz a pauta no nome, e salvar alterna com aria-pressed. */
export const New: Story = {
  name: "Nova",
  play: async ({ args, canvas }) => {
    const list = canvas.getByRole("list")
    await expect(list.tagName).toBe("OL")
    await expect(
      canvas.getByRole("button", {
        name: "Criar post sobre Presentes de última hora",
      }),
    ).toBeEnabled()
    const save = canvas.getByRole("button", {
      name: "Salvar pauta Presentes de última hora",
    })
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(save)
    await expect(save).toHaveAttribute("aria-pressed", "true")
    await expect(save).toHaveTextContent("Salva")
    await expect(save).toHaveAccessibleName(
      "Salvar pauta Presentes de última hora",
    )
    await expect(args.onSavedChange).toHaveBeenLastCalledWith(lastMinute, true)
    await userEvent.click(save)
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await expect(save).toHaveTextContent("Salvar pauta")
    await expect(args.onSavedChange).toHaveBeenLastCalledWith(lastMinute, false)
    await expect(canvas.getByText("Aderência alta")).toBeVisible()
    const searches = canvas.getByText("buscas +340% em 7 dias")
    const marker = searches.querySelector("sup")
    await expect(marker).toHaveTextContent("fonte 1")
    await expect(marker?.lastChild?.textContent).toBe("1")
    await expect(
      searches.querySelector(".tabler-icon-trending-up"),
    ).not.toBeNull()
  },
}

/* Com saved na pauta, quem manda é o app: o clique só pede a troca. */
export const Saved: Story = {
  name: "Salva",
  args: { ideas: [secretSanta], start: 2 },
  play: async ({ args, canvas, canvasElement }) => {
    const save = canvas.getByRole("button", {
      name: "Salvar pauta Amigo secreto até R$ 100",
    })
    await expect(save).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(save)
    await expect(args.onSavedChange).toHaveBeenCalledWith(secretSanta, false)
    await expect(save).toHaveAttribute("aria-pressed", "true")
    save.blur()
    await expect(canvasElement.querySelector("ol")).toHaveAttribute(
      "start",
      "2",
    )
  },
}

/* Ligada ao post criado: o título do post abre a prévia, e as ações saem. */
export const Used: Story = {
  name: "Usada (ligada ao post criado)",
  args: { ideas: [skincare], start: 3 },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText(/agendado seg, 14 dez, 18:00/)).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reels Ritual da noite" }),
    )
    await expect(args.onOpenPost).toHaveBeenCalledWith(skincare)
    await expect(
      canvas.queryByRole("button", { name: /Criar post/ }),
    ).not.toBeInTheDocument()
  },
}

export const Cooling: Story = {
  name: "Esfriando",
  args: { ideas: [grwm], start: 4 },
  play: async ({ canvas }) => {
    const cooling = canvas.getByText("Em queda desde ontem: buscas caíram 28%")
    await expect(cooling).toBeVisible()
    await expect(
      cooling.querySelector(".tabler-icon-trending-down"),
    ).toHaveAttribute("aria-hidden", "true")
    await expect(canvas.getByText("Aderência média")).toBeVisible()
  },
}

/* Descartar deixa o título riscado com Desfazer, e o foco vai e volta entre os dois. */
export const Discarded: Story = {
  name: "Descartada",
  args: { ideas: [packaging], start: 5 },
  render: function Render(args) {
    const [ideas, setIdeas] = React.useState(args.ideas)
    return (
      <ContentIdeas
        {...args}
        ideas={ideas}
        onDiscardedChange={(idea, discarded) => {
          args.onDiscardedChange?.(idea, discarded)
          setIdeas((list) =>
            list.map((item) =>
              item.id === idea.id ? { ...item, discarded } : item,
            ),
          )
        }}
      />
    )
  },
  play: async ({ args, canvas }) => {
    const undoName = "Desfazer o descarte de Embalagem de presente sustentável"
    const undo = canvas.getByRole("button", { name: undoName })
    await expect(canvas.getByText("· descartada")).toBeVisible()
    await userEvent.click(undo)
    const discard = canvas.getByRole("button", {
      name: "Descartar pauta Embalagem de presente sustentável",
    })
    await waitFor(() => expect(discard).toHaveFocus())
    await expect(args.onDiscardedChange).toHaveBeenLastCalledWith(
      packaging,
      false,
    )
    await userEvent.click(discard)
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: undoName })).toHaveFocus(),
    )
    await expect(args.onDiscardedChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: packaging.id }),
      true,
    )
  },
}

/* Criar post pede o post ao agente com a pauta: o botão fica em "Pedido enviado". */
export const PostRequested: Story = {
  name: "Pedido de post enviado",
  play: async ({ args, canvas }) => {
    const create = canvas.getByRole("button", {
      name: "Criar post sobre Presentes de última hora",
    })
    await userEvent.click(create)
    await expect(args.onCreatePost).toHaveBeenCalledWith(lastMinute)
    await expect(create).toHaveAccessibleName(
      "Pedido enviado do post sobre Presentes de última hora",
    )
    await expect(create).toHaveAttribute("aria-disabled", "true")
    await expect(create).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCreatePost).toHaveBeenCalledOnce()
  },
}

/* O post pronto troca as ações pelo link: o foco que estava em Pedido enviado vai para o link. */
export const PostReady: Story = {
  name: "Post pronto depois do pedido",
  args: { ideas: [grwm] },
  render: function Render(args) {
    const [post, setPost] = React.useState<ContentIdea["post"]>()
    const request = (idea: ContentIdea) => {
      args.onCreatePost?.(idea)
      window.setTimeout(() => setPost({ title: "Reels GRWM da virada" }), 50)
    }
    return (
      <ContentIdeas
        {...args}
        ideas={args.ideas.map((idea) => ({ ...idea, post }))}
        onCreatePost={request}
      />
    )
  },
  play: async ({ canvas }) => {
    canvas
      .getByRole("button", {
        name: "Criar post sobre Get ready with me de Réveillon",
      })
      .focus()
    await userEvent.keyboard("{Enter}")
    const link = await canvas.findByRole("button", {
      name: "Reels GRWM da virada",
    })
    await waitFor(() => expect(link).toHaveFocus())
    link.blur()
  },
}

export const List: Story = {
  name: "Lista",
  args: { ideas: [lastMinute, secretSanta, skincare, grwm, packaging] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5)
  },
}
