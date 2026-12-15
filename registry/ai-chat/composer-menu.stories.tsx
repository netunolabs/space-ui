import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"

const LABEL = "Mensagem para Mídia paga"
const PLACEHOLDER = "Peça algo à Mídia paga. Use @ para citar campanhas e posts"

const models: ModelOption[] = [{ value: "opus-5.5", name: "Opus 5.5" }]

const meta = {
  title: "AI Chat/Composer/Menu +",
  component: ComposerMenu,
  tags: ["autodocs"],
  args: { onSelect: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(560px,calc(100vw-2rem))] pt-72 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Composer
      label={LABEL}
      placeholder={PLACEHOLDER}
      shortcut={null}
      start={
        <>
          <ComposerMenu {...args} />
          <ModelPicker models={models} />
        </>
      }
    />
  ),
} satisfies Meta<typeof ComposerMenu>

export default meta
type Story = StoryObj<typeof meta>

const plus = () => screen.getByRole("button", { name: "Adicionar ao pedido" })
const field = () =>
  screen.getByRole("textbox", { name: LABEL }) as HTMLTextAreaElement

/* Enter abre pelo teclado; Esc fecha e devolve o foco ao "+" (só uma escolha leva ao editor). */
export const Idle: Story = {
  name: "Parado",
  play: async () => {
    await expect(plus()).toHaveAttribute("data-slot", "composer-menu")
    await expect(plus()).toHaveAttribute("aria-haspopup", "menu")
    await expect(plus()).toHaveAttribute("aria-expanded", "false")
    plus().focus()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("menu")
    await waitFor(() =>
      expect(
        screen.getByRole("menuitem", { name: "Anexar arquivo" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(plus()).toHaveFocus())
    plus().blur()
  },
}

/* Citar põe @ no cursor; briefing e plano começam o pedido com o comando. */
export const Open: Story = {
  name: "Aberto",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.keyboard("Ver ")
    await userEvent.click(plus())
    const menu = await screen.findByRole("menu")
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(6)
    await expect(within(menu).getByRole("separator")).toBeInTheDocument()
    await userEvent.click(
      within(menu).getByRole("menuitem", {
        name: "Citar uma campanha ou post",
      }),
    )
    await expect(args.onSelect).toHaveBeenLastCalledWith("mention")
    await waitFor(() => expect(field()).toHaveFocus())
    await expect(field()).toHaveValue("Ver @")
    await userEvent.click(plus())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Começar um briefing" }),
    )
    await expect(field()).toHaveValue("/briefing Ver @")
    await userEvent.clear(field())
    await userEvent.click(plus())
    await screen.findByRole("menu")
  },
}

/* O @ no meio do rascunho ganha um espaço depois, com o cursor colado nele; ⌘Z desfaz como digitação. */
export const CiteMidDraft: Story = {
  name: "Citar no meio do rascunho",
  render: (args) => (
    <Composer
      label={LABEL}
      shortcut={null}
      defaultValue="/briefing Campanha de Ano Novo"
      start={<ComposerMenu {...args} />}
    />
  ),
  play: async () => {
    const choose = async (name: string) => {
      await userEvent.click(plus())
      await userEvent.click(await screen.findByRole("menuitem", { name }))
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    }
    await choose("Pedir um plano antes")
    await expect(field()).toHaveValue("/plano Campanha de Ano Novo")
    await expect(field().selectionStart).toBe(7)
    await choose("Citar uma campanha ou post")
    await expect(field()).toHaveValue("/plano @ Campanha de Ano Novo")
    await expect(field().selectionStart).toBe(8)
    field().setSelectionRange(10, 10)
    await choose("Citar uma campanha ou post")
    await expect(field()).toHaveValue("/plano @ C @ ampanha de Ano Novo")
    await waitFor(() => expect(field()).toHaveFocus())
    await expect(document.execCommand("undo")).toBe(true)
    await expect(field()).toHaveValue("/plano @ C ampanha de Ano Novo")
    await expect(document.execCommand("undo")).toBe(true)
    await expect(field()).toHaveValue("/plano @ Campanha de Ano Novo")
    field().blur()
  },
}

/* O item desligado continua ao alcance das setas, com o motivo na dica; escolher não faz nada. */
export const DisabledItem: Story = {
  name: "Item desabilitado",
  args: { disabledReasons: { media: "Limite de 10 anexos por mensagem" } },
  play: async ({ args }) => {
    await userEvent.click(plus())
    const media = await screen.findByRole("menuitem", { name: /Foto ou vídeo/ })
    await expect(media).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(media)
    await expect(args.onSelect).not.toHaveBeenCalled()
    await expect(screen.getByRole("menu")).toBeInTheDocument()
    await userEvent.hover(media)
    const tip = await screen.findByRole("tooltip", {
      name: "Limite de 10 anexos por mensagem",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* O item abre o seletor do sistema no mesmo clique; sem `onFiles` no menu, os arquivos vão para o do Composer. */
export const PickFiles: Story = {
  name: "Anexar pelo seletor",
  args: { onFiles: fn() },
  render: ({ onFiles, ...args }) => (
    <Composer
      label={LABEL}
      placeholder={PLACEHOLDER}
      shortcut={null}
      onFiles={onFiles}
      start={
        <>
          <ComposerMenu {...args} />
          <ModelPicker models={models} />
        </>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    const inputs =
      canvasElement.querySelectorAll<HTMLInputElement>('input[type="file"]')
    const input = inputs[1] as HTMLInputElement
    await expect(input).toHaveAttribute("accept", "image/*,video/*")
    const opened = spyOn(input, "click").mockImplementation(() => {})
    await userEvent.click(plus())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Foto ou vídeo" }),
    )
    await expect(opened).toHaveBeenCalledOnce()
    await expect(args.onSelect).toHaveBeenLastCalledWith("media")
    opened.mockRestore()
    const photo = new File(["x"], "vitrine.jpg", { type: "image/jpeg" })
    await userEvent.upload(input, photo)
    await expect(args.onFiles).toHaveBeenCalledWith([photo])
    await expect(input.value).toBe("")
  },
}

/* No celular o menu vira uma folha com título e alvos de 44px. */
export const MobileSheet: Story = {
  name: "Folha no celular",
  args: { presentation: "sheet", touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    await expect(plus().getBoundingClientRect().width).toBe(40)
    await userEvent.click(plus())
    const menu = await screen.findByRole("menu")
    await expect(menu).toHaveAttribute("data-presentation", "sheet")
    const item = within(menu).getByRole("menuitem", {
      name: "Pedir um plano antes",
    })
    await expect(item.offsetHeight).toBe(44)
    await waitFor(() =>
      expect(menu.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(item)
    await expect(args.onSelect).toHaveBeenLastCalledWith("plan")
    await expect(field()).toHaveValue("/plano ")
    await userEvent.click(plus())
    const sheet = await screen.findByRole("menu")
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}
