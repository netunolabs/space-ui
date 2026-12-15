import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "adjust-values",
      title: "Adjusting the values",
      description:
        "Ajustar turns the Proposto column into fields: type a value, press Enter to round it and move to the next, and Escape or Concluir ajuste to finish. `value` and `onValueChange` are controlled here so the app can write the `totalNote`; the approve button always counts the lines that change.",
    },
    {
      id: "partial",
      title: "Applied in part",
      description:
        'The first try applies only part: with `status="partial"` and a `result` on each line, the table switches to Antes, Agora and Resultado, the failed line shows its `reason`, and `error` is read assertively. Tentar de novo calls `onRetry`; Desfazer o que entrou calls `onUndo`, and here an undone receipt takes the banner\'s place.',
    },
    {
      id: "stale",
      title: "Out of date",
      description:
        "Someone changed a value after the proposal: `stale` says who and when, the line's `previous` value shows struck through, and approving stays off until Atualizar. Here `onRefresh` loads new lines and clears `stale`.",
    },
    {
      id: "over-limit",
      title: "Above your limit",
      description:
        '`overLimit` adds the warning and turns the yes into Pedir aprovação a Carla, and a `limit` at 90% or more turns amber. Here `onRequestApproval` moves to `status="waiting"` with `waitingFor`: the header reads Aguardando Carla · enviado agora with her initials, and the answers become Lembrar and Cancelar pedido, as in `ActionApproval`.',
    },
  ],
  api: [
    {
      component: "BudgetProposal",
      description:
        'A request banner, "Proposta de orçamento", that moves daily budget between campaigns: a table with before, after and the change, the total, the impact and the limit. The approve button always says how many changes it applies.',
      props: [
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            'The subject in the collapsed header: "Mover R$ 400/dia para o Remarketing de carrinho".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The proposal in one sentence.",
        },
        {
          name: "reason",
          type: "ReactNode",
          description: "Why, in one or two lines, with the source of the data.",
        },
        {
          name: "lines",
          type: "BudgetLine[]",
          required: true,
          description: "One row per campaign or ad set.",
        },
        {
          name: "status",
          type: '"proposed" | "applying" | "waiting" | "applied" | "partial" | "declined"',
          default: '"proposed"',
          description: "Where the proposal is. Your app moves it.",
          values: [
            {
              name: "proposed",
              description:
                "Waiting for an answer: Recusar, Ajustar, Agendar para… with `onSchedule`, and the yes.",
            },
            {
              name: "applying",
              description:
                "The yes is on its way: the buttons turn off, each changed line spins, and the banner is `aria-busy`.",
            },
            {
              name: "waiting",
              description:
                "Someone else approves, after `onRequestApproval`: with `waitingFor`, the header names them, and the answers become Lembrar and Cancelar pedido.",
            },
            {
              name: "applied",
              description:
                "The banner leaves and `resolution` stays, such as an `ActionReceipt` with undo.",
            },
            {
              name: "partial",
              description:
                "Only some lines went through: the table shows the result of each changed line, `error` is read assertively, and the answers become Desfazer o que entrou and Tentar de novo.",
            },
            {
              name: "declined",
              description: "The banner leaves and `resolution` stays.",
            },
          ],
        },
        {
          name: "onApprove",
          type: "(value: BudgetValues) => void",
          description:
            "Runs on the yes, after the second yes when there is a `confirmation`. It gets the value of every line, adjusted or proposed.",
        },
        {
          name: "onDecline",
          type: "() => void",
          description: "The Recusar button.",
        },
        {
          name: "value",
          type: "BudgetValues",
          description:
            "Only the values the person adjusted, as a `Record<string, number>` of line `id` to reais per day. The other lines keep their `proposed`.",
        },
        {
          name: "defaultValue",
          type: "BudgetValues",
          description: "The adjusted values it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: BudgetValues) => void",
          description: "Runs as the person types in a field.",
        },
        {
          name: "adjusting",
          type: "boolean",
          description:
            "Whether the Proposto column is made of fields. Pass it with `onAdjustingChange`.",
        },
        {
          name: "defaultAdjusting",
          type: "boolean",
          default: "false",
          description: "Whether it starts adjusting, when uncontrolled.",
        },
        {
          name: "onAdjustingChange",
          type: "(adjusting: boolean) => void",
          description: "Runs on Ajustar, on Concluir ajuste and on Escape.",
        },
        {
          name: "totalNote",
          type: "ReactNode",
          description: 'After "Total diário", such as "+R$ 5.600 até 24/12".',
        },
        {
          name: "effect",
          type: "{ label: ReactNode; icon?: Icon }",
          description:
            'The expected impact under the table, such as "Efeito esperado: CPA médio −8% (estimativa)". Hidden while adjusting.',
        },
        {
          name: "limit",
          type: "BudgetLimit",
          description:
            'The account\'s monthly cap: "Dentro do limite mensal de R$ 40.000 (usado 78%)", in amber from 90% on.',
        },
        {
          name: "overLimit",
          type: "BudgetOverLimit",
          description:
            "The change is above what the person can approve: a warning, and the yes becomes Pedir aprovação a…, which calls `onRequestApproval`.",
        },
        {
          name: "onRequestApproval",
          type: "() => void",
          description:
            'The Pedir aprovação a… button, with `overLimit`. Move to `status="waiting"` so the request does not go out twice.',
        },
        {
          name: "waitingFor",
          type: "{ name: string; shortName?: string; sentAt: DateInput; now?: DateInput }",
          description:
            'Who approves, for `status="waiting"`: the header shows their initials and "Aguardando Carla · enviado agora". Without it, or with an empty name, the header says Aguardando aprovação. `shortName` replaces the first name; `now` fixes the relative time, which otherwise moves every minute.',
        },
        {
          name: "onRemind",
          type: "() => void",
          description: "The Lembrar button, while waiting.",
        },
        {
          name: "reminded",
          type: "boolean",
          description:
            'Lembrar becomes Lembrete enviado and turns off, and screen readers hear "Lembrete enviado para Carla." unless `announcement` says something else.',
        },
        {
          name: "onCancelRequest",
          type: "() => void",
          description:
            "The Cancelar pedido button, while waiting. Move back to `proposed`.",
        },
        {
          name: "stale",
          type: "ReactNode",
          description:
            'The values changed since the proposal: "Ana alterou o Remarketing às 14:28." It shows a note with Atualizar, hides Ajustar, the schedule button and the total, and keeps the yes off.',
        },
        {
          name: "onRefresh",
          type: "() => void",
          description: "The Atualizar button of the `stale` note.",
        },
        {
          name: "onSchedule",
          type: "(value?: ScheduleValue) => void",
          description:
            "Adds Agendar para…, hidden while adjusting or out of date. With `schedulePicker` it gets the chosen `{ date, time }`.",
        },
        {
          name: "schedulePicker",
          type: 'Omit<SchedulePickerProps, "onSchedule">',
          description:
            "Makes Agendar para… open the day and time picker in a popover. See Schedule picker.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            'What did not go through, when `status="partial"`. By default "Parte das alterações não entrou."',
        },
        {
          name: "onUndo",
          type: "() => void",
          description: "Desfazer o que entrou, when partial.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Tentar de novo, when partial.",
        },
        {
          name: "confirmation",
          type: "{ title: string; description?: ReactNode; confirmLabel: string; cancelLabel?: string }",
          description:
            'Asks for a second yes in an alert dialog before `onApprove`, such as "Vai alterar 3 campanhas no Meta Ads."',
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation once applied or declined: the receipt with undo, or the record.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when it changes, such as "Orçamento alterado no Meta Ads."',
        },
        {
          name: "announce",
          type: "boolean",
          default: "true",
          description:
            "Reads the banner's label and summary when it shows up and when they change. Pass `false` for a request restored with the conversation.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the proposal is expanded. Pass it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "Whether it starts expanded, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the proposal expands or collapses.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner.",
        },
      ],
    },
    {
      component: "BudgetLine",
      description: "One row of `lines`. Amounts are reais per day.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "The key of the line in `value`.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description: "The campaign or ad set.",
        },
        {
          name: "current",
          type: "number",
          required: true,
          description: "Today's daily budget.",
        },
        {
          name: "proposed",
          type: "number",
          required: true,
          description:
            "The proposed daily budget. Equal to `current`, the line shows sem mudança.",
        },
        {
          name: "previous",
          type: "number",
          description:
            "The value when the proposal was made, if it changed since: shown struck through under `current`.",
        },
        {
          name: "result",
          type: '"applied" | "failed"',
          description: 'What happened to the line, for `status="partial"`.',
        },
        {
          name: "reason",
          type: "string",
          description:
            'Why it failed: "O Meta Ads recusou: a campanha está em revisão."',
        },
      ],
    },
    {
      component: "BudgetLimit",
      description: "The value of `limit`.",
      props: [
        {
          name: "monthly",
          type: "number",
          required: true,
          description: "The account's monthly cap, in reais.",
        },
        {
          name: "usedPercent",
          type: "number",
          required: true,
          description:
            "How much of the cap is used with the proposal. From 90 on, the note turns amber.",
        },
      ],
    },
    {
      component: "BudgetOverLimit",
      description: "The value of `overLimit`.",
      props: [
        {
          name: "approver",
          type: "string",
          required: true,
          description:
            'Who approves above the person\'s limit. "Ana Ribeiro" makes the button "Pedir aprovação a Ana".',
        },
        {
          name: "message",
          type: "ReactNode",
          required: true,
          description: "The warning that explains the limit.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner named "Proposta de orçamento" or "Aguardando Carla", read when it shows up and again when the label changes. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "Asking for approval or cancelling the request swaps the buttons; the focus moves to the banner's header, which names the new step.",
    'The table has a hidden caption, column headers and the campaign as the header of each row. A change is read in full, such as "+R$ 400, aumenta 400 reais por dia", and only an increase gets color, so a cut does not look like an error.',
    'While adjusting, each field is named "Proposto para Reels do Kit Natal, em reais por dia". Enter rounds the value, announces the new daily total and moves to the next field; Escape ends the adjustment, returns the focus to the Ajustar button and announces "Ajuste concluído."',
    "When the table does not fit even in the narrow layout, it becomes a focusable region named by its caption, so the keyboard can scroll it.",
    "A blocked yes, out of date or with nothing to apply, stays in the Tab order with `aria-disabled`; the reason to refresh is in its `title`. Atualizar leaves with the note, so it hands the focus to the yes.",
    "A partial result reads its error assertively, and the yes turns into Tentar de novo in the same place, keeping the focus. Once applied or declined, `resolution` takes the focus if the focus was in the banner, and `announcement` is read in a polite live region.",
  ],
}
