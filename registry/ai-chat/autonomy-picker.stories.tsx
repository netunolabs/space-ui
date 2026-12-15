import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { AutonomyPicker } from "./autonomy-picker"

const meta = {
  title: "AI Chat/Composer/Seletor de autonomia",
  component: AutonomyPicker,
  tags: ["autodocs"],
  args: {
    agentName: "a Mídia paga",
    dailyLimit: 500,
    presentation: "popover",
    onValueChange: fn(),
  },
  /* O seletor mora à direita do rodapé do composer; o espaço acima é do menu e do tooltip. */
  render: (args) => (
    <div className="flex w-85 justify-end px-2 pt-64 pb-3">
      <AutonomyPicker {...args} />
    </div>
  ),
} satisfies Meta<typeof AutonomyPicker>

export default meta
type Story = StoryObj<typeof meta>

const page = () => within(document.body)

/* O foco descansa no próprio diálogo: a captura sai sem anel, como no protótipo. */
const rest = (element: HTMLElement) => element.focus()

export const AsksApproval: Story = {
  name: "Pede aprovação (padrão)",
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await expect(trigger.getBoundingClientRect().height).toBe(24)
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu")
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByText("O que o agente pode fazer sozinho"),
      ).toBeVisible(),
    )
    const options = within(menu).getAllByRole("menuitemradio")
    await expect(options).toHaveLength(3)
    await expect(options[0]).toHaveAttribute("aria-checked", "true")
    await expect(options[0]).toHaveTextContent(
      "Pergunta antes de publicar, responder ou gastar",
    )
    await expect(options[2]).toHaveAttribute("aria-checked", "false")
  },
}

/* Escolher pelo teclado: a seta desce, Enter escolhe e o foco volta ao gatilho. */
export const RepliesAlone: Story = {
  name: "Responde comentários sozinho",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(within(menu).getAllByRole("menuitemradio")[0]).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await expect(args.onValueChange).toHaveBeenCalledWith("reply")
    const changed = canvas.getByRole("button", {
      name: "Autonomia: responde sozinho",
    })
    await waitFor(() => expect(changed).toHaveFocus())
    await expect(changed).toHaveTextContent("Responde sozinho")
    changed.blur()
  },
}

/* Passar a agir sozinho pede confirmação; confirmado, o gatilho fica âmbar com o alerta. */
export const ActsAlone: Story = {
  name: "Age sozinho (aviso)",
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Autonomia: pede aprovação" }),
    )
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Age sozinho/ }),
    )
    const dialog = await page().findByRole("alertdialog", {
      name: "Deixar a Mídia paga agir sem perguntar?",
    })
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Deixar agir sem perguntar" }),
    )
    await expect(args.onValueChange).toHaveBeenCalledWith("solo")
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: age sozinho",
    })
    await expect(trigger).toHaveClass("text-status-warning-text")
    await expect(
      trigger.querySelector(".tabler-icon-alert-triangle"),
    ).not.toBeNull()
    await expect(
      getComputedStyle(
        trigger.querySelector(".tabler-icon-chevron-down") as Element,
      ).color,
    ).toBe(getComputedStyle(trigger).color)
    await waitFor(() =>
      expect(page().queryByRole("alertdialog")).not.toBeInTheDocument(),
    )
    trigger.blur()
  },
}

/* Cancelar mantém o que estava; a confirmação fica aberta na captura. */
export const ConfirmActsAlone: Story = {
  name: "Confirmação antes de agir sozinho",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await userEvent.click(trigger)
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Age sozinho/ }),
    )
    let dialog = await page().findByRole("alertdialog", {
      name: "Deixar a Mídia paga agir sem perguntar?",
    })
    await expect(dialog).toHaveTextContent(
      "Vai publicar e ajustar o orçamento até R$ 500,00 por dia sem perguntar.",
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancelar" }),
    )
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(trigger)
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Age sozinho/ }),
    )
    dialog = await page().findByRole("alertdialog")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Cancelar" }),
      ).toHaveFocus(),
    )
    rest(dialog)
  },
}

export const Planning: Story = {
  name: "Travado pelo modo planejamento",
  args: { planning: true },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia travada: planejando",
    })
    await expect(trigger).toHaveAttribute("aria-disabled", "true")
    await expect(trigger).toHaveTextContent("Planejando")
    await userEvent.click(trigger)
    await expect(page().queryByRole("menu")).toBeNull()
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    await expect(trigger).toHaveFocus()
    const tip = await page().findByRole("tooltip", {
      name: "Saia do modo planejamento para mudar",
    })
    await waitFor(() => expect(tip).toBeVisible())
    trigger.blur()
    await userEvent.hover(trigger)
    await waitFor(() => expect(tip).toBeVisible())
  },
}

export const Disabled: Story = {
  name: "Desabilitado",
  args: { disabledReason: "Só quem administra a marca muda isso" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await expect(trigger).toHaveAttribute("aria-disabled", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "Só quem administra a marca muda isso",
    )
    await userEvent.click(trigger)
    await expect(page().queryByRole("menu")).toBeNull()
    trigger.focus()
    const tip = await page().findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    trigger.blur()
    await userEvent.hover(trigger)
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* No celular o menu sobe do pé da tela; o quadro e a folha têm 360px, a largura do aparelho. */
export const MobileSheet: Story = {
  name: "Folha no celular",
  args: {
    presentation: "sheet",
    contentClassName:
      "data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-90",
  },
  render: (args) => (
    <div className="mx-auto flex h-dvh w-90 items-end justify-end bg-surface-recessed px-2 pb-3">
      <AutonomyPicker {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu).toHaveAttribute("data-presentation", "sheet")
    await expect(menu.offsetWidth).toBe(360)
    await expect(
      menu.querySelector('[data-slot="menu-grabber"]'),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(menu.getAnimations({ subtree: true })).toHaveLength(0),
    )
    const options = within(menu).getAllByRole("menuitemradio")
    await expect(options).toHaveLength(3)
    await expect(options[1].offsetHeight).toBeGreaterThanOrEqual(44)
    await userEvent.click(options[1])
    await expect(args.onValueChange).toHaveBeenCalledWith("reply")
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "Autonomia: responde sozinho" }),
    )
    const sheet = await page().findByRole("menu")
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    rest(sheet)
  },
}
