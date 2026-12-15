import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { AutonomyPicker } from "./autonomy-picker"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "./composer-footer"
import { CreditsMeter } from "./credits-meter"

const brands: ComposerBrand[] = [
  {
    id: "lumi",
    name: "Lumi Cosméticos",
    hue: "marte",
    accountsLabel: "3 contas",
  },
  {
    id: "bravo",
    name: "Bravo Café",
    hue: "saturno",
    accountsLabel: "2 contas",
  },
  {
    id: "flor",
    name: "Ateliê Flor de Sal",
    hue: "mare",
    initial: "F",
    accountsLabel: "Instagram",
  },
]

const accounts: ConnectedAccount[] = [
  {
    id: "ig",
    platform: "instagram",
    handle: "@lumicosmeticos",
    status: "connected",
  },
  {
    id: "meta",
    platform: "meta",
    handle: "Lumi Cosméticos",
    status: "connected",
  },
  {
    id: "tt",
    platform: "tiktok",
    handle: "@lumicosmeticos",
    status: "connected",
  },
]

const expired: ConnectedAccount[] = accounts.map((account) =>
  account.id === "tt"
    ? { ...account, status: "expired", since: "2026-12-08T09:00:00-03:00" }
    : account,
)

/* O composer é de outro lote: aqui, só a caixa para dar o lugar do rodapé. */
function ComposerPlaceholder({ compact }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "flex h-12 items-center rounded-xl bg-background px-4 text-sm text-faint-foreground shadow-composer ring-1 ring-border"
          : "h-29 rounded-xl bg-background px-4 pt-3 text-sm text-faint-foreground shadow-composer ring-1 ring-border"
      }
    >
      {compact
        ? "Pergunte algo à Mídia paga"
        : "Peça algo à Mídia paga. Use @ para citar campanhas e posts"}
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Rodapé do composer",
  component: ComposerFooter,
  tags: ["autodocs"],
  args: {
    brands,
    defaultBrandId: "lumi",
    accounts,
    agentName: "a Mídia paga",
    onBrandChange: fn(),
    onReconnect: fn(),
    onManageBrands: fn(),
    onOpenBrandGuide: fn(),
    onNewConversation: fn(),
    end: <AutonomyPicker />,
  },
  render: (args) => (
    <div className="w-190 px-4 pt-3 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
} satisfies Meta<typeof ComposerFooter>

export default meta
type Story = StoryObj<typeof meta>

const page = () => within(document.body)

/* O foco descansa no próprio popup: a captura sai sem anel, como no protótipo. */
const rest = (element: HTMLElement) => element.focus()
const footer = (root: HTMLElement) =>
  root.querySelector("[data-slot=composer-footer]") as HTMLElement

export const AllConnected: Story = {
  name: "Todas as contas conectadas",
  render: (args) => (
    <div className="w-190 px-4 pt-4 pb-4">
      <ComposerPlaceholder />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: "Marca: Lumi Cosméticos" }),
    ).toHaveTextContent("Lumi Cosméticos")
    for (const name of [
      "Instagram @lumicosmeticos, conectado",
      "Meta Ads Lumi Cosméticos, conectado",
      "TikTok @lumicosmeticos, conectado",
    ])
      await expect(canvas.getByRole("button", { name })).toBeVisible()
    await expect(
      footer(canvasElement).querySelectorAll("[data-slot=status-dot]"),
    ).toHaveLength(0)
    await expect(footer(canvasElement).getBoundingClientRect().height).toBe(30)
    await userEvent.click(canvas.getByRole("button", { name: "Guia da marca" }))
    await expect(args.onOpenBrandGuide).toHaveBeenCalledOnce()
    const instagram = canvas.getByRole("button", {
      name: "Instagram @lumicosmeticos, conectado",
    })
    await userEvent.click(instagram)
    const popover = await page().findByRole("dialog", {
      name: "Instagram @lumicosmeticos",
    })
    await expect(popover).toHaveTextContent("Conectado")
    await expect(
      within(popover).queryByRole("button", { name: "Reconectar" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(instagram).toHaveFocus())
    instagram.blur()
  },
}

/* O ponto âmbar marca a conta; o clique conta desde quando e reconecta. */
export const ExpiredAccount: Story = {
  name: "Conta expirada (ponto âmbar)",
  args: { accounts: expired },
  render: (args) => (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const tiktok = canvas.getByRole("button", {
      name: "TikTok @lumicosmeticos, acesso expirado",
    })
    const dot = tiktok.parentElement?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "warning")
    await userEvent.click(tiktok)
    const popover = await page().findByRole("dialog", {
      name: "TikTok @lumicosmeticos",
    })
    await expect(popover).toHaveTextContent("Acesso expirado em ter, 8 dez")
    await expect(popover).toHaveTextContent(
      "Sem ele, a Mídia paga não lê nem publica no TikTok.",
    )
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconectar" }),
    )
    await expect(args.onReconnect).toHaveBeenCalledWith(expired[2])
    rest(popover)
  },
}

export const NoBrand: Story = {
  name: "Sem marca escolhida",
  args: { defaultBrandId: null },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Escolher marca" })
    await expect(
      canvas.getByText("As contas aparecem depois da marca"),
    ).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /conectado/ })).toBeNull()
    await expect(
      canvas.queryByRole("button", { name: "Guia da marca" }),
    ).toBeNull()
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    const options = within(menu).getAllByRole("menuitemradio")
    for (const option of options)
      await expect(option).toHaveAttribute("aria-checked", "false")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

/* Escolher outra marca troca as contas; no fim, o menu fica aberto com a Lumi marcada. */
export const AgencyBrands: Story = {
  name: "Agência com várias marcas",
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole("button", { name: /^Marca: / })
    const choose = async (name: RegExp) => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(within(menu).getByRole("menuitemradio", { name }))
      await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    }
    await step("troca para a Bravo e volta para a Lumi", async () => {
      await choose(/Bravo Café/)
      await expect(args.onBrandChange).toHaveBeenLastCalledWith("bravo")
      await expect(trigger).toHaveAccessibleName("Marca: Bravo Café")
      await choose(/Lumi Cosméticos/)
      await expect(args.onBrandChange).toHaveBeenLastCalledWith("lumi")
    })
    await step("Gerenciar marcas", async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(
        within(menu).getByRole("menuitem", { name: "Gerenciar marcas" }),
      )
      await expect(args.onManageBrands).toHaveBeenCalledOnce()
      await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    })
    await step("o menu aberto para a captura", async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await waitFor(() =>
        expect(within(menu).getByText("Marcas da agência")).toBeVisible(),
      )
      await expect(
        within(menu).getByRole("menuitemradio", { name: /Lumi Cosméticos/ }),
      ).toHaveAttribute("aria-checked", "true")
      await expect(menu.offsetWidth).toBeGreaterThanOrEqual(256)
      rest(menu)
    })
  },
}

/* Com a conversa começada, a troca vira uma conversa nova; a marca desta não muda. */
export const SwitchMidConversation: Story = {
  name: "Trocar de marca no meio da conversa",
  args: { conversationStarted: true },
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole("button", {
      name: "Marca: Lumi Cosméticos",
    })
    const ask = async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(
        within(menu).getByRole("menuitemradio", { name: /Bravo Café/ }),
      )
      return page().findByRole("alertdialog", {
        name: "Trocar para Bravo Café?",
      })
    }
    await step("confirmar abre uma conversa nova", async () => {
      const dialog = await ask()
      await userEvent.click(
        within(dialog).getByRole("button", {
          name: "Começar uma conversa nova com esta marca",
        }),
      )
      await expect(args.onNewConversation).toHaveBeenCalledWith("bravo")
      await expect(dialog).not.toHaveTextContent("undefined")
      await expect(args.onBrandChange).not.toHaveBeenCalled()
      await waitFor(() => expect(page().queryByRole("alertdialog")).toBeNull())
      await expect(trigger).toHaveAccessibleName("Marca: Lumi Cosméticos")
    })
    await step("o diálogo aberto para a captura", async () => {
      const dialog = await ask()
      const [cancel, confirm] = within(dialog).getAllByRole("button")
      await expect(cancel).toHaveAccessibleName("Cancelar")
      await expect(confirm.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        cancel.getBoundingClientRect().top,
      )
      await expect(confirm.getBoundingClientRect().width).toBe(
        cancel.getBoundingClientRect().width,
      )
      await waitFor(() =>
        expect(dialog.getAnimations({ subtree: true })).toHaveLength(0),
      )
      rest(dialog)
    })
  },
}

/* Sem `onNewConversation` não há conversa nova para oferecer: a marca troca sem o diálogo. */
export const SwitchWithoutNewConversation: Story = {
  name: "Trocar de marca sem conversa nova no app",
  args: { conversationStarted: true, onNewConversation: undefined },
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Marca: Lumi Cosméticos",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await userEvent.click(
      within(menu).getByRole("menuitemradio", { name: /Bravo Café/ }),
    )
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await expect(page().queryByRole("alertdialog")).toBeNull()
    await expect(args.onBrandChange).toHaveBeenLastCalledWith("bravo")
    await expect(trigger).toHaveAccessibleName("Marca: Bravo Café")
    trigger.blur()
  },
}

function NewConversationApp() {
  const [brandId, setBrandId] = React.useState("lumi")
  const [started, setStarted] = React.useState(true)
  return (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter
        brands={brands}
        brandId={brandId}
        accounts={accounts}
        conversationStarted={started}
        onNewConversation={(id) => {
          setBrandId(id)
          setStarted(false)
        }}
      />
    </div>
  )
}

/* O app abre a conversa nova já com a outra marca: o diálogo fecha com os nomes da escolha. */
export const SwitchIntoNewConversation: Story = {
  name: "Trocar de marca e o app abrir a conversa nova",
  render: () => <NewConversationApp />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Marca: Lumi Cosméticos",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await userEvent.click(
      within(menu).getByRole("menuitemradio", { name: /Bravo Café/ }),
    )
    const dialog = await page().findByRole("alertdialog", {
      name: "Trocar para Bravo Café?",
    })
    await userEvent.click(
      within(dialog).getByRole("button", {
        name: "Começar uma conversa nova com esta marca",
      }),
    )
    await expect(trigger).toHaveAccessibleName("Marca: Bravo Café")
    await expect(dialog).toHaveTextContent(
      "Esta conversa continua com as contas de Lumi Cosméticos.",
    )
    await waitFor(() => expect(page().queryByRole("alertdialog")).toBeNull())
    trigger.blur()
  },
}

const tight = (root: HTMLElement) =>
  root.querySelector("[data-slot=composer-footer] > div") as HTMLElement

/* Quando os rótulos não cabem, saem e ficam os ícones com a seta; os nomes continuam no leitor de tela. */
export const Narrow: Story = {
  name: "Estreito (só ícones)",
  render: (args) => (
    <div className="w-90 px-1 py-3">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(tight(canvasElement)).toHaveAttribute("data-tight")
    const brand = canvas.getByRole("button", { name: "Marca: Lumi Cosméticos" })
    const collapsed = (element: HTMLElement) =>
      expect(element.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    await collapsed(within(brand).getByText("Lumi Cosméticos"))
    await expect(brand.querySelector(":scope > svg:last-child")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Guia da marca" }),
    ).toBeNull()
    const autonomy = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await collapsed(within(autonomy).getByText("Pede aprovação"))
    await expect(
      canvas.getByRole("button", { name: "TikTok @lumicosmeticos, conectado" }),
    ).toBeVisible()
  },
}

/* No celular cabem o nome curto e o rótulo da autonomia, sem as setas, como na tela do chat. */
export const Mobile: Story = {
  name: "No celular (360px)",
  args: {
    brands: brands.map((brand) =>
      brand.id === "lumi" ? { ...brand, shortName: "Lumi" } : brand,
    ),
    accounts: accounts.slice(0, 2),
  },
  render: (args) => (
    <div className="w-90 px-3 pt-3 pb-4">
      <ComposerPlaceholder />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(tight(canvasElement)).not.toHaveAttribute("data-tight")
    const brand = canvas.getByRole("button", { name: "Marca: Lumi Cosméticos" })
    await expect(within(brand).getByText("Lumi")).toBeVisible()
    await expect(within(brand).getByText("Lumi Cosméticos")).not.toBeVisible()
    const autonomy = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    await expect(within(autonomy).getByText("Pede aprovação")).toBeVisible()
    await expect(
      autonomy.querySelector(":scope > svg:last-child"),
    ).not.toBeVisible()
  },
}

/* Em folha, o menu de marcas sobe do pé da tela com o puxador no topo, como o menu + e o enviar. */
export const BrandSheet: Story = {
  name: "Marcas em folha no celular",
  args: { presentation: "sheet" },
  render: (args) => (
    <div className="w-90 px-3 pt-3 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Marca: Lumi Cosméticos" }),
    )
    const sheet = await page().findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    await expect(
      sheet.querySelector('[data-slot="menu-grabber"]'),
    ).toBeInTheDocument()
    await userEvent.click(
      within(sheet).getByRole("menuitemradio", { name: /^Bravo Café/ }),
    )
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
  },
}

/* A conexão quebrada leva o ponto vermelho; o popover diz desde quando e oferece reconectar. */
export const BrokenAccount: Story = {
  name: "Conexão com erro (ponto vermelho)",
  args: {
    accounts: accounts.map((account) =>
      account.id === "meta"
        ? { ...account, status: "broken", since: "2026-12-11T14:00:00-03:00" }
        : account,
    ),
  },
  render: (args) => (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const meta = canvas.getByRole("button", {
      name: "Meta Ads Lumi Cosméticos, conexão com erro",
    })
    const dot = meta.parentElement?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "danger")
    await userEvent.click(meta)
    const popover = await page().findByRole("dialog", {
      name: "Meta Ads Lumi Cosméticos",
    })
    await expect(popover).toHaveTextContent(
      "A conexão parou de funcionar em sex, 11 dez",
    )
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconectar" }),
    )
    await expect(args.onReconnect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "meta", status: "broken" }),
    )
    rest(popover)
  },
}

function ReconnectApp() {
  const [list, setList] = React.useState(expired)
  return (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter
        brands={brands}
        defaultBrandId="lumi"
        accounts={list}
        onReconnect={(account) =>
          setList((current) =>
            current.map((item) =>
              item.id === account.id ? { ...item, status: "connected" } : item,
            ),
          )
        }
      />
    </div>
  )
}

/* O Reconectar sai quando a conta volta: o foco fica no popover, que segue aberto com o "Conectado". */
export const ReconnectKeepsFocus: Story = {
  name: "Reconectar e o foco ficar no popover",
  render: () => <ReconnectApp />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: "TikTok @lumicosmeticos, acesso expirado",
      }),
    )
    const popover = await page().findByRole("dialog", {
      name: "TikTok @lumicosmeticos",
    })
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconectar" }),
    )
    await expect(popover).toHaveTextContent("Conectado")
    await waitFor(() => expect(popover).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    const tiktok = canvas.getByRole("button", {
      name: "TikTok @lumicosmeticos, conectado",
    })
    await waitFor(() => expect(tiktok).toHaveFocus())
    tiktok.blur()
  },
}

/* À direita, o medidor de créditos vem depois da autonomia e só aparece a partir de 70%. */
export const WithCredits: Story = {
  name: "Com o medidor de créditos",
  args: {
    end: (
      <>
        <AutonomyPicker />
        <CreditsMeter
          usage={[
            {
              id: "images",
              label: "Imagens",
              unit: "imagem",
              used: 72,
              total: 100,
            },
          ]}
        />
      </>
    ),
  },
  play: async ({ canvas }) => {
    const autonomy = canvas.getByRole("button", {
      name: "Autonomia: pede aprovação",
    })
    const meter = canvas.getByRole("button", {
      name: "Créditos de imagem: 72% usados",
    })
    await expect(
      autonomy.compareDocumentPosition(meter) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    await expect(meter.getBoundingClientRect().height).toBe(24)
  },
}

export const HiddenInCompact: Story = {
  name: "Escondido no composer compacto",
  args: { collapsed: true },
  render: (args) => (
    <div className="w-190 px-4 py-4">
      <ComposerPlaceholder compact />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = footer(canvasElement)
    await expect(root).toHaveAttribute("inert")
    await waitFor(() => expect(root.getBoundingClientRect().height).toBe(0))
    await expect(getComputedStyle(root).opacity).toBe("0")
  },
}
