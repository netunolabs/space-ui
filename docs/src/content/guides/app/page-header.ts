import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "back-button",
      title: "On a phone",
      description:
        "`leading` takes the back button. In a narrow bar the `about` line leaves, the title is cut and the buttons stay.",
    },
  ],
  api: [
    {
      component: "PageHeader",
      description:
        "The bar at the top of a page: 44px tall, the same as the `SidebarHeader`, so the two borders meet.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The page's name, or a breadcrumb that ends with it.",
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Before the name, such as a back button or the one that opens the menu on phones.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description: "An avatar, a face, an `IconTile` or an icon, at 20px.",
        },
        {
          name: "about",
          type: "ReactNode",
          description:
            "One line about the page, after the name. It leaves when the bar is narrower than 576px.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The page's buttons, on the right.",
        },
      ],
    },
  ],
  accessibility: [
    "It is a `header`, and the title is the page's level 1 heading: use one per page.",
    "The icon and the avatar are decoration: the title says where the person is.",
  ],
}
