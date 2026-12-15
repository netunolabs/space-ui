import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhoto } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AutonomyPicker } from "./autonomy-picker"
import {
  CreditsMeter,
  type CreditsMeterProps,
  type CreditUsage,
} from "./credits-meter"
import { hoverValue } from "./fixtures/css-rules"

const usage = (images: number, videos: number): CreditUsage[] => [
  { id: "images", label: "Imagens", unit: "imagem", used: images, total: 100 },
  { id: "videos", label: "Vídeos", unit: "vídeo", used: videos, total: 5 },
]

const meta = {
  title: "AI Chat/Composer/Medidor de créditos",
  component: CreditsMeter,
  tags: ["autodocs"],
  args: {
    usage: usage(72, 2),
    renewsOn: "2027-01-01",
    planHref: "#plano",
    onUpgrade: fn(),
    onRequestUpgrade: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <div className="flex w-85 items-center justify-end gap-1 px-2 pt-72 pb-3">
      <AutonomyPicker />
      <CreditsMeter {...args} />
    </div>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof CreditsMeter>

export default meta
type Story = StoryObj<typeof meta>

/* O foco descansa no próprio popover: a captura sai sem anel, como no protótipo. */
const rest = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body)
    .getByRole("dialog", { name: "Créditos do plano" })
    .focus()

async function openMeter(canvasElement: HTMLElement, name: string) {
  const trigger = within(canvasElement).getByRole("button", { name })
  await userEvent.click(trigger)
  const page = within(canvasElement.ownerDocument.body)
  const dialog = await page.findByRole("dialog", { name: "Créditos do plano" })
  await waitFor(() => expect(dialog).toBeVisible())
  return { trigger, dialog: within(dialog) }
}

export const Hidden: Story = {
  name: "Escondido (abaixo de 70%)",
  args: { usage: usage(40, 1) },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("button", { name: /Créditos/ }),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=credits-meter]"),
    ).toBeNull()
  },
}

export const Warning: Story = {
  name: "Aviso (70% a 95%)",
  play: async ({ canvasElement, args, step }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: 72% usados",
    )
    await step("o anel é âmbar e tem 24px", async () => {
      await expect(trigger).toHaveAttribute("data-tone", "warning")
      await expect(hoverValue(trigger, "color")).toMatch(/status-warning/)
      await expect(trigger.getBoundingClientRect().width).toBe(24)
    })
    await step("o popover detalha cada cota", async () => {
      const [images, videos] = dialog.getAllByRole("meter")
      await expect(images).toHaveAttribute("aria-valuetext", "72 de 100")
      await expect(videos).toHaveAccessibleName("Vídeos")
      await expect(dialog.getByText("Renova em 1º de janeiro.")).toBeVisible()
      await expect(
        dialog.getByRole("link", { name: "Ver plano" }),
      ).toHaveAttribute("href", "#plano")
      await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    })
    await step("Esc fecha e devolve o foco", async () => {
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(trigger).toHaveFocus())
      await expect(trigger).toHaveAttribute("aria-expanded", "false")
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(trigger).toHaveAttribute("aria-expanded", "true"),
      )
    })
    rest(canvasElement)
  },
}

export const Exhausted: Story = {
  name: "Esgotado",
  args: {
    usage: usage(100, 4),
    exhaustedNote: "As imagens acabaram.",
    blockedAction: { label: "Gerar 4 imagens", credits: 4, icon: IconPhoto },
  },
  play: async ({ canvasElement, args }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: esgotados",
    )
    await expect(trigger).toHaveAttribute("data-tone", "danger")
    await expect(hoverValue(trigger, "color")).toMatch(/status-danger/)
    await expect(
      dialog.getByText("As imagens acabaram. Renova em 1º de janeiro."),
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Gerar 4 imagens · 4 créditos" }),
    ).toBeDisabled()
    const upgrade = dialog.getByRole("button", { name: "Aumentar o plano" })
    await expect(upgrade).toHaveFocus()
    await userEvent.click(upgrade)
    await expect(args.onUpgrade).toHaveBeenCalledOnce()
    await expect(dialog.queryByRole("link")).toBeNull()
    rest(canvasElement)
  },
}

export const NoBillingRights: Story = {
  name: "Pessoa sem permissão de cobrança",
  args: { usage: usage(97, 2), canManageBilling: false },
  play: async ({ canvasElement, args }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: 97% usados",
    )
    await expect(trigger).toHaveAttribute("data-tone", "danger")
    await expect(
      dialog.getByText(
        "Quase no fim. Só quem administra a conta pode aumentar o plano. Renova em 1º de janeiro.",
      ),
    ).toBeVisible()
    await expect(
      dialog.queryByRole("button", { name: "Aumentar o plano" }),
    ).toBeNull()
    await userEvent.click(
      dialog.getByRole("button", { name: "Pedir ao administrador" }),
    )
    await expect(args.onRequestUpgrade).toHaveBeenCalledOnce()
    rest(canvasElement)
  },
}

/* Esgotado sem permissão: a frase própria do esgotado vale aqui também, antes do aviso do administrador. */
export const ExhaustedNoBillingRights: Story = {
  name: "Esgotado, sem permissão de cobrança",
  args: {
    usage: usage(100, 4),
    exhaustedNote: "As imagens acabaram.",
    canManageBilling: false,
  },
  play: async ({ canvasElement }) => {
    const { dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: esgotados",
    )
    await expect(
      dialog.getByText(
        "As imagens acabaram. Só quem administra a conta pode aumentar o plano. Renova em 1º de janeiro.",
      ),
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Pedir ao administrador" }),
    ).toBeVisible()
    rest(canvasElement)
  },
}

/* Uma frase vazia do app (tradução que faltou) cai na genérica, em vez de a nota começar no "Renova". */
export const EmptyExhaustedNote: Story = {
  name: "Esgotado, com a frase própria vazia",
  args: { usage: usage(100, 4), exhaustedNote: "" },
  play: async ({ canvasElement }) => {
    const { dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: esgotados",
    )
    await expect(
      dialog.getByText(
        "Os créditos de imagem acabaram. Renova em 1º de janeiro.",
      ),
    ).toBeVisible()
    rest(canvasElement)
  },
}

type UpgradeFlowProps = CreditsMeterProps & {
  toComposer?: boolean
  richField?: boolean
}

/* O `onUpgrade` aumenta o plano na hora: o uso cai abaixo do limite e o medidor some com o foco dentro. */
function UpgradeFlow({ toComposer, richField, ...props }: UpgradeFlowProps) {
  const [used, setUsed] = React.useState(40)
  const [total, setTotal] = React.useState(40)
  const composer = React.useRef<HTMLTextAreaElement>(null)
  return (
    <div className="grid w-85 gap-2 px-2 pt-72 pb-3">
      <textarea
        ref={composer}
        aria-label="Mensagem"
        className="h-10 rounded-md border px-2 text-sm"
      />
      <div className="flex items-center justify-end gap-1">
        {richField ? (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: imita o editor rico, que é um contenteditable e não um textarea. */}
            {/* biome-ignore lint/a11y/useFocusableInteractive: o contenteditable já recebe o foco. */}
            <div
              contentEditable
              role="textbox"
              aria-label="Legenda"
              className="h-7 min-w-24 rounded-md border px-2 text-sm"
            />
            <Button variant="ghost" size="compact" tabIndex={-1}>
              Limpar
            </Button>
          </>
        ) : (
          <Button variant="outline" size="compact">
            Gerar 4 imagens
          </Button>
        )}
        <span className="me-auto text-xs tabular-nums">
          {used} de {total}
        </span>
        <CreditsMeter
          {...props}
          usage={[
            { id: "images", label: "Imagens", unit: "imagem", used, total },
          ]}
          finalFocus={toComposer ? composer : undefined}
          onUpgrade={() => {
            props.onUpgrade?.()
            setTotal((current) => current + 100)
          }}
        />
      </div>
      <Button
        variant="outline"
        size="compact"
        onClick={() => setUsed((current) => current + 70)}
      >
        Gastar 70 imagens
      </Button>
    </div>
  )
}

async function upgradeFromRing(canvasElement: HTMLElement) {
  const { dialog } = await openMeter(
    canvasElement,
    "Créditos de imagem: esgotados",
  )
  const upgrade = dialog.getByRole("button", { name: "Aumentar o plano" })
  await expect(upgrade).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  const canvas = within(canvasElement)
  await waitFor(() =>
    expect(canvas.queryByRole("button", { name: /Créditos/ })).toBeNull(),
  )
  await expect(canvas.getByText("40 de 140")).toBeVisible()
}

/* Sem `finalFocus`, o foco vai ao controle anterior ao anel; o `false` sai uma vez e o popover não volta aberto. */
export const HidesWithFocusInside: Story = {
  name: "Some com o foco dentro",
  render: (args) => <UpgradeFlow {...args} />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    await step("o foco vai ao controle anterior", async () => {
      await upgradeFromRing(canvasElement)
      await expect(args.onUpgrade).toHaveBeenCalledOnce()
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Gerar 4 imagens" }),
        ).toHaveFocus(),
      )
      await expect(args.onOpenChange).toHaveBeenCalledTimes(2)
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    })
    await step(
      "de volta acima do limite, o popover segue fechado",
      async () => {
        await userEvent.click(
          canvas.getByRole("button", { name: "Gastar 70 imagens" }),
        )
        const ring = await canvas.findByRole("button", {
          name: "Créditos de imagem: 79% usados",
        })
        await expect(ring).toHaveAttribute("aria-expanded", "false")
        await expect(
          within(canvasElement.ownerDocument.body).queryByRole("dialog"),
        ).toBeNull()
      },
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Com `finalFocus`, o foco vai aonde a app pediu, aqui o campo da mensagem. */
export const HidesWithFinalFocus: Story = {
  name: "Some com o foco dentro, com finalFocus",
  render: (args) => <UpgradeFlow {...args} toComposer />,
  play: async ({ canvasElement }) => {
    await upgradeFromRing(canvasElement)
    await waitFor(() =>
      expect(within(canvasElement).getByLabelText("Mensagem")).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Com um campo rico antes do anel, como os editores `contenteditable`, o foco vai a ele e pula o botão fora do Tab. */
export const HidesAfterRichField: Story = {
  name: "Some com o foco dentro, depois de um campo rico",
  render: (args) => <UpgradeFlow {...args} richField />,
  play: async ({ canvasElement }) => {
    await upgradeFromRing(canvasElement)
    await waitFor(() =>
      expect(
        within(canvasElement).getByRole("textbox", { name: "Legenda" }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Some aberto com o foco fora: o foco fica onde está, e o popover também não volta aberto. */
export const HidesOpenWithFocusOutside: Story = {
  name: "Some aberto, com o foco fora",
  render: (args) => <UpgradeFlow {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const { dialog } = await openMeter(
      canvasElement,
      "Créditos de imagem: esgotados",
    )
    const upgrade = dialog.getByRole("button", { name: "Aumentar o plano" })
    /* O `click()` nativo não leva o foco ao botão, como o clique no Safari: assim o foco está fora quando o medidor some. */
    upgrade.blur()
    upgrade.click()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: /Créditos/ })).toBeNull(),
    )
    await expect(document.activeElement).toBe(document.body)
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    canvas.getByRole("button", { name: "Gastar 70 imagens" }).click()
    const ring = await canvas.findByRole("button", {
      name: "Créditos de imagem: 79% usados",
    })
    await expect(ring).toHaveAttribute("aria-expanded", "false")
    await expect(
      within(canvasElement.ownerDocument.body).queryByRole("dialog"),
    ).toBeNull()
  },
}
