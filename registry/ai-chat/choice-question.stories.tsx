import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import {
  ChoiceQuestion,
  type ChoiceQuestionItem,
  type ChoiceQuestionProps,
  type QuestionField,
} from "./choice-question"

const goal: ChoiceQuestionItem = {
  id: "objetivo",
  title: "Objetivo",
  prompt: "Qual o objetivo da campanha de Natal?",
  options: [
    { value: "vendas", label: "Vendas no site" },
    { value: "whatsapp", label: "Mensagens no WhatsApp" },
    { value: "alcance", label: "Alcance" },
  ],
}

const goalWithDescriptions: ChoiceQuestionItem = {
  ...goal,
  options: [
    {
      value: "vendas",
      label: "Vendas no site",
      description: "Otimiza para compras na loja on-line da Lumi",
    },
    {
      value: "whatsapp",
      label: "Mensagens no WhatsApp",
      description: "Leva as pessoas a conversar com a loja antes de comprar",
    },
    {
      value: "alcance",
      label: "Alcance",
      description: "Mostra o Kit Natal para o máximo de pessoas da região",
    },
  ],
  other: { inputLabel: "Outro objetivo" },
}

const dailyBudget: QuestionField = {
  id: "diario",
  label: "Orçamento diário, em reais",
  type: "money",
  description: "A Mídia paga divide entre os 3 conjuntos de anúncios.",
  min: 6,
  validate: (value) =>
    Number(value.replace(/\./g, "").replace(",", ".")) < 6
      ? "O Meta Ads pede pelo menos R$ 6,00 por dia"
      : undefined,
}

const endDate: QuestionField = {
  id: "fim",
  label: "Data final",
  type: "date",
  description: "A sugestão é a véspera de Natal.",
  min: "2026-12-11",
}

const budget: ChoiceQuestionItem = {
  id: "orcamento",
  title: "Orçamento",
  prompt: "Qual o orçamento diário?",
  kind: "fields",
  fields: [dailyBudget],
}

const deadline: ChoiceQuestionItem = {
  id: "prazo",
  title: "Prazo",
  prompt: "Até quando a campanha fica no ar?",
  kind: "fields",
  fields: [endDate],
}

const tone: ChoiceQuestionItem = {
  id: "tom",
  prompt: "Qual tom as legendas do Natal devem ter?",
  options: [
    { value: "carinhoso", label: "Próximo e carinhoso" },
    { value: "divertido", label: "Divertido" },
    { value: "elegante", label: "Elegante" },
  ],
}

const blurActive = () =>
  document.activeElement instanceof HTMLElement && document.activeElement.blur()

const meta = {
  title: "AI Chat/Pedidos/Pergunta com opções",
  component: ChoiceQuestion,
  tags: ["autodocs"],
  args: {
    questions: [goal],
    onSubmit: fn(),
    onCancel: fn(),
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChoiceQuestion>

export default meta
type Story = StoryObj<typeof meta>

/* As teclas 1 a 9 escolhem; Responder só liga com uma escolha e manda as respostas. */
export const SingleChoice: Story = {
  name: "Escolha única",
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("group", {
        name: "Qual o objetivo da campanha de Natal?",
      }),
    ).toBeVisible()
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    const whatsapp = canvas.getByRole("button", {
      name: /Mensagens no WhatsApp/,
    })
    await expect(whatsapp).toHaveAttribute("aria-keyshortcuts", "2")
    canvas.getByRole("button", { name: "Cancelar" }).focus()
    await userEvent.keyboard("2")
    await expect(whatsapp).toHaveAttribute("aria-pressed", "true")
    await expect(whatsapp).toHaveFocus()
    await userEvent.click(
      canvas.getByRole("button", { name: /Vendas no site/ }),
    )
    await expect(whatsapp).toHaveAttribute("aria-pressed", "false")
    await expect(send).not.toHaveAttribute("aria-disabled")
    await userEvent.click(send)
    await expect(args.onSubmit).toHaveBeenCalledWith({
      objetivo: { choices: ["vendas"] },
    })
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
    blurActive()
  },
}

/* Várias escolhas: a caixa é quadrada e cada tecla liga ou desliga a sua opção. */
export const MultipleChoice: Story = {
  name: "Várias escolhas",
  args: {
    questions: [
      {
        id: "posicionamentos",
        prompt: "Em quais posicionamentos o anúncio aparece?",
        kind: "multiple",
        options: [
          { value: "feed-ig", label: "Feed do Instagram" },
          { value: "stories", label: "Stories" },
          { value: "reels", label: "Reels" },
          { value: "feed-fb", label: "Feed do Facebook" },
        ],
      },
    ],
    defaultValue: { posicionamentos: { choices: ["feed-ig", "stories"] } },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Escolha quantos quiser")).toBeVisible()
    canvas.getByRole("button", { name: "Cancelar" }).focus()
    await userEvent.keyboard("3")
    await expect(canvas.getByRole("button", { name: /Reels/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await userEvent.keyboard("1")
    await expect(
      canvas.getByRole("button", { name: /Feed do Instagram/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(canvas.getByRole("button", { name: "Responder" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      posicionamentos: { choices: ["stories", "reels"] },
    })
    await userEvent.keyboard("13")
    await expect(
      canvas.getByRole("button", { name: /Feed do Instagram/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByRole("button", { name: /Reels/ })).toHaveAttribute(
      "aria-pressed",
      "false",
    )
    blurActive()
  },
}

/* A descrição fica embaixo do rótulo, dentro do mesmo botão. */
export const WithDescription: Story = {
  name: "Opção com descrição",
  args: { questions: [{ ...goalWithDescriptions, other: undefined }] },
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: /Vendas no site/ })
    await expect(option).toHaveTextContent(
      "Otimiza para compras na loja on-line da Lumi",
    )
    await userEvent.click(option)
    await expect(option).toHaveAttribute("aria-pressed", "true")
  },
}

const otherText = "Cadastros para a lista VIP da pré-venda do Kit Natal"

/* "Outra…" abre o texto livre com o foco nele; Enter responde com o texto. */
export const OtherWithText: Story = {
  name: "'Outra…' com texto livre",
  args: {
    questions: [{ ...goal, other: { inputLabel: "Outro objetivo" } }],
    onDictate: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole("textbox")).toBeNull()
    canvas.getByRole("button", { name: "Cancelar" }).focus()
    await userEvent.keyboard("4")
    const field = await canvas.findByRole("textbox", { name: "Outro objetivo" })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(
      canvas.getByRole("button", { name: "Responder" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.type(field, `${otherText} 2`)
    await expect(field).toHaveValue(`${otherText} 2`)
    await expect(
      canvas.getByRole("button", { name: /Mensagens no WhatsApp/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(canvas.getByRole("button", { name: /Outr/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await userEvent.type(field, "{Backspace}{Backspace}")
    await userEvent.click(
      canvas.getByRole("button", { name: "Ditar resposta" }),
    )
    await expect(args.onDictate).toHaveBeenCalledWith("objetivo")
    field.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      objetivo: { choices: ["__other"], other: otherText },
    })
    blurActive()
  },
}

/* Sem `onCancel`, a faixa não mostra um Cancelar que não faria nada. */
export const WithoutCancel: Story = {
  name: "Sem Cancelar",
  args: { onCancel: undefined },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Responder" }),
    ).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Cancelar" })).toBeNull()
  },
}

/* Só texto, opcional: Responder liga mesmo em branco; Shift+Enter quebra a linha e Enter responde. */
export const TextOnly: Story = {
  name: "Só texto livre",
  args: {
    questions: [
      {
        id: "evitar",
        prompt: "Algum público que a campanha deve evitar?",
        kind: "text",
        required: false,
      },
    ],
    onDictate: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Opcional")).toBeVisible()
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).not.toHaveAttribute("aria-disabled")
    const field = canvas.getByRole("textbox", { name: "Sua resposta" })
    await expect(field).toHaveAttribute("placeholder", "Escreva sua resposta…")
    await userEvent.type(
      field,
      "Quem já comprou o kit{Shift>}{Enter}{/Shift}em novembro{Enter}",
    )
    await expect(args.onSubmit).toHaveBeenCalledWith({
      evitar: { text: "Quem já comprou o kit\nem novembro" },
    })
    await userEvent.clear(field)
    blurActive()
  },
}

/* O erro aparece embaixo do campo, ligado por aria-describedby; corrigido, Responder liga. */
export const Fields: Story = {
  name: "Campos (data, valor, número)",
  args: {
    questions: [
      {
        id: "detalhes",
        prompt: "Detalhes do orçamento",
        kind: "fields",
        fields: [
          {
            ...dailyBudget,
            label: "Orçamento diário",
            description: undefined,
          },
          {
            ...endDate,
            label: "Até quando?",
            description: "dd/mm/aaaa",
          },
          {
            id: "criativos",
            label: "Criativos por conjunto",
            type: "number",
            min: 1,
            max: 6,
            description: "De 1 a 6",
          },
        ],
      },
    ],
    defaultValue: {
      detalhes: {
        fields: { diario: "4,00", fim: "2026-12-24", criativos: "3" },
      },
    },
  },
  play: async ({ canvas, args }) => {
    const money = canvas.getByRole("textbox", { name: "Orçamento diário" })
    await expect(money).toHaveAttribute("aria-invalid", "true")
    const error = canvas.getByText("O Meta Ads pede pelo menos R$ 6,00 por dia")
    await expect(money.getAttribute("aria-describedby")).toContain(error.id)
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.clear(money)
    await userEvent.type(money, "12")
    await userEvent.tab()
    await expect(money).toHaveValue("12,00")
    await expect(money).not.toHaveAttribute("aria-invalid")

    const count = canvas.getByRole("textbox", {
      name: "Criativos por conjunto",
    })
    await userEvent.clear(count)
    await userEvent.type(count, "9")
    await expect(canvas.getByText("Use no máximo 6")).toBeVisible()
    await userEvent.clear(count)
    await userEvent.type(count, "3")

    const date = canvas.getByRole("textbox", { name: "Até quando?" })
    await expect(date).toHaveValue("24/12/2026")
    await expect(date).toHaveAccessibleDescription(/dd\/mm\/aaaa/)
    await userEvent.clear(date)
    await userEvent.type(date, "20/12/2026")
    await userEvent.tab()
    await expect(date).toHaveValue("20/12/2026")
    await userEvent.click(
      canvas.getByRole("button", { name: "Abrir calendário: Até quando?" }),
    )
    const day = await within(document.body).findByRole("gridcell", {
      name: /22 de dezembro/,
    })
    await userEvent.click(day)
    await waitFor(() => expect(date).toHaveValue("22/12/2026"))

    await userEvent.clear(money)
    await userEvent.type(money, "1200{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      detalhes: {
        fields: { diario: "1.200,00", fim: "2026-12-22", criativos: "3" },
      },
    })
    await userEvent.clear(money)
    await userEvent.type(money, "4")
    money.blur()
    await waitFor(() => expect(money).toHaveValue("4,00"))
    await expect(money).toHaveAttribute("aria-invalid", "true")
  },
}

/* Abas: o contador mostra onde a pessoa está, e Próxima só liga com uma escolha. */
export const Tabs: Story = {
  name: "Várias perguntas em abas",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Briefing da campanha de Natal",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "3 perguntas" }),
    ).toBeVisible()
    await expect(canvas.getByText("1 de 3")).toBeVisible()
    const tabs = within(canvas.getByRole("group", { name: "Perguntas" }))
    const first = tabs.getByRole("button", { name: "Objetivo" })
    await expect(first).toHaveAttribute("aria-pressed", "true")
    await expect(first).toHaveAttribute("title", goal.prompt)
    const last = tabs.getByRole("button", { name: "Prazo" })
    await expect(last).toHaveAttribute("aria-pressed", "false")
    await expect(last).toHaveAttribute("title", deadline.prompt)
    const next = canvas.getByRole("button", { name: "Próxima" })
    await expect(next).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.queryByRole("button", { name: "Voltar" })).toBeNull()
    canvas.getByRole("button", { name: "Objetivo" }).focus()
    await userEvent.keyboard("1")
    await expect(
      canvas.getByRole("button", { name: /Vendas no site/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await expect(next).not.toHaveAttribute("aria-disabled")
    blurActive()
  },
}

/* Pular pela aba não envia: Responder diz o que falta. A respondida fica riscada e o leitor de tela ouve. */
export const TabsFlow: Story = {
  name: "Abas: responder tudo e enviar",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Briefing da campanha de Natal",
    defaultValue: { prazo: { fields: { fim: "2026-12-24" } } },
  },
  play: async ({ canvas, args }) => {
    const prazo = canvas.getByRole("button", { name: "Prazo" })
    await userEvent.click(prazo)
    await expect(prazo).toHaveFocus()
    await expect(canvas.getByText("3 de 3")).toBeVisible()
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute(
      "title",
      "Falta responder: Objetivo, Orçamento",
    )
    await expect(send).toHaveAccessibleDescription(
      "Falta responder: Objetivo, Orçamento",
    )
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).not.toHaveBeenCalled()

    await userEvent.click(canvas.getByRole("button", { name: "Objetivo" }))
    await userEvent.keyboard("3")
    await userEvent.click(canvas.getByRole("button", { name: "Próxima" }))
    await expect(canvas.getByText("2 de 3")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: /^Objetivo\s*, respondida$/ }),
    ).toHaveAttribute("data-done")
    const money = canvas.getByRole("textbox", {
      name: /Orçamento diário, em reais$/,
    })
    await waitFor(() => expect(money).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Voltar" }))
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /Alcance/ })).toHaveFocus(),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Próxima" }))
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Orçamento diário, em reais$/ }),
      "1.200{Enter}",
    )
    await expect(canvas.getByText("3 de 3")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Responder" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      objetivo: { choices: ["alcance"] },
      orcamento: { fields: { diario: "1.200,00" } },
      prazo: { fields: { fim: "2026-12-24" } },
    })
  },
}

const pick = (id: string, title: string, prompt: string) => ({
  id,
  title,
  prompt,
  options: [
    { value: "a", label: "Sim" },
    { value: "b", label: "Não" },
  ],
})

/* Seis abas num cartão estreito: a faixa rola de lado, esmaece só onde há aba escondida e a aba escolhida vem para a vista. */
export const TabsOverflow: Story = {
  name: "Abas que não cabem",
  args: {
    questions: [
      goal,
      budget,
      deadline,
      pick("publico", "Público", "Mira em quem já comprou?"),
      pick("criativos", "Criativos", "Usa os vídeos do Kit Natal?"),
      pick("legendas", "Tom das legendas", "Mantém o tom carinhoso?"),
    ],
    summary: "Briefing da campanha de Natal",
  },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const strip = canvasElement.querySelector(
      "[data-slot=choice-question-tabs]",
    ) as HTMLElement
    await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth)
    await waitFor(() => expect(strip).toHaveAttribute("data-fade-end"))
    await expect(strip).not.toHaveAttribute("data-fade-start")
    await expect(getComputedStyle(strip).maskImage).toContain("gradient")

    const last = canvas.getByRole("button", { name: "Tom das legendas" })
    await userEvent.click(last)
    await expect(last).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByText("6 de 6")).toBeVisible()
    await waitFor(() => expect(strip).toHaveAttribute("data-fade-start"))
    await expect(strip).not.toHaveAttribute("data-fade-end")
    await expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(
      strip.getBoundingClientRect().right,
    )
    blurActive()
  },
}

/* Obrigatória e sem escolha: Responder fica no Tab, mas desligado e com o motivo. */
export const RequiredEmpty: Story = {
  name: "Obrigatória sem resposta",
  args: { questions: [tone] },
  play: async ({ canvas, args }) => {
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute(
      "title",
      "Escolha uma opção para responder",
    )
    await expect(send).toHaveAccessibleDescription(
      "Escolha uma opção para responder",
    )
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    blurActive()
  },
}

/* Enviando: tudo desliga e a volta fica no Responder; nem as teclas nem o Enter respondem de novo. */
export const Sending: Story = {
  name: "Enviando",
  args: {
    questions: [tone],
    status: "sending",
    defaultValue: { tom: { choices: ["divertido"] } },
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Pergunta" }),
    ).toHaveAttribute("aria-busy", "true")
    const option = canvas.getByRole("button", { name: /Divertido/ })
    await expect(option).toBeDisabled()
    const send = canvas.getByRole("button", { name: "Responder" })
    await expect(send).toHaveAttribute("data-busy")
    send.focus()
    await userEvent.keyboard("1")
    await userEvent.keyboard("{Enter}")
    await expect(send).toHaveFocus()
    await expect(option).toHaveAttribute("aria-pressed", "true")
    await expect(
      canvas.getByRole("button", { name: /Próximo e carinhoso/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    blurActive()
  },
}

/* Recolhida, a resposta começada continua lá: o app guardou o rascunho. */
export const DraftSaved: Story = {
  name: "Rascunho guardado",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Briefing da campanha de Natal",
    defaultOpen: false,
    draftSaved: true,
    defaultValue: { objetivo: { choices: ["vendas"] } },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Rascunho salvo, 1 de 3")).toBeVisible()
    const toggle = canvas.getByRole("button", { name: /3 perguntas/ })
    await expect(toggle).toHaveTextContent(
      "3 perguntas · Briefing da campanha de Natal",
    )
    await userEvent.click(toggle)
    await expect(
      canvas.getByRole("button", { name: /Vendas no site/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Ocultar detalhes" }),
    )
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    blurActive()
  },
}

function ShrinkingDemo(args: ChoiceQuestionProps) {
  const [questions, setQuestions] = React.useState(args.questions)
  return (
    <>
      <button
        type="button"
        className="mb-2 rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() => setQuestions((list) => list.slice(0, 1))}
      >
        Só a primeira
      </button>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* A lista que encolhe com a última aba aberta não quebra: a pergunta vira a última que sobrou. */
export const QuestionsShrink: Story = {
  name: "Perguntas que diminuem",
  args: { questions: [goal, budget, deadline], defaultIndex: 2 },
  render: (args) => <ShrinkingDemo {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3 de 3")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Só a primeira" }))
    await expect(canvas.getByRole("group", { name: goal.prompt })).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Responder" }),
    ).toBeVisible()
  },
}

function RegrowDemo(args: ChoiceQuestionProps) {
  const [questions, setQuestions] = React.useState(args.questions)
  const control =
    "rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
  return (
    <>
      <div className="mb-2 flex gap-2">
        <button
          type="button"
          className={control}
          onClick={() => setQuestions((list) => list.slice(0, -1))}
        >
          Tirar a última
        </button>
        <button
          type="button"
          className={control}
          onClick={() => setQuestions((list) => [...list, tone])}
        >
          Pôr a do tom
        </button>
      </div>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* A pergunta nova no lugar de uma que saiu não herda o visto: mesmo respondida no rascunho, a aba só sai riscada depois de aberta. */
export const QuestionsRegrow: Story = {
  name: "Pergunta nova no lugar de uma que saiu",
  args: {
    questions: [goal, budget, deadline],
    defaultIndex: 2,
    defaultValue: { tom: { choices: ["divertido"] } },
  },
  render: (args) => <RegrowDemo {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Objetivo" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar a última" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Pôr a do tom" }))
    const added = canvas.getByRole("button", { name: /^Pergunta 3/ })
    await expect(added).toHaveAccessibleName("Pergunta 3")
    await expect(added).not.toHaveAttribute("data-done")
    await userEvent.click(added)
    await userEvent.click(canvas.getByRole("button", { name: "Objetivo" }))
    await expect(added).toHaveAttribute("data-done", "true")
    blurActive()
  },
}

function DropDemo({ drop, ...args }: ChoiceQuestionProps & { drop: string }) {
  const [questions, setQuestions] = React.useState(args.questions)
  return (
    <>
      <button
        type="button"
        className="mb-2 rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() =>
          setQuestions((list) => list.filter((item) => item.id !== drop))
        }
      >
        Tirar uma pergunta
      </button>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* A aba e o visto seguem o id: sem a primeira, a pessoa continua no Orçamento, e o Prazo, nunca aberto, não sai riscado. */
export const QuestionsDropFirst: Story = {
  name: "Pergunta tirada do começo",
  args: {
    questions: [goal, budget, deadline, tone],
    defaultIndex: 1,
    defaultValue: {
      objetivo: { choices: ["vendas"] },
      prazo: { fields: { fim: "2026-12-24" } },
      tom: { choices: ["divertido"] },
    },
  },
  render: (args) => <DropDemo {...args} drop={goal.id} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2 de 4")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar uma pergunta" }),
    )
    const tabs = within(canvas.getByRole("group", { name: "Perguntas" }))
    const current = tabs.getByRole("button", { name: "Orçamento" })
    await expect(current).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByText("1 de 3")).toBeVisible()
    await userEvent.click(current)
    await expect(
      tabs.getByRole("button", { name: "Prazo" }),
    ).not.toHaveAttribute("data-done")
    await expect(
      tabs.getByRole("button", { name: "Pergunta 3" }),
    ).not.toHaveAttribute("data-done")
    blurActive()
  },
}

/* Sem a pergunta da vez, a seguinte toma o lugar e foi vista: de volta ao Objetivo, o Prazo respondido sai riscado, e a do tom, não. */
export const QuestionsDropCurrent: Story = {
  name: "Pergunta da vez tirada",
  args: {
    questions: [goal, budget, deadline, tone],
    defaultIndex: 1,
    defaultValue: {
      prazo: { fields: { fim: "2026-12-24" } },
      tom: { choices: ["divertido"] },
    },
  },
  render: (args) => <DropDemo {...args} drop={budget.id} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar uma pergunta" }),
    )
    const tabs = within(canvas.getByRole("group", { name: "Perguntas" }))
    await expect(tabs.getByRole("button", { name: "Prazo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await expect(canvas.getByText("2 de 3")).toBeVisible()
    await userEvent.click(tabs.getByRole("button", { name: "Objetivo" }))
    const prazo = tabs.getByRole("button", { name: /^Prazo/ })
    await expect(prazo).toHaveAttribute("data-done", "true")
    await expect(prazo).toHaveAccessibleName(/respondida$/)
    await expect(
      tabs.getByRole("button", { name: "Pergunta 3" }),
    ).not.toHaveAttribute("data-done")
    blurActive()
  },
}

/* A lista vazia (o briefing carregando, a última pergunta respondida) não quebra: nada aparece. */
export const NoQuestions: Story = {
  name: "Sem perguntas",
  args: { questions: [] },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector(
        "[data-slot=choice-question], [data-request=choice-question]",
      ),
    ).toBeNull()
  },
}

/* Compacta, sem a faixa: o erro do envio aparece embaixo da pergunta e o leitor de tela ouve. */
export const CompactError: Story = {
  name: "Compacta, com erro ao enviar",
  args: {
    density: "compact",
    questions: [tone],
    defaultValue: { tom: { choices: ["divertido"] } },
    error: "Não deu para enviar a resposta. Tente de novo.",
  },
  play: async ({ canvas, canvasElement }) => {
    const error = canvas.getByText(
      "Não deu para enviar a resposta. Tente de novo.",
    )
    await expect(error).toBeVisible()
    await expect(error.parentElement).toHaveAttribute("aria-live", "polite")
    await expect(
      canvasElement.querySelector("[data-density=compact]"),
    ).toContainElement(error)
  },
}

/* Dois toques no mesmo tique (um leitor de tela, uma automação): o segundo não apaga o primeiro. */
export const SameTick: Story = {
  name: "Dois toques no mesmo instante",
  args: {
    questions: [
      {
        id: "posicionamentos",
        prompt: "Em quais posicionamentos o anúncio aparece?",
        kind: "multiple",
        options: [
          { value: "feed-ig", label: "Feed do Instagram" },
          { value: "stories", label: "Stories" },
          { value: "reels", label: "Reels" },
        ],
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const feed = canvas.getByRole("button", { name: /Feed do Instagram/ })
    const reels = canvas.getByRole("button", { name: /Reels/ })
    feed.click()
    reels.click()
    await waitFor(() => expect(reels).toHaveAttribute("aria-pressed", "true"))
    await expect(feed).toHaveAttribute("aria-pressed", "true")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      posicionamentos: { choices: ["feed-ig", "reels"] },
    })
    blurActive()
  },
}

/* O valor segue o pt-BR: sinal e ponto decimal dão erro e o blur não os apaga, em vez de virar 50,00 e 15. */
export const FieldsFormat: Story = {
  name: "Campos recusam sinal e ponto decimal",
  args: {
    questions: [
      {
        id: "verba",
        prompt: "Verba e criativos",
        kind: "fields",
        fields: [
          { id: "diario", label: "Orçamento diário", type: "money", min: 6 },
          {
            id: "criativos",
            label: "Criativos por conjunto",
            type: "number",
            min: 1,
            max: 20,
          },
        ],
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const money = canvas.getByRole("textbox", { name: "Orçamento diário" })
    const count = canvas.getByRole("textbox", {
      name: "Criativos por conjunto",
    })
    const send = canvas.getByRole("button", { name: "Responder" })
    await userEvent.type(money, "-50")
    await userEvent.tab()
    await expect(money).toHaveValue("-50")
    await expect(money).toHaveAttribute("aria-invalid", "true")
    await expect(
      canvas.getByText("Use só números, como 1.200,00"),
    ).toBeVisible()
    await userEvent.type(count, "1.5")
    await userEvent.tab()
    await expect(count).toHaveValue("1.5")
    await expect(count).toHaveAttribute("aria-invalid", "true")
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.clear(money)
    await userEvent.type(money, "1.200,5")
    await userEvent.clear(count)
    await userEvent.type(count, "3{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      verba: { fields: { diario: "1.200,50", criativos: "3" } },
    })
    blurActive()
  },
}

/* O Enter que fecha a composição do IME (japonês, chinês, coreano) fica no texto; o seguinte responde. */
export const ImeEnter: Story = {
  name: "Enter do IME não responde",
  args: {
    questions: [
      {
        id: "evitar",
        prompt: "Algum público que a campanha deve evitar?",
        kind: "text",
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: "Sua resposta" })
    await userEvent.type(field, "東京")
    fireEvent.keyDown(field, { key: "Enter", isComposing: true })
    await expect(args.onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: "Enter" })
    await expect(args.onSubmit).toHaveBeenCalledWith({
      evitar: { text: "東京" },
    })
    blurActive()
  },
}

/* Um pedido que volta com a conversa passa `announce={false}` e não é lido de novo. */
export const Restored: Story = {
  name: "Restaurado com a conversa",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Pergunta" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
