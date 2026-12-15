import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatCurrency, formatDay } from "./chat-format"
import {
  type CreativeVariation,
  CreativeVariations,
} from "./creative-variations"

const emotion: CreativeVariation = {
  id: "a",
  label: "A",
  angle: "emoção",
  image: sampleImages[3],
  headline: "Presente que cuida",
  text: "O Kit Natal Lumi reúne sérum, hidratante e máscara facial numa caixa pronta para presentear.",
  cta: "Comprar agora",
}

const price: CreativeVariation = {
  id: "b",
  label: "B",
  angle: "preço",
  image: sampleImages[0],
  headline: "Kit Natal com 20% off",
  text: "Sérum, hidratante e máscara facial por R$ 159,90 até domingo. Frete grátis acima de R$ 150.",
  cta: "Comprar agora",
  changes: ["20% off", "R$ 159,90 até domingo"],
}

const urgency: CreativeVariation = {
  id: "c",
  label: "C",
  angle: "urgência",
  image: sampleImages[7],
  headline: "Chega antes do Natal",
  text: "Peça até 20 de dezembro e receba em 2 dias úteis nas capitais. Kit Natal Lumi, pronto para presentear.",
  cta: "Comprar agora",
  changes: ["Chega antes do Natal", "em 2 dias úteis"],
}

const meta = {
  title: "AI Chat/Mídia/Variações de criativo",
  component: CreativeVariations,
  tags: ["autodocs"],
  args: {
    variations: [emotion, price, urgency],
    onSelectedChange: fn(),
    onCompareChange: fn(),
    onRedo: fn(),
    onRedoAll: fn(),
    onHeadlineChange: fn(),
    onCreateTest: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CreativeVariations>

export default meta
type Story = StoryObj<typeof meta>

/* Cada coluna tem o próprio esqueleto e chega sozinha; a que gera fica aria-busy e sem ações. */
export const Generating: Story = {
  name: "Gerando (cada coluna sozinha)",
  args: {
    variations: [
      emotion,
      { ...price, generating: true },
      { ...urgency, generating: true },
    ],
  },
  play: async ({ canvas }) => {
    const busy = canvas.getByRole("group", { name: "Variação B, gerando" })
    await expect(busy).toHaveAttribute("aria-busy", "true")
    await expect(
      canvas.getByRole("group", { name: "Variação C, gerando" }),
    ).toBeInTheDocument()
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(1)
    await expect(
      canvas.getByRole("button", { name: "Selecione 2 ou 3 para testar" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

/* Setas andam entre as colunas e Espaço marca; o nome do grupo diz se está selecionada. */
export const Ready: Story = {
  name: "Pronta",
  play: async ({ args, canvas }) => {
    const [first, second] = canvas.getAllByRole("checkbox")
    first.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(second).toHaveFocus()
    await expect(second).toHaveAccessibleName("Selecionar a variação B")
    await userEvent.keyboard(" ")
    await expect(second).toBeChecked()
    await expect(
      canvas.getByRole("group", { name: "Variação B, selecionada" }),
    ).toBeInTheDocument()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["b"])
    await userEvent.keyboard(" ")
    await expect(second).not.toBeChecked()
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}")
    await expect(canvas.getAllByRole("checkbox")[2]).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Refazer todas" }))
    await expect(args.onRedoAll).toHaveBeenCalledOnce()
  },
}

export const Selected: Story = {
  name: "Selecionada",
  args: { defaultSelected: ["a", "b"] },
  play: async ({ args, canvas }) => {
    const first = canvas.getByRole("checkbox", {
      name: "Selecionar a variação A",
    })
    await expect(first).toHaveAttribute("data-variant", "neutral")
    await userEvent.click(first)
    await userEvent.click(first)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["a", "b"])
    const create = canvas.getByRole("button", {
      name: "2 selecionadas · Criar teste A/B",
    })
    await userEvent.click(create)
    await expect(args.onCreateTest).toHaveBeenCalledWith(["a", "b"])
    const third = canvas.getByRole("checkbox", {
      name: "Selecionar a variação C",
    })
    await userEvent.click(third)
    await expect(create).toHaveTextContent("3 selecionadas · Criar teste A/B")
    await userEvent.click(third)
    await expect(create).toHaveTextContent("2 selecionadas · Criar teste A/B")
  },
}

/* Duas marcas no mesmo instante, sem render entre elas, ficam as duas. */
export const SameTickSelection: Story = {
  name: "Duas seleções no mesmo instante",
  play: async ({ args, canvas }) => {
    const [first, second] = canvas.getAllByRole("checkbox")
    first.click()
    second.click()
    await waitFor(() => expect(second).toBeChecked())
    await expect(first).toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["a", "b"])
  },
}

/* Refazer abre o menu: "Outro ângulo" e depois "Mais curto". Quando volta, o leitor de tela ouve "Variação B pronta". */
export const RedoingOne: Story = {
  name: "Refazendo uma",
  render: function Render(args) {
    const [variations, setVariations] = React.useState([
      emotion,
      price,
      { ...urgency, generating: true },
    ])
    const busy = (id: string, generating: boolean) =>
      setVariations((list) =>
        list.map((item) => (item.id === id ? { ...item, generating } : item)),
      )
    return (
      <CreativeVariations
        {...args}
        variations={variations}
        onRedo={(variation, redo) => {
          args.onRedo?.(variation, redo)
          busy(variation.id, true)
          window.setTimeout(() => busy(variation.id, false), 600)
        }}
      />
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const toggleBoth = async () => {
      for (const label of ["A", "B"])
        await userEvent.click(
          canvas.getByRole("checkbox", {
            name: `Selecionar a variação ${label}`,
          }),
        )
    }
    await toggleBoth()
    const create = canvas.getByRole("button", { name: /Criar teste A\/B$/ })
    await expect(create).toHaveTextContent("2 selecionadas")
    const redo = async (item: string) => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Refazer a variação B" }),
      )
      const menu = await screen.findByRole("menu")
      await waitFor(() => expect(menu).toBeVisible())
      await userEvent.click(screen.getByRole("menuitem", { name: item }))
    }
    await redo("Outro ângulo")
    await expect(args.onRedo).toHaveBeenCalledWith(price, "angle")
    const column = canvas.getByRole("group", { name: "Variação B, gerando" })
    await expect(column).toHaveAttribute("aria-busy", "true")
    await waitFor(() => expect(column).toHaveFocus())
    await expect(create).toHaveTextContent("Selecione 2 ou 3 para testar")
    create.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCreateTest).not.toHaveBeenCalled()
    const live = canvasElement.querySelector(
      "[data-slot=creative-variations] > [data-slot=announcer]",
    )
    await waitFor(() => expect(live).toHaveTextContent("Variação B pronta"))
    await expect(create).toHaveTextContent("2 selecionadas")
    const spoken = live?.firstElementChild
    await redo("Mais curto")
    await expect(args.onRedo).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: price.id }),
      "shorter",
    )
    await waitFor(() => {
      expect(live?.firstElementChild).not.toBe(spoken)
      expect(live).toHaveTextContent("Variação B pronta")
    })
    await expect(
      canvas.getByRole("group", { name: "Variação C, gerando" }),
    ).toBeInTheDocument()
    await toggleBoth()
  },
}

/* O título passa de 40: a contagem fica vermelha e diz "acima do limite". Editar mostra a conta ao vivo. */
export const OverLimit: Story = {
  name: "Campo acima do limite",
  args: {
    variations: [
      emotion,
      { ...price, headline: "Kit Natal Lumi com 20% off e frete grátis hoje" },
      urgency,
    ],
  },
  play: async ({ args, canvas }) => {
    const count = canvas.getByText(/Título 46\/40/)
    await expect(count).toHaveClass("text-status-danger-text")
    await expect(count).toHaveTextContent("acima do limite")
    const edit = canvas.getByRole("button", {
      name: "Editar o título da variação B",
    })
    await userEvent.click(edit)
    const field = canvas.getByRole("textbox", { name: "Título da variação B" })
    await expect(field).toHaveFocus()
    await userEvent.clear(field)
    await userEvent.type(field, "Kit Natal com frete grátis")
    await expect(canvas.getByText(/Título 26\/40/)).not.toHaveClass(
      "text-status-danger-text",
    )
    await userEvent.keyboard("{Escape}")
    await expect(args.onHeadlineChange).not.toHaveBeenCalled()
    await expect(edit).toHaveFocus()
    await userEvent.click(edit)
    await userEvent.clear(
      canvas.getByRole("textbox", { name: "Título da variação B" }),
    )
    await userEvent.keyboard("Kit Natal com frete grátis{Enter}")
    await expect(args.onHeadlineChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b" }),
      "Kit Natal com frete grátis",
    )
    await expect(edit).toHaveFocus()
    await userEvent.click(edit)
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Título da variação B" }),
      " hoje",
    )
    await userEvent.tab()
    await expect(
      canvas.getByRole("checkbox", { name: "Selecionar a variação B" }),
    ).toHaveFocus()
    await expect(args.onHeadlineChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "b" }),
      "Kit Natal Lumi com 20% off e frete grátis hoje hoje",
    )
  },
}

export const Comparing: Story = {
  name: "Comparando diferenças",
  play: async ({ args, canvas, canvasElement }) => {
    const toggle = canvas.getByRole("button", { name: "Comparar" })
    await expect(canvasElement.querySelectorAll("mark")).toHaveLength(0)
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(args.onCompareChange).toHaveBeenCalledWith(true)
    const marks = canvasElement.querySelectorAll("mark")
    await expect(marks).toHaveLength(4)
    await expect(marks[0]).toHaveTextContent("20% off")
  },
}

/* Um trecho vazio na lista de mudanças não vira marca nem apaga as outras. */
export const EmptyChange: Story = {
  name: "Comparando com um trecho vazio",
  args: {
    defaultCompare: true,
    variations: [emotion, { ...price, changes: ["", "20% off"] }, urgency],
  },
  play: async ({ canvasElement }) => {
    const marks = Array.from(canvasElement.querySelectorAll("mark"))
    await expect(marks.map((mark) => mark.textContent)).toEqual([
      "20% off",
      "Chega antes do Natal",
      "em 2 dias úteis",
    ])
  },
}

/* Enviada: as do teste ganham "No teste" e o rodapé resume o teste, com o link para o Meta Ads. */
export const SentToTest: Story = {
  name: "Enviada para teste A/B",
  args: {
    defaultSelected: ["a", "b"],
    variations: [
      { ...emotion, inTest: true },
      { ...price, inTest: true },
      urgency,
    ],
    test: {
      summary: `Teste A/B criado no Meta Ads: A e B, ${formatCurrency(40)} por dia, até ${formatDay("2026-12-17")}.`,
      actionLabel: "Ver no Meta Ads",
      onAction: fn(),
    },
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getAllByText("No teste")).toHaveLength(2)
    await expect(
      canvas.getByText(/Teste A\/B criado no Meta Ads: A e B/),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Ver no Meta Ads" }),
    )
    await expect(args.test?.onAction).toHaveBeenCalledOnce()
    await expect(
      canvas.queryByRole("button", { name: /Criar teste/ }),
    ).not.toBeInTheDocument()
  },
}

/* Abaixo de 640px do contêiner, as variações ficam uma embaixo da outra. */
export const Mobile: Story = {
  name: "No celular",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const [a, b] = canvas.getAllByRole("group")
    await expect(b.getBoundingClientRect().top).toBeGreaterThan(
      a.getBoundingClientRect().bottom - 1,
    )
  },
}
