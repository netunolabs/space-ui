import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCopy,
  IconDots,
  IconPencil,
  IconPlayerPause,
  IconTrash,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { Button, buttonVariants } from "./button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "./menu"

const meta = {
  title: "Componentes/Menu",
  component: Menu,
  tags: ["autodocs"],
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/*
  Ações de um anúncio. Teclado: Enter/Espaço/↓ abre, setas navegam, → abre o
  submenu, Esc fecha um nível, digitar a inicial pula para o item.
*/
export const Default: Story = {
  render: function Render() {
    const [ultima, setUltima] = React.useState("—")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu onAction={(value) => setUltima(String(value))}>
          <MenuTrigger
            render={<Button variant="outline" size="icon" />}
            aria-label="Ações do anúncio"
          >
            <IconDots />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem value="editar" shortcut="mod+e">
              <MenuItemIcon>
                <IconPencil />
              </MenuItemIcon>
              Editar anúncio
            </MenuItem>
            <MenuItem value="duplicar" shortcut="mod+d">
              <MenuItemIcon>
                <IconCopy />
              </MenuItemIcon>
              Duplicar
            </MenuItem>
            <MenuItem value="pausar">
              <MenuItemIcon>
                <IconPlayerPause />
              </MenuItemIcon>
              Pausar veiculação
            </MenuItem>
            <MenuSeparator />
            <MenuSub>
              <MenuSubTrigger>Mover para campanha</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem value="mover:verao">Verão 2027</MenuItem>
                <MenuItem value="mover:black-friday">Black Friday</MenuItem>
                <MenuItem value="mover:institucional" disabled>
                  Institucional (encerrada)
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem value="excluir" variant="destructive">
              <MenuItemIcon>
                <IconTrash />
              </MenuItemIcon>
              Excluir
            </MenuItem>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">Última ação: {ultima}</p>
      </div>
    )
  },
}

/* Em folha (`presentation="sheet"`, ou `"auto"` no celular), `grabber` põe o puxador no topo; no popover ele não aparece. */
export const SheetGrabber: Story = {
  name: "Folha com puxador",
  render: () => (
    <div className="flex gap-3">
      <Menu presentation="sheet">
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          Adicionar
        </MenuTrigger>
        <MenuContent grabber>
          <MenuItem value="arquivo">
            <MenuItemIcon>
              <IconCopy />
            </MenuItemIcon>
            Anexar arquivo
          </MenuItem>
          <MenuItem value="link">
            <MenuItemIcon>
              <IconPencil />
            </MenuItemIcon>
            Colar link
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          No popover
        </MenuTrigger>
        <MenuContent grabber>
          <MenuItem value="duplicar">Duplicar</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Adicionar" }))
    const sheet = await screen.findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    const grabber = sheet.querySelector("[data-slot=menu-grabber]") as Element
    await expect(grabber).toHaveAttribute("aria-hidden", "true")
    const { width, height } = getComputedStyle(grabber)
    await expect([width, height]).toEqual(["36px", "4px"])
    await expect(getComputedStyle(sheet).paddingTop).toBe("8px")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(canvas.getByRole("button", { name: "No popover" }))
    const popover = await screen.findByRole("menu")
    await expect(popover).toHaveAttribute("data-presentation", "popover")
    await expect(popover.querySelector("[data-slot=menu-grabber]")).toBeNull()
    await expect(getComputedStyle(popover).paddingTop).toBe("4px")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
  },
}

/* Itens de marcar e de escolha única ficam com o menu aberto. */
export const CheckboxAndRadio: Story = {
  render: function Render() {
    const [redes, setRedes] = React.useState({
      instagram: true,
      facebook: true,
      tiktok: false,
    })
    const [ordem, setOrdem] = React.useState("recentes")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu>
          <MenuTrigger className={buttonVariants({ variant: "outline" })}>
            Filtrar posts
          </MenuTrigger>
          <MenuContent className="w-56">
            <MenuGroup>
              <MenuGroupLabel>Redes</MenuGroupLabel>
              {(Object.keys(redes) as (keyof typeof redes)[]).map((rede) => (
                <MenuCheckboxItem
                  key={rede}
                  value={rede}
                  checked={redes[rede]}
                  onCheckedChange={(checked) =>
                    setRedes((atual) => ({ ...atual, [rede]: checked }))
                  }
                >
                  {rede[0].toUpperCase() + rede.slice(1)}
                </MenuCheckboxItem>
              ))}
            </MenuGroup>
            <MenuSeparator />
            <MenuRadioGroup
              value={ordem}
              onValueChange={(value) => setOrdem(String(value))}
            >
              <MenuGroupLabel>Ordenar por</MenuGroupLabel>
              <MenuRadioItem value="recentes">Mais recentes</MenuRadioItem>
              <MenuRadioItem value="engajamento">Engajamento</MenuRadioItem>
              <MenuRadioItem value="alcance">Alcance</MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">
          {Object.entries(redes)
            .filter(([, on]) => on)
            .map(([rede]) => rede)
            .join(", ") || "nenhuma rede"}{" "}
          · {ordem}
        </p>
      </div>
    )
  },
}

/* Botão direito, toque longo ou Shift+F10 com o card focado. */
export const ContextMenu: Story = {
  render: () => (
    <Menu>
      <MenuContextTrigger
        tabIndex={0}
        className="flex h-40 w-72 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground"
      >
        Clique com o botão direito no post
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem value="abrir">Abrir post</MenuItem>
        <MenuItem value="copiar-link">Copiar link</MenuItem>
        <MenuSeparator />
        <MenuItem value="arquivar" variant="destructive">
          Arquivar
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
}

/* Uma Promise no `onSelect` deixa o item pendente e o menu aberto até resolver. */
export const PendingItem: Story = {
  render: function Render() {
    const [status, setStatus] = React.useState("Rascunho")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu>
          <MenuTrigger className={buttonVariants()}>Publicar</MenuTrigger>
          <MenuContent>
            <MenuItem
              value="agora"
              onSelect={async () => {
                await wait(1500)
                setStatus("Publicado")
              }}
            >
              Publicar agora
            </MenuItem>
            <MenuItem value="agendar" onSelect={() => setStatus("Agendado")}>
              Agendar
            </MenuItem>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
}
