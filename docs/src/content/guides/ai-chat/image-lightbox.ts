import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "cover-picker",
      title: "Your own buttons on the media",
      description:
        'Without `inline`, the viewer covers the whole screen. `actions` adds an `ImageViewerAction` for the image on screen, here "Usar como capa" with `aria-pressed`, and `onDownload` adds "Baixar". Closing returns focus to the button that opened it.',
    },
    {
      id: "still-arriving",
      title: "While the images are still arriving",
      description:
        "An item with `pending` shows a loading tile, without the caption and without zoom, and keeps its place in the count. Here the other two variations arrive every two seconds after you open the viewer.",
    },
  ],
  api: [
    {
      component: "ImageViewer",
      description:
        "A dialog that shows one item at a time, with arrows and a counter when there are several. Images zoom up to 8x; videos get their own player.",
      props: [
        {
          name: "items",
          type: "MediaItem[]",
          required: true,
          description:
            "What the viewer pages through, in order. With one item there are no arrows and no counter; with none it renders nothing.",
        },
        {
          name: "index",
          type: "number",
          description:
            "The item on screen, counting from 0, for when your app opens the viewer at a given image. Pair it with `onIndexChange`.",
        },
        {
          name: "defaultIndex",
          type: "number",
          default: "0",
          description: "The first item on screen, when `index` is not set.",
        },
        {
          name: "onIndexChange",
          type: "(index: number) => void",
          description:
            "Called when the arrow buttons or the arrow keys switch items.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether it is open. Pair it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Opens on mount, when `open` is not set.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Called by Fechar and Esc. The viewer covers its whole area, so a press on the dark background does not close it. Closing also resets the zoom.",
        },
        {
          name: "onDownload",
          type: "(item: MediaItem, index: number) => void",
          description:
            'Adds "Baixar" next to "Fechar", for the item on screen.',
        },
        {
          name: "actions",
          type: "(item: MediaItem, index: number) => ReactNode",
          description:
            'More round buttons next to "Baixar" for the item on screen, made with `ImageViewerAction`.',
        },
        {
          name: "inline",
          type: "boolean",
          default: "false",
          description:
            "Opens inside its nearest positioned parent, such as a preview or a side panel, with an opaque background. Give that parent `relative` and `overflow-hidden`. Tab stays inside, the page around it stays usable, and a press outside does not close it.",
        },
        {
          name: "autoFocus",
          type: "boolean",
          description:
            "Only for an `inline` viewer mounted open, such as a panel restored with the page. `false` leaves focus and Tab free until it closes; the next opening takes focus as usual.",
        },
        {
          name: "title",
          type: "string",
          default: '"Imagens da conversa"',
          description:
            "The dialog's name for screen readers, such as `Mídia do post`.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the dialog that covers the screen or the frame.",
        },
      ],
    },
    {
      component: "ImageViewerAction",
      description:
        "The 44px round button over the media, the same as Fechar and the arrows. It takes the props of `Button`, such as `onClick` and `disabled`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The accessible name, in the language of your app.",
        },
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "A Tabler icon, drawn at 20px.",
        },
        {
          name: "aria-pressed",
          type: "boolean",
          description:
            "Makes it a toggle, such as a choice of cover. Pressed, the button turns light.",
        },
        {
          name: "onClick",
          type: "(event: MouseEvent) => void",
          description: "What the button does.",
        },
      ],
    },
    {
      component: "MediaItem",
      description:
        "The shape of each item, shared with `MessageAttachments` and `PostPreview`.",
      props: [
        {
          name: "alt",
          type: "string",
          required: true,
          description:
            "Describes the image for screen readers. Without `caption`, it is also the caption under the media.",
        },
        {
          name: "src",
          type: "string",
          description:
            "The image or video file. Without it and without `poster`, the item waits as if `pending`.",
        },
        {
          name: "caption",
          type: "string",
          description:
            "The line under the media, such as the prompt of a generated image.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The file name, such as `foto-kit-natal-1.jpg`, which names the thumbnail in a message.",
        },
        {
          name: "kind",
          type: '"image" | "video"',
          description: "What the item is. Without it, an image.",
          values: [
            {
              name: "image",
              description: "Zooms with the wheel, a pinch or the + and - keys.",
            },
            {
              name: "video",
              description:
                "Plays in the viewer with play, a position slider, sound and full screen. It does not zoom.",
            },
          ],
        },
        {
          name: "poster",
          type: "string",
          description:
            "The still frame of a video. Without it, thumbnails show the video's first frame.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "The length of a video in seconds, shown as `0:24` on the thumbnail and after the caption.",
        },
        {
          name: "width",
          type: "number",
          description:
            "The width in pixels. With `height`, a video keeps its ratio and a thumbnail keeps its room before loading.",
        },
        {
          name: "height",
          type: "number",
          description: "The height in pixels, with `width`.",
        },
        {
          name: "pending",
          type: "boolean",
          description:
            "Still uploading or generating: a loading tile, with no caption and no zoom.",
        },
        {
          name: "id",
          type: "string",
          description:
            "A stable key for the item in lists, next to its position. Without it, the `src` is used.",
        },
      ],
    },
  ],
  accessibility: [
    'The viewer is a dialog named by `title`, and its description lists the keys: "As setas trocam de item; + e - mudam o zoom e 0 ajusta à tela."',
    'Focus starts on "Fechar" and Tab stays inside. Full screen, the page behind is inert; `inline` only traps Tab. Esc closes, and focus returns to what opened it.',
    "Left and right arrows switch items. + or = zooms in, - zooms out and 0 fits the screen; while zoomed, the arrows pan the image instead.",
    'With several items, a status region says "Imagem 2 de 4", or "Vídeo 2 de 4", each time the item changes.',
    'The controls over the media are 44px buttons with pt-BR names: "Fechar", "Baixar", "Imagem anterior", "Próxima imagem" and, while zoomed, "Ajustar à tela". The video bar has "Tocar vídeo", the "Posição do vídeo" slider, "Tirar o som" and "Tela cheia".',
    'A loading or broken image is an image named "Carregando imagem" or "Imagem indisponível".',
    "With reduced motion, the viewer opens and closes without the fade.",
  ],
}
