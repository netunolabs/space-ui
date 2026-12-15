import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ActionReceipt, type ActionReceiptProps } from "./action-receipt"

const now = new Date("2026-12-10T10:14:00")
const inMinutes = (minutes: number) =>
  new Date(now.getTime() + minutes * 60_000)

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const postDetails = [
  { label: "Post", value: "Carrossel Kit Natal, 5 imagens" },
  {
    label: "Legenda",
    value:
      "Presente que cuida de quem você ama. #presentedenatal #lumicosmeticos",
  },
  { label: "Publicado", value: "qui, 10 dez, 18:02" },
  { label: "ID no Instagram", value: "17984 2231 0457 8812", mono: true },
]

const meta = {
  title: "AI Chat/Trabalho/Recibo de ação",
  component: ActionReceipt,
  tags: ["autodocs"],
  args: {
    children: "Respondeu 12 comentários no Instagram às 15:40",
    now,
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["done", "pending", "failed", "undone"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]",
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ActionReceipt>

export default meta
type Story = StoryObj<typeof meta>

const receipt = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=action-receipt]") as HTMLElement

const mark = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=icon-box]") as HTMLElement

/* A nota existe duas vezes, ao lado e embaixo; a largura decide qual aparece. */
const shownNote = (root: HTMLElement, text: string) =>
  within(root)
    .getAllByText(text)
    .find((note) => note.checkVisibility())

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[aria-live=polite]") as HTMLElement

/* O orçamento troca de volta na hora, sem confirmação: o app passa o recibo para `undone`. */
function UndoableBudget(
  props: Partial<React.ComponentProps<typeof ActionReceipt>>,
) {
  const [undone, setUndone] = React.useState(false)
  if (undone)
    return (
      <ActionReceipt
        {...props}
        status="undone"
        undoneAt={new Date("2026-12-10T10:15:00")}
      >
        Orçamento da campanha Natal 2026 voltou para R$ 1.200/dia
      </ActionReceipt>
    )
  return (
    <ActionReceipt
      {...props}
      meta="Aprovado por você"
      undoUntil={inMinutes(9)}
      onUndo={() => setUndone(true)}
    >
      Orçamento da campanha Natal 2026 alterado para R$ 1.600/dia às 10:14
    </ActionReceipt>
  )
}

/* O link abre numa aba nova; a seta abre o post, as respostas e quem aprovou. */
export const Done: Story = {
  name: "Feito",
  args: {
    link: {
      href: "https://www.instagram.com/lumicosmeticos/",
      label: "Ver respostas",
    },
    meta: "Aprovado por você",
    details: [
      { label: "Post", value: "Carrossel Kit Natal" },
      { label: "Respostas", value: "12, todas sobre entrega e cupom" },
      { label: "Aprovado", value: "por você, qui, 10 dez, 15:38" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(receipt(canvasElement)).toHaveAttribute("data-status", "done")
    const toggle = canvas.getByRole("button", {
      name: "Respondeu 12 comentários no Instagram às 15:40",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    await waitFor(() =>
      expect(canvas.getByText("12, todas sobre entrega e cupom")).toBeVisible(),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(canvas.queryByText("Respostas")).toBeNull())
    const link = canvas.getByRole("link", {
      name: "Ver respostas (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "success")
    await expect(shownNote(canvasElement, "Aprovado por você")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Respondeu 12 comentários no Instagram às 15:40")
    toggle.blur()
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* O botão conta os minutos que faltam, em número na tela e por extenso no nome. */
export const UndoAvailable: Story = {
  name: "Desfazer disponível (com contagem)",
  args: {
    children:
      "Orçamento da campanha Natal 2026 alterado para R$ 1.600/dia às 10:14",
    meta: "Aprovado por você",
    undoUntil: inMinutes(9),
    onUndo: fn(),
    details: [
      { label: "Antes", value: "R$ 1.200,00 por dia" },
      { label: "Depois", value: "R$ 1.600,00 por dia" },
      { label: "ID no Meta Ads", value: "120214 556 093 0417", mono: true },
    ],
  },
  play: async ({ args, canvas }) => {
    const undo = canvas.getByRole("button", {
      name: "Desfazer, faltam 9 minutos",
    })
    await expect(undo).toHaveTextContent("Desfazer (9 min)")
    await expect(undo.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: /^Orçamento da campanha/ }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(undo).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onUndo).toHaveBeenCalledOnce()
    undo.blur()
  },
}

/* Desfazer troca o recibo na hora: a seta de voltar, a hora, o foco no recibo e o aviso. */
export const Undone: Story = {
  name: "Desfeito",
  render: (args) => <UndoableBudget now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Desfazer, faltam 9 minutos" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await expect(receipt(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(shownNote(canvasElement, "Desfeito às 10:15")).toBeVisible()
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "inherit")
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Orçamento da campanha Natal 2026 voltou para R$ 1.200/dia, Desfeito às 10:15",
      ),
    )
    receipt(canvasElement).blur()
  },
}

const appRef = React.createRef<HTMLDivElement>()

/* Um `ref` do app vai junto com o do recibo: o foco ainda volta para ele depois do Desfazer. */
export const UndoWithAppRef: Story = {
  name: "Desfeito com ref do app",
  render: (args) => <UndoableBudget now={args.now} ref={appRef} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(appRef.current).toBe(receipt(canvasElement))
    await userEvent.click(
      canvas.getByRole("button", { name: "Desfazer, faltam 9 minutos" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await expect(receipt(canvasElement)).toHaveFocus()
    receipt(canvasElement).blur()
  },
}

/* O app só troca o `status`, sem `undoneAt` e com o mesmo texto: o aviso sai mesmo assim. */
function UndoSameText({ now: clock }: Pick<ActionReceiptProps, "now">) {
  const [undone, setUndone] = React.useState(false)
  return (
    <ActionReceipt
      now={clock}
      status={undone ? "undone" : "done"}
      undoUntil={inMinutes(9)}
      onUndo={() => setUndone(true)}
    >
      Legenda do carrossel Kit Natal trocada
    </ActionReceipt>
  )
}

export const UndoneSameText: Story = {
  name: "Desfeito sem hora, com o mesmo texto",
  render: (args) => <UndoSameText now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Desfazer, faltam 9 minutos" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Legenda do carrossel Kit Natal trocada",
      ),
    )
    receipt(canvasElement).blur()
  },
}

/* Sem desfazer, a ação contrária fica no fim; a seta abre antes e depois e o ID. */
export const Irreversible: Story = {
  name: "Irreversível",
  args: {
    children: "Publicado no Instagram às 18:02",
    link: { href: "https://www.instagram.com/p/kit-natal/", label: "Ver post" },
    meta: "Aprovado por você",
    action: { label: "Excluir post", onClick: fn() },
    details: postDetails,
  },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", { name: "Excluir post" })
    await userEvent.click(remove)
    await expect(args.action?.onClick).toHaveBeenCalledOnce()
    const toggle = canvas.getByRole("button", {
      name: "Publicado no Instagram às 18:02",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText("ID no Instagram")).toBeNull()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText("17984 2231 0457 8812")).toBeVisible(),
    )
    await expect(canvas.getByText("17984 2231 0457 8812")).toHaveClass(
      "font-mono",
    )
    await expect(canvas.getByText("ID no Instagram").tagName).toBe("DT")
    toggle.blur()
  },
}

/* Falhou: o X vermelho, o motivo ao lado e a ação que resolve. */
export const Failed: Story = {
  name: "Falhou com motivo",
  args: {
    status: "failed",
    children: "Não publicado no Instagram",
    meta: "a conta perdeu a permissão de publicar",
    action: { label: "Reconectar conta", onClick: fn() },
    announce: true,
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "danger")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "strong")
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Não publicado no Instagram, a conta perdeu a permissão de publicar",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Reconectar conta" }),
    )
    await expect(args.action?.onClick).toHaveBeenCalledOnce()
    canvas.getByRole("button", { name: "Reconectar conta" }).blur()
  },
}

/* Enquanto a plataforma não confirma, o ícone gira e a nota diz o que falta. */
export const Pending: Story = {
  name: "Aguardando a plataforma confirmar",
  args: {
    status: "pending",
    children: "Publicando no Instagram",
    meta: "esperando o Instagram confirmar",
    announce: true,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(receipt(canvasElement)).toHaveAttribute(
      "data-status",
      "pending",
    )
    const spinner = canvasElement.querySelector("[data-slot=spinner]")
    await expect(spinner).toHaveAttribute("aria-hidden", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Publicando no Instagram, esperando o Instagram confirmar",
      ),
    )
  },
}

/* Em 360px a frase trunca e a nota some; o Desfazer fica. */
export const Mobile: Story = {
  name: "No celular",
  parameters: { narrow: true },
  render: (args) => <UndoableBudget now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    const title = canvasElement.querySelector(
      "[data-slot=work-row-title]",
    ) as HTMLElement
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(title).toHaveAttribute(
      "title",
      "Orçamento da campanha Natal 2026 alterado para R$ 1.600/dia às 10:14",
    )
    await expect(
      within(receipt(canvasElement)).getByText("Aprovado por você"),
    ).not.toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Desfazer, faltam 9 minutos" }),
    ).toBeVisible()
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

/* O relógio da story avança pelo evento `clock` (minutos passados), sem timer. */
function CountingDown(
  props: Partial<React.ComponentProps<typeof ActionReceipt>>,
) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [passed, setPassed] = React.useState(0)
  React.useEffect(() => {
    const node = ref.current
    const advance = (event: Event) =>
      setPassed((event as CustomEvent<number>).detail)
    node?.addEventListener("clock", advance)
    return () => node?.removeEventListener("clock", advance)
  }, [])
  return (
    <div ref={ref} data-clock>
      <ActionReceipt
        {...props}
        now={inMinutes(passed)}
        undoUntil={inMinutes(9)}
        meta="Aprovado por você"
      >
        Orçamento da campanha Natal 2026 alterado para R$ 1.600/dia às 10:14
      </ActionReceipt>
    </div>
  )
}

/* A contagem desce no texto e no nome; no fim do prazo o botão some e o foco fica no recibo. */
export const UndoExpires: Story = {
  name: "Prazo do Desfazer acaba",
  render: () => <CountingDown onUndo={fn()} />,
  play: async ({ canvas, canvasElement }) => {
    const clock = (minutes: number) =>
      canvasElement
        .querySelector("[data-clock]")
        ?.dispatchEvent(new CustomEvent("clock", { detail: minutes }))
    const undo = canvas.getByRole("button", {
      name: "Desfazer, faltam 9 minutos",
    })
    clock(1)
    await waitFor(() =>
      expect(undo).toHaveAccessibleName("Desfazer, faltam 8 minutos"),
    )
    await expect(undo).toHaveTextContent("Desfazer (8 min)")
    clock(8)
    await waitFor(() =>
      expect(undo).toHaveAccessibleName("Desfazer, falta 1 minuto"),
    )
    undo.focus()
    clock(9)
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: /^Desfazer/ })).toBeNull(),
    )
    await waitFor(() => expect(receipt(canvasElement)).toHaveFocus())
    receipt(canvasElement).blur()
  },
}

/* Sem `now`, servidor e cliente contam o prazo cada um no seu relógio: o minuto que vira entre os dois não pode divergir do HTML. */
export const Hydrated: Story = {
  name: "Desfazer, hidratado depois do servidor",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const receipt = (
      <ActionReceipt
        undoUntil={Date.now() + 8 * 60_000 + 1000}
        onUndo={() => undefined}
      >
        Orçamento da campanha Natal 2026 alterado para R$ 1.600/dia
      </ActionReceipt>
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(receipt)
    const realNow = Date.now
    Date.now = () => realNow() + 2000
    const errors: string[] = []
    const root = hydrateRoot(host, receipt, {
      onRecoverableError: (error) => errors.push(String(error)),
    })
    try {
      const undo = await within(host).findByRole("button", {
        name: "Desfazer, faltam 8 minutos",
      })
      await expect(undo).toHaveTextContent("Desfazer (8 min)")
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
