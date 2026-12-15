import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import {
  type ModelOption,
  ModelPicker,
  type ModelPickerProps,
  type ModelPickerStatus,
} from "./model-picker"

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Melhor para estratégia e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Equilíbrio entre qualidade e velocidade",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Respostas rápidas" },
]

const moreModels: ModelOption[] = [
  {
    value: "opus-4.6",
    name: "Opus 4.6",
    description: "A versão anterior do Opus",
  },
  {
    value: "sonnet-4.5",
    name: "Sonnet 4.5",
    description: "Para comparar com respostas antigas",
  },
]

const manyModels: ModelOption[] = [
  ...models,
  { value: "opus-5", name: "Opus 5", description: "Para textos longos" },
  { value: "sonnet-5", name: "Sonnet 5", description: "Rápido e preciso" },
  { value: "haiku-5", name: "Haiku 5", description: "Para rascunhos curtos" },
  { value: "opus-5-mini", name: "Opus 5 Mini", description: "Leve e barato" },
]

const olderModels: ModelOption[] = [
  ...moreModels,
  { value: "haiku-4", name: "Haiku 4", description: "A primeira versão leve" },
  { value: "opus-4", name: "Opus 4", description: "Para comparar com 2025" },
]

const meta = {
  title: "AI Chat/Composer/Seletor de modelo",
  component: ModelPicker,
  tags: ["autodocs"],
  args: {
    models,
    moreModels,
    defaultValue: "opus-5.5",
    onValueChange: fn(),
    onEffortChange: fn(),
    onRetry: fn(),
  },
  decorators: [
    (Story) => (
      <div className="flex h-[420px] w-[min(560px,calc(100vw-2rem))] items-end rounded-xl bg-background px-2.5 pb-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ModelPicker>

export default meta
type Story = StoryObj<typeof meta>

const trigger = (name: RegExp = /^Modelo e raciocínio/) =>
  screen.getByRole("button", { name })

/* O gatilho diz o modelo e o esforço; ← e → trocam o esforço sem abrir e o leitor ouve a troca. */
export const Normal: Story = {
  name: "Normal ('Opus 5.5 · Médio')",
  play: async ({ args }) => {
    const button = trigger()
    await expect(button).toHaveAttribute("data-slot", "model-picker")
    await expect(button).toHaveTextContent("Opus 5.5· Médio")
    await expect(button).toHaveAttribute(
      "title",
      "Modelo Opus 5.5 · raciocínio médio",
    )
    button.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("deep")
    await expect(
      await screen.findByText("Raciocínio profundo"),
    ).toBeInTheDocument()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("medium")
    await expect(trigger()).toHaveAccessibleName(
      "Modelo e raciocínio: Opus 5.5, médio",
    )
  },
}

/* Num composer de até 480px o esforço some do gatilho; o nome continua dizendo. */
export const Narrow: Story = {
  name: "Estreito (sem o esforço)",
  decorators: [
    (Story) => (
      <div className="@container/composer w-[440px]">
        <Story />
      </div>
    ),
  ],
  play: async () => {
    await expect(screen.getByText("· Médio")).not.toBeVisible()
    await expect(trigger()).toHaveAccessibleName(
      "Modelo e raciocínio: Opus 5.5, médio",
    )
  },
}

/* Enter abre com o foco no modelo escolhido; as setas andam pela lista, Esc fecha e devolve o foco. */
export const Open: Story = {
  name: "Aberto",
  play: async () => {
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    const dialog = await screen.findByRole("dialog", {
      name: "Modelo e raciocínio",
    })
    const list = within(dialog).getByRole("listbox", { name: "Modelo" })
    const options = within(list).getAllByRole("option")
    await expect(options).toHaveLength(3)
    await expect(options[0]).toHaveAttribute("aria-selected", "true")
    await waitFor(() => expect(options[0]).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(options[1]).toHaveFocus())
    await expect(
      within(dialog).getByRole("radio", { name: "Médio" }),
    ).toBeChecked()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger()).toHaveFocus())
    await userEvent.click(trigger())
    await screen.findByRole("dialog", { name: "Modelo e raciocínio" })
  },
}

/* ↓↓ e Enter escolhem o Haiku e fecham; o leitor ouve a troca. Trocar o esforço não fecha. */
export const Choose: Story = {
  name: "Escolher modelo e esforço",
  play: async ({ args }) => {
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    const dialog = await screen.findByRole("dialog")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Opus/ }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Haiku/ }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onValueChange).toHaveBeenLastCalledWith("haiku-4.5")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(
      await screen.findByText("Modelo: Haiku 4.5"),
    ).toBeInTheDocument()
    await userEvent.click(trigger())
    const again = await screen.findByRole("dialog")
    await userEvent.click(within(again).getByRole("radio", { name: "Rápido" }))
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("fast")
    await waitFor(() => expect(again).toBeVisible())
    await expect(trigger()).toHaveAccessibleName(
      "Modelo e raciocínio: Haiku 4.5, rápido",
    )
  },
}

/* "Mais modelos" abre ao lado, com as versões antigas. */
export const More: Story = {
  name: "Mais modelos",
  play: async ({ args }) => {
    await userEvent.click(trigger())
    await userEvent.click(
      await screen.findByRole("button", { name: "Mais modelos" }),
    )
    const sub = await screen.findByRole("listbox", { name: "Mais modelos" })
    await userEvent.click(within(sub).getByRole("option", { name: /Opus 4.6/ }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith("opus-4.6")
    await waitFor(() => expect(trigger()).toHaveTextContent("Opus 4.6"))
  },
}

/* Enquanto a lista não chega, o gatilho mostra o nome que o app já sabe, nunca o id do modelo. */
export const Loading: Story = {
  name: "Carregando modelos",
  args: {
    status: "loading",
    models: [],
    moreModels: [],
    valueLabel: "Opus 5.5",
    defaultOpen: true,
  },
  play: async () => {
    await expect(trigger()).toHaveTextContent("Opus 5.5· Médio")
    const skeleton = await screen.findByRole("status", {
      name: "Carregando modelos",
    })
    await waitFor(() => expect(skeleton).toBeVisible())
    await expect(screen.getByRole("radio", { name: "Médio" })).toBeChecked()
  },
}

/* O gatilho avisa em vermelho; dentro, tentar de novo e os detalhes. */
export const Failed: Story = {
  name: "Falhou ao carregar",
  args: {
    status: "error",
    models: [],
    moreModels: [],
    errorDetails:
      "O serviço de modelos não respondeu em 10 s. Seu pedido continua com o Opus 5.5.",
  },
  play: async ({ args }) => {
    const button = trigger(/modelos indisponíveis/)
    await expect(button).toHaveTextContent("Modelos indisponíveis")
    await userEvent.click(button)
    const dialog = await screen.findByRole("dialog")
    await userEvent.click(within(dialog).getByText("Detalhes"))
    await waitFor(() =>
      expect(within(dialog).getByText(/não respondeu em 10 s/)).toBeVisible(),
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

type RetryFlowProps = ModelPickerProps & { outcome: ModelPickerStatus }

/* A lista falha; Tentar de novo carrega por 300 ms e termina em `outcome`. */
function RetryFlow({ outcome, ...args }: RetryFlowProps) {
  const [status, setStatus] = React.useState<ModelPickerStatus>("error")
  React.useEffect(() => {
    if (status !== "loading") return
    const timer = window.setTimeout(() => setStatus(outcome), 300)
    return () => window.clearTimeout(timer)
  }, [status, outcome])
  return (
    <ModelPicker
      {...args}
      models={status === "ready" ? models : []}
      moreModels={[]}
      status={status}
      valueLabel="Sonnet 4.6"
      onRetry={() => setStatus("loading")}
    />
  )
}

async function retryFromKeyboard() {
  trigger(/modelos indisponíveis/).focus()
  await userEvent.keyboard("{Enter}")
  const dialog = await screen.findByRole("dialog")
  const retry = within(dialog).getByRole("button", { name: "Tentar de novo" })
  await waitFor(() => expect(retry).toHaveFocus())
  await userEvent.keyboard("{Enter}")
  await within(dialog).findByRole("status", { name: "Carregando modelos" })
  return dialog
}

/* O botão sai durante a carga e o foco fica no painel; quando a lista chega, vai à opção marcada. */
export const RetryLoads: Story = {
  name: "Tentar de novo traz a lista",
  args: { defaultValue: "sonnet-4.6" },
  render: (args) => <RetryFlow {...args} outcome="ready" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await expect(dialog).toHaveFocus()
    const sonnet = await within(dialog).findByRole("option", {
      name: /Sonnet 4.6/,
    })
    await waitFor(() => expect(sonnet).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Haiku/ }),
      ).toHaveFocus(),
    )
  },
}

/* Se a nova tentativa falha, o foco volta ao Tentar de novo que reaparece. */
export const RetryFailsAgain: Story = {
  name: "Tentar de novo falha outra vez",
  render: (args) => <RetryFlow {...args} outcome="error" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await expect(dialog).toHaveFocus()
    const retry = await within(dialog).findByRole("button", {
      name: "Tentar de novo",
    })
    await waitFor(() => expect(retry).toHaveFocus())
  },
}

/* Quem já foi ao raciocínio durante a carga fica lá quando a lista chega. */
export const RetryFocusLeft: Story = {
  name: "Tentar de novo com o foco já em outro lugar",
  args: { defaultValue: "sonnet-4.6" },
  render: (args) => <RetryFlow {...args} outcome="ready" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await userEvent.tab()
    const effort = within(dialog).getByRole("radio", { name: "Médio" })
    await expect(effort).toHaveFocus()
    await within(dialog).findByRole("option", { name: /Sonnet 4.6/ })
    await expect(effort).toHaveFocus()
  },
}

/* Com mais de 6 modelos aparece a busca: ↓ entra na lista e o total é dito. Sem resultado, o link
   "Mais modelos" abre o submenu. */
export const NoResults: Story = {
  name: "Busca sem resultado",
  args: { models: manyModels },
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger())
    const dialog = await screen.findByRole("dialog")
    const search = within(dialog).getByRole("searchbox", {
      name: "Buscar modelo",
    })
    await userEvent.type(search, "son")
    const found = within(dialog).getAllByRole("option")
    await expect(found).toHaveLength(2)
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "2 modelos",
    )
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(found[0]).toHaveFocus())
    await userEvent.clear(search)
    await userEvent.type(search, "gemini")
    await expect(
      await within(dialog).findByText(/Nada encontrado para “gemini”/),
    ).toBeVisible()
    await expect(within(dialog).queryByRole("listbox")).toBeNull()
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "Nada encontrado",
    )
    const link = within(dialog).getByRole("button", { name: "Mais modelos" })
    await userEvent.click(link)
    await screen.findByRole("listbox", { name: "Mais modelos" })
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(
        screen.queryByRole("listbox", { name: "Mais modelos" }),
      ).toBeNull(),
    )
    await userEvent.click(search)
    await expect(canvasElement.ownerDocument.activeElement).toBe(search)
  },
}

/* A busca só filtra a lista principal: com 3 modelos nela e 4 em "Mais modelos", não aparece. */
export const ShortListNoSearch: Story = {
  name: "Lista curta, sem busca",
  args: { moreModels: olderModels },
  play: async () => {
    await userEvent.click(trigger())
    const dialog = await screen.findByRole("dialog")
    await expect(within(dialog).getAllByRole("option")).toHaveLength(3)
    await expect(within(dialog).queryByRole("searchbox")).toBeNull()
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Mais modelos" }),
    )
    const sub = await screen.findByRole("listbox", { name: "Mais modelos" })
    await expect(within(sub).getAllByRole("option")).toHaveLength(4)
  },
}

/* O modelo fora do plano fica a 50% e a dica diz o motivo; não dá para escolher. */
export const OutOfPlan: Story = {
  name: "Modelo fora do plano",
  args: {
    defaultValue: "sonnet-4.6",
    models: [
      {
        ...models[0],
        disabledReason: "Disponível no plano Pro",
      } as ModelOption,
      ...models.slice(1),
    ],
  },
  play: async ({ args }) => {
    await userEvent.click(trigger())
    const opus = await screen.findByRole("option", { name: /Opus 5.5/ })
    await expect(opus).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(opus)
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await userEvent.hover(opus)
    const tip = await screen.findByRole("tooltip", {
      name: "Disponível no plano Pro",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Editando uma mensagem enviada, o modelo é só texto: não abre nem recebe foco. */
export const ReadOnly: Story = {
  name: "Somente leitura (editando mensagem)",
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button")).toBeNull()
    await expect(
      within(canvasElement).getByText("Opus 5.5 · Médio"),
    ).toBeVisible()
  },
}

/* No celular o seletor sobe como folha: o rótulo do modelo vira o título dela e as linhas ganham 44px. */
export const MobileSheet: Story = {
  name: "Folha no celular",
  args: { presentation: "sheet", touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    await expect(trigger().getBoundingClientRect().height).toBe(36)
    await userEvent.click(trigger())
    const sheet = await screen.findByRole("dialog", {
      name: "Modelo e raciocínio",
    })
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    const heading = within(sheet).getByText("Modelo", { selector: "div" })
    await expect(getComputedStyle(heading).fontSize).toBe("16px")
    const options = within(sheet).getAllByRole("option")
    await expect(options[0].offsetHeight).toBeGreaterThanOrEqual(44)
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(options[1])
    await expect(args.onValueChange).toHaveBeenLastCalledWith("sonnet-4.6")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(trigger())
    const again = await screen.findByRole("dialog")
    await waitFor(() =>
      expect(again.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}
