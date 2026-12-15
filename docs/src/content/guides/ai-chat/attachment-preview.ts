import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "undo-remove",
      title: "Remove with undo",
      description:
        '`onRestore` turns removing into a toast with "Desfazer", which hands the item back as it was; your app puts it in place, here where it was before. A video shows its `duration` over the poster.',
    },
    {
      id: "upload-check",
      title: "Checking files before they upload",
      description:
        "The composer's `onFiles` decides what comes in. This agent reads PDF, CSV and XLSX up to 10 MB: the rest goes to `error`, and the accepted files show `uploading` until they finish. Meanwhile `canSubmit` and the send button's `uploading` hold the message. The example starts right after a rejected file; pick more with the + or drop them on the composer.",
    },
    {
      id: "compact-count",
      title: "A counter in the compact composer",
      description:
        '`AttachmentCount` stands in for the tray when the composer is folded: a clip, the number and a spinner while something uploads, here the second photo. Click the field to open the full composer with the thumbnails; after removing one, "Recolher" folds it again with the new count.',
    },
  ],
  api: [
    {
      component: "ComposerAttachments",
      description:
        "The tray between the editor and the actions: images and videos as thumbnails on top, files as pills under them. It renders nothing without items or an error. Pass it to the composer's `tray`.",
      props: [
        {
          name: "items",
          type: "ComposerAttachment[]",
          required: true,
          description:
            'What goes with the message. Repeated names show as "nome 2.jpg", "nome 3.jpg".',
        },
        {
          name: "error",
          type: "string",
          description:
            'A red line under the tray, such as "Não deu para anexar foto.heic: formato não aceito".',
        },
        {
          name: "onRemove",
          type: "(id: string) => void",
          description:
            "Adds the X to each item. Without `onRestore`, the composer's live region says what left.",
        },
        {
          name: "onRestore",
          type: "(item: ComposerAttachment) => void",
          description:
            'Turns removing into a toast with "Desfazer", which calls it with the item as it was.',
        },
        {
          name: "onOpen",
          type: "(id: string) => void",
          description:
            "Runs when an image or a video is pressed, to open it in a viewer such as the `ImageViewer`.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the tray. Other `div` attributes pass through too.",
        },
      ],
    },
    {
      component: "AttachmentCount",
      description:
        "A clip with the number of attachments, for the `CompactComposer`. It renders nothing without items.",
      props: [
        {
          name: "items",
          type: 'Pick<ComposerAttachment, "uploading">[]',
          required: true,
          description:
            "The attachments; only `uploading` matters, to add the spinner.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the counter. Other `span` attributes pass through too.",
        },
      ],
    },
    {
      component: "ComposerAttachment",
      description: "One item of `items`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "What `onRemove` and `onOpen` receive.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The file name, in the pill and in the names of the buttons.",
        },
        {
          name: "kind",
          type: '"image" | "video" | "file"',
          required: true,
          description: "How the item shows.",
          values: [
            {
              name: "image",
              description: "A 96 × 64 thumbnail from `src` that opens.",
            },
            {
              name: "video",
              description:
                "The same thumbnail with the poster from `src` and the `duration`.",
            },
            {
              name: "file",
              description: "A pill with the icon of its type and the name.",
            },
          ],
        },
        {
          name: "src",
          type: "string",
          description: "The image's thumbnail or the video's poster.",
        },
        {
          name: "duration",
          type: "number",
          description: "The video's length in seconds.",
        },
        {
          name: "uploading",
          type: "boolean",
          description:
            'Still uploading: a thumbnail fades to 50% under "Enviando", a pill shows a spinner.',
        },
      ],
    },
  ],
  accessibility: [
    'Each image or video is a button named "Abrir" plus the file name, and the thumbnail inside has an empty `alt`.',
    'The X is a button named "Remover" plus the file name. On a thumbnail it shows on hover and on focus, and always on touch screens.',
    "A mouse press on the X keeps the focus in the editor. From the keyboard, the focus moves to the X that took its place, or to the one before when the last item left, and to the editor when none is left.",
    'An upload in progress is a status that says "Enviando" and the name. Inside a `Composer`, its live region says "anexado" when it finishes and "removido" when an item leaves.',
    "`error` is an alert, so it is read as soon as it shows.",
    'The number in `AttachmentCount` is hidden from screen readers, which hear "3 anexos, 1 enviando" instead.',
  ],
}
