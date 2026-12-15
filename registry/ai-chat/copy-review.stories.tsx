import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import {
  CopyReview,
  type CopyReviewProps,
  type CopySegment,
} from "./copy-review"

const CAPTION: CopySegment[] = [
  {
    id: "verbo",
    remove: "Nos presenteia",
    insert: "Presenteie",
    reason: "Concordância",
  },
  " quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. E tem ",
  {
    id: "frete",
    remove: "frete grátis",
    insert: "frete sem custo",
    reason: "Termo proibido: grátis",
  },
  " para todo o Brasil até 20/12. ",
  {
    id: "tom",
    remove: "Corre que acaba rápido!",
    insert: "São poucas unidades.",
    reason: "Tom da marca",
  },
]

const FINAL =
  "Presenteie quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. E tem frete sem custo para todo o Brasil até 20/12. Corre que acaba rápido!"

const meta = {
  title: "AI Chat/Pedidos/Revisão de texto",
  component: CopyReview,
  tags: ["autodocs"],
  args: {
    label: "Revisão da legenda do Kit Natal",
    segments: CAPTION,
    onValueChange: fn(),
    onModeChange: fn(),
    onApply: fn(),
    onReviewAgain: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(744px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CopyReview>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]")

const toolbar = (root: HTMLElement) =>
  root.querySelector("[data-slot=copy-change-toolbar]")

const KEYS = "Atalhos: J e K passam entre as sugestões, A aceita, R recusa"

/* Clique ou foco abre Aceitar e Recusar com o motivo; J e K passam, Esc fecha. */
export const Pending: Story = {
  name: "Sugestão pendente",
  play: async ({ canvas, canvasElement }) => {
    const first = canvas.getByRole("button", { name: /Nos presenteia/ })
    const second = canvas.getByRole("button", { name: /frete grátis/ })
    await expect(first).toHaveAttribute(
      "aria-description",
      "Sugestão: Concordância",
    )
    await expect(canvas.getByText("3 sugestões")).toBeVisible()
    const hint = canvas.getByTitle(KEYS)
    await expect(hint.querySelector(".sr-only")).toHaveTextContent(KEYS)
    await expect(hint.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    )

    await userEvent.click(first)
    await expect(canvas.getByRole("group", { name: "Sugestão" })).toBeVisible()
    await expect(toolbar(canvasElement)).toHaveTextContent("Concordância")

    await userEvent.keyboard("j")
    await expect(second).toHaveFocus()
    await expect(toolbar(canvasElement)).toHaveTextContent(
      "Termo proibido: grátis",
    )

    await userEvent.keyboard("{Escape}")
    await expect(toolbar(canvasElement)).toBeNull()

    await userEvent.keyboard("k")
    await expect(first).toHaveFocus()
    await expect(toolbar(canvasElement)).toHaveTextContent("Concordância")

    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Aceitar" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await expect(toolbar(canvasElement)).toBeNull()
    await expect(first).toHaveFocus()

    await userEvent.keyboard("{Enter}")
    await expect(toolbar(canvasElement)).toHaveTextContent("Concordância")
  },
}

/* A tecla A aceita a sugestão aberta e o foco segue para a próxima pendente. */
export const Accepted: Story = {
  name: "Aceita",
  args: { defaultValue: { verbo: "accepted" } },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByText("2 sugestões")).toBeVisible()
    await expect(canvas.getByText(/1 aceita/)).toBeVisible()
    await expect(canvas.queryByText("Nos presenteia")).toBeNull()

    const fee = canvas.getByRole("button", { name: /frete grátis/ })
    await userEvent.click(fee)
    await userEvent.keyboard("a")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "accepted",
      frete: "accepted",
    })
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Falta 1 sugestão.",
    )
    await expect(
      canvas.getByRole("button", { name: /Corre que acaba/ }),
    ).toHaveFocus()
    await expect(canvas.queryByText("frete grátis")).toBeNull()
  },
}

/* Recusar pelo botão da barra ou pela tecla R: o trecho original volta, sem marca. */
export const Rejected: Story = {
  name: "Recusada",
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Nos presenteia/ }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Recusar" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "rejected",
    })
    await expect(canvas.getByText("Nos presenteia")).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Faltam 2 sugestões.",
    )

    await userEvent.click(
      canvas.getByRole("button", { name: /Corre que acaba/ }),
    )
    await userEvent.keyboard("r")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "rejected",
      tom: "rejected",
    })
    await expect(canvas.queryByText("São poucas unidades.")).toBeNull()
    await expect(canvas.getByText(/Corre que acaba rápido!/)).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Falta 1 sugestão.",
    )
    await expect(canvas.getByText(/2 recusadas/)).toBeVisible()
    await userEvent.keyboard("{Escape}")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

export const AllResolved: Story = {
  name: "Todas resolvidas",
  args: {
    defaultValue: { verbo: "accepted", frete: "accepted", tom: "rejected" },
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByText("Tudo revisado")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Aceitar todas" }),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(FINAL)

    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(FINAL)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copiado"))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Texto copiado")
    write.mockRestore()

    await userEvent.click(
      canvas.getByRole("button", { name: "Aplicar no post" }),
    )
    await expect(args.onApply).toHaveBeenCalledWith(FINAL)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Aceitar todas mantém o que já foi recusado e leva o foco para Aplicar no post. */
export const AcceptAll: Story = {
  name: "Aceitar todas de uma vez",
  args: { defaultValue: { tom: "rejected" } },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Aceitar todas" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "accepted",
      frete: "accepted",
      tom: "rejected",
    })
    await expect(
      canvas.getByRole("button", { name: "Aplicar no post" }),
    ).toHaveFocus()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Todas as sugestões foram revisadas.",
    )
  },
}

/* Recusar todas mantém o que já foi aceito e leva o foco para Aplicar no post. */
export const RejectAll: Story = {
  name: "Recusar todas de uma vez",
  args: { defaultValue: { verbo: "accepted" } },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Recusar todas" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "accepted",
      frete: "rejected",
      tom: "rejected",
    })
    await expect(canvas.getByText("Tudo revisado")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(/frete grátis para todo o Brasil/)
    await expect(
      canvas.getByRole("button", { name: "Aplicar no post" }),
    ).toHaveFocus()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Todas as sugestões foram revisadas.",
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* A barra da última linha passa da borda do cartão: o ChatCard com overflow visível não a corta e ela recebe o clique. */
export const ToolbarPastEdge: Story = {
  name: "Barra perto da borda de baixo",
  args: { defaultValue: { verbo: "accepted" } },
  decorators: [
    (Story) => (
      <div className="pb-12">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Corre que acaba/ }),
    )
    const bar = toolbar(canvasElement) as HTMLElement
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(bar.getBoundingClientRect().bottom).toBeGreaterThan(
      (card as HTMLElement).getBoundingClientRect().bottom,
    )
    const accept = canvas.getByRole("button", { name: "Aceitar" })
    const box = accept.getBoundingClientRect()
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    )
    await expect(accept.contains(hit)).toBe(true)
    await userEvent.click(accept)
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verbo: "accepted",
      tom: "accepted",
    })
    await expect(canvas.getByText("São poucas unidades.")).toBeVisible()
  },
}

/* O app recebe o texto, atualiza o post e marca a hora: a confirmação fica no lugar do botão. */
function ApplyFlow(props: CopyReviewProps) {
  const [appliedAt, setAppliedAt] = React.useState<Date>()
  return (
    <CopyReview
      {...props}
      appliedAt={appliedAt}
      onApply={(text) => {
        props.onApply?.(text)
        return new Promise<void>((resolve) =>
          window.setTimeout(() => {
            setAppliedAt(new Date(2026, 11, 12, 14, 36))
            resolve()
          }, 300),
        )
      }}
    />
  )
}

/* Aplicar gira até o app terminar; a confirmação é anunciada e o foco vai para Copiar. */
export const Applied: Story = {
  name: "Aplicado no post",
  args: {
    defaultValue: { verbo: "accepted", frete: "accepted", tom: "rejected" },
  },
  render: (args) => <ApplyFlow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Aplicar no post" }),
    )
    await expect(args.onApply).toHaveBeenCalledWith(FINAL)
    const done = await canvas.findByText(/Aplicado no post às/)
    await expect(done).toHaveTextContent("Aplicado no post às 14:36")
    await expect(
      canvas.queryByRole("button", { name: "Aplicar no post" }),
    ).toBeNull()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent("Aplicado no post."),
    )
    await expect(canvas.getByRole("button", { name: "Copiar" })).toHaveFocus()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Texto final mostra o resultado limpo; as teclas da revisão ficam paradas. */
export const FinalText: Story = {
  name: "Texto final",
  args: { defaultValue: { tom: "rejected" }, defaultMode: "final" },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("radio", { name: "Texto final" }),
    ).toBeChecked()
    await expect(canvasElement.querySelector("del")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(FINAL)

    await userEvent.click(canvas.getByRole("radio", { name: "Alterações" }))
    await expect(args.onModeChange).toHaveBeenCalledWith("changes")
    await expect(
      canvas.getByRole("button", { name: /Nos presenteia/ }),
    ).toBeVisible()

    await userEvent.click(canvas.getByRole("radio", { name: "Texto final" }))
    await expect(args.onModeChange).toHaveBeenLastCalledWith("final")
    await expect(canvasElement.querySelector("del")).toBeNull()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O post muda enquanto a revisão está aberta: a faixa aparece e o leitor de tela ouve o aviso. */
function StaleFlow(props: CopyReviewProps) {
  const [stale, setStale] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setStale(true), 200)
    return () => window.clearTimeout(timer)
  }, [])
  return <CopyReview {...props} stale={stale} />
}

export const Stale: Story = {
  name: "Texto do post mudou no meio",
  render: (args) => <StaleFlow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      await canvas.findByText("O texto do post mudou depois desta revisão.", {
        ignore: "script, style, [aria-live], [aria-live] *",
      }),
    ).toBeVisible()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "O texto do post mudou depois desta revisão.",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Revisar de novo" }),
    )
    await expect(args.onReviewAgain).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const REVISED: CopySegment[] = [
  "Presenteie quem você ama com o Kit Natal Lumi. E tem ",
  {
    id: "frete-novo",
    remove: "frete grátis",
    insert: "frete sem custo",
    reason: "Termo proibido: grátis",
  },
  " até 20/12.",
]

/* O app troca o texto e desliga o `stale` quando a pessoa pede outra revisão. */
function ReviewAgainFlow(props: CopyReviewProps) {
  const [stale, setStale] = React.useState(true)
  const [segments, setSegments] = React.useState(props.segments)
  return (
    <CopyReview
      {...props}
      segments={segments}
      stale={stale}
      onReviewAgain={() => {
        props.onReviewAgain?.()
        setSegments(REVISED)
        setStale(false)
      }}
    />
  )
}

/* O aviso some com o botão: o foco vai para a primeira sugestão da revisão nova, não para o body. */
export const ReviewAgain: Story = {
  name: "Revisar de novo (o foco segue na revisão)",
  render: (args) => <ReviewAgainFlow {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Revisar de novo" }),
    )
    await expect(args.onReviewAgain).toHaveBeenCalledOnce()
    await expect(canvas.queryByText(/O texto do post mudou/)).toBeNull()
    await expect(
      canvas.getByRole("button", { name: /frete grátis/ }),
    ).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const focusOnRegion: NonNullable<Story["play"]> = async ({ args, canvas }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Revisar de novo" }))
  await expect(canvas.queryByText(/O texto do post mudou/)).toBeNull()
  await expect(canvas.getByRole("region", { name: args.label })).toHaveFocus()
  ;(document.activeElement as HTMLElement | null)?.blur()
}

/* No Texto final nenhuma mudança recebe foco: ele vai para a região da revisão, não para o body. */
export const ReviewAgainFinal: Story = {
  name: "Revisar de novo no Texto final",
  args: { defaultMode: "final" },
  render: (args) => <ReviewAgainFlow {...args} />,
  play: focusOnRegion,
}

/* Nada pendente e o texto já aplicado: sem Aplicar no post, o foco também vai para a região. */
export const ReviewAgainApplied: Story = {
  name: "Revisar de novo com o texto já aplicado",
  args: {
    defaultValue: { "frete-novo": "accepted" },
    appliedAt: new Date(2026, 11, 12, 14, 36),
  },
  render: (args) => <ReviewAgainFlow {...args} />,
  play: focusOnRegion,
}

const inside = (inner: Element, outer: Element) => {
  const a = inner.getBoundingClientRect()
  const b = outer.getBoundingClientRect()
  return a.left >= b.left && a.right <= b.right && a.bottom <= b.bottom
}

/* Numa tela de 360px o cabeçalho quebra em linhas: nenhum controle fica cortado pelo cartão. */
export const Narrow: Story = {
  name: "Celular (360px)",
  decorators: [
    (Story) => (
      <div className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]") as Element
    const controls = [
      canvas.getByText("3 sugestões"),
      canvas.getByRole("button", { name: "Aceitar todas" }),
      canvas.getByRole("button", { name: "Recusar todas" }),
      canvas.getByRole("radio", { name: "Alterações" }),
      canvas.getByRole("radio", { name: "Texto final" }),
    ]
    for (const control of controls)
      await expect(inside(control, card)).toBe(true)
    await expect(
      canvas.getByText("3 sugestões").getBoundingClientRect().width,
    ).toBeGreaterThan(40)
  },
}
