import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowRight,
  IconDots,
  IconLoader2,
  IconPlus,
  IconRefresh,
  IconSend,
  IconTrash,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { Button, type ButtonProps } from "./button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

const meta = {
  title: "Componentes/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Publicar post" },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "secondary",
        "outline",
        "ghost",
        "quiet",
        "raised",
        "link",
        "destructive",
      ],
    },
    size: {
      control: "select",
      options: [
        "xs",
        "sm",
        "compact",
        "default",
        "lg",
        "icon-xs",
        "icon-sm",
        "icon",
        "icon-lg",
      ],
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Publicar post</Button>
      <Button variant="secondary">Salvar rascunho</Button>
      <Button variant="outline">Pré-visualizar</Button>
      <Button variant="ghost">Cancelar</Button>
      <Button variant="link">Ver campanha</Button>
      <Button variant="destructive">Excluir anúncio</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">xs</Button>
      <Button size="sm">sm</Button>
      <Button size="default">default</Button>
      <Button size="lg">lg</Button>
    </div>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <IconPlus /> Nova campanha
      </Button>
      <Button variant="outline">
        Próximo passo <IconArrowRight />
      </Button>
      <Button variant="destructive">
        <IconTrash /> Excluir
      </Button>
    </div>
  ),
}

export const IconOnly: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon-sm" variant="outline" aria-label="Adicionar">
        <IconPlus />
      </Button>
      <Button size="icon" aria-label="Adicionar">
        <IconPlus />
      </Button>
      <Button size="icon-lg" variant="secondary" aria-label="Adicionar">
        <IconPlus />
      </Button>
    </div>
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const AsLink: Story = {
  render: () => (
    <Button render={<a href="#campanhas" />} variant="outline">
      Abrir campanhas
    </Button>
  ),
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/* Novo com o ui-sdk: um onClick que devolve Promise deixa o botão pendente. */
export const Pending: Story = {
  render: () => (
    <Button onClick={() => wait(2000)} pendingAnnouncement="Publicando">
      <IconSend data-show="idle" />
      <IconLoader2 data-show="pending" className="animate-spin" />
      Publicar post
    </Button>
  ),
}

export const FocusableWhenDisabled: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <Button disabled focusableWhenDisabled aria-describedby="hint-publicar">
        Publicar post
      </Button>
      <p id="hint-publicar" className="text-sm text-muted-foreground">
        Adicione uma legenda para publicar.
      </p>
    </div>
  ),
}

const disabledVariants = [
  "secondary",
  "outline",
  "ghost",
  "quiet",
  "raised",
  "link",
  "destructive",
] as const

const onPublish = fn()

const variantHoverClasses = (button: HTMLElement) =>
  [...button.classList].filter((name) => name.startsWith("hover:"))

/* Desligado com `hoverableWhenDisabled`, o botão segue no Tab e recebe o ponteiro, sem o hover da variante: o Tooltip diz o motivo. */
export const HoverableWhenDisabled: Story = {
  name: "Desligado com motivo no tooltip",
  render: function Render() {
    const [caption, setCaption] = React.useState(false)
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="flex items-center gap-2">
          <Tooltip disabled={caption}>
            <TooltipTrigger
              render={
                <Button
                  disabled={!caption}
                  hoverableWhenDisabled
                  onClick={onPublish}
                />
              }
            >
              Publicar post
            </TooltipTrigger>
            <TooltipContent side="right">
              Adicione uma legenda para publicar
            </TooltipContent>
          </Tooltip>
          <Button variant="outline" onClick={() => setCaption(true)}>
            Adicionar legenda
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {disabledVariants.map((variant) => (
            <Button
              key={variant}
              variant={variant}
              disabled
              hoverableWhenDisabled
            >
              {variant}
            </Button>
          ))}
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    onPublish.mockClear()
    const publish = canvas.getByRole("button", { name: "Publicar post" })
    await expect(publish).not.toBeDisabled()
    await expect(publish).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(publish).pointerEvents).toBe("auto")
    await expect(variantHoverClasses(publish)).toEqual([])
    for (const variant of disabledVariants) {
      const button = canvas.getByRole("button", { name: variant })
      await expect(getComputedStyle(button).pointerEvents).toBe("auto")
      await expect(variantHoverClasses(button)).toEqual([])
    }
    await userEvent.hover(publish)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent(
      "Adicione uma legenda para publicar",
    )
    await userEvent.click(publish)
    await expect(onPublish).not.toHaveBeenCalled()
    await userEvent.unhover(publish)
    await userEvent.click(
      canvas.getByRole("button", { name: "Adicionar legenda" }),
    )
    await waitFor(() => expect(publish).not.toHaveAttribute("aria-disabled"))
    await expect(publish).toHaveClass("hover:bg-primary/90")
    await userEvent.click(publish)
    await expect(onPublish).toHaveBeenCalledTimes(1)
    publish.blur()
  },
}

/* O elevado dos pedidos do chat: sem borda, com o fundo e a sombra de controle (`--control`, `--control-shadow`). */
export const Raised: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="raised" size="sm">
        Ajustar valores
      </Button>
      <Button variant="raised" size="sm" disabled>
        Recusar
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const adjust = canvas.getByRole("button", { name: "Ajustar valores" })
    await expect(adjust).toHaveAttribute("data-variant", "raised")
    const probe = document.createElement("div")
    probe.className = "bg-control shadow-control"
    canvasElement.append(probe)
    try {
      const token = getComputedStyle(probe)
      const look = getComputedStyle(adjust)
      await expect(look.borderTopWidth).toBe("0px")
      await expect(look.boxShadow).not.toBe("none")
      await expect(look.boxShadow).toBe(token.boxShadow)
      await expect(look.backgroundColor).toBe(token.backgroundColor)
    } finally {
      probe.remove()
    }
  },
}

/* O data-slot do autor vence o `button` do ui-sdk, com `render` e como gatilho; no `render`, objeto ou função, o do elemento vence o do Button. */
export const AuthorSlot: Story = {
  name: "data-slot do autor",
  render: function Render() {
    const [sent, setSent] = React.useState(false)
    return (
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
      >
        <Button type="submit" data-slot="composer-send">
          {sent ? "Enviado" : "Enviar"}
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={<a href="#fila" />}
        >
          Ver fila
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={(props) => <a {...props} href="#fila" />}
        >
          Abrir fila
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={<a href="#fila" data-slot="queue-anchor" />}
        >
          Fila anterior
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={(props) => (
            <a data-slot="queue-anchor" href="#fila" {...props} />
          )}
        >
          Próxima fila
        </Button>
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="outline" data-slot="history-toggle" />}
          >
            Histórico
          </TooltipTrigger>
          <TooltipContent>Conversas anteriores</TooltipContent>
        </Tooltip>
        <Button variant="ghost">Cancelar</Button>
      </form>
    )
  },
  play: async ({ canvas }) => {
    const send = canvas.getByRole("button", { name: "Enviar" })
    await expect(send).toHaveAttribute("data-slot", "composer-send")
    await expect(send).toHaveAttribute("type", "submit")
    await userEvent.click(send)
    await expect(send).toHaveTextContent("Enviado")
    for (const [name, slot] of [
      ["Ver fila", "queue-link"],
      ["Abrir fila", "queue-link"],
      ["Fila anterior", "queue-anchor"],
      ["Próxima fila", "queue-anchor"],
    ])
      await expect(canvas.getByRole("link", { name })).toHaveAttribute(
        "data-slot",
        slot,
      )
    await expect(
      canvas.getByRole("button", { name: /Histórico/ }),
    ).toHaveAttribute("data-slot", "history-toggle")
    await expect(
      canvas.getByRole("button", { name: "Cancelar" }),
    ).toHaveAttribute("data-slot", "button")
    send.blur()
  },
}

const tokenStyle = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const style = getComputedStyle(probe)
  const read = { color: style.color, backgroundColor: style.backgroundColor }
  probe.remove()
  return read
}

/* 28px, 13px e o ícone de 14px: os botões das barras e dos cartões do chat, com qualquer variante. */
export const Compact: Story = {
  name: "Compacto (28px)",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="raised" size="compact">
        Revisar de novo
      </Button>
      <Button size="compact">Publicar 1 post</Button>
      <Button variant="quiet" size="compact">
        <IconRefresh /> Tentar de novo
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const raised = canvas.getByRole("button", { name: "Revisar de novo" })
    const primary = canvas.getByRole("button", { name: "Publicar 1 post" })
    const withIcon = canvas.getByRole("button", { name: "Tentar de novo" })
    for (const button of [raised, primary, withIcon]) {
      await expect(button).toHaveAttribute("data-size", "compact")
      await expect(button.getBoundingClientRect().height).toBe(28)
      await expect(getComputedStyle(button).fontSize).toBe("13px")
    }
    await expect(getComputedStyle(raised).paddingLeft).toBe("10px")
    await expect(getComputedStyle(withIcon).paddingLeft).toBe("8px")
    const icon = withIcon.querySelector("svg") as SVGElement
    await expect(icon.getBoundingClientRect().width).toBe(14)
  },
}

/* O fantasma das ações secundárias do chat: o texto no tom de ícone, que vai à cor do texto no hover. */
export const Quiet: Story = {
  name: "Quieto",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="quiet" size="compact">
        Ver detalhes
      </Button>
      <Button variant="quiet" size="icon-sm" aria-label="Mais ações">
        <IconDots />
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const details = canvas.getByRole("button", { name: "Ver detalhes" })
    await expect(details).toHaveAttribute("data-variant", "quiet")
    const icon = tokenStyle(canvasElement, "text-icon").color
    const foreground = tokenStyle(canvasElement, "text-foreground").color
    const accent = tokenStyle(canvasElement, "bg-accent").backgroundColor
    await expect(getComputedStyle(details).color).toBe(icon)
    await expect(getComputedStyle(details).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(details).toHaveClass(
      "hover:bg-accent",
      "hover:text-foreground",
    )
    await expect(foreground).not.toBe(icon)
    await expect(accent).not.toBe("rgba(0, 0, 0, 0)")
  },
}

/* A parte do ui-sdk põe o data-slot dela por cima das props: o do autor vai no elemento do `render`, e o posto no gatilho se perde. */
export const TriggerSlot: Story = {
  name: "data-slot em gatilhos",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Menu>
        <MenuTrigger
          render={
            <Button variant="raised" size="compact" data-slot="send-options" />
          }
        >
          Opções de envio
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="agendar">Agendar envio</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              data-slot="conversation-outline"
              className="h-7 rounded-lg px-2 text-[13px]"
            />
          }
        >
          Sumário
        </PopoverTrigger>
        <PopoverContent aria-label="Sumário da conversa">
          Três pedidos nesta conversa.
        </PopoverContent>
      </Popover>
      <Menu>
        <MenuTrigger
          aria-label="Adicionar ao pedido"
          render={
            <TipButton
              tip="Adicionar ao pedido"
              variant="quiet"
              size="icon-sm"
              data-slot="composer-menu"
            />
          }
        >
          <IconPlus />
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="arquivo">Arquivo</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger
          render={(props) => (
            <Button
              {...props}
              variant="quiet"
              size="compact"
              data-slot="model-picker"
            />
          )}
        >
          Modelo
        </PopoverTrigger>
        <PopoverContent aria-label="Modelo e raciocínio">
          Netuno 2
        </PopoverContent>
      </Popover>
      <Tooltip>
        <TooltipTrigger
          data-slot="history-toggle"
          render={<Button variant="quiet" size="compact" />}
        >
          Histórico
        </TooltipTrigger>
        <TooltipContent>Conversas anteriores</TooltipContent>
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    const send = canvas.getByRole("button", { name: "Opções de envio" })
    await expect(send).toHaveAttribute("data-slot", "send-options")
    await expect(
      canvas.getByRole("button", { name: "Sumário" }),
    ).toHaveAttribute("data-slot", "conversation-outline")
    const add = canvas.getByRole("button", { name: "Adicionar ao pedido" })
    await expect(add).toHaveAttribute("data-slot", "composer-menu")
    await expect(
      canvas.getByRole("button", { name: "Modelo" }),
    ).toHaveAttribute("data-slot", "model-picker")
    await expect(
      canvas.getByRole("button", { name: /Histórico/ }),
    ).toHaveAttribute("data-slot", "tooltip-trigger")
    await userEvent.click(send)
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible())
    await expect(send).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(send).toHaveFocus())
    add.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible())
    await expect(add).toHaveAttribute("aria-expanded", "true")
    await expect(add).toHaveAttribute("data-slot", "composer-menu")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(add).toHaveFocus())
    add.blur()
  },
}

/* Um gatilho que é de dois, como o IconAction num MenuTrigger: as props do Menu, com o data-slot do autor, descem até o Button. */
function TipButton({ tip, ...props }: ButtonProps & { tip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button {...props} />} />
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  )
}
