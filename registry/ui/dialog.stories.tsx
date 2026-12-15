import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button, buttonVariants } from "./button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"

const meta = {
  title: "Componentes/Dialog",
  component: Dialog,
  tags: ["autodocs"],
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const field =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"

/* O gatilho é o `Button` do space-ui via `render`. */
export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Editar post
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar post</DialogTitle>
          <DialogDescription>
            As mudanças valem para todas as redes onde o post foi agendado.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm">
          Lançamento da coleção de verão, agendado para sexta às 10h.
        </p>
        <DialogFooter>
          <DialogClose className={buttonVariants({ variant: "outline" })}>
            Fechar
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

/* O `action` devolve uma Promise e o diálogo só fecha quando ela resolve. O foco
   vai ao primeiro campo ao abrir e volta ao gatilho ao fechar. */
export const WithForm: Story = {
  render: function Render() {
    const [legenda, setLegenda] = React.useState("Chegou a coleção de verão ☀️")
    const [salvo, setSalvo] = React.useState<string | null>(null)
    return (
      <div className="flex flex-col items-center gap-3">
        <Dialog>
          <DialogTrigger className={buttonVariants()}>
            Editar legenda
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar legenda</DialogTitle>
              <DialogDescription>
                A legenda aparece no Instagram e no Facebook.
              </DialogDescription>
            </DialogHeader>
            <label className="grid gap-2 text-sm font-medium">
              Legenda
              <input
                className={field}
                value={legenda}
                onChange={(event) => setLegenda(event.target.value)}
              />
            </label>
            <DialogFooter>
              <DialogClose className={buttonVariants({ variant: "outline" })}>
                Cancelar
              </DialogClose>
              <DialogClose
                className={buttonVariants()}
                action={async () => {
                  await wait(1200)
                  setSalvo(legenda)
                }}
              >
                Salvar
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {salvo && (
          <p className="text-sm text-muted-foreground">Salvo: “{salvo}”</p>
        )}
      </div>
    )
  },
}

/* Aberto controlado de fora: o estado vive no app. */
export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <div className="flex flex-col items-center gap-3">
        <Button onClick={() => setOpen(true)}>Abrir pelo estado</Button>
        <p className="text-sm text-muted-foreground">open = {String(open)}</p>
        <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Campanha pausada</DialogTitle>
              <DialogDescription>
                O orçamento diário foi atingido às 15h.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => setOpen(false)}>Entendi</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  },
}

/* Camadas aninhadas: um Popover dentro do Dialog. Esc fecha só o de cima. */
export const NestedPopover: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        Configurar anúncio
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configurar anúncio</DialogTitle>
          <DialogDescription>
            Público, orçamento e período de veiculação.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 text-sm">
          Público: Brasil, 18–34 anos
          <Popover>
            <PopoverTrigger
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              O que é isso?
            </PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Público</PopoverTitle>
              <PopoverDescription>
                Quem pode ver o anúncio. A Meta estima 4,2 milhões de pessoas
                para este recorte.
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
        <DialogFooter>
          <DialogClose className={buttonVariants()}>Concluir</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

/* Conteúdo longo: o painel rola e o cabeçalho fica no topo. */
export const LongContent: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        Ver termos de veiculação
      </DialogTrigger>
      <DialogContent initialFocus="content">
        <DialogHeader>
          <DialogTitle>Termos de veiculação</DialogTitle>
        </DialogHeader>
        {Array.from({ length: 12 }, (_, i) => `termo-${i + 1}`).map((id) => (
          <p key={id} className="text-sm text-muted-foreground">
            Os anúncios passam pela revisão da plataforma antes de começar a
            veicular. A revisão costuma levar até 24 horas.
          </p>
        ))}
      </DialogContent>
    </Dialog>
  ),
}
