import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBell,
  IconBellRinging,
  IconCopy,
  IconDots,
  IconPencil,
  IconRefresh,
  IconStar,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"

import { AnnouncerContext } from "./announcer"
import { CopyAction, IconAction, useCopy } from "./icon-action"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const meta = {
  title: "AI Chat/Base/Botão de ícone",
  component: IconAction,
  tags: ["autodocs"],
  args: { label: "Tentar de novo", icon: IconRefresh, onClick: fn() },
  argTypes: { size: { control: "select", options: ["xs", "sm"] } },
} satisfies Meta<typeof IconAction>

export default meta
type Story = StoryObj<typeof meta>

/* O tooltip dá o nome; com o foco do teclado ele abre também. 24px de altura, 12px/500. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).toHaveAttribute("data-slot", "icon-action")
    await expect(button.querySelector("svg")).toHaveAttribute(
      "stroke-width",
      "1.75",
    )
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    const tooltip = screen.getByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Tentar de novo")
    await expect(tooltip.offsetHeight).toBe(24)
    await expect(getComputedStyle(tooltip).fontWeight).toBe("500")
  },
}

/* xs (24px) na barra de ações da mensagem, sm (28px) nas barras e cabeçalhos. */
export const Sizes: Story = {
  name: "Tamanhos",
  render: () => (
    <div className="flex items-center gap-3">
      <IconAction size="xs" label="Editar" icon={IconPencil} />
      <IconAction size="sm" label="Editar" icon={IconPencil} />
    </div>
  ),
  play: async ({ canvas }) => {
    const [xs, sm] = canvas.getAllByRole("button", { name: "Editar" })
    await expect(xs.getBoundingClientRect().height).toBe(24)
    await expect(sm.getBoundingClientRect().height).toBe(28)
  },
}

/* Com `pressed`, alterna: o nome fica o mesmo e o `aria-pressed` diz o estado. */
export const Toggle: Story = {
  name: "Alternar",
  render: function Render() {
    const [notify, setNotify] = React.useState(false)
    return (
      <IconAction
        label="Avisar quando terminar"
        icon={notify ? IconBellRinging : IconBell}
        pressed={notify}
        onPressedChange={setNotify}
      />
    )
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Avisar quando terminar",
    })
    await expect(button).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-pressed", "false")
  },
}

/* O atalho aparece no tooltip numa Kbd, e o botão ganha `aria-keyshortcuts`. */
export const WithShortcut: Story = {
  name: "Com atalho",
  args: { label: "Mais ações", icon: IconDots, shortcut: "mod+." },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Mais ações" })
    await expect(button.getAttribute("aria-keyshortcuts")).toMatch(
      /^(Meta|Control)\+\.$/,
    )
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    const key = tooltip.querySelector("kbd")
    await expect(key).toHaveTextContent(/(⌘|Ctrl\+)\./)
    await expect(key).toHaveAttribute("data-variant", "inverse")
    await expect(key).toHaveAttribute("aria-hidden", "true")
  },
}

/* `tooltip` é o texto curto e `label` o nome inteiro; `align="end"` encosta a dica na borda do fim, como na ponta da barra. */
export const ShortTooltip: Story = {
  name: "Dica curta e alinhada",
  render: () => (
    <div className="flex w-64 justify-end">
      <IconAction
        size="xs"
        label="Mais ações da mensagem"
        tooltip="Mais"
        align="end"
        side="bottom"
        icon={IconDots}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Mais ações da mensagem",
    })
    await expect(button).not.toHaveAccessibleDescription()
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent(/^Mais$/)
    await expect(tooltip).toHaveAttribute("data-align", "end")
    await expect(tooltip).toHaveAttribute("data-side", "bottom")
    await expect(tooltip.getBoundingClientRect().right).toBeCloseTo(
      button.getBoundingClientRect().right,
      0,
    )
    await expect(button).toHaveAccessibleName("Mais ações da mensagem")
    await userEvent.unhover(button)
  },
}

/* Com `tooltip`, o CopyAction mostra o texto curto parado e o nome do estado depois de copiar. */
export const CopyShortTooltip: Story = {
  name: "Copiar com dica curta",
  render: () => (
    <CopyAction
      text="#KitNatalLumi #PresenteDeNatal"
      label="Copiar as hashtags do post"
      tooltip="Copiar"
    />
  ),
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", {
      name: "Copiar as hashtags do post",
    })
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toHaveTextContent(/^Copiar$/))
    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAccessibleName("Copiado"))
    await expect(tooltip).toHaveTextContent(/^Copiado$/)
    await waitFor(
      () => expect(button).toHaveAccessibleName("Copiar as hashtags do post"),
      { timeout: 3000 },
    )
    write.mockRestore()
    await userEvent.unhover(button)
    button.blur()
  },
}

/* Copia, troca o ícone pelo check por 2 s e anuncia "Legenda copiada". */
export const Copy: Story = {
  name: "Copiar",
  render: () => (
    <CopyAction
      text="Presenteie quem você ama com o Kit Natal Lumi. #KitNatalLumi"
      label="Copiar legenda"
      announcement="Legenda copiada"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copiar legenda" })
    await userEvent.click(button)
    await expect(write).toHaveBeenCalledWith(
      "Presenteie quem você ama com o Kit Natal Lumi. #KitNatalLumi",
    )
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Legenda copiada"))
    await expect(live).toHaveAttribute("role", "status")
    await expect(live).toHaveAttribute("aria-live", "polite")
    await expect(button).toHaveAttribute("data-copy-state", "copied")
    await expect(button).toHaveAccessibleName("Copiado")
    await waitFor(
      () => expect(button).toHaveAttribute("data-copy-state", "idle"),
      { timeout: 3000 },
    )
    await expect(button).toHaveAccessibleName("Copiar legenda")
    await waitFor(() => expect(live).toBeEmptyDOMElement())
    write.mockRestore()
  },
}

/* Se a área de transferência recusa, quem enxerga também vê: alerta e o nome trocado por 2 s. */
export const CopyFailed: Story = {
  name: "Copiar sem permissão",
  render: () => <CopyAction text="utm_campaign=kit_natal_2026" />,
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("negado"),
    )
    const button = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(button)
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Não deu para copiar"))
    await expect(button).toHaveAttribute("data-copy-state", "failed")
    await expect(button).toHaveAccessibleName("Não deu para copiar")
    await expect(button.querySelector("svg")).toHaveClass(
      "text-status-danger-text",
    )
    button.blur()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Não deu para copiar",
    )
    write.mockRestore()
  },
}

/* O `text` que lança, como a leitura de um nó que já saiu, também vira a falha visível e anunciada. */
export const CopyReadFailed: Story = {
  name: "Copiar quando a leitura do texto falha",
  render: () => (
    <CopyAction
      text={() => {
        throw new Error("O trecho saiu da tela")
      }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(button)
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Não deu para copiar"))
    await expect(button).toHaveAttribute("data-copy-state", "failed")
    await expect(write).not.toHaveBeenCalled()
    button.blur()
    write.mockRestore()
  },
}

/* O mesmo `useCopy` num botão de texto: o estado, o tempo e o anúncio são os do CopyAction. */
export const TextButton: Story = {
  name: "Copiar num botão de texto",
  render: function Render() {
    const { copy, state, announcer } = useCopy({
      text: "https://example.com/c/kit-natal#m-42",
      announcement: "Link da mensagem copiado",
    })
    return (
      <>
        <Button size="sm" variant="outline" onClick={copy}>
          {state === "copied" ? "Link copiado" : "Copiar link da mensagem"}
        </Button>
        {announcer}
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(
      canvas.getByRole("button", { name: "Copiar link da mensagem" }),
    )
    await expect(write).toHaveBeenCalledWith(
      "https://example.com/c/kit-natal#m-42",
    )
    await expect(
      await canvas.findByRole("button", { name: "Link copiado" }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Link da mensagem copiado")
    ;(document.activeElement as HTMLElement | null)?.blur()
    write.mockRestore()
  },
}

/* A barra de ações de uma resposta: xs, lado a lado, com a avaliação alternando. */
export const Toolbar: Story = {
  name: "Barra de ações",
  render: function Render() {
    const [rating, setRating] = React.useState<"up" | "down" | null>(null)
    return (
      <div className="flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text="Separei as 3 legendas."
          label="Copiar resposta"
        />
        <IconAction size="xs" label="Tentar de novo" icon={IconRefresh} />
        <IconAction
          size="xs"
          label="Boa resposta"
          icon={IconThumbUp}
          pressed={rating === "up"}
          onPressedChange={(on) => setRating(on ? "up" : null)}
        />
        <IconAction
          size="xs"
          label="Resposta ruim"
          icon={IconThumbDown}
          pressed={rating === "down"}
          onPressedChange={(on) => setRating(on ? "down" : null)}
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const up = canvas.getByRole("button", { name: "Boa resposta" })
    const down = canvas.getByRole("button", { name: "Resposta ruim" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(down)
    await expect(up).toHaveAttribute("aria-pressed", "false")
    await expect(down).toHaveAttribute("aria-pressed", "true")
  },
}

export const Disabled: Story = {
  name: "Desligado",
  args: { disabled: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).toBeDisabled()
  },
}

/* O hover espera 400 ms antes do tooltip. Um tooltip aberto há pouco faz o próximo abrir na hora, então a story espera esfriar. */
export const HoverDelay: Story = {
  name: "Atraso do tooltip",
  play: async ({ canvas }) => {
    await wait(500)
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    const start = performance.now()
    await userEvent.hover(button)
    await wait(250)
    await expect(screen.queryByRole("tooltip")).toBeNull()
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(performance.now() - start).toBeGreaterThanOrEqual(400)
    await userEvent.unhover(button)
  },
}

/* O traço padrão é 1,75; o `strokeWidth` troca para o glifo que pede outro. */
export const StrokeWidth: Story = {
  name: "Traço do ícone",
  render: () => (
    <div className="flex items-center gap-3">
      <IconAction label="Favoritar" icon={IconStar} strokeWidth={1.25} />
      <IconAction label="Copiar" icon={IconCopy} />
      <IconAction label="Mais ações" icon={IconDots} strokeWidth={2} />
    </div>
  ),
  play: async ({ canvas }) => {
    const stroke = (name: string) =>
      canvas
        .getByRole("button", { name })
        .querySelector("svg")
        ?.getAttribute("stroke-width")
    await expect(stroke("Favoritar")).toBe("1.25")
    await expect(stroke("Copiar")).toBe("1.75")
    await expect(stroke("Mais ações")).toBe("2")
  },
}

/* Com motivo, o botão fica no Tab com `aria-disabled`, o tooltip descreve o porquê e o clique não age. */
export const DisabledWithReason: Story = {
  name: "Desligado com motivo",
  args: { disabledReason: "Espere o agente terminar" },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).not.toBeDisabled()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(button).toHaveFocus()
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Espere o agente terminar")
    await expect(button).toHaveAccessibleName("Tentar de novo")
    await expect(button).toHaveAccessibleDescription("Espere o agente terminar")
    await userEvent.click(button)
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    button.blur()
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await expect(getComputedStyle(button).pointerEvents).toBe("auto")
    await expect(button).not.toHaveClass("hover:bg-accent")
    await userEvent.hover(button)
    await waitFor(() => expect(screen.getByRole("tooltip")).toBeVisible())
    await userEvent.unhover(button)
  },
}

/* `pressedStyle="icon"` não pinta o fundo: só o ícone vai para a cor do texto, como o sino de "Me avise". */
export const PressedStyle: Story = {
  name: "Alternar só o ícone",
  render: function Render() {
    const [starred, setStarred] = React.useState(true)
    const [notify, setNotify] = React.useState(true)
    return (
      <div className="flex items-center gap-3">
        <IconAction
          label="Favoritar conversa"
          icon={IconStar}
          pressed={starred}
          onPressedChange={setStarred}
        />
        <IconAction
          label="Me avise quando terminar"
          icon={notify ? IconBellRinging : IconBell}
          pressed={notify}
          onPressedChange={setNotify}
          pressedStyle="icon"
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const filled = canvas.getByRole("button", { name: "Favoritar conversa" })
    const bell = canvas.getByRole("button", {
      name: "Me avise quando terminar",
    })
    const transparent = "rgba(0, 0, 0, 0)"
    await expect(getComputedStyle(filled).backgroundColor).not.toBe(transparent)
    await expect(getComputedStyle(bell).backgroundColor).toBe(transparent)
    await expect(getComputedStyle(bell).color).toBe(
      getComputedStyle(filled).color,
    )
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "true")
    await userEvent.unhover(bell)
    bell.blur()
  },
}

/* Como gatilho de um Menu, o botão continua `icon-action`: o data-slot da parte que o renderiza não vence o dele. */
export const AsMenuTrigger: Story = {
  name: "Abre um menu",
  render: () => (
    <Menu>
      <MenuTrigger render={<IconAction label="Mais ações" icon={IconDots} />} />
      <MenuContent>
        <MenuItem value="renomear">Renomear conversa</MenuItem>
        <MenuItem value="arquivar">Arquivar</MenuItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Mais ações" })
    await expect(button).toHaveAttribute("data-slot", "icon-action")
    await userEvent.click(button)
    const menu = await screen.findByRole("menu")
    await waitFor(() => expect(menu).toBeVisible())
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
    await expect(button).toHaveAttribute("data-slot", "icon-action")
  },
}

/* Dentro do AnnouncerContext, o useCopy fala pela região do app e não monta a sua. */
export const CopyWithAppAnnouncer: Story = {
  name: "Copiar com o anúncio do app",
  render: function Render() {
    const [heard, setHeard] = React.useState("")
    return (
      <AnnouncerContext.Provider value={setHeard}>
        <div className="flex items-center gap-3">
          <CopyAction text="#KitNatalLumi" label="Copiar hashtag" />
          <output
            aria-label="Último anúncio do app"
            className="text-sm text-muted-foreground"
          >
            {heard}
          </output>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toBeNull()
    const button = canvas.getByRole("button", { name: "Copiar hashtag" })
    await userEvent.click(button)
    await waitFor(() =>
      expect(
        canvas.getByRole("status", { name: "Último anúncio do app" }),
      ).toHaveTextContent("Copiado"),
    )
    await expect(button).toHaveAttribute("data-copy-state", "copied")
    write.mockRestore()
    button.blur()
  },
}
