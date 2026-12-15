import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "waits-for-confirmation",
      title: "From a button, waiting for the app",
      description:
        "`SchedulePost` opens the picker in a popover. On its own it closes as soon as `onSchedule` runs; to wait until your app confirms, control `open`, hold the close that comes with scheduling and pass `scheduling`, which spins the button. Once scheduled, `triggerLabel` and `submitLabel` switch to changing the time.",
    },
    {
      id: "loading-suggestions",
      title: "Scheduling a change, with suggestions still loading",
      description:
        "`loadingSuggestions` holds empty rows where the suggestions go, while the calendar and the time already work; Buscar sugestões de novo loads them again. `label` and `submitLabel` turn the picker into one for pausing a campaign.",
    },
    {
      id: "time-zone",
      title: "Typed time, conflicts and the account's time zone",
      description:
        "The account is in Lisbon: `timeZone` decides what today is and what has passed, and `timeZoneLabel` stays under the time. Type 19h and press Enter for a time that already has a post in `conflicts` (the button becomes Agendar mesmo assim), 25h for an invalid time, or pick today and type 17h for one that has passed.",
    },
  ],
  api: [
    {
      component: "SchedulePost",
      description:
        "A button that opens the `SchedulePicker` in a popover. It takes every prop of `SchedulePicker`, plus these.",
      props: [
        {
          name: "triggerLabel",
          type: "string",
          default: '"Agendar"',
          description: 'The text of the button, such as "Enviar depois…".',
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the popover is open. Control it to keep it open while your app confirms.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the popover opens or closes. Scheduling calls `onSchedule` and then asks for `false`.",
        },
        {
          name: "busy",
          type: "boolean",
          description:
            "The answer chosen with this button is on its way, in the request around it: the button turns off and spins. For another answer on its way, pass `disabled` instead.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns the button off. It stays in the Tab order, with `aria-disabled`.",
        },
      ],
    },
    {
      component: "SchedulePicker",
      description:
        "The day and time of a post: suggestions on top, a calendar, the time and its time zone, and a note for a conflict or a time that has passed. It renders a `section`.",
      props: [
        {
          name: "now",
          type: "string | Date | number",
          required: true,
          description: "The current time, to tell today and what has passed.",
        },
        {
          name: "onSchedule",
          type: "(value: ScheduleValue) => void",
          description:
            "Runs on the submit button, with `{ date, time }`. The button stays off until there is a day and a time that has not passed.",
        },
        {
          name: "value",
          type: "ScheduleValue | null",
          description: "The chosen day and time, when controlled.",
        },
        {
          name: "defaultValue",
          type: "ScheduleValue | null",
          description: "The day and time it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: ScheduleValue | null) => void",
          description:
            "Runs when a suggestion, a day or a valid time is picked.",
        },
        {
          name: "suggestions",
          type: "ScheduleSuggestion[]",
          description:
            "The times suggested from the audience, as radios above the calendar.",
        },
        {
          name: "loadingSuggestions",
          type: "boolean",
          description:
            "The suggestions are still coming: three empty rows take their place, and the calendar already works.",
        },
        {
          name: "conflicts",
          type: "ScheduleConflict[]",
          description:
            'Other posts already booked. Landing on the same time shows a warning, and the button becomes "Agendar mesmo assim".',
        },
        {
          name: "timeZone",
          type: "string",
          default: '"America/Sao_Paulo"',
          description:
            "The account's time zone, which decides what today is and what has passed.",
        },
        {
          name: "timeZoneLabel",
          type: "string",
          default: '"Horário de Brasília"',
          description: "The time zone as written under the time, always.",
        },
        {
          name: "scheduling",
          type: "boolean",
          description: "The schedule is on its way: the button spins.",
        },
        {
          name: "submitLabel",
          type: "string",
          default: '"Agendar"',
          description: "The text of the submit button.",
        },
        {
          name: "label",
          type: "string",
          default: '"Agendar publicação"',
          description: "The name of the picker, and of the popover.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the picker.",
        },
      ],
    },
    {
      component: "ScheduledPost",
      description:
        "What stays on the post after scheduling: a tag with the day and time, with edit and cancel. It takes the attributes of a `div`.",
      props: [
        {
          name: "value",
          type: "ScheduleValue",
          required: true,
          description:
            'The day and time, shown as "Agendado · sex, 11 dez, 18:00".',
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: 'The post: "Carrossel do Kit Natal".',
        },
        {
          name: "icon",
          type: "Icon",
          description: "The network's Tabler icon.",
        },
        {
          name: "image",
          type: "{ src: string; alt: string }",
          description: "A thumbnail of the post.",
        },
        {
          name: "onEdit",
          type: "() => void",
          description: "Adds Editar, named Editar horário for screen readers.",
        },
        {
          name: "onCancel",
          type: "() => void",
          description:
            "Adds Cancelar, named Cancelar agendamento for screen readers.",
        },
      ],
    },
    {
      component: "ScheduleAction",
      description:
        "The schedule button that `ActionApproval` and `BudgetProposal` use: with `picker` it is a `SchedulePost`, without it a plain button.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The text of the button.",
        },
        {
          name: "picker",
          type: 'Omit<SchedulePickerProps, "onSchedule">',
          description:
            "Makes the button open the picker in a popover. Without it, the button only calls `onSchedule`.",
        },
        {
          name: "onSchedule",
          type: "(value?: ScheduleValue) => void",
          description:
            "Runs with the chosen `{ date, time }`, or with nothing when there is no `picker`.",
        },
        {
          name: "busy",
          type: "boolean",
          description: "Spins the button and turns it off.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Turns the button off.",
        },
      ],
    },
    {
      component: "ScheduleSuggestion",
      description:
        "One of `suggestions`: a `ScheduleValue` with why it was suggested. `ScheduleValue` is `{ date, time }`, with the day in ISO and the time as 18:00.",
      props: [
        {
          name: "date",
          type: "string",
          required: true,
          description: "The day, in ISO: 2026-12-11.",
        },
        {
          name: "time",
          type: "string",
          required: true,
          description: 'The time: "18:00".',
        },
        {
          name: "reason",
          type: "string",
          description: 'Why this time: "seu público mais ativo".',
        },
        {
          name: "activity",
          type: "number",
          description:
            "How active the audience is then, from 0 to 1, drawn as a small bar.",
        },
      ],
    },
    {
      component: "ScheduleConflict",
      description: "One of `conflicts`: a `ScheduleValue` with what is booked.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: 'What is already booked then: "Reels do Kit Natal".',
        },
      ],
    },
  ],
  accessibility: [
    'The picker is a `section` named by `label`, "Agendar publicação" by default; in `SchedulePost` the popover carries the same name.',
    "The suggestions are a radio group named Sugestões para o seu público: the arrow keys move between them and pick, and Enter picks the focused one. While they load, the empty rows are a single image named Buscando os horários do seu público….",
    "The calendar is a grid: the arrow keys move between days and Enter picks one. Days before today are off, and today is marked with `aria-current`.",
    "The time field is labeled Hora and described by the time zone and the note. It takes 18, 18h, 18h30 or 18:30 and is checked only on Enter or when leaving the field, so the note does not interrupt typing.",
    "The note, a conflict, a time that has passed or an invalid time, is read in a polite live region, and a time that cannot be scheduled sets `aria-invalid`.",
    "The submit button stays in the Tab order with `aria-disabled` while there is no valid day and time, with the reason in its `title`.",
  ],
}
