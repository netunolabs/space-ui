import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "chat-components",
      title: "The kit's own words",
      description:
        "Each component that says something on its own exports its words, such as `sendButtonText`. `translate` takes the ones you change, and the rest stay in English. The components of the conversation, the dialog, the toast, the emoji picker and the command palette read theirs from here.",
    },
    {
      id: "dates",
      title: "Dates and durations",
      description:
        "`chatTimeText` holds the formats as functions: `time`, `day`, `dayTime`, `fullDate`, `relative` and `duration`. Replace the ones your language writes differently, and every date in the chat follows.",
    },
  ],
  api: [
    {
      component: "KitTextProvider",
      description:
        "Gives the translations to every component inside it. It renders no element. Providers can nest: the inner one adds to the outer one.",
      attributes: false,
      props: [
        {
          name: "texts",
          type: "KitTranslation[]",
          required: true,
          description:
            "One `translate(text, values)` per component. Keep the list outside the render, or the components below render again each time.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The app, or the part of it in that language.",
        },
      ],
    },
    {
      component: "translate",
      description:
        "A function, not a component: it pairs a component's words with yours.",
      attributes: false,
      props: [
        {
          name: "text",
          type: "KitText",
          required: true,
          description: "The words of a component, such as `sendButtonText`.",
        },
        {
          name: "values",
          type: "Partial<T>",
          required: true,
          description:
            "The words you change. The type comes from `text`, so a word that does not exist is an error.",
        },
      ],
    },
    {
      component: "defineText",
      description:
        "A function, not a component: declares the words of a component of your own, in the default language. A text that depends on a value is a function.",
      attributes: false,
      props: [
        {
          name: "defaults",
          type: "object",
          required: true,
          description:
            'The words by key, such as `{ drop: "Drop the photos here" }`.',
        },
      ],
    },
    {
      component: "useKitText",
      description:
        "The hook a component reads its words with: the translated ones inside a provider, the defaults outside.",
      attributes: false,
      props: [
        {
          name: "text",
          type: "KitText",
          required: true,
          description: "What `defineText` returned.",
        },
      ],
    },
  ],
  accessibility: [
    "The words include the ones only screen readers get, such as the names of icon buttons and the announcements: translate them along with the visible ones.",
    "Set `lang` on the page, or on the part in another language, so screen readers pronounce it right.",
    "The list and the functions in it live in a client file: a server component can't pass functions to the provider.",
  ],
}
