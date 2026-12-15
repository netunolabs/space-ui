import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "agent-delivery",
      title: "What the agent delivers",
      description:
        '`from="agent"` aligns the attachments to the left with larger thumbnails. `onOpenFile` turns each file chip into a button, and `onDownload` adds "Baixar" to the viewer the thumbnails open.',
    },
    {
      id: "uploading",
      title: "While the upload runs",
      description:
        'Each `MediaItem` with `pending` shows a pulsing frame, and its name gains ", carregando". Here the bubble is `delivery="sending"` until the upload ends.',
    },
    {
      id: "generating-image",
      title: "An image the agent is still making",
      description:
        "`MessageImage` with `pending` holds the frame of the `width` and `height` you pass, so the reply does not jump when the image arrives. Click the button to generate another one.",
    },
    {
      id: "conversation-gallery",
      title: "One viewer for the whole conversation",
      description:
        "`onOpenMedia` and `onOpen` hand the click to your app, which opens a single `ImageViewer` with every image of the chat. The arrows then go from the person's photos to the agent's image.",
    },
  ],
  api: [
    {
      component: "MessageAttachments",
      description:
        "The media and files of one message, below its text. Thumbnails come first, then the file chips. With no media and no files it renders nothing.",
      props: [
        {
          name: "from",
          type: '"person" | "agent"',
          default: '"person"',
          description: "Who sent them, which sets the side and the size.",
          values: [
            {
              name: "person",
              description:
                "Right-aligned, with 80px-tall thumbnails, under the person's bubble.",
            },
            {
              name: "agent",
              description:
                "Left-aligned, with 96px-tall thumbnails, for what the agent delivers.",
            },
          ],
        },
        {
          name: "media",
          type: "MediaItem[]",
          default: "[]",
          description:
            "Photos and videos, as thumbnails that open the viewer. A video shows a play mark and its `duration`; without a `poster`, the thumbnail is its first frame. The fields are listed on the image lightbox page.",
        },
        {
          name: "files",
          type: "FileAttachment[]",
          default: "[]",
          description:
            "Files, as chips with the icon of their kind, the name and the size. A long name is cut, and the full one shows on hover.",
        },
        {
          name: "onOpenMedia",
          type: "(index: number, item: MediaItem) => void",
          description:
            "Opens the media in your own viewer, such as a gallery of the whole conversation. Without it, a click opens the built-in full screen viewer with this message's media.",
        },
        {
          name: "onOpenFile",
          type: "(file: FileAttachment, index: number) => void",
          description:
            "Turns each file chip into a button. Without it, the chips are plain labels.",
        },
        {
          name: "onDownload",
          type: "(item: MediaItem, index: number) => void",
          description:
            'Adds "Baixar" to the built-in viewer. It has no effect with `onOpenMedia`, since the viewer is then yours.',
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the wrapper, which has `mt-2` to sit below the text. Other `div` props, such as `id` or `aria-label`, go to the wrapper too.",
        },
      ],
    },
    {
      component: "MessageImage",
      description:
        "One image inside the agent's reply, in the flow of the text, up to `max(384px, 50vh)` tall. A click opens it full screen.",
      props: [
        {
          name: "src",
          type: "string",
          description:
            'The image. Without it and without `pending`, or when it fails to load, the frame says "Imagem indisponível".',
        },
        {
          name: "alt",
          type: "string",
          description:
            'Describes the image, as the markdown does. Without it, the image is named "Imagem".',
        },
        {
          name: "width",
          type: "number",
          description:
            "The width in pixels. With `height`, the frame keeps the ratio before the image loads; a ratio slightly off crops the image instead of leaving a band.",
        },
        {
          name: "height",
          type: "number",
          description: "The height in pixels, with `width`.",
        },
        {
          name: "pending",
          type: "boolean",
          default: "false",
          description:
            "Still generating or uploading: a pulsing frame of the reserved size, or 4:5 without `width` and `height`.",
        },
        {
          name: "onOpen",
          type: "() => void",
          description:
            "Opens the image in your own viewer. Without it, a click opens the built-in one.",
        },
        {
          name: "onDownload",
          type: "(item: MediaItem, index: number) => void",
          description: 'Adds "Baixar" to the built-in viewer.',
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the frame.",
        },
      ],
    },
    {
      component: "FileAttachment",
      description: "The shape of each item in `files`.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The file name with its extension, such as `briefing-natal.pdf`. The extension picks the icon: PDF, spreadsheet, text, image, video, audio or archive.",
        },
        {
          name: "size",
          type: "number",
          description:
            "The size in bytes, shown after the name as `240 KB`. Without it, the chip shows only the name.",
        },
        {
          name: "type",
          type: "string",
          description:
            "The MIME type, such as `application/pdf`. It picks the icon only when the extension is unknown, since browsers often send a `.csv` as `text/plain`.",
        },
      ],
    },
  ],
  accessibility: [
    'Each thumbnail is a button named after the file `name`, or the `alt` without one. The state joins the name: ", carregando", ", imagem indisponível" or ", vídeo de 0:24". The picture inside has an empty `alt`, so nothing is read twice.',
    '`MessageImage` is a button named by its `alt`. While `pending` it is an image named "Carregando imagem", and with no image it reads "Imagem indisponível".',
    "File chips are buttons only with `onOpenFile`. They read the name and the size, and a `title` keeps the full name when it is cut.",
    'The built-in viewer is a modal dialog: focus starts on "Fechar", Esc closes it, and focus goes back to the thumbnail that opened it.',
    "If a `MessageImage` turns `pending` while its viewer is open, the viewer closes and focus waits on the frame, then moves back to the image when it arrives.",
    "Thumbnails, chips and the image show a focus ring on keyboard focus. With reduced motion, the loading frames stop pulsing.",
  ],
}
