import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "pdf-with-text",
      title: "A PDF and its text",
      description:
        "`FilePreviewDocument` lays out the pages, each a `FilePreviewPage`. With `text`, the header gets Prévia and Texto to switch to the extracted text, and `copyText` adds the copy button. `note` goes in the line at the bottom.",
    },
    {
      id: "load-and-retry",
      title: "Loading, error and retry",
      description:
        "`state` follows your request: `loading` shows a skeleton, `error` a message with Tentar de novo when you pass `onRetry`, and `ready` the image. The first try fails here. `onDownload` and `onOpenExternal` add Baixar and Abrir fora to the header.",
    },
    {
      id: "without-preview",
      title: "Files it cannot show",
      description:
        "Your app decides what it can preview. `unsupported` shows the icon, the name, `size` and Baixar instead, and `kind` picks the icon when the extension, like `.srt`, says nothing. `not-found` takes a `message` of your own.",
    },
  ],
  api: [
    {
      component: "FilePreview",
      description:
        "The file in the side panel: a header with the name and actions, the body that scrolls, and a note at the bottom. It takes the height its container gives it.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The file's name, in the header. Its extension picks the icon.",
        },
        {
          name: "kind",
          type: '"image" | "video" | "audio" | "pdf" | "sheet" | "text" | "archive" | "other"',
          description:
            "The kind of file, for the icon, when the extension does not say it.",
        },
        {
          name: "state",
          type: '"loading" | "ready" | "unsupported" | "not-found" | "error"',
          default: '"ready"',
          description: "Where the preview stands.",
          values: [
            {
              name: "loading",
              description: "A skeleton while you fetch the file.",
            },
            {
              name: "ready",
              description:
                "The preview in `children`, or the text in Texto mode.",
            },
            {
              name: "unsupported",
              description:
                "A type your app does not preview: the icon, the name, `size`, the extension and Baixar.",
            },
            {
              name: "not-found",
              description:
                "The file was deleted or moved. The header loses Baixar and Abrir fora.",
            },
            {
              name: "error",
              description:
                "The preview failed; add `onRetry` for Tentar de novo.",
            },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The preview, shown when `ready`: `FilePreviewImage`, `FilePreviewTable`, `FilePreviewDocument` or `FilePreviewVideo`.",
        },
        {
          name: "text",
          type: "ReactNode",
          description:
            "The text taken from the file. With it, Prévia and Texto show in the header.",
        },
        {
          name: "mode",
          type: '"preview" | "text"',
          description: "Which of the two shows, when you control it.",
        },
        {
          name: "defaultMode",
          type: '"preview" | "text"',
          default: '"preview"',
          description: "Which shows at first, when uncontrolled.",
        },
        {
          name: "onModeChange",
          type: "(mode: FilePreviewMode) => void",
          description:
            "Runs when the person switches between Prévia and Texto.",
        },
        {
          name: "copyText",
          type: "string | (() => string)",
          description:
            "The content of a text or spreadsheet file. Adds Copiar conteúdo to the header when `ready`.",
        },
        {
          name: "size",
          type: "string",
          description:
            'The file\'s size, such as `"12 MB"`, shown when `unsupported`.',
        },
        {
          name: "note",
          type: "ReactNode",
          description:
            'The line at the bottom when `ready`: dimensions, size, or "Mostrando 200 de 1.482 linhas".',
        },
        {
          name: "message",
          type: "ReactNode",
          description:
            "Replaces the default sentence of `not-found` and `error`.",
        },
        {
          name: "onDownload",
          type: "() => void",
          description:
            "Adds Baixar to the header, and to the body when `unsupported`.",
        },
        {
          name: "onOpenExternal",
          type: "() => void",
          description:
            "Adds Abrir fora to the header, to open the file in its own app or tab.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds Tentar de novo to the `error` message.",
        },
      ],
    },
    {
      component: "FilePreviewTable",
      description:
        "A spreadsheet as a table, with the header fixed while the rows scroll.",
      props: [
        {
          name: "columns",
          type: "{ label: string; numeric?: boolean }[]",
          required: true,
          description:
            "The columns. A `numeric` one aligns to the right with figures of the same width.",
        },
        {
          name: "rows",
          type: "ReactNode[][]",
          required: true,
          description:
            "The cells of each row, already formatted, in the order of `columns`.",
        },
      ],
    },
    {
      component: "FilePreviewDocument",
      description: "The grey desk the pages of a PDF or a document lie on.",
      props: [
        {
          name: "page",
          type: "number",
          default: "1",
          description: "The page on show, for the count under the pages.",
        },
        {
          name: "pageCount",
          type: "number",
          description:
            'The total of pages. With it, "Página 1 de 3" shows under the pages.',
        },
      ],
    },
    {
      component: "FilePreviewPage",
      description:
        "A sheet in A4 proportion, white in both themes, like the file. Put the page's text inside.",
      props: [],
    },
    {
      component: "FilePreviewImage",
      description:
        "The image centred on a checkerboard, which shows any transparency, and shrunk to fit the panel. It takes the attributes of `img`.",
      props: [
        {
          name: "alt",
          type: "string",
          description:
            "What the image shows. Always pass it: it is all screen readers get of the image.",
        },
      ],
    },
    {
      component: "FilePreviewVideo",
      description:
        "A `video` with the browser's controls, loading only its metadata until it plays. It takes the attributes of `video`.",
      props: [],
    },
    {
      component: "FilePreviewProblem",
      description:
        "The message of `not-found` and `error`, which `FilePreview` shows by itself. Use it alone only in a panel of your own.",
      props: [
        {
          name: "state",
          type: '"not-found" | "error"',
          required: true,
          description: "Which problem, for the icon and the default sentence.",
        },
        {
          name: "message",
          type: "ReactNode",
          description: "Replaces the default sentence.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds Tentar de novo when the state is `error`.",
        },
        {
          name: "retryRef",
          type: "Ref<HTMLButtonElement>",
          description: "A ref to Tentar de novo, to move the focus to it.",
        },
      ],
    },
  ],
  accessibility: [
    'The panel is a `section` named "Prévia de relatorio-novembro.xlsx".',
    'While `loading`, a `status` named "Carregando a prévia" stands in for the skeleton. The `not-found` and `error` messages are alerts, read as soon as they show.',
    'When the content overflows, the body becomes a region named "Conteúdo de relatorio-novembro.xlsx" that Tab reaches, so the keyboard can scroll it.',
    'The header buttons are named Baixar, Copiar conteúdo and Abrir fora. Copying announces "Conteúdo copiado". Prévia and Texto are a segmented control named "Modo".',
    "After Tentar de novo, the focus waits on the panel while it loads. If it fails again, the focus goes back to Tentar de novo.",
    "The spreadsheet is a real table, with a header cell for each column.",
  ],
}
