import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "multiple-choice",
      title: "Multiple choice",
      description:
        '`kind: "multiple"` gives the options square marks and adds Escolha quantos quiser to the prompt. Keys 1 to 5 toggle them. `other` adds Outra rede…, which opens a text field: in the answers it comes as `OTHER_CHOICE`, with the text in `other`. Responder hands the answers to `onSubmit`, and the app swaps the question for a `QuestionRecord`.',
    },
    {
      id: "free-text-draft",
      title: "Free text with a saved draft",
      description:
        'A `kind: "text"` question, controlled with `value` and `onValueChange` so the app can keep the draft. After each change the app saves it and sets `draftSaved`, which shows Rascunho salvo, 1 de 1 in the header. `onDictate` adds the microphone; here it appends a dictated sentence.',
    },
    {
      id: "compact",
      title: "Inside another card",
      description:
        'When another card already shows the question, `density="compact"` drops the banner, hides the prompt visually and shrinks to 13px. The first send fails: `error` shows under the question and is read in its own live region.',
    },
    {
      id: "fields",
      title: "Money, number and date fields",
      description:
        '`kind: "fields"` asks for several values in one question. `min` and `max` show the error under the field and keep Responder off, as a `validate` of your own would; money and numbers come back formatted, such as `1.200,00`. The end date is optional with `required: false`.',
    },
  ],
  api: [
    {
      component: "ChoiceQuestion",
      description:
        "Briefing or clarifying questions in a request banner: options, free text and fields, with several questions in tabs. It renders nothing while `questions` is empty.",
      props: [
        {
          name: "questions",
          type: "ChoiceQuestionItem[]",
          required: true,
          description:
            "The questions, in order. With two or more, each gets a tab.",
        },
        {
          name: "onSubmit",
          type: "(answers: ChoiceAnswers) => void",
          description:
            "Runs on Responder once every required question is answered, with money and numbers formatted.",
        },
        {
          name: "onCancel",
          type: "() => void",
          description: "Adds the Cancelar button, in both densities.",
        },
        {
          name: "value",
          type: "ChoiceAnswers",
          description:
            "The answers, when controlled: your app keeps them as the conversation's draft.",
        },
        {
          name: "defaultValue",
          type: "ChoiceAnswers",
          description: "The answers it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(answers: ChoiceAnswers) => void",
          description: "Runs on every change, with all the answers.",
        },
        {
          name: "status",
          type: '"open" | "sending"',
          default: '"open"',
          description: "Whether the answers are on their way.",
          values: [
            { name: "open", description: "Waiting for the answers." },
            {
              name: "sending",
              description:
                "The controls turn off, Responder spins and the banner is `aria-busy`.",
            },
          ],
        },
        {
          name: "label",
          type: "string",
          description:
            'The banner\'s name. By default "Pergunta", or "3 perguntas" with several.',
        },
        {
          name: "summary",
          type: "string",
          description:
            "The subject of the collapsed banner. With a single question, it defaults to the prompt.",
        },
        {
          name: "defaultIndex",
          type: "number",
          default: "0",
          description: "The question it opens on, with several.",
        },
        {
          name: "draftSaved",
          type: "boolean",
          description:
            'Your app saved the draft: the header shows "Rascunho salvo, 1 de 3", counting the answered questions.',
        },
        {
          name: "onDictate",
          type: "(questionId: string) => void",
          description:
            "Adds the microphone to the free text fields. Your app records and writes the text into `value`.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            "Why the answers did not go, such as a network failure. It shows under the question.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            "What screen readers hear when it changes, such as the answer was sent.",
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            "In default density, reads the banner's label and summary when it shows up and when they change. Pass `false` for a request restored with the conversation.",
        },
        {
          name: "density",
          type: '"default" | "compact"',
          default: '"default"',
          description: "Where the question sits.",
          values: [
            {
              name: "default",
              description: "In its own request banner, above the composer.",
            },
            {
              name: "compact",
              description:
                "Inside another card that already shows the question: no banner, the prompt only for screen readers, 13px text and 28px buttons.",
            },
          ],
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the question's banner is open, with `onOpenChange`. Compact density has no banner.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "Whether the banner starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or collapses the banner.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner, or the wrapper in compact.",
        },
      ],
    },
    {
      component: "ChoiceQuestionItem",
      description: "One question of `questions`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "The key of its answer in `ChoiceAnswers`.",
        },
        {
          name: "prompt",
          type: "string",
          required: true,
          description: "The question, as the person reads it.",
        },
        {
          name: "kind",
          type: '"single" | "multiple" | "text" | "fields"',
          default: '"single"',
          description: "What kind of answer it takes.",
          values: [
            { name: "single", description: "One of the `options`." },
            { name: "multiple", description: "Any number of the `options`." },
            { name: "text", description: "Free text only." },
            {
              name: "fields",
              description: "Money, numbers or dates, from `fields`.",
            },
          ],
        },
        {
          name: "title",
          type: "string",
          description:
            'The short name of its tab, such as "Objetivo". By default "Pergunta 2".',
        },
        {
          name: "required",
          type: "boolean",
          default: "true",
          description:
            "Optional questions show Opcional and can be left blank, but not with a wrong field or an empty Outra….",
        },
        {
          name: "options",
          type: "{ value: string; label: string; description?: string }[]",
          description: "The choices. The first nine get the keys 1 to 9.",
        },
        {
          name: "other",
          type: "{ label?: string; inputLabel: string; placeholder?: string }",
          description:
            "Adds Outra… (or `label`), which opens a text field named `inputLabel`. Picked, it counts only with text.",
        },
        {
          name: "textLabel",
          type: "string",
          default: '"Sua resposta"',
          description: "The name of the free text field, for screen readers.",
        },
        {
          name: "placeholder",
          type: "string",
          default: '"Escreva sua resposta…"',
          description: "The placeholder of the free text field.",
        },
        {
          name: "fields",
          type: "QuestionField[]",
          description: 'The fields of a `kind: "fields"` question.',
        },
      ],
    },
    {
      component: "QuestionField",
      description:
        "A field of a `fields` question. Its value is always a string.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "The key of its value in the answer's `fields`.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name above the field. A field alone in its question is named by the prompt.",
        },
        {
          name: "type",
          type: '"money" | "date" | "number"',
          required: true,
          description: "What the field takes.",
          values: [
            {
              name: "money",
              description:
                "Reais in the pt-BR format, with R$ in front: 1.200 becomes 1.200,00.",
            },
            { name: "number", description: "A plain number, such as 3." },
            {
              name: "date",
              description: "A date picker; the value is ISO, 2026-12-24.",
            },
          ],
        },
        {
          name: "description",
          type: "string",
          description: "A hint under the field.",
        },
        {
          name: "placeholder",
          type: "string",
          description: 'The placeholder. Money defaults to "0,00".',
        },
        {
          name: "min",
          type: "number | string",
          description: "The lowest value: a number, or an ISO date for a date.",
        },
        {
          name: "max",
          type: "number | string",
          description:
            "The highest value: a number, or an ISO date for a date.",
        },
        {
          name: "required",
          type: "boolean",
          default: "true",
          description: "Whether the question needs this field filled.",
        },
        {
          name: "validate",
          type: "(value: string) => string | undefined",
          description:
            'Your own check, returning the error: "O Meta Ads pede pelo menos R$ 6,00 por dia".',
        },
      ],
    },
    {
      component: "QuestionAnswer",
      description:
        "The answer to one question. `ChoiceAnswers` maps each question `id` to one of these. It is not the `QuestionAnswer` of `request-record`, which is the text a `QuestionRecord` shows.",
      props: [
        {
          name: "choices",
          type: "string[]",
          description:
            'The `value` of each picked option, with `OTHER_CHOICE` (`"__other"`, exported by the item) for Outra….',
        },
        {
          name: "other",
          type: "string",
          description: "The text of Outra….",
        },
        {
          name: "text",
          type: "string",
          description: "The answer of a `text` question.",
        },
        {
          name: "fields",
          type: "Record<string, string>",
          description: "The value of each field, by its `id`.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner named "Pergunta" or "3 perguntas", read when it shows up. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "Each question is a `fieldset` whose `legend` is the prompt, followed by Opcional or Escolha quantos quiser. The options are buttons with `aria-pressed`.",
    "Inside the question, keys 1 to 9 pick an option when the focus is not in a text field, and each option declares its key with `aria-keyshortcuts`. Enter in a text field moves on or sends, and Shift+Enter breaks the line.",
    'The tabs sit in a group named Perguntas, with `aria-pressed` on the current one and ", respondida" for screen readers on the answered ones. Próxima and Voltar move the focus to the picked option or the first control of the new question, and picking Outra… moves it to its text field.',
    'While it cannot be sent, Responder stays focusable with `aria-disabled`, and the reason, such as "Falta responder: Orçamento", is in its `title` and in a hidden text linked by `aria-describedby`.',
    "Each field is named by its label, with the hint and the error linked by `aria-describedby` and `aria-invalid` on a wrong value.",
    "`announcement` is read in a polite live region; in compact density the error has a live region of its own.",
  ],
}
