import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "low-risk",
      title: "Low risk, without asking again",
      description:
        "Hiding spam can skip the question next time: `dontAskAgain` adds the checkbox, and here the record says Aprovado nesta conversa when it is checked. `extraAction` sits between the two answers, switching the `ApprovalFacts` from the summary to the comments.",
    },
    {
      id: "ask-someone-else",
      title: "Asking someone else",
      description:
        '`delegates` adds the ⋯ menu Pedir aprovação a…. Pick Bruno: with `status="waiting"` and `waitingFor`, the header reads Aguardando Bruno with his initials and when it was sent. Lembrar sets `reminded`, and Cancelar pedido brings the request back to you.',
    },
    {
      id: "confirm-and-retry",
      title: "A second yes, then an error",
      description:
        '`confirmation` asks again in an alert dialog before `onApprove`. The first try fails: `status="error"` shows `error` in the banner and turns the approve button into Tentar de novo, which calls `onRetry` without asking again. The second try goes through.',
    },
    {
      id: "expired",
      title: "Expired",
      description:
        'With `status="expired"` the header says Aprovação expirada and only two answers are left: Dispensar calls `onDismiss`, and Escolher outro horário opens the `schedulePicker` and calls `onSchedule` with the new time.',
    },
  ],
  api: [
    {
      component: "ActionApproval",
      description:
        "A request banner that asks for a yes before anything leaves the app, and the record that stays after the answer. The title states the consequence and the approve button names it.",
      props: [
        {
          name: "summary",
          type: "string",
          required: true,
          description:
            'The subject in the collapsed header, such as "Publicar no Instagram @lumicosmeticos".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description:
            'The consequence in plain words: "Publicar no Instagram @lumicosmeticos agora".',
        },
        {
          name: "audience",
          type: "ReactNode",
          description:
            'Who will see it, or what happens next: "Visível para 12,4 mil seguidores".',
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The preview of what will happen, in a card: an `ApprovalPost` or `ApprovalFacts`.",
        },
        {
          name: "approveLabel",
          type: "string",
          required: true,
          description:
            'The yes, naming the consequence: "Publicar 1 post", "Ocultar 3 comentários".',
        },
        {
          name: "denyLabel",
          type: "string",
          required: true,
          description: 'The no, on the left: "Não publicar".',
        },
        {
          name: "status",
          type: '"pending" | "resolving" | "waiting" | "approved" | "declined" | "expired" | "error"',
          default: '"pending"',
          description: "Where the request is. Your app moves it.",
          values: [
            {
              name: "pending",
              description: "Waiting on the person, with every answer.",
            },
            {
              name: "resolving",
              description:
                "The answer is on its way: the buttons turn off, the `choice` one spins, and the banner is `aria-busy`.",
            },
            {
              name: "waiting",
              description:
                "Someone else approves: with `waitingFor`, the header names them, and the answers become Lembrar and Cancelar pedido.",
            },
            {
              name: "approved",
              description: "The banner leaves and `resolution` stays.",
            },
            {
              name: "declined",
              description: "The banner leaves and `resolution` stays.",
            },
            {
              name: "expired",
              description:
                "Nobody answered in time: Aprovação expirada with a clock, Dispensar and, with `onSchedule`, Escolher outro horário.",
            },
            {
              name: "error",
              description:
                'Applying failed: the banner shows `error`, or "Não deu para concluir. Tente de novo.", and the yes becomes Tentar de novo.',
            },
          ],
        },
        {
          name: "choice",
          type: '"approve" | "schedule" | "deny"',
          description:
            "The button that spins while `resolving`. Without it, the approve button spins.",
        },
        {
          name: "onApprove",
          type: "() => void",
          description:
            "Runs on the yes, after the second yes when there is a `confirmation`.",
        },
        {
          name: "onDeny",
          type: "(reason?: string) => void",
          description:
            "Runs on the no. With `reasonPrompt` it runs after the reason step, with the text, or `undefined` when the person skips.",
        },
        {
          name: "reasonPrompt",
          type: "string",
          description:
            "Turns the no into a step: the question, a field for the reason, Pular and Enviar motivo.",
        },
        {
          name: "reasonPlaceholder",
          type: "string",
          description: "The placeholder of the reason field.",
        },
        {
          name: "onSchedule",
          type: "(value?: ScheduleValue) => void",
          description:
            "Adds Agendar, and Escolher outro horário when expired. With `schedulePicker` it gets the chosen `{ date, time }`; without it, it gets nothing and your app picks the time. Hidden after an error.",
        },
        {
          name: "schedulePicker",
          type: 'Omit<SchedulePickerProps, "onSchedule">',
          description:
            "Makes Agendar open the day and time picker in a popover: `now`, `suggestions`, `conflicts` and the rest of `SchedulePicker`.",
        },
        {
          name: "scheduleLabel",
          type: "string",
          default: '"Agendar"',
          description: "The text of the schedule button.",
        },
        {
          name: "extraAction",
          type: "{ label: string; icon?: Icon; onClick: () => void }",
          description:
            'A step between the no and the yes, such as "Revisar um por um" or "Trocar imagem".',
        },
        {
          name: "dontAskAgain",
          type: "{ label: string; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void }",
          description:
            "A checkbox under the preview to stop asking. Only for low-risk actions, such as replying to comments. Hidden while waiting.",
        },
        {
          name: "delegates",
          type: "{ id: string; label: string; icon?: Icon }[]",
          description:
            "Adds the ⋯ menu Pedir aprovação a…, with colleagues or the client by link.",
        },
        {
          name: "onDelegate",
          type: "(id: string) => void",
          description: "Runs with the `id` picked in that menu.",
        },
        {
          name: "waitingFor",
          type: "{ name: string; shortName?: string; sentAt: DateInput; now?: DateInput }",
          description:
            'Who approves, for `status="waiting"`: the header shows their initials and "Aguardando Ana · enviado há 2 h". Without it, or with an empty name, the header says Aguardando aprovação. `shortName` replaces the first name; `now` fixes the relative time, which otherwise moves every minute.',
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
            'Lembrar becomes Lembrete enviado and turns off, and screen readers hear "Lembrete enviado para Ana." unless `announcement` says something else.',
        },
        {
          name: "onCancelRequest",
          type: "() => void",
          description: "The Cancelar pedido button, while waiting.",
        },
        {
          name: "onDismiss",
          type: "() => void",
          description: "The Dispensar button, when expired.",
        },
        {
          name: "error",
          type: "ReactNode",
          description:
            "What went wrong, in the banner's error box. It also turns the yes into Tentar de novo.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Runs on Tentar de novo, without a second confirmation.",
        },
        {
          name: "confirmation",
          type: "{ title: string; description?: ReactNode; confirmLabel: string; cancelLabel?: string }",
          description:
            'Asks for a second yes in an alert dialog before `onApprove`, for high stakes. `cancelLabel` defaults to "Voltar".',
        },
        {
          name: "resolution",
          type: "ReactNode",
          description:
            "What stays in the conversation once approved or declined, such as an `ApprovalRecord` and an `ActionReceipt`.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear when the request changes, such as "Aprovado. O post foi publicado."',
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
            "Controls whether the banner is open; pair it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "The open state on mount, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Called with the new state when the person opens or collapses the banner.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the banner's `section`.",
        },
      ],
    },
    {
      component: "ApprovalPost",
      description:
        "The thumbnail of a post: up to 3 images (1 in a narrow card), the caption in two lines and a link to the full preview. It takes the attributes of a `div`.",
      props: [
        {
          name: "images",
          type: "ReadonlyArray<{ src: string; alt: string }>",
          required: true,
          description: "The images of the post. Each needs its `alt`.",
        },
        {
          name: "meta",
          type: "ReactNode",
          required: true,
          description:
            'The account and the format: "@lumicosmeticos · Carrossel com 3 imagens".',
        },
        {
          name: "caption",
          type: "string",
          required: true,
          description: "The caption, cut at two lines.",
        },
        {
          name: "icon",
          type: "Icon",
          description:
            "The network's Tabler icon, such as `IconBrandInstagram`.",
        },
        {
          name: "previewHref",
          type: "string",
          description:
            'Adds the link to the full preview. A "#id" on the same page scrolls to that block and moves the focus to it.',
        },
        {
          name: "previewLabel",
          type: "string",
          default: '"Ver prévia"',
          description: "The text of that link.",
        },
      ],
    },
    {
      component: "ApprovalFacts",
      description:
        "The numbers or details of the action, as label and value pairs. It renders a `dl`.",
      props: [
        {
          name: "items",
          type: "ReadonlyArray<{ label: string; value: ReactNode }>",
          required: true,
          description: "The pairs, in order. Labels must be unique.",
        },
      ],
    },
  ],
  accessibility: [
    'It is a request banner: a `section` named "Aprovação necessária", "Aguardando Bruno" or "Aprovação expirada", read when it shows up. Inside a `ChatScreen`, Alt+A reaches it from the composer.',
    "No shortcut approves: the person presses the button that names the consequence, and with `confirmation` confirms again in an alert dialog, where Voltar backs out.",
    "While `resolving`, the buttons stay in the Tab order with `aria-disabled`, the chosen one shows a spinner, and the banner has `aria-busy`.",
    "Declining with `reasonPrompt` moves the focus to the reason field, named by the visible question and described as optional.",
    "Picking someone in the ⋯ menu or pressing Cancelar pedido swaps the buttons; the focus moves to the banner's header, which names the new step.",
    "Once approved or declined, the banner leaves and `resolution` takes the focus if the focus was in the banner. `announcement` and the reminder are read in a polite live region.",
    "`ApprovalFacts` is a description list, so each label is read with its value. The Ver prévia link of `ApprovalPost` scrolls without animation when the person prefers reduced motion.",
  ],
}
