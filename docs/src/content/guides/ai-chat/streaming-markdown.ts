import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "renderer-input",
      title: "What your renderer receives",
      description:
        "Move the slider to stop the stream anywhere. On the left is the text so far; each box on the right is one call of `renderMarkdown`. A block settles at a blank line, but a list waits for the next full line in case it goes on, so here the last paragraph arrives in the list's block. While `streaming`, that last block is repaired first: open bold and code are closed, a half-written link shows only its text and a list marker with nothing after it is dropped.",
    },
    {
      id: "follow-end",
      title: "Following the end outside the conversation",
      description:
        'A preview panel follows the text with `useFollowEnd`. Press "Gerar de novo" and scroll up while it writes: the panel lets go and `ScrollToBottom` shows up. Its click calls `scrollToEnd` and puts the focus back on the panel. For plain paragraphs, `renderMarkdown` can be a bare `<p>`.',
    },
    {
      id: "stopped-reply",
      title: "A reply that stopped halfway",
      description:
        'Press "Parar" while the reply writes: `streaming` turns off and `stopped` turns on, so the cut bold stays bold instead of showing its asterisks. Save the status with the text, as `{ text, status }`, and pass `stopped` again when the conversation reopens, as the reply below does. A reply that ended normally gets neither, and goes as it is.',
    },
  ],
  api: [
    {
      component: "StreamingText",
      description:
        "Renders the markdown that arrived so far, block by block, with your renderer. It adds no element of its own: put it inside `AgentMessage` or a `ChatProse`.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description:
            "All the markdown that arrived so far, not only the newest piece.",
        },
        {
          name: "streaming",
          type: "boolean",
          default: "false",
          description:
            "The reply is still arriving: the last block is repaired before it reaches `renderMarkdown`. When the reply ends, pass `false` and the last block goes as it is; when it stops halfway, pass `stopped` too.",
        },
        {
          name: "stopped",
          type: "boolean",
          default: "false",
          description:
            "The reply stopped halfway, because the person pressed stop, the connection dropped, or it was saved that way and the conversation reopened. The last block stays repaired with `streaming` off. Leave it off for a reply that ended, so a marker it ends with on purpose, such as `R$ 149*`, stays as written.",
        },
        {
          name: "renderMarkdown",
          type: "(markdown: string) => ReactNode",
          required: true,
          description:
            "Your markdown renderer, such as `(md) => <ReactMarkdown remarkPlugins={[remarkGfm]}>{md}</ReactMarkdown>`. It gets one block at a time, and a block that settled is not rendered again, even when the function is new at every render.",
        },
      ],
    },
    {
      component: "useFollowEnd",
      description:
        "Keeps a scrolling view at the end while the text grows: `useFollowEnd(enabled)` returns `{ ref, pinned, scrollToEnd }`. Use it in a panel or a preview; `ConversationColumn` follows the end on its own.",
      props: [
        {
          name: "enabled",
          type: "boolean",
          default: "true",
          description: "Off, it neither watches nor follows.",
        },
        {
          name: "ref",
          type: "(node: T | null) => void",
          description: "Returned. Put it on the element that scrolls.",
        },
        {
          name: "pinned",
          type: "boolean",
          description:
            "Returned. `true` while the view follows the end. Scrolling up with the wheel, ↑, Page Up, Home or a finger lets go at once; scrolling back to the end pins it again.",
        },
        {
          name: "scrollToEnd",
          type: "() => void",
          description:
            "Returned. Scrolls to the end, smoothly unless motion is reduced, and pins the view again. Move the focus to the view after it: the button that called it usually disappears.",
        },
      ],
    },
    {
      component: "splitMarkdown",
      description:
        "The split `StreamingText` uses, as a plain function: `splitMarkdown(text)` returns `{ settled, tail, fenced }`. With a reference link or a footnote definition in the text, everything stays in the tail, since those resolve across the whole document.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description: "The markdown so far.",
        },
        {
          name: "settled",
          type: "{ offset: number; markdown: string }[]",
          description:
            "Returned. The blocks past a safe boundary, which will not change. `offset`, where each starts in the text, works as a key.",
        },
        {
          name: "tail",
          type: "{ offset: number; markdown: string }",
          description: "Returned. The block still arriving.",
        },
        {
          name: "fenced",
          type: "boolean",
          description: "Returned. The tail is inside an open code fence.",
        },
      ],
    },
    {
      component: "repairMarkdown",
      description:
        "The repair, as a plain function: `repairMarkdown(tail)` closes bold, italics and inline code, turns a half-written link into its text, drops a dangling list marker or heading mark and completes a table header with its divider row. Inside an open code fence it returns the tail as it is.",
      props: [
        {
          name: "tail",
          type: "string",
          required: true,
          description:
            "The block still arriving, usually `splitMarkdown(text).tail.markdown`.",
        },
      ],
    },
  ],
  accessibility: [
    "`StreamingText` has no role and no live region: the blocks go straight into your markup. Mark the message busy while it writes, as `AgentMessage` does with `streaming`, and say that the reply is ready once, instead of reading every piece.",
    "A block that settled is not rendered again, so a selection or the focus inside it stays put while the reply grows.",
    "Half-written markdown is repaired before it shows, and stays repaired with `stopped`, so a screen reader does not read out stray asterisks, brackets or table pipes.",
    "`useFollowEnd` lets go as soon as the person scrolls up with the wheel, the keyboard or a finger, so the text arriving below does not pull them back.",
    "`scrollToEnd` jumps without animation when motion is reduced.",
  ],
}
