import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "approval",
      title: "Awaiting approval, then published",
      description:
        '`status="pending"` shows "Aprovar e publicar" for `onApprove` and "Pedir ajuste" for `onRequestChanges`. Your app moves the status: here, to `published`, with `publishedAt`, the first `metrics` and the `postUrl` link.',
    },
    {
      id: "format-change",
      title: "Changing the format",
      description:
        '`formats` picks the tabs and `format` follows your state. While the app crops the image for the new ratio, `mediaPending` shows a waiting frame and keeps "Aprovar" disabled, with the reason read by screen readers.',
    },
    {
      id: "failed-publish",
      title: "When publishing fails",
      description:
        '`status="failed"` paints the `note` red and offers `retryLabel` for `onRetry` and "Ver detalhes" for `onShowDetails`. `network` names the network in the label, and once the post is out, in the "Ver no TikTok" link from `postUrl`.',
    },
  ],
  api: [
    {
      component: "PostPreview",
      description:
        "An `article` that shows the post as the network will: format tabs, the account, the media, the caption, a data line and the actions of the current status. Each action shows only when you pass its handler, and a status button whose handler returns a Promise stays pending until it settles.",
      props: [
        {
          name: "handle",
          type: "string",
          required: true,
          description: "The account, without the @: `lumicosmeticos`.",
        },
        {
          name: "media",
          type: "MediaItem[]",
          required: true,
          description:
            "The photos or videos, as a carousel when there are several. An item with an empty `alt` raises the missing alt text warning.",
        },
        {
          name: "status",
          type: '"draft" | "pending" | "approved" | "scheduled" | "published" | "failed"',
          default: '"draft"',
          description: "Where the post is. It sets the chip and the buttons.",
          values: [
            {
              name: "draft",
              description:
                '"Aprovar" (`onApprove`) and "Agendar" (`onSchedule`). The caption can be edited.',
            },
            {
              name: "pending",
              description:
                'Awaiting someone\'s approval: "Aprovar e publicar" (`onApprove`) and "Pedir ajuste" (`onRequestChanges`).',
            },
            {
              name: "approved",
              description:
                '"Agendar" (`onSchedule`) and "Publicar agora" (`onPublishNow`).',
            },
            {
              name: "scheduled",
              description:
                'The chip shows `scheduledAt`, with "Mudar horário" (`onSchedule`). The caption can be edited.',
            },
            {
              name: "published",
              description:
                'When it went out, the `metrics` and "Ver no Instagram" with `postUrl`.',
            },
            {
              name: "failed",
              description:
                'The `note` in red, `retryLabel` (`onRetry`) and "Ver detalhes" (`onShowDetails`).',
            },
          ],
        },
        {
          name: "defaultCaption",
          type: "string",
          default: '""',
          description:
            'The caption, when your app does not control it. Hashtags are highlighted, and past 125 characters it folds with a "mais" button, as on Instagram.',
        },
        {
          name: "caption",
          type: "string",
          description:
            "The caption, controlled. Pair it with `onCaptionChange`.",
        },
        {
          name: "onCaptionChange",
          type: "(caption: string) => void",
          description:
            'Called when the person saves an edit made with "Editar legenda".',
        },
        {
          name: "limit",
          type: "number",
          default: "2200",
          description:
            "The network's character limit. Past it, a red note says by how much and the primary button is disabled.",
        },
        {
          name: "editing",
          type: "boolean",
          description:
            "Shows the caption field in place of the caption, the data line and the actions. Pair it with `onEditingChange`.",
        },
        {
          name: "defaultEditing",
          type: "boolean",
          default: "false",
          description:
            "Opens with the field. The field takes focus as it opens, so keep it for a person's action.",
        },
        {
          name: "onEditingChange",
          type: "(editing: boolean) => void",
          description: "Called when editing opens, saves or cancels.",
        },
        {
          name: "formats",
          type: "PostFormat[]",
          default:
            '["feed", "carousel", "reels", "stories", "tiktok", "linkedin"]',
          description:
            "The format tabs, in order, each with the ratio of its media.",
          values: [
            { name: "feed", description: "Instagram feed, 1:1." },
            {
              name: "carousel",
              description:
                "Instagram carousel, 4:5. The first choice when there is more than one item.",
            },
            { name: "reels", description: "Reels, 9:16." },
            { name: "stories", description: "Stories, 9:16." },
            { name: "tiktok", description: "TikTok, 9:16." },
            { name: "linkedin", description: "LinkedIn, 1:1." },
          ],
        },
        {
          name: "format",
          type: "PostFormat",
          description:
            "The format on screen, controlled. Pair it with `onFormatChange`.",
        },
        {
          name: "defaultFormat",
          type: "PostFormat",
          description:
            "The first format. Without it, a carousel for several items and the feed for one, if they are in `formats`.",
        },
        {
          name: "onFormatChange",
          type: "(format: PostFormat) => void",
          description: "Called when a tab is picked.",
        },
        {
          name: "network",
          type: "string",
          default: '"Instagram"',
          description:
            "The network's name, in the post's label, the limit note and the link to the published post.",
        },
        {
          name: "avatar",
          type: "ReactNode",
          description:
            "The account's photo. Without it, a `PersonAvatar` with the initials of the handle.",
        },
        {
          name: "sponsored",
          type: "boolean",
          description: 'Shows "Patrocinado" next to the account, for an ad.',
        },
        {
          name: "mediaPending",
          type: "boolean",
          description:
            "The media is still loading: a waiting frame in the format's ratio, and the primary button disabled until it ends.",
        },
        {
          name: "scheduledAt",
          type: "string | number | Date",
          description:
            'When a `scheduled` post goes out, shown in the chip next to "Agendado".',
        },
        {
          name: "bestTime",
          type: "string",
          description:
            'The suggested time in the data line, such as `"sex, 18h"`.',
        },
        {
          name: "note",
          type: "ReactNode",
          description:
            "A line of context under the caption, such as who will see the post or the network's error. Its icon follows the status.",
        },
        {
          name: "retryLabel",
          type: "string",
          default: '"Tentar de novo"',
          description:
            "The retry button of a `failed` post, such as `Reconectar e publicar`.",
        },
        {
          name: "publishedAt",
          type: "string | number | Date",
          description:
            'When a `published` post went out: "Publicado há 20 min".',
        },
        {
          name: "updatedAt",
          type: "string | number | Date",
          description: 'When the `metrics` were read: "atualizado há 2 min".',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The current time for those relative times. Without it, the browser's clock; pass it when rendering on the server.",
        },
        {
          name: "metrics",
          type: "PostMetric[]",
          description:
            'The first numbers of a `published` post, such as "1,2 mil curtidas".',
        },
        {
          name: "postUrl",
          type: "string",
          description:
            'The published post, behind "Ver no Instagram". An external address opens in a new tab, and an unsafe one is dropped.',
        },
        {
          name: "onApprove",
          type: "() => unknown",
          description:
            '"Aprovar" in a draft, "Aprovar e publicar" when pending.',
        },
        {
          name: "onSchedule",
          type: "() => unknown",
          description:
            '"Agendar" in a draft or an approved post, "Mudar horário" in a scheduled one. Open your schedule picker from it.',
        },
        {
          name: "onPublishNow",
          type: "() => unknown",
          description: '"Publicar agora" in an approved post.',
        },
        {
          name: "onRequestChanges",
          type: "() => unknown",
          description:
            '"Pedir ajuste": a button when pending, an item of the "Mais ações do post" menu otherwise.',
        },
        {
          name: "onRetry",
          type: "() => unknown",
          description: "The retry button of a `failed` post.",
        },
        {
          name: "onShowDetails",
          type: "() => unknown",
          description: '"Ver detalhes" in a `failed` post.',
        },
        {
          name: "onDownloadMedia",
          type: "() => void",
          description: 'Adds "Baixar mídia" to the "Mais ações do post" menu.',
        },
        {
          name: "onOpenPanel",
          type: "() => void",
          description:
            'Adds "Abrir no painel" to the "Mais ações do post" menu.',
        },
        {
          name: "onWriteAlt",
          type: "() => void",
          description:
            'Adds "Escrever" next to the missing alt text warning. The button leaves once every item has an `alt`, so send focus on to your editor.',
        },
        {
          name: "onOpenMedia",
          type: "(index: number, item: MediaItem) => void",
          description:
            "Opens the media in your own viewer. Without it, a click or Enter on the photo opens the built-in one at that photo.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `article`, which is 400px wide and shrinks with the column. It takes no other attributes.",
        },
      ],
    },
    {
      component: "PostMetric",
      description: "The shape of each item in `metrics`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "What is counted, in lowercase: `curtidas`.",
        },
        {
          name: "value",
          type: "number",
          required: true,
          description: "The count, shown short: `1240` reads `1,2 mil`.",
        },
      ],
    },
  ],
  accessibility: [
    'The preview is an `article` named after the network and the account: "Prévia do post no Instagram de @lumicosmeticos".',
    'The format tabs are a radio group, "Formato do post", where the arrow keys move and wrap around. The media is a carousel, "Mídia do post", with each photo named "Imagem 2 de 3"; click or Enter on the photo opens it full screen.',
    'A long caption folds with a button named "Ler mais da legenda"; opening it moves focus to the caption.',
    'The caption field is "Legenda do post": ⌘ or Ctrl + Enter saves and Esc cancels, crossing the limit is announced once each way, and closing the field returns focus to "Editar legenda".',
    "Over the limit or while the media loads, the primary button stays focusable but disabled, and its description says why.",
    'When a status button, such as "Aprovar e publicar", leads your app to change `status`, focus moves to the post instead of falling to the page.',
    'While the Promise of a status button runs, the button keeps focus and ignores presses, and after a second screen readers hear "Processando".',
    'Copying the caption renames the button "Legenda copiada" for a moment, and the link to an external post says it opens in a new tab.',
  ],
}
