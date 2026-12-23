import type { GeneralSection } from "./types"

export const generalSectionList: Omit<GeneralSection, "entries">[] = [
  {
    id: "actions",
    title: "Actions",
    lead: "What a person presses to make something happen, by mouse or by keyboard.",
  },
  {
    id: "fields",
    title: "Fields",
    lead: "Where a person types: text, passwords, codes, tags and files, with the label and the error around them.",
  },
  {
    id: "selection",
    title: "Selection",
    lead: "Where a person picks: one option or several, a number, a date or a time.",
  },
  {
    id: "overlays",
    title: "Overlays",
    lead: "What opens over the page, from a small hint to a dialog that waits for an answer.",
  },
  {
    id: "feedback",
    title: "Feedback",
    lead: "What the app tells the person back: a notice, a result or how much is left.",
  },
  {
    id: "layout",
    title: "Layout",
    lead: "The surfaces that group content and show it a part at a time.",
  },
]
