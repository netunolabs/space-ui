import type { ChatEntry } from "../types"

export const media: ChatEntry[] = [
  {
    slug: "message-attachments",
    name: "Message attachments",
    imports: ["MessageAttachments"],
    catalogId: "imagens-e-anexos-na-mensagem",
    registry: "message-attachments",
    priority: "essential",
    description:
      "Shows photos, videos, and files sent by the person or delivered by the agent, right below the message text.",
    states: [
      "images only",
      "files only",
      "images and files",
      "video (thumbnail with play)",
      "image inside the reply",
      "image loading",
      "image unavailable",
    ],
    example:
      "The person sends 'foto-kit-natal-1.jpg', 'foto-kit-natal-2.jpg', and 'briefing-natal.pdf · 240 KB', and the agent replies with the carousel image.",
  },
  {
    slug: "image-lightbox",
    name: "Image lightbox",
    imports: ["ImageViewer"],
    catalogId: "visualizador-de-imagens",
    registry: "image-viewer",
    priority: "important",
    description:
      "Opens images and videos full screen and lets the person move through every image in the conversation.",
    states: [
      "single image",
      "gallery with previous and next",
      "video",
      "loading",
      "zoomed (drag to pan)",
      "mobile",
    ],
    example:
      "A gallery at '2 / 4' of the images generated for the Kit Natal carousel, with the caption 'Kit Natal on a wooden table, warm light'.",
  },
  {
    slug: "post-preview",
    name: "Post preview",
    imports: ["PostPreview"],
    catalogId: "previa-de-post",
    registry: "post-preview",
    priority: "important",
    description:
      "Shows the post as it will appear on the network, so the person can judge it by eye and then edit, approve, or schedule it.",
    states: [
      "draft",
      "editing the caption",
      "over the character limit",
      "missing alt text",
      "awaiting approval",
      "approved",
      "scheduled",
      "published with first metrics",
      "failed to publish",
      "media loading",
    ],
    example:
      "@lumicosmeticos, a 4:5 carousel with 3 photos of the Kit Natal, caption 'A gift that cares for the ones you love. Kit Natal Lumi delivered in 2 business days. #presentedenatal #skincare', 98/2,200, 'Scheduled · Fri, Dec 11, 18:00'.",
  },
  {
    slug: "generated-image-grid",
    name: "Generated image grid",
    imports: ["GeneratedImages"],
    catalogId: "grade-de-imagens-geradas",
    registry: "generated-images",
    priority: "important",
    description:
      "Presents generated images so the person can pick, redo, upscale, download, and use them in a post.",
    states: [
      "queued",
      "generating (each image arrives on its own)",
      "ready",
      "selected",
      "redoing one",
      "upscaling 2x",
      "one failed",
      "blocked by policy",
      "out of credits",
    ],
    example:
      "Four Kit Natal images in 4:5, and the person selects images 2 and 4 and clicks 'Use 2 in carousel'.",
  },
  {
    slug: "metrics-block",
    name: "Metrics block",
    imports: ["MetricsBlock"],
    catalogId: "bloco-de-metricas",
    registry: "metrics-block",
    priority: "important",
    description:
      "Shows the numbers for an account or campaign with a comparison, a trend, and the time of the last update.",
    states: [
      "loading",
      "ready",
      "partial data (one platform failed)",
      "stale (over 24 h)",
      "empty (no delivery)",
      "sorted table",
    ],
    example:
      "Campaign Natal 2026, last 7 days against the previous 7: Spend R$ 8,420 (+18%), Reach 412K (+9%), CPA R$ 23.40 (+12%, worse), ROAS 3.1 (−0.4).",
  },
  {
    slug: "creative-variants",
    name: "Creative variants",
    imports: ["CreativeVariations"],
    catalogId: "variacoes-de-criativo",
    registry: "creative-variations",
    priority: "later",
    description:
      "Places ad variants A, B, and C side by side so the person can pick, edit, redo, and send them to a test.",
    states: [
      "generating (each column on its own)",
      "ready",
      "selected",
      "redoing one",
      "field over the limit",
      "comparing differences",
      "sent to A/B test",
    ],
    example:
      "A: 'A gift that cares' (emotion angle), B: 'Kit Natal 20% off' (price angle), C: 'Arrives before Christmas' (urgency angle).",
  },
  {
    slug: "content-calendar",
    name: "Content calendar",
    imports: ["ContentCalendar"],
    catalogId: "calendario-de-conteudo",
    registry: "content-calendar",
    priority: "later",
    description:
      "Shows the week of posts the agent proposes, so the person can open, move, and approve each one.",
    states: [
      "proposed",
      "approved",
      "existing (context)",
      "conflict",
      "dragging",
      "post open",
      "list on mobile",
    ],
    example:
      "'Thu 17 · 18:00 · Instagram · Kit Natal carousel' and 'Fri 18 · 12:30 · TikTok · Kit unboxing'.",
  },
  {
    slug: "suggested-topics",
    name: "Suggested topics",
    imports: ["ContentIdeas"],
    catalogId: "pautas-sugeridas",
    registry: "content-ideas",
    priority: "later",
    description:
      "Presents topics with why they matter now, the evidence, and the brand fit, ready to become a post.",
    states: [
      "new",
      "saved",
      "used (linked to the created post)",
      "dismissed",
      "cooling down",
    ],
    example:
      "'1. Last-minute gifts · searches +340% in 7 days · 12 competitors posted · High fit'.",
  },
  {
    slug: "file-preview",
    name: "File preview",
    imports: ["FilePreview"],
    catalogId: "previa-de-arquivo",
    registry: "file-preview",
    priority: "later",
    description:
      "Opens a PDF, spreadsheet, image, or video in the side panel, with download and copy.",
    states: [
      "loading",
      "image",
      "PDF",
      "spreadsheet (CSV or XLSX)",
      "video",
      "type without preview",
      "not found",
      "error",
    ],
    example:
      "'relatorio-novembro.xlsx', from 'Data export', opened as a table with Campaign, Spend, and Conversions columns.",
  },
  {
    slug: "audio-attachment",
    name: "Audio attachment",
    imports: ["AudioAttachment"],
    catalogId: "anexo-de-audio",
    registry: "audio-attachment",
    priority: "later",
    description:
      "Plays and transcribes uploaded audio, such as a voice message from a client or a jingle clip.",
    states: [
      "uploading",
      "transcribing",
      "ready",
      "playing",
      "failed",
      "too long",
    ],
    example:
      "'audio-cliente-natal.m4a · 0:42', with the transcript 'I'd like the post to mention free shipping on orders over R$ 150.'",
  },
]
