import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "hover-actions",
      title: "Actions on hover",
      description:
        "`hoverAction` shows on hover and when the focus enters the row, and is always in view on touch. Name each button with the item, since the rows repeat it.",
    },
    {
      id: "reply-below",
      title: "Something below the row",
      description:
        "The children go below the row, outside its click area. Here the button opens a field to reply without leaving the list.",
    },
  ],
  api: [
    {
      component: "ItemList",
      description: "A titled group of rows, such as what waits for the person.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          description:
            "Above the rows. Without it, name the list with `aria-label`.",
        },
        { name: "children", type: "ReactNode", description: "The `ItemRow`s." },
      ],
    },
    {
      component: "ItemRow",
      description:
        "A row that opens something, with the buttons that act on it without opening. With no `href`, `render` or `onOpen`, it only shows.",
      attributes: false,
      props: [
        {
          name: "title",
          type: "string",
          required: true,
          description:
            "The name of the item. It is the link or the button, and covers the whole row.",
        },
        {
          name: "media",
          type: "ReactNode",
          description: "An avatar, a face or an icon, on the left.",
        },
        {
          name: "detail",
          type: "ReactNode",
          description: "Below the title, up to two lines.",
        },
        {
          name: "note",
          type: "ReactNode",
          description: "Beside the title, faint, such as the time.",
        },
        { name: "href", type: "string", description: "Where the row leads." },
        {
          name: "render",
          type: "ReactElement | function",
          description:
            'The router\'s link, such as `<Link to="/tasks" />`, in place of the `a`.',
        },
        {
          name: "onOpen",
          type: "() => void",
          description:
            "Runs on a click. Without `href` or `render`, the row is a button.",
        },
        {
          name: "action",
          type: "ReactNode",
          description: "A button on the right, always in view.",
        },
        {
          name: "hoverAction",
          type: "ReactNode",
          description:
            "Buttons that show on hover and focus, before the `action`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "Below the row, such as a field to reply.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the row's `li`.",
        },
      ],
    },
  ],
  accessibility: [
    "The list is a region named by its title, with the rows in a `ul`.",
    "Only the title is the link or the button, and its area covers the row, so the other buttons are not inside another control.",
    "Tab goes to the title and then to the buttons, and the hidden ones show when they take the focus.",
  ],
}
