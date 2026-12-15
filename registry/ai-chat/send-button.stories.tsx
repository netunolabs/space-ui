import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { SendButton } from "./send-button"

const meta = {
  title: "AI Chat/Composer/Botão enviar e parar",
  component: SendButton,
  tags: ["autodocs"],
  args: {
    onSend: fn(),
    onStop: fn(),
    onOption: fn(),
    stopHint: "Parar a Mídia paga",
  },
  decorators: [
    (Story) => (
      <div className="flex w-80 items-end justify-end rounded-xl bg-background px-2 pt-28 pb-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SendButton>

export default meta
type Story = StoryObj<typeof meta>

const sendButton = (name: string | RegExp = "Enviar") =>
  screen.getByRole("button", { name })

const tooltip = async (name: string | RegExp) => {
  const tip = await screen.findByRole("tooltip", { name })
  await waitFor(() => expect(tip).toBeVisible())
  return tip
}

/* Sem rascunho o botão fica a 50%, mas continua no Tab para a dica dizer o que falta. */
export const Empty: Story = {
  name: "Desabilitado (vazio)",
  args: { hasDraft: false },
  play: async ({ args }) => {
    await userEvent.tab()
    const button = sendButton()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await tooltip("Escreva uma mensagem")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
    await expect(
      screen.getByRole("button", {
        name: "Mais opções de envio",
        hidden: true,
      }),
    ).toHaveAttribute("inert")
  },
}

/* Com texto, o segmento das opções cresce à direita e o clique envia. */
export const Ready: Story = {
  name: "Pronto",
  args: { hasDraft: true },
  play: async ({ args }) => {
    const button = sendButton()
    await expect(button).not.toHaveAttribute("aria-disabled")
    await expect(button).toHaveAttribute("aria-keyshortcuts", "Enter")
    const options = screen.getByRole("button", { name: "Mais opções de envio" })
    await expect(options).toHaveAttribute("data-slot", "send-options")
    await waitFor(() => expect(options.getBoundingClientRect().width).toBe(20))
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
}

export const Hover: Story = {
  name: "Hover",
  args: { hasDraft: true },
  play: async () => {
    await userEvent.hover(sendButton())
    await tooltip("Enviar (Enter)")
  },
}

/* Enviando, o spinner gira e o botão avisa que está ocupado; outro clique não envia de novo. */
export const Sending: Story = {
  name: "Enviando (spinner)",
  args: { hasDraft: true, sending: true },
  play: async ({ args }) => {
    const button = sendButton("Enviando")
    await expect(button).toHaveAttribute("aria-busy", "true")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
  },
}

export const WaitingAttachments: Story = {
  name: "Esperando anexos (desabilitado com dica)",
  args: { hasDraft: true, uploading: true },
  play: async ({ args }) => {
    const button = sendButton("Enviar. Esperando os anexos")
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.hover(button)
    await tooltip("Enviando anexos…")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
  },
}

/* O agente trabalha e o rascunho está vazio: o botão elevado para o trabalho. */
export const Stop: Story = {
  name: "Parar (agente trabalhando, rascunho vazio)",
  args: { working: true, hasDraft: false },
  play: async ({ args }) => {
    const button = sendButton("Parar")
    await userEvent.click(button)
    await expect(args.onStop).toHaveBeenCalledOnce()
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await tooltip("Parar a Mídia paga")
  },
}

/* Com texto durante o trabalho, Enter põe na fila e ⌘↩ manda para o trabalho em curso. */
export const Queue: Story = {
  name: "Enfileirar ou mandar agora (agente trabalhando, com texto)",
  args: { working: true, hasDraft: true },
  play: async ({ args }) => {
    const button = sendButton("Enviar quando terminar")
    await expect(button.getAttribute("aria-keyshortcuts")).toMatch(
      /^Enter (Meta|Control)\+Enter$/,
    )
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await tooltip(/^Enviar quando terminar \(Enter\) · .+ para mandar agora$/)
  },
}

/* O chevron abre as opções acima, alinhadas à direita; as setas andam, Enter escolhe e o foco volta. */
export const MenuOpen: Story = {
  name: "Menu de envio aberto",
  args: { working: true, hasDraft: true },
  decorators: [
    (Story) => (
      <div className="pt-16">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    const options = screen.getByRole("button", { name: "Mais opções de envio" })
    options.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Mandar agora para o trabalho"),
      "Enviar depois…",
      "Salvar como rascunho",
    ])
    await waitFor(() => expect(items[0]).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(items[1]).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(args.onOption).toHaveBeenCalledWith("later"))
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(options).toHaveFocus())
    await userEvent.click(options)
    const reopened = await screen.findByRole("menu")
    await waitFor(() =>
      expect(reopened.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}

/* Sem trabalho em curso não há o que mandar agora: só agendar e guardar. */
export const MenuIdle: Story = {
  name: "Menu de envio sem trabalho em curso",
  args: { hasDraft: true },
  play: async ({ args }) => {
    const options = screen.getByRole("button", { name: "Mais opções de envio" })
    await waitFor(() => expect(options.getBoundingClientRect().width).toBe(20))
    await userEvent.click(options)
    const menu = await screen.findByRole("menu")
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(2)
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Salvar como rascunho" }),
    )
    await expect(args.onOption).toHaveBeenCalledWith("draft")
  },
}

/* No celular o botão tem 40px, o segmento das opções some e um toque curto envia. */
export const Touch: Story = {
  name: "No celular",
  args: { hasDraft: true, touch: true },
  play: async ({ args }) => {
    const button = sendButton()
    await expect(button.getBoundingClientRect().height).toBe(40)
    const options = screen.getByRole("button", {
      name: "Mais opções de envio",
      hidden: true,
    })
    await expect(options).toHaveAttribute("inert")
    await expect(options.getBoundingClientRect().width).toBe(0)
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
}

/* Segurar o enviar abre as opções numa folha; o toque que termina o gesto não envia. */
export const TouchHold: Story = {
  name: "Segurar no celular",
  args: { hasDraft: true, touch: true, working: true },
  play: async ({ args }) => {
    const button = sendButton("Enviar quando terminar")
    fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
    const sheet = await screen.findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    fireEvent.pointerUp(button)
    fireEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(
      within(sheet).getByRole("menuitem", { name: "Salvar como rascunho" }),
    )
    await expect(args.onOption).toHaveBeenCalledWith("draft")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(button).toHaveFocus())
    fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
    const again = await screen.findByRole("menu")
    fireEvent.pointerUp(button)
    await waitFor(() =>
      expect(again.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}

/* Um segurar que não termina em clique não engole o Enter seguinte nem o toque no parar depois de guardar. */
export const HoldWithoutClick: Story = {
  name: "Segurar sem o clique do fim",
  args: { touch: true, working: true },
  render: function Render(args) {
    const [hasDraft, setHasDraft] = React.useState(true)
    return (
      <SendButton
        {...args}
        hasDraft={hasDraft}
        onOption={(option) => {
          args.onOption?.(option)
          if (option === "draft") setHasDraft(false)
        }}
      />
    )
  },
  play: async ({ args }) => {
    const hold = async () => {
      const button = sendButton("Enviar quando terminar")
      fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
      const sheet = await screen.findByRole("menu")
      fireEvent.pointerUp(button)
      await waitFor(() =>
        expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
      )
      return sheet
    }
    await hold()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    sendButton("Enviar quando terminar").focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSend).toHaveBeenCalledOnce()
    const sheet = await hold()
    await userEvent.click(
      within(sheet).getByRole("menuitem", { name: "Salvar como rascunho" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    const stop = sendButton("Parar")
    fireEvent.pointerDown(stop, { clientX: 8, clientY: 8 })
    fireEvent.pointerUp(stop)
    fireEvent.click(stop)
    await expect(args.onStop).toHaveBeenCalledOnce()
    stop.blur()
  },
}

/* Dois dedos que tocam e soltam não deixam um segurar pendente: as opções não abrem depois do envio. */
export const TwoFingerTap: Story = {
  name: "Toque com dois dedos",
  args: { hasDraft: true, touch: true },
  play: async ({ args }) => {
    const button = sendButton()
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 8, clientY: 8 })
    fireEvent.pointerDown(button, { pointerId: 2, clientX: 12, clientY: 8 })
    fireEvent.pointerUp(button, { pointerId: 2 })
    fireEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
    await new Promise((resolve) => setTimeout(resolve, 700))
    await expect(screen.queryByRole("menu")).toBeNull()
  },
}

/* O clique no enviar não tira o cursor do editor: o mousedown não rouba o foco e dá para seguir digitando. */
export const KeepsEditorFocus: Story = {
  name: "Clique mantém o foco no editor",
  args: { hasDraft: true },
  render: (args) => (
    <div className="flex w-full flex-col gap-2">
      <textarea
        aria-label="Mensagem"
        defaultValue="Pausa o remarketing"
        className="h-16 resize-none rounded-md border border-input bg-transparent px-2 py-1 text-sm"
      />
      <div className="flex justify-end">
        <SendButton {...args} />
      </div>
    </div>
  ),
  play: async ({ args }) => {
    const editor = screen.getByRole("textbox", { name: "Mensagem" })
    await userEvent.click(editor)
    await userEvent.click(sendButton())
    await expect(args.onSend).toHaveBeenCalledOnce()
    await expect(editor).toHaveFocus()
    await userEvent.keyboard(" agora")
    await expect(editor).toHaveValue("Pausa o remarketing agora")
  },
}
