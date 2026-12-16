import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandMeta, IconHandStop } from "@tabler/icons-react"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { Composer, type ComposerApi, type ComposerProps } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"

const LABEL = "Message to Paid media"
const PLACEHOLDER =
  "Ask Paid media for something. Use @ to mention campaigns and posts"
const WORKING = "Send more instructions or wait for it to finish"
const DRAFT = "Pause the ads with a CPA above $30 and show me what's left."
const BRIEFING = [
  "Holiday Kit 2026 briefing",
  "",
  "Goal: sell 1,200 kits by December 24, with a CPA below $28.",
  "Audience: women aged 25 to 44 who bought in the last 180 days and followers who saved skincare posts.",
  "Budget: $1,200 a day until December 20, then $600 a day until the holidays.",
  "Creatives: a carousel with the 4 pieces of the kit, an unboxing Reel with Carla and a static with the $189.90 price.",
  "Tone: warm, no exaggeration, without the word “unmissable”.",
  "Do not use: photos with a red background, which are for the New Year campaign.",
  "Measure: CPA, ROAS and saves per day, with a report every Monday at 9:00.",
  "",
  "Calendar: carousel on Thu, Dec 10, Reel on Sat, Dec 12, and the static on Mon, Dec 14, always at 19:00.",
  "Approval: everything goes through me before it is published.",
].join("\n")

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Best for strategy and long texts",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Balance between quality and speed",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Quick replies" },
]

const manyModels: ModelOption[] = [
  ...models,
  { value: "opus-5", name: "Opus 5", description: "For long texts" },
  { value: "sonnet-5", name: "Sonnet 5", description: "Fast and precise" },
  { value: "haiku-4", name: "Haiku 4", description: "The cheapest" },
  { value: "sonnet-4", name: "Sonnet 4", description: "For comparison" },
]

type DemoProps = ComposerProps & {
  working?: boolean
  pendingRequest?: boolean
  pickerModels?: ModelOption[]
  onStop?: () => void
  onConnect?: () => void
}

/* The composer assembled as in the app: + menu, model, microphone and send, with the draft in state. */
function Demo({
  working,
  pendingRequest,
  pickerModels = models,
  onStop,
  defaultValue = "",
  onSubmit,
  touch,
  ...props
}: DemoProps) {
  const [text, setText] = React.useState(defaultValue)
  const send = (value: string, now = false) => {
    onSubmit?.(value, { now })
    setText("")
  }
  return (
    <Composer
      placeholder={working ? WORKING : PLACEHOLDER}
      value={text}
      onValueChange={setText}
      onSubmit={(value, details) => send(value, details.now)}
      onCollapse={touch ? undefined : () => {}}
      touch={touch}
      start={
        <>
          <ComposerMenu touch={touch} />
          <ModelPicker
            models={pickerModels}
            defaultValue="opus-5.5"
            touch={touch}
          />
        </>
      }
      end={
        <>
          <VoiceButton onPreferences={() => {}} touch={touch} />
          <SendButton
            hasDraft={text.trim() !== ""}
            working={working}
            pendingRequest={pendingRequest}
            stopHint="Stop Paid media"
            touch={touch}
            onSend={() => send(text.trim())}
            onStop={onStop}
          />
        </>
      }
      {...props}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Composer box",
  component: Composer,
  tags: ["autodocs"],
  args: { label: LABEL, onSubmit: fn(), onFiles: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] pt-24 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Demo {...args} />,
} satisfies Meta<DemoProps>

export default meta
type Story = StoryObj<typeof meta>

const field = () =>
  screen.getByRole("textbox", { name: LABEL }) as HTMLTextAreaElement

const liveRegion = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=composer-live]") as HTMLElement

/* When empty, send sits at 50%; pressing it says what is missing in the actions' live region. */
export const Empty: Story = {
  name: "Empty with placeholder",
  play: async ({ canvasElement }) => {
    await expect(field()).toHaveAttribute("placeholder", PLACEHOLDER)
    await expect(field().getBoundingClientRect().height).toBe(68)
    const send = screen.getByRole("button", { name: "Send" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(send)
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Write a message"),
    )
    await userEvent.unhover(send)
    send.blur()
  },
}

/* A click on the empty frame moves the cursor to the end of the text; the frame gets no ring. */
export const Focused: Story = {
  name: "Focused",
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    const shadow = getComputedStyle(form).boxShadow
    const row = canvasElement.querySelector(
      "[data-slot=composer-actions]",
    ) as HTMLElement
    await userEvent.click(row)
    await expect(field()).toHaveFocus()
    await expect(getComputedStyle(form).boxShadow).toBe(shadow)
    await userEvent.keyboard("Use photo 2")
    field().setSelectionRange(0, 0)
    field().blur()
    await userEvent.click(row)
    await expect(field().selectionStart).toBe("Use photo 2".length)
    await userEvent.clear(field())
    await expect(field()).toHaveFocus()
  },
}

/* The field grows with one more line and shrinks when it is deleted; send lights up with the options segment. */
export const Typing: Story = {
  name: "Typing (grows)",
  play: async () => {
    await userEvent.click(field())
    await userEvent.keyboard(
      "Pause the ads with a CPA above $30 and show me what's left.{Shift>}{Enter}{/Shift}Then raise the repeat-buyer ad set by 20%, if its CPA is below $18.",
    )
    const twoLines = field().getBoundingClientRect().height
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}Let me know")
    await waitFor(() =>
      expect(field().getBoundingClientRect().height).toBeGreaterThan(twoLines),
    )
    await userEvent.keyboard("{Backspace}".repeat(12))
    await waitFor(() =>
      expect(field().getBoundingClientRect().height).toBe(twoLines),
    )
    const send = screen.getByRole("button", { name: "Send" })
    await expect(send).not.toHaveAttribute("aria-disabled")
    await expect(
      screen.getByRole("button", { name: "More send options" }),
    ).not.toHaveAttribute("inert")
  },
}

/* The action row parts carry their own data-slot to the button, even inside ui-sdk triggers. */
export const Slots: Story = {
  name: "Parts with data-slot",
  args: { defaultValue: DRAFT },
  play: async ({ canvasElement }) => {
    const slot = (name: string) =>
      canvasElement.querySelector(`[data-slot=${name}]`)
    await expect(slot("composer-menu")).toBe(
      screen.getByRole("button", { name: "Add to the request" }),
    )
    await expect(slot("model-picker")).toBe(
      screen.getByRole("button", { name: /^Model and reasoning/ }),
    )
    await expect(slot("voice-button")).toBe(
      screen.getByRole("button", { name: "Dictate" }),
    )
    await expect(slot("send-options")).toBe(
      screen.getByRole("button", { name: "More send options" }),
    )
  },
}

/* At half the panel (240px here) the text scrolls inside and the top edge fades. */
export const MaxHeight: Story = {
  name: "At maximum height (scrolls)",
  args: {
    defaultValue: BRIEFING,
    style: { "--composer-max-height": "240px" } as React.CSSProperties,
  },
  play: async () => {
    const node = field()
    await waitFor(() => expect(node.clientHeight).toBeLessThanOrEqual(240))
    await expect(node.scrollHeight).toBeGreaterThan(node.clientHeight)
    await expect(getComputedStyle(node).scrollPaddingBottom).toBe("12px")
    node.scrollTop = node.scrollHeight
    fireEvent.scroll(node)
    await waitFor(() => expect(node).toHaveAttribute("data-scrolled"))
  },
}

const dragWith = (target: Element, type: string, files: File[]) => {
  const dataTransfer = new DataTransfer()
  for (const file of files) dataTransfer.items.add(file)
  target.dispatchEvent(
    new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
  )
}

const photo = () =>
  new File(["photo"], "kit-photo-1.jpg", { type: "image/jpeg" })

/* Only a drag with a file lights up the area; leaving turns it off and dropping delivers the files. */
export const Dragging: Story = {
  name: "Dragging a file over",
  args: { defaultValue: DRAFT },
  play: async ({ canvasElement, args }) => {
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(await screen.findByText("Drop to attach")).toBeVisible()
    dragWith(form, "dragleave", [photo()])
    await waitFor(() => expect(screen.queryByText("Drop to attach")).toBeNull())
    dragWith(form, "dragenter", [photo()])
    dragWith(form, "drop", [photo()])
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledOnce())
    await expect(screen.queryByText("Drop to attach")).toBeNull()
    dragWith(form, "dragenter", [photo()])
    await screen.findByText("Drop to attach")
  },
}

/* The handlers the app passes to the form run along with the composer's: focus, shortcut hint and drag still work. */
export const OwnHandlers: Story = {
  name: "With the app's handlers on the form",
  args: {
    onPointerDown: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onDragEnter: fn(),
    onDrop: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const user = userEvent.setup()
    const row = canvasElement.querySelector(
      "[data-slot=composer-actions]",
    ) as HTMLElement
    await user.click(row)
    await expect(args.onPointerDown).toHaveBeenCalled()
    await expect(field()).toHaveFocus()
    await expect(args.onFocus).toHaveBeenCalled()
    const mod = field().getAttribute("aria-keyshortcuts")?.split("+")[0]
    await user.keyboard(`{${mod}>}`)
    await expect(
      within(canvasElement).queryByText(/L/, { selector: "kbd" }),
    ).toBeNull()
    await user.keyboard(`{/${mod}}`)
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(await screen.findByText("Drop to attach")).toBeVisible()
    await expect(args.onDragEnter).toHaveBeenCalled()
    dragWith(form, "drop", [photo()])
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledOnce())
    await expect(args.onDrop).toHaveBeenCalled()
    field().blur()
    await expect(args.onBlur).toHaveBeenCalled()
  },
}

/* The help text changes and send becomes stop, which stops the work. */
export const Working: Story = {
  name: "Agent working",
  args: { working: true, onStop: fn() },
  play: async ({ args }) => {
    await expect(field()).toHaveAttribute("placeholder", WORKING)
    await userEvent.click(screen.getByRole("button", { name: "Stop" }))
    await expect(args.onStop).toHaveBeenCalledOnce()
  },
}

function PendingCard() {
  return (
    <section
      aria-label="Pending request"
      className="mb-2 flex h-9 items-center gap-2 rounded-xl bg-surface-raised px-3 text-[13px] shadow-composer"
    >
      <IconHandStop
        aria-hidden="true"
        className="size-3.5 text-status-warning-text"
      />
      <b className="font-medium">Approval needed</b>
      <span className="truncate text-muted-foreground">
        Publish the Holiday Kit carousel on Instagram @lumicosmetics
      </span>
    </section>
  )
}

/* With a request waiting, what is written goes out after the answer. */
export const PendingRequest: Story = {
  name: "With a pending request (queues)",
  args: {
    defaultValue: "Use photo 2, not 1",
    pendingRequest: true,
  },
  decorators: [
    (Story) => (
      <>
        <PendingCard />
        <Story />
      </>
    ),
  ],
  play: async () => {
    const send = screen.getByRole("button", { name: "Send when it finishes" })
    await userEvent.hover(send)
    const tip = await screen.findByRole("tooltip", {
      name: "Send after you answer the request (Enter)",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Without the Meta Ads account the field turns gray and the only way forward is to connect. */
export const Disabled: Story = {
  name: "Disabled (agent without an account)",
  args: { onConnect: fn() },
  render: (args) => (
    <Composer
      label={LABEL}
      disabled
      placeholder="Paid media needs Meta Ads connected to chat"
      end={
        <Button
          variant="raised"
          size="sm"
          onClick={args.onConnect}
          className="px-2.5 text-[13px]"
        >
          <IconBrandMeta aria-hidden="true" className="size-3.5" />
          Connect Meta Ads
        </Button>
      }
    />
  ),
  play: async ({ args }) => {
    await expect(field()).toBeDisabled()
    await userEvent.click(
      screen.getByRole("button", { name: "Connect Meta Ads" }),
    )
    await expect(args.onConnect).toHaveBeenCalledOnce()
  },
}

/* Enter sends, Shift+Enter breaks the line, ⌘↩ sends now, ↑ when empty brings back the last and Esc leaves.
   The live region says stop or queue. */
export const Keyboard: Story = {
  name: "Keyboard",
  args: { onRecall: () => DRAFT, working: true },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(field())
    await userEvent.keyboard("Use photo 2{Shift>}{Enter}{/Shift}not 1")
    await expect(field().value).toBe("Use photo 2\nnot 1")
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent(
        "Send when it finishes",
      ),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith("Use photo 2\nnot 1", {
      now: false,
    })
    await expect(field().value).toBe("")
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Stop"),
    )
    await userEvent.keyboard("{ArrowUp}")
    await expect(field().value).toBe(DRAFT)
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith(DRAFT, { now: true })
    await userEvent.keyboard("{Escape}")
    await expect(field()).not.toHaveFocus()
  },
}

/* With ⌘ held and focus elsewhere, the hint shows; ⌘L goes to the editor, and the hint leaves once focus is inside. */
export const Shortcut: Story = {
  name: "Shortcut to focus",
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    const hint = () =>
      within(canvasElement).queryByText(/L/, { selector: "kbd" })
    // `mod` is ⌘ on Mac and Ctrl on the CI's Linux: the key comes from the aria-keyshortcuts the field announces.
    const mod = field().getAttribute("aria-keyshortcuts")?.split("+")[0]
    await expect(mod).toMatch(/^(Meta|Control)$/)
    await user.keyboard(`{${mod}>}`)
    await waitFor(() => expect(hint()).toBeVisible())
    await user.keyboard(`l{/${mod}}`)
    await waitFor(() => expect(field()).toHaveFocus())
    await user.keyboard(`{${mod}>}`)
    await expect(hint()).toBeNull()
    await user.keyboard(`{/${mod}}{Escape}`)
    await expect(field()).not.toHaveFocus()
    await user.keyboard(`{${mod}>}`)
    await waitFor(() => expect(hint()).toBeVisible())
  },
}

/* Asking for a plan swaps the command at the start without erasing a path the person wrote or the line break after it. */
export const CommandAtStart: Story = {
  name: "Command at the start of the request",
  args: { defaultValue: "/briefing See @" },
  play: async () => {
    const askPlan = async () => {
      await userEvent.click(
        screen.getByRole("button", { name: "Add to the request" }),
      )
      await userEvent.click(
        await screen.findByRole("menuitem", { name: "Ask for a plan first" }),
      )
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    }
    await askPlan()
    await expect(field()).toHaveValue("/plan See @")
    await userEvent.clear(field())
    await userEvent.type(field(), "/usr/bin ran out of space")
    await askPlan()
    await expect(field()).toHaveValue("/plan /usr/bin ran out of space")
    await userEvent.clear(field())
    await userEvent.type(field(), "/briefing{Shift>}{Enter}{/Shift}See")
    await askPlan()
    await expect(field()).toHaveValue("/plan \nSee")
    field().blur()
  },
}

/* Pasted text of 5,000 characters or more becomes a file, and a pasted file becomes an attachment;
   undoing is removing it, with the tray's `onRestore`. */
export const LongPaste: Story = {
  name: "Paste long text",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.paste("a".repeat(5000))
    await expect(field().value).toBe("")
    const calls = (args.onFiles as ReturnType<typeof fn>).mock.calls as [
      File[],
    ][]
    await expect(calls[0]?.[0][0]?.name).toBe("Pasted text.txt")
    const clipboard = new DataTransfer()
    clipboard.items.add(photo())
    await userEvent.paste(clipboard)
    await expect(calls[1]?.[0][0]?.name).toBe("kit-photo-1.jpg")
    await expect(field().value).toBe("")
    await userEvent.paste("Pause remarketing")
    await expect(field().value).toBe("Pause remarketing")
  },
}

/* Without `onFiles`, huge pasted text stays text and dragging a file does not light up the area. */
export const WithoutFiles: Story = {
  name: "Without attachments (paste and drop off)",
  render: ({ onFiles: _, ...args }) => <Demo {...args} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(field())
    await userEvent.paste("a".repeat(5000))
    await expect(field().value).toHaveLength(5000)
    await userEvent.clear(field())
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(form).not.toHaveAttribute("data-dragging")
    await expect(screen.queryByText("Drop to attach")).toBeNull()
  },
}

/* The textarea props reach it, and the caller's handler runs first: a preventDefault on Enter holds the send. */
export const EditorProps: Story = {
  name: "Editor props",
  args: {
    defaultValue: DRAFT,
    editorProps: {
      "aria-describedby": "composer-help",
      onKeyDown: fn((event: React.KeyboardEvent) => {
        if (event.key === "Enter") event.preventDefault()
      }),
    },
  },
  decorators: [
    (Story) => (
      <>
        <p id="composer-help" hidden>
          Enter breaks the line in this conversation
        </p>
        <Story />
      </>
    ),
  ],
  play: async ({ args }) => {
    await expect(field()).toHaveAccessibleDescription(
      "Enter breaks the line in this conversation",
    )
    await userEvent.click(field())
    await userEvent.keyboard("{Enter}")
    await expect(args.editorProps?.onKeyDown).toHaveBeenCalled()
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue(DRAFT)
    field().blur()
  },
}

/* Enter in the picker's search chooses the first model and does not send the composer's draft. */
export const SearchInside: Story = {
  name: "Search for a model without sending",
  args: { defaultValue: DRAFT, pickerModels: manyModels },
  play: async ({ args }) => {
    await userEvent.click(
      screen.getByRole("button", { name: /^Model and reasoning/ }),
    )
    const search = await screen.findByRole("searchbox", {
      name: "Search models",
    })
    await userEvent.type(search, "sonnet{Enter}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue(DRAFT)
    await expect(
      screen.getByRole("button", { name: /^Model and reasoning/ }),
    ).toHaveAccessibleName("Model and reasoning: Sonnet 4.6, medium")
  },
}

const insertApi = React.createRef<ComposerApi>()

/* Insert sets the text apart from the next word, without doubling the space of text that already ends in one. */
export const InsertFromApi: Story = {
  name: "Insert through the API",
  args: { defaultValue: "Compare with last week", apiRef: insertApi },
  play: async () => {
    field().focus()
    field().setSelectionRange(8, 8)
    insertApi.current?.insert("Holiday 26 ")
    await expect(field()).toHaveValue("Compare Holiday 26 with last week")
    await expect(field().selectionStart).toBe(19)
    insertApi.current?.insert("of")
    await expect(field()).toHaveValue("Compare Holiday 26 of with last week")
    await expect(field().selectionStart).toBe(21)
    field().blur()
  },
}

/* In an empty conversation the field starts taller. */
export const Hero: Story = {
  name: "In an empty conversation",
  args: { hero: true },
  play: async () => {
    await expect(field().getBoundingClientRect().height).toBe(88)
  },
}

/* On touch, Enter breaks the line and the text is 16px (iOS does not zoom); ⌘↩ or Ctrl+Enter still send. */
export const Touch: Story = {
  name: "On a phone (Enter breaks the line)",
  args: { touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    await expect(getComputedStyle(field()).fontSize).toBe("16px")
    await expect(field().offsetHeight).toBeGreaterThanOrEqual(64)
    await userEvent.click(field())
    await userEvent.keyboard("Use photo 2{Enter}not 1")
    await expect(field().value).toBe("Use photo 2\nnot 1")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith("Use photo 2\nnot 1", {
      now: true,
    })
    await userEvent.keyboard(DRAFT)
    field().blur()
  },
}

/* Enter during IME composition (Japanese, Chinese, composed accents) confirms the word, it does not send. */
export const Ime: Story = {
  name: "Composing with an IME",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.keyboard("Pause remarketing")
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true })
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue("Pause remarketing")
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith("Pause remarketing", {
      now: false,
    })
  },
}
