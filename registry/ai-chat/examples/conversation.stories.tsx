import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { ConversationScene } from "../fixtures/conversation-scene"

const meta = {
  title: "AI Chat/Exemplo",
  component: ConversationScene,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 1000, height: 720, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConversationScene>

export default meta
type Story = StoryObj<typeof meta>

type Canvas = ReturnType<typeof within>

const label = "Mensagem para o Community manager"
const jumpName = /^Ir para a mensagem mais recente/
const bannerName = /^Aprovação necessária/

const gapOf = (log: HTMLElement) =>
  log.scrollHeight - log.scrollTop - log.clientHeight

/* A conversa abre como pela sidebar: o ponto âmbar pousa no fim, com o pedido aberto e o foco no composer. */
async function landed(canvas: Canvas) {
  const log = canvas.getByRole("log", {
    name: "Conversa com Community manager",
  })
  const composer = canvas.getByRole("textbox", { name: label })
  await waitFor(() => expect(composer).toHaveFocus())
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  const toggle = canvas.getByRole("button", { name: bannerName })
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  return { log, composer }
}

async function sendsMessage(canvas: Canvas, text: string) {
  const { log, composer } = await landed(canvas)
  await userEvent.type(composer, `${text}{Enter}`)
  const sent = await within(log).findByText(text)
  const messages = within(log).getAllByRole("article")
  await expect(messages.at(-1)).toContainElement(sent)
  await expect(messages.at(-1)).toHaveAttribute("data-slot", "user-message")
  await expect(composer).toHaveValue("")
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  return log
}

async function jumpsToEnd(canvas: Canvas, log: HTMLElement) {
  log.scrollTop = 0
  const jump = await canvas.findByRole("button", { name: jumpName })
  await waitFor(() => expect(jump).toBeVisible())
  await userEvent.click(jump)
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  await waitFor(() => expect(jump).not.toBeVisible())
}

/* Tab anda entre os agentes e Enter abre a conversa de cada um, com o foco no composer dele. */
async function walksSidebar(canvas: Canvas) {
  const nav = canvas.getByRole("navigation", { name: "Agentes" })
  const link = (name: string) => within(nav).getByRole("link", { name })
  await expect(link("Community manager")).toHaveAttribute(
    "aria-current",
    "page",
  )
  link("Community manager").focus()
  await userEvent.tab()
  await expect(link("Mídia paga")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect(link("Mídia paga")).toHaveAttribute("aria-current", "page")
  await waitFor(() =>
    expect(
      canvas.getByRole("textbox", { name: "Mensagem para a Mídia paga" }),
    ).toHaveFocus(),
  )
  const empty = canvas.getByRole("heading", { name: "Mídia paga" })
  await waitFor(() => expect(empty).toBeVisible())
  await expect(canvas.queryByRole("log")).toBeNull()
  link("Mídia paga").focus()
  await userEvent.tab({ shift: true })
  await expect(link("Community manager")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect(link("Community manager")).toHaveAttribute(
    "aria-current",
    "page",
  )
}

const draft = "Prefiro a segunda opção, mas com o emoji de presente no fim."

/* Trocar de agente pela sidebar remonta a tela; a mensagem enviada continua lá na volta. */
export const Full: Story = {
  name: "Conversa completa",
  render: () => <ConversationScene />,
  play: async ({ canvas }) => {
    const log = await sendsMessage(canvas, draft)
    await jumpsToEnd(canvas, log)
    await walksSidebar(canvas)
    await landed(canvas)
    await expect(within(canvas.getByRole("log")).getByText(draft)).toBeVisible()
  },
}

/* Aprovar resolve a faixa: ela sai, a conversa ganha o registro e o recibo, o ponto âmbar some
   e o foco, que estava no botão que saiu, volta ao composer. */
async function approves(canvas: Canvas) {
  const log = canvas.getByRole("log")
  const approve = canvas.getByRole("button", { name: "Publicar 1 post" })
  await userEvent.click(approve)
  await waitFor(() =>
    expect(
      canvas.queryByRole("region", { name: "Aprovação necessária" }),
    ).toBeNull(),
  )
  await expect(
    within(log).getByText("Aprovado por você: publicar no Instagram"),
  ).toBeInTheDocument()
  await expect(within(log).getByText("Publicado no Instagram")).toBeVisible()
  await expect(canvas.queryByText("Aguardando você")).toBeNull()
  await expect(canvas.getByRole("textbox", { name: label })).toHaveFocus()
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
}

/* Até 767px a sidebar vira uma gaveta aberta pelo topo; Esc a fecha e devolve o foco ao botão. */
async function opensDrawer(canvas: Canvas) {
  await expect(canvas.queryByRole("navigation", { name: "Agentes" })).toBeNull()
  const toggle = canvas.getByRole("button", { name: "Agentes" })
  await userEvent.click(toggle)
  const nav = canvas.getByRole("navigation", { name: "Agentes" })
  const current = within(nav).getByRole("link", { name: "Community manager" })
  await waitFor(() => expect(current).toHaveFocus())
  await userEvent.keyboard("{Escape}")
  await expect(canvas.queryByRole("navigation", { name: "Agentes" })).toBeNull()
  await expect(toggle).toHaveFocus()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
}

export const Mobile: Story = {
  name: "Conversa no celular",
  parameters: { frame: { width: 375, height: 720 } },
  render: () => <ConversationScene mobile />,
  play: async ({ canvas, canvasElement }) => {
    const screen = canvasElement.querySelector('[data-slot="chat-screen"]')
    await waitFor(() => expect(screen).toHaveAttribute("data-mobile"))
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    await expect(getComputedStyle(list as HTMLElement).paddingLeft).toBe("12px")
    await landed(canvas)
    await opensDrawer(canvas)
    await approves(canvas)
  },
}
