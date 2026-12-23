import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "kinds",
      title: "Kinds and what they do",
      description:
        "`kind` picks the leading glyph and the tooltip. With `href` the pill is a link; with `onOpen` and no `href` it is a button, here opening a file preview; with neither it only shows. A paused campaign has no dot, and `removed` strikes the name and stops leading anywhere.",
    },
    {
      id: "in-composer",
      title: "Removing a mention in a field",
      description:
        "Your editor marks the mention under the cursor with `selected` and focuses it. Backspace or Delete then calls `onRemove`, and the editor puts focus back in the text. Here Backspace in the empty field selects the last mention, and a click selects any of them.",
    },
    {
      id: "copy-as-text",
      title: "Copying text with mentions",
      description:
        "`onCopy={copyCleanText}` makes Cmd + C copy plain text, with each mention as `@person:Ana Lima` and the list numbers kept. The button copies the whole list the same way with `clipboardText`. Paste in the field to see the result.",
    },
  ],
  api: [
    {
      component: "MentionPill",
      description:
        "A reference to an item, inside running text. It renders an `a`, a `button` or a `span`, and carries the text form in `data-mention`; `serializeMention(kind, label)` returns that same form for your prompt.",
      props: [
        {
          name: "kind",
          type: '"agent" | "campaign" | "post" | "file" | "person" | "conversation"',
          required: true,
          description:
            "What it points to. It sets the glyph, the tooltip and the text form, such as `@campaign:Holiday 2026`.",
          values: [
            {
              name: "agent",
              description: "An agent, with its avatar in the `hue` color.",
            },
            {
              name: "campaign",
              description: "A campaign, with a megaphone and the `status`.",
            },
            {
              name: "post",
              description:
                "A post, with the logo of its `platform`, or a photo without one.",
            },
            {
              name: "file",
              description:
                "A brand file. Image names, such as `.png` or `.jpg`, get a photo glyph.",
            },
            {
              name: "person",
              description:
                "Someone on the team, with their initial or what `leading` draws.",
            },
            {
              name: "conversation",
              description: "Another conversation, with a speech bubble.",
            },
          ],
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name shown, cut with an ellipsis past 240px. It also goes into the text form.",
        },
        {
          name: "platform",
          type: '"instagram" | "tiktok" | "linkedin" | "facebook" | "youtube"',
          description:
            'For a post: the network\'s logo, and "Post no Instagram: …" in the tooltip.',
        },
        {
          name: "status",
          type: '"active" | "problem" | "paused" | "ended"',
          description:
            "For a campaign: the state goes into the tooltip. Only two get a dot.",
          values: [
            { name: "active", description: "A green dot." },
            { name: "problem", description: "A red dot." },
            { name: "paused", description: "No dot; the tooltip says it." },
            { name: "ended", description: "No dot; the tooltip says it." },
          ],
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description: "For an agent: the color of its avatar.",
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Drawn in place of the glyph, such as the person's face at 14px.",
        },
        {
          name: "href",
          type: "string",
          description:
            "Makes it a link to the item. Space follows it too, as on a button.",
        },
        {
          name: "onOpen",
          type: "() => void",
          description:
            "Without `href`, makes it a button that runs this, to open the item in a side panel or a preview.",
        },
        {
          name: "selected",
          type: "boolean",
          description:
            "In an editor: the mention under the cursor, highlighted, which Backspace removes whole.",
        },
        {
          name: "onRemove",
          type: "() => void",
          description:
            "In an editor: runs on Backspace or Delete while the pill is `selected` and focused. It works on a pill with no `href` or `onOpen`, which it makes focusable by script and click, with `tabIndex={-1}`.",
        },
        {
          name: "removed",
          type: "boolean",
          description:
            'The item was deleted: the name is struck through, the pill leads nowhere and the tooltip says "No longer exists".',
        },
        {
          name: "title",
          type: "string",
          description:
            'Replaces the tooltip, which by default describes the item, such as "Campaign: Holiday 2026 · active".',
        },
      ],
    },
    {
      component: "copyCleanText",
      description:
        "A copy handler for any element that shows text with mentions. It copies the selection as plain text: mentions in their text form, one paragraph per block, headings with `#` and list items with their marker. With nothing selected, the browser copies as usual.",
      props: [
        {
          name: "event",
          type: "React.ClipboardEvent",
          required: true,
          description:
            "The copy event. Pass the function itself: `onCopy={copyCleanText}`.",
        },
      ],
    },
    {
      component: "clipboardText",
      description:
        "Returns that same plain text for a `Range`, for a copy button of your own. Buttons other than mentions, visually hidden text and anything with `data-clipboard-ignore` stay out.",
      props: [
        {
          name: "range",
          type: "Range",
          required: true,
          description:
            "What to read, such as a range from `selectNodeContents` on the message.",
        },
      ],
    },
  ],
  accessibility: [
    "With `href` the pill is a link and with `onOpen` a button, so Tab reaches it and Enter opens it; a link also follows Space. With neither, it is plain text, out of the tab order.",
    'The visible text is the name, and the tooltip, such as "Campaign: Holiday 2026 · active", is its `title`.',
    'A pill that is not a link or a button repeats the campaign state, or "no longer exists", in visually hidden text, since a `title` there does not reach screen readers.',
    "The glyph, the avatar and the status dot are hidden from screen readers, and the dot is never the only place the state shows.",
    "Keyboard focus on a link or button pill draws a 2px ring outside it. The color transition is off under reduced motion.",
    "With `onRemove`, the pill takes focus only from your editor, and Backspace or Delete acts only while it is `selected`.",
  ],
}
