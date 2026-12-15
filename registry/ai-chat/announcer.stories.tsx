import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { type Announce, AnnouncerContext, useAnnouncer } from "./announcer"

const meta = {
  title: "AI Chat/Base/Anúncio",
  tags: ["autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function SaveDraft() {
  const { announce, region } = useAnnouncer()
  return (
    <>
      <Button variant="outline" onClick={() => announce("Rascunho salvo")}>
        Salvar rascunho
      </Button>
      {region}
    </>
  )
}

const regionOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=announcer]")

/* Sem contexto, o hook monta a própria região `polite` e o texto sai sozinho depois de 2 s. */
export const Default: Story = {
  name: "Sem contexto",
  render: () => <SaveDraft />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    await expect(region).toHaveAttribute("role", "status")
    await expect(region).toHaveAttribute("aria-live", "polite")
    await expect(region).toHaveClass("sr-only")
    await expect(region).toBeEmptyDOMElement()
    await userEvent.click(
      canvas.getByRole("button", { name: "Salvar rascunho" }),
    )
    await expect(region).toHaveTextContent("Rascunho salvo")
    await waitFor(() => expect(region).toBeEmptyDOMElement(), {
      timeout: 3000,
    })
  },
}

/* O mesmo texto duas vezes troca o nó da região: o leitor de tela lê de novo. */
export const Repeated: Story = {
  name: "O mesmo texto de novo",
  render: () => <SaveDraft />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    const save = canvas.getByRole("button", { name: "Salvar rascunho" })
    await userEvent.click(save)
    const first = region?.firstElementChild
    await expect(first).toHaveTextContent("Rascunho salvo")
    await userEvent.click(save)
    const second = region?.firstElementChild
    await expect(second).toHaveTextContent("Rascunho salvo")
    await expect(second).not.toBe(first)
    await expect(first).not.toBeInTheDocument()
    await expect(region?.childElementCount).toBe(1)
  },
}

function SaveOrClear() {
  const { announce, region } = useAnnouncer()
  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => announce("Rascunho salvo")}>
        Salvar rascunho
      </Button>
      <Button variant="outline" onClick={() => announce("")}>
        Esvaziar a região
      </Button>
      {region}
    </div>
  )
}

/* Sem contexto, texto vazio esvazia a região na hora, sem esperar os 2 s; o próximo anúncio é lido normalmente. */
export const EmptyText: Story = {
  name: "Texto vazio esvazia a região",
  render: () => <SaveOrClear />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    const save = canvas.getByRole("button", { name: "Salvar rascunho" })
    await userEvent.click(save)
    await expect(region).toHaveTextContent("Rascunho salvo")
    await userEvent.click(
      canvas.getByRole("button", { name: "Esvaziar a região" }),
    )
    await expect(region).toBeEmptyDOMElement()
    await userEvent.click(save)
    await expect(region).toHaveTextContent("Rascunho salvo")
  },
}

type Heard = { id: number; text: string }

/* Com o `AnnouncerContext`, a região do app fala (sem receber texto vazio) e o hook não monta nenhuma; o retorno que não é função não desfaz nada. */
export const WithContext: Story = {
  name: "Com contexto",
  render: function Render() {
    const [heard, setHeard] = React.useState<Heard[]>([])
    const queue = React.useRef<string[]>([])
    const announce = React.useCallback<Announce>((text) => {
      setHeard((list) => [...list, { id: list.length, text }])
      return queue.current.push(text)
    }, [])
    return (
      <AnnouncerContext.Provider value={announce}>
        <div className="flex w-72 flex-col items-start gap-3">
          <SaveOrClear />
          <ol
            aria-label="Anúncios do app"
            className="w-full space-y-1 text-sm text-muted-foreground"
          >
            {heard.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(regionOf(canvasElement)).toBeNull()
    const save = canvas.getByRole("button", { name: "Salvar rascunho" })
    await userEvent.click(save)
    await userEvent.click(save)
    await userEvent.click(
      canvas.getByRole("button", { name: "Esvaziar a região" }),
    )
    const log = canvas.getByRole("list", { name: "Anúncios do app" })
    const items = within(log).getAllByRole("listitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Rascunho salvo",
      "Rascunho salvo",
    ])
    await expect(regionOf(canvasElement)).toBeNull()
  },
}

/* A região do app que devolve como desfazer: o texto vazio tira o último anúncio deste hook, e só ele. */
export const WithContextRetract: Story = {
  name: "Com contexto que desfaz o anúncio",
  render: function Render() {
    const [heard, setHeard] = React.useState<Heard[]>([])
    const serial = React.useRef(0)
    const announce = React.useCallback<Announce>((text) => {
      serial.current += 1
      const id = serial.current
      setHeard((list) => [...list, { id, text }])
      return () => setHeard((list) => list.filter((item) => item.id !== id))
    }, [])
    return (
      <AnnouncerContext.Provider value={announce}>
        <div className="flex w-72 flex-col items-start gap-3">
          <SaveOrClear />
          <ol
            aria-label="Anúncios do app"
            className="w-full space-y-1 text-sm text-muted-foreground"
          >
            {heard.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas }) => {
    const save = canvas.getByRole("button", { name: "Salvar rascunho" })
    const clear = canvas.getByRole("button", { name: "Esvaziar a região" })
    const log = canvas.getByRole("list", { name: "Anúncios do app" })
    await userEvent.click(save)
    await userEvent.click(save)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(2)
    await userEvent.click(clear)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(1)
    await userEvent.click(clear)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(1)
  },
}
