import type { Meta, StoryObj } from "@storybook/react-vite"
import { createDrawerController } from "@ui-sdk/react/drawer"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button, buttonVariants } from "./button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer"

const meta = {
  title: "Componentes/Drawer",
  component: Drawer,
  tags: ["autodocs"],
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

const page = within(document.body)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const openDrawer = async (name: string) => {
  const drawer = await page.findByRole("dialog", { name })
  await waitFor(() => expect(drawer).toHaveAttribute("data-open"))
  return drawer
}

/* A folha de baixo: o foco entra, o Tab fica dentro, o Esc fecha e o foco volta ao gatilho. */
export const Default: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Ver detalhes do post
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Lançamento da coleção de verão</DrawerTitle>
          <DrawerDescription>
            Agendado para sexta, 18 dez, às 10:00, no Instagram e no Facebook.
          </DrawerDescription>
        </DrawerHeader>
        <p className="text-sm">
          Carrossel com 5 imagens e legenda de 180 caracteres.
        </p>
        <DrawerFooter>
          <DrawerClose className={buttonVariants()}>Aprovar</DrawerClose>
          <DrawerClose className={buttonVariants({ variant: "outline" })}>
            Fechar
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Ver detalhes do post" })
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
    await userEvent.click(trigger)
    const drawer = await openDrawer("Lançamento da coleção de verão")
    await expect(drawer).toHaveAttribute("data-side", "bottom")
    await expect(drawer).toHaveAccessibleDescription(
      "Agendado para sexta, 18 dez, às 10:00, no Instagram e no Facebook.",
    )
    await expect(drawer.querySelector("[data-slot=drawer-grip]")).not.toBeNull()
    const aprovar = page.getByRole("button", { name: "Aprovar" })
    await waitFor(() =>
      expect(drawer.contains(document.activeElement)).toBe(true),
    )
    aprovar.focus()
    await userEvent.tab()
    await expect(page.getByRole("button", { name: "Fechar" })).toHaveFocus()
    await userEvent.tab()
    await expect(drawer.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
    await expect(trigger).toHaveFocus()
  },
}

const lados = [
  { side: "right", label: "Direita", title: "Filtros" },
  { side: "left", label: "Esquerda", title: "Menu" },
  { side: "top", label: "Topo", title: "Avisos" },
] as const

/* A folha sai de qualquer borda; a barrinha só aparece na de baixo. */
export const Sides: Story = {
  render: () => (
    <div className="flex gap-2">
      {lados.map(({ side, label, title }) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
            {label}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>
                A folha da borda {label.toLowerCase()}.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose className={buttonVariants({ variant: "outline" })}>
                Fechar
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Direita" }))
    const drawer = await openDrawer("Filtros")
    await expect(drawer).toHaveAttribute("data-side", "right")
    await expect(drawer.querySelector("[data-slot=drawer-grip]")).toBeNull()
    await waitFor(() =>
      expect(Math.round(drawer.getBoundingClientRect().right)).toBe(
        window.innerWidth,
      ),
    )
    const box = drawer.getBoundingClientRect()
    await expect(Math.round(box.width)).toBe(384)
    await expect(Math.round(box.height)).toBe(window.innerHeight)
    await userEvent.click(page.getByRole("button", { name: "Fechar" }))
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}

const lugares = [
  "Feed do Instagram",
  "Stories do Instagram",
  "Reels",
  "Feed do Facebook",
  "Stories do Facebook",
  "Marketplace",
  "Messenger",
  "Audience Network",
]

/* Com pontos de parada, a barrinha vira o DrawerHandle: clique, setas, Home e End trocam a altura. */
export const SnapPoints: Story = {
  render: () => (
    <Drawer snapPoints={[0.3, 0.6, 1]} defaultSnapPoint={0.3}>
      <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
        Posicionamentos
      </DrawerTrigger>
      <DrawerContent showGrip={false} className="h-[calc(100dvh-3rem)]">
        <DrawerHandle />
        <DrawerHeader>
          <DrawerTitle>Onde o anúncio aparece</DrawerTitle>
          <DrawerDescription>Arraste para ver todos.</DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 text-sm">
          {lugares.map((lugar) => (
            <li key={lugar} className="rounded-lg bg-muted px-3 py-2">
              {lugar}
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Posicionamentos" }),
    )
    const drawer = await openDrawer("Onde o anúncio aparece")
    await expect(drawer).toHaveAttribute("data-snap-point", "0.3")
    const handle = page.getByRole("button", { name: "Redimensionar" })
    handle.focus()
    await userEvent.keyboard("{ArrowUp}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.6"),
    )
    await userEvent.keyboard("{End}")
    await waitFor(() => expect(drawer).toHaveAttribute("data-expanded"))
    await userEvent.keyboard("{Home}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.3"),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.6"),
    )
  },
}

type PostAction = "duplicar" | "arquivar" | "cancelar"

/* Uma folha de ações: o `open()` do controller devolve o `value` do DrawerClose escolhido. */
export const ActionSheet: Story = {
  render: function ActionSheet() {
    const [acoes] = React.useState(() =>
      createDrawerController<undefined, PostAction>(),
    )
    const [escolha, setEscolha] = React.useState("nenhuma")
    const escolher = async () => {
      const { returnValue = "cancelar" } = await acoes.open()
      setEscolha(returnValue)
    }
    return (
      <div className="flex flex-col items-center gap-3">
        <Button variant="outline" onClick={escolher}>
          Opções do post
        </Button>
        <p className="text-sm text-muted-foreground">Escolha: {escolha}</p>
        <Drawer controller={acoes}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Post de 18 dez</DrawerTitle>
              <DrawerDescription>
                Rascunho, ainda não agendado.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose
                value="duplicar"
                className={buttonVariants({ variant: "outline" })}
              >
                Duplicar
              </DrawerClose>
              <DrawerClose
                value="arquivar"
                className={buttonVariants({ variant: "destructive" })}
              >
                Arquivar
              </DrawerClose>
              <DrawerClose
                value="cancelar"
                className={buttonVariants({ variant: "ghost" })}
              >
                Cancelar
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Opções do post" }),
    )
    await openDrawer("Post de 18 dez")
    await userEvent.click(page.getByRole("button", { name: "Duplicar" }))
    await expect(await canvas.findByText("Escolha: duplicar")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Opções do post" }),
    )
    await openDrawer("Post de 18 dez")
    await userEvent.keyboard("{Escape}")
    await expect(await canvas.findByText("Escolha: cancelar")).toBeVisible()
  },
}

/* `dismissible={false}`: Esc e o clique fora só avisam; o DrawerClose fecha. */
export const NotDismissible: Story = {
  render: function NotDismissible() {
    const [tentativa, setTentativa] = React.useState("")
    return (
      <Drawer
        dismissible={false}
        onDismissAttempt={(details) => setTentativa(details.reason)}
      >
        <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
          Escrever legenda
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Nova legenda</DrawerTitle>
            <DrawerDescription>
              {tentativa
                ? "A legenda tem mudanças. Descarte para sair."
                : "As mudanças ficam até você salvar ou descartar."}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose className={buttonVariants()}>Salvar</DrawerClose>
            <DrawerClose className={buttonVariants({ variant: "outline" })}>
              Descartar
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Escrever legenda" }),
    )
    const drawer = await openDrawer("Nova legenda")
    await userEvent.keyboard("{Escape}")
    await expect(
      await page.findByText("A legenda tem mudanças. Descarte para sair."),
    ).toBeVisible()
    await expect(drawer).toHaveAttribute("data-open")
    await userEvent.click(page.getByRole("button", { name: "Descartar" }))
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}

/* Uma `action` que devolve Promise segura a folha aberta, com o botão pendente, até terminar. */
export const AsyncAction: Story = {
  render: function AsyncAction() {
    const [status, setStatus] = React.useState("Rascunho")
    return (
      <div className="flex flex-col items-center gap-3">
        <Drawer>
          <DrawerTrigger className={buttonVariants()}>Publicar</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Publicar agora?</DrawerTitle>
              <DrawerDescription>
                O post sai no Instagram em seguida.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose
                className={buttonVariants()}
                action={async () => {
                  await wait(600)
                  setStatus("Publicado")
                }}
              >
                {(state) => (state.pending ? "Publicando…" : "Publicar")}
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Publicar" }))
    const drawer = await openDrawer("Publicar agora?")
    await userEvent.click(
      within(drawer).getByRole("button", { name: "Publicar" }),
    )
    const pending = await within(drawer).findByRole("button", {
      name: "Publicando…",
    })
    await expect(pending).toHaveAttribute("data-pending")
    await expect(await canvas.findByText("Publicado")).toBeVisible()
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}
