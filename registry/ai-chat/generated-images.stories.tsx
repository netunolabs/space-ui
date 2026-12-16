import type { Meta, StoryObj } from "@storybook/react-vite"
import { cn } from "cn"
import * as React from "react"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { GeneratedImages } from "./generated-images"
import { type GeneratedImage, TOUCH_QUERY } from "./generated-images.tile"

const [canyon, beach, springs, peak, , , , arch] = sampleImages

const images: GeneratedImage[] = [
  {
    id: "1",
    src: canyon.src,
    alt: "Kit on a wooden table, late afternoon light",
  },
  { id: "2", src: peak.src, alt: "Kit standing, with pine trees behind it" },
  { id: "3", src: arch.src, alt: "Kit on a rock, with the sea behind it" },
  { id: "4", src: springs.src, alt: "Kit with steam and soft light" },
]

const swap = (id: string, change: Partial<GeneratedImage>) =>
  images.map((image) => (image.id === id ? { ...image, ...change } : image))

/* The conversation surface: the block fills the column, and a wide column shows 4 per row. */
function Surface({
  width = "w-[760px]",
  children,
}: {
  width?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "max-w-full rounded-xl px-4 py-1 ring-1 ring-border",
        width,
      )}
    >
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Media/Generated image grid",
  component: GeneratedImages,
  tags: ["autodocs"],
  args: {
    images,
    prompt: "skincare kit on a wooden table, late afternoon light",
    credits: { used: 4, left: 36 },
    onUse: fn(),
    onRedo: fn(),
    onVariations: fn(),
    onUpscale: fn(),
    onDownload: fn(),
    onRetry: fn(),
    onEditPrompt: fn(),
    onCancel: fn(),
    onGenerateAffordable: fn(),
    onSeePlans: fn(),
    onSelectedChange: fn(),
  },
  render: (args) => (
    <Surface>
      <GeneratedImages {...args} />
    </Surface>
  ),
} satisfies Meta<typeof GeneratedImages>

export default meta
type Story = StoryObj<typeof meta>

const tile = (root: HTMLElement, name: string | RegExp) =>
  within(root).getByRole("group", { name })

const columnsOf = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector("[data-slot=generated-images] > .grid") as Element,
  ).gridTemplateColumns.split(" ").length

/* The viewer also has the announcement region of the actions: the counter is the other status. */
const countOf = () =>
  screen
    .getByRole("dialog", { name: "Generated images" })
    .querySelector("[role=status]:not([data-slot=announcer])")

async function openedViewer() {
  const dialog = await screen.findByRole("dialog", { name: "Generated images" })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Queued: Story = {
  name: "Queued",
  args: { status: "queued", images: [], count: 4, queueAhead: 1 },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Queued: 4 images · 4:5")).toBeVisible()
    await expect(canvas.getByText("1 request ahead")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
  },
}

export const Generating: Story = {
  name: "Generating (each image arrives on its own)",
  args: {
    status: "generating",
    images: [
      images[0],
      images[1],
      { ...images[2], state: "generating", progress: 62 },
      { ...images[3], state: "queued", progress: 18 },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Generating 4 images · 4:5")).toBeVisible()
    await expect(canvas.getByText("2 of 4 ready")).toBeVisible()
    await expect(
      tile(canvasElement, "Image 3 of 4, generating"),
    ).toHaveTextContent("Generating")
    await expect(tile(canvasElement, "Image 4 of 4, queued")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^Use/ })).toBeNull()
    tile(canvasElement, "Image 2 of 4").focus()
    await userEvent.keyboard("{Enter}")
    await openedViewer()
    await expect(countOf()).toHaveTextContent("2 / 2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/* While hidden, the bar takes no clicks: tapping the bottom of the tile doesn't redo an image by accident. */
export const Ready: Story = {
  name: "Ready",
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByText(/Generated with: skincare kit on a wooden table/),
    ).toBeVisible()
    const use = canvas.getByRole("button", { name: "Use in the post" })
    await expect(use).toBeDisabled()
    const first = tile(canvasElement, "Image 1 of 4")
    const bar = first.querySelector<HTMLElement>(
      '[data-slot="generated-image-actions"]',
    )
    const redo = within(first).getByRole("button", { name: "Redo image 1" })
    const box = redo.getBoundingClientRect()
    const tapped = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    )
    await expect(bar && getComputedStyle(bar).pointerEvents).toBe("none")
    await expect(bar).toHaveClass(
      "group-hover/tile:pointer-events-auto",
      "group-hover/tile:opacity-100",
    )
    await expect(columnsOf(canvasElement)).toBe(4)
    await expect(redo.contains(tapped)).toBe(false)
    await expect(first.contains(tapped)).toBe(true)
    await expect(first).toHaveAccessibleDescription(
      "Space selects, Enter enlarges.",
    )
    first.focus()
    await expect(bar && getComputedStyle(bar).pointerEvents).toBe("auto")
    await userEvent.keyboard("{ArrowRight}")
    const second = tile(canvasElement, "Image 2 of 4")
    await expect(second).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(second).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(tile(canvasElement, "Image 2 of 4, selected")).toHaveFocus()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["2"])
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(countOf()).toHaveTextContent("2 / 4")
    const pick = viewer.getByRole("button", { name: "Select" })
    await expect(pick).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(pick)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith([])
    await userEvent.click(pick)
    await expect(pick).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(viewer.getByRole("button", { name: "Variations" }))
    await expect(args.onVariations).toHaveBeenCalledWith("2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(tile(canvasElement, "Image 2 of 4, selected")).toHaveFocus(),
    )
    await userEvent.keyboard(" ")
    await expect(
      canvas.getByRole("button", { name: "Use in the post" }),
    ).toBeDisabled()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Select image 2" }),
    ).toHaveFocus()
    await userEvent.click(
      canvas.getByRole("button", { name: "Download image 2" }),
    )
    await expect(args.onDownload).toHaveBeenCalledWith("2")
    await userEvent.click(canvas.getByRole("button", { name: "Redo image 2" }))
    await expect(args.onRedo).toHaveBeenCalledWith("2")
    await userEvent.click(
      canvas.getByRole("button", { name: "Upscale 2x image 2" }),
    )
    await expect(args.onUpscale).toHaveBeenCalledWith("2")
  },
}

export const Selected: Story = {
  name: "Selected",
  args: { defaultSelected: ["2", "4"] },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(tile(canvasElement, "Image 2 of 4, selected")).toBeVisible()
    await expect(tile(canvasElement, "Image 4 of 4, selected")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Select image 2" }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Use 2 in the carousel" }),
    )
    await expect(args.onUse).toHaveBeenCalledWith(["2", "4"])
  },
}

export const Redoing: Story = {
  name: "Redoing one",
  args: {
    images: swap("3", { state: "redoing", progress: 40 }),
    defaultSelected: ["2"],
    credits: { used: 5, left: 35 },
  },
  play: async ({ canvas, canvasElement }) => {
    const redoing = tile(canvasElement, "Image 3 of 4, redoing")
    await expect(redoing).toHaveTextContent("Redoing")
    await expect(within(redoing).queryAllByRole("button")).toHaveLength(0)
    redoing.focus()
    await userEvent.keyboard(" ")
    await expect(tile(canvasElement, "Image 3 of 4, redoing")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Use 1 in the post" }),
    ).toBeEnabled()
  },
}

export const Upscaling: Story = {
  name: "Upscaling 2x",
  args: {
    images: images.map((image) =>
      image.id === "1"
        ? { ...image, state: "upscaling" as const, progress: 70 }
        : image.id === "2"
          ? { ...image, upscaled: "2160×2700" }
          : image,
    ),
    defaultSelected: ["2"],
    credits: { used: 5, left: 35 },
  },
  play: async ({ canvas, canvasElement }) => {
    const busy = tile(canvasElement, "Image 1 of 4, upscaling 2x")
    await expect(busy).toHaveTextContent("Upscaling 2x")
    await expect(canvas.getByText("2x · 2160×2700")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Use 1 in the post" }),
    ).toBeVisible()
    await expect(canvas.getByText("Used 5 credits · 35 left")).toBeVisible()
  },
}

export const OneFailed: Story = {
  name: "One failed",
  args: {
    images: swap("3", { state: "failed", src: undefined }),
    credits: { used: 3, left: 37 },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const failed = tile(canvasElement, "Image 3 of 4, couldn't be generated")
    await expect(failed).toHaveTextContent("Couldn't generate")
    await userEvent.click(
      within(failed).getByRole("button", { name: "Try again" }),
    )
    await expect(args.onRetry).toHaveBeenCalledWith("3")
    await expect(
      canvas.getByText(
        "Used 3 credits · 37 left · the failed one doesn't count",
      ),
    ).toBeVisible()
  },
}

export const Blocked: Story = {
  name: "Blocked by the policy",
  args: {
    status: "blocked",
    images: [],
    count: 4,
    reason:
      "I can't generate images that promise treatment results, such as “wrinkle-free skin in 7 days”. Ask for the kit in a scene, with no promised effect. No credits were used.",
  },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Didn't generate 4 images")).toBeVisible()
    await expect(canvas.getByText(/No credits were used/)).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Edit request" }))
    await expect(args.onEditPrompt).toHaveBeenCalledOnce()
  },
}

/* With a single image, the header speaks of it in the singular. */
export const BlockedOne: Story = {
  name: "Blocked, with one image",
  args: { ...Blocked.args, count: 1 },
  render: Blocked.render,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("The image wasn't generated")).toBeVisible()
  },
}

export const NoCredits: Story = {
  name: "Out of credits",
  args: {
    status: "no-credits",
    images: [],
    count: 4,
    affordable: 2,
    reason:
      "This request uses 4 credits and 2 are left. Credits renew Fri, Jan 1.",
  },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Not enough image credits")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Generate 2 images" }),
    )
    await expect(args.onGenerateAffordable).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "View plans" }))
    await expect(args.onSeePlans).toHaveBeenCalledOnce()
  },
}

const redone = swap("3", {
  versions: [
    { src: beach.src, alt: "Kit on the sand, with tall clouds" },
    { src: arch.src, alt: "Kit on a rock, with the sea behind it" },
  ],
})

const newAlt = "Holiday Kit on the sand, with tall clouds and the sea behind it"

/* Enter opens the viewer with the tile actions and the versions ‹ 1/2 ›; the alt text is edited there. */
export const Versions: Story = {
  name: "Redone, with versions and alt text in the viewer",
  args: { images: redone, onVersionChange: fn(), onAltChange: fn() },
  play: async ({ canvasElement, args }) => {
    const third = tile(canvasElement, "Image 3 of 4")
    const picture = () => third.querySelector("img")
    await expect(picture()).toHaveAttribute("src", arch.src)
    third.focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    const dialog = screen.getByRole("dialog", { name: "Generated images" })
    const live = () => dialog.querySelector("[data-slot=announcer]")
    await expect(
      viewer.getByRole("group", { name: "Version 2 of 2" }),
    ).toHaveTextContent("2/2")
    await userEvent.click(
      viewer.getByRole("button", { name: "Previous version" }),
    )
    await expect(
      viewer.getByRole("group", { name: "Version 1 of 2" }),
    ).toHaveTextContent("1/2")
    await expect(args.onVersionChange).toHaveBeenCalledWith("3", 0)
    await waitFor(() => expect(live()).toHaveTextContent("Version 1 of 2"))
    await expect(
      viewer.getByRole("img", { name: "Kit on the sand, with tall clouds" }),
    ).toHaveAttribute("src", beach.src)
    await userEvent.click(viewer.getByRole("button", { name: "Upscale 2x" }))
    await expect(args.onUpscale).toHaveBeenCalledWith("3")
    await userEvent.click(viewer.getByRole("button", { name: "Edit alt text" }))
    const field = await screen.findByRole("textbox", {
      name: "Alt text",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveValue("Kit on the sand, with tall clouds")
    await userEvent.keyboard("{ArrowRight}0")
    await expect(countOf()).toHaveTextContent("3 / 4")
    await userEvent.clear(field)
    await userEvent.type(field, newAlt)
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    await expect(args.onAltChange).toHaveBeenCalledWith("3", newAlt, 0)
    await waitFor(() => expect(live()).toHaveTextContent("Alt text saved"))
    await waitFor(() =>
      expect(viewer.getByRole("img", { name: newAlt })).toBeVisible(),
    )
    await expect(viewer.getByText(newAlt, { selector: "span" })).toBeVisible()
    await userEvent.click(viewer.getByRole("button", { name: "Next version" }))
    await expect(
      viewer.getByRole("img", {
        name: "Kit on a rock, with the sea behind it",
      }),
    ).toHaveAttribute("src", arch.src)
    await userEvent.click(
      viewer.getByRole("button", { name: "Previous version" }),
    )
    await expect(viewer.getByRole("img", { name: newAlt })).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(picture()).toHaveAttribute("src", beach.src)
    await expect(picture()).toHaveAttribute("alt", newAlt)
    await waitFor(() => expect(third).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    const again = await openedViewer()
    await expect(
      again.getByRole("group", { name: "Version 1 of 2" }),
    ).toBeVisible()
  },
}

const insideScreen = async (element: Element) => {
  const box = element.getBoundingClientRect()
  await expect(box.left).toBeGreaterThanOrEqual(0)
  await expect(box.right).toBeLessThanOrEqual(window.innerWidth)
  await expect(box.top).toBeGreaterThanOrEqual(0)
}

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/* At 360px, the actions and versions wrap inside the screen and don't cover the fit button, which shows up when zoomed. */
export const PhoneViewer: Story = {
  name: "On a phone, the viewer with versions (360px)",
  args: { images: redone, onVersionChange: fn(), onAltChange: fn() },
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone",
          styles: { width: "360px", height: "640px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: (args) => (
    <Surface width="w-[360px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvasElement, args }) => {
    await expect(window.innerWidth).toBe(360)
    const third = tile(canvasElement, "Image 3 of 4")
    await userEvent.click(third.querySelector("img") as HTMLElement)
    const viewer = await openedViewer()
    const versions = viewer.getByRole("group", { name: "Version 2 of 2" })
    const buttons = viewer.getAllByRole("button")
    for (const element of [...buttons, versions]) await insideScreen(element)
    await userEvent.click(
      viewer.getByRole("button", { name: "Previous version" }),
    )
    await expect(args.onVersionChange).toHaveBeenCalledWith("3", 0)
    await expect(
      viewer.getByRole("img", { name: "Kit on the sand, with tall clouds" }),
    ).toHaveAttribute("src", beach.src)
    await userEvent.keyboard("+")
    const fit = viewer.getByRole("button", { name: "Fit to screen" })
    await insideScreen(fit)
    for (const button of viewer.getAllByRole("button"))
      if (button !== fit)
        await expect(
          overlaps(button.getBoundingClientRect(), fit.getBoundingClientRect()),
        ).toBe(false)
    await userEvent.click(fit)
    await userEvent.click(viewer.getByRole("button", { name: "Edit alt text" }))
    const field = await screen.findByRole("textbox", {
      name: "Alt text",
    })
    await insideScreen(field.closest("[popover]") as Element)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(field).not.toBeVisible())
    await expect(
      screen.getByRole("dialog", { name: "Generated images" }),
    ).toBeVisible()
  },
}

/* With reduced motion, the tile shimmer and the progress bar stay still. */
export const GeneratingReduced: Story = {
  name: "Generating, with reduced motion",
  args: Generating.args,
  render: (args) => (
    <div data-motion="reduce">
      <Surface>
        <GeneratedImages {...args} />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const shine = canvasElement.querySelectorAll("[data-slot=skeleton-shimmer]")
    await expect(shine).toHaveLength(2)
    for (const element of shine)
      await expect(getComputedStyle(element).animationName).toBe("none")
    const bar = tile(canvasElement, "Image 3 of 4, generating").querySelector(
      "[style*=width]",
    )
    await expect((bar as HTMLElement).style.width).toBe("62%")
    await expect(getComputedStyle(bar as Element).transitionProperty).toBe(
      "none",
    )
  },
}

/* With a touch pointer, the default `auto` already puts the actions below: the app doesn't have to detect anything. */
export const Phone: Story = {
  name: "On a phone (360px, actions always visible)",
  args: { defaultSelected: ["2"] },
  beforeEach: () => {
    const real = window.matchMedia.bind(window)
    const touch = spyOn(window, "matchMedia").mockImplementation((query) =>
      query === TOUCH_QUERY
        ? ({
            matches: true,
            media: query,
            onchange: null,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
            addListener: () => undefined,
            removeListener: () => undefined,
            dispatchEvent: () => false,
          } satisfies MediaQueryList)
        : real(query),
    )
    return () => touch.mockRestore()
  },
  render: (args) => (
    <Surface width="w-[360px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole("button", { name: "Select image 1" })
    await expect(select).toBeVisible()
    await expect(columnsOf(canvasElement)).toBe(2)
    await userEvent.click(select)
    await expect(select).toHaveAttribute("aria-pressed", "true")
    await expect(tile(canvasElement, "Image 1 of 4, selected")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Use 2 in the carousel" }),
    ).toBeVisible()
    await userEvent.click(select)
  },
}

/* Story only: the outside button makes the next image arrive, as the server would. */
function Arriving(args: React.ComponentProps<typeof GeneratedImages>) {
  const [ready, setReady] = React.useState(2)
  const list = images.map((image, index) =>
    index < ready
      ? image
      : { ...image, state: "generating" as const, progress: 30 },
  )
  return (
    <div className="grid justify-items-start gap-3">
      <Button variant="raised" size="sm" onClick={() => setReady(ready + 1)}>
        Bring in the next image
      </Button>
      <Surface>
        <GeneratedImages
          {...args}
          images={list}
          status={ready < images.length ? "generating" : "ready"}
        />
      </Surface>
    </div>
  )
}

export const ArrivingOneByOne: Story = {
  name: "Arriving one by one, with the ready announcement",
  render: (args) => <Arriving {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="generated-images"] > [data-slot=announcer]',
      )
    await expect(live()).toHaveTextContent("")
    const arrive = canvas.getByRole("button", {
      name: "Bring in the next image",
    })
    await userEvent.click(arrive)
    await expect(canvas.getByText("3 of 4 ready")).toBeVisible()
    await expect(live()).toHaveTextContent("")
    await userEvent.click(arrive)
    await waitFor(() => expect(live()).toHaveTextContent("4 images ready"))
  },
}

/* Story only: Redo moves the image to `redoing`, and the outside button finishes the redo, as the server would. */
function RedoAlone(args: React.ComponentProps<typeof GeneratedImages>) {
  const [state, setState] = React.useState<"ready" | "redoing">("ready")
  return (
    <div className="grid justify-items-start gap-3">
      <Button variant="raised" size="sm" onClick={() => setState("ready")}>
        Finish the redo
      </Button>
      <Surface>
        <GeneratedImages
          {...args}
          images={[{ ...images[0], state }]}
          onRedo={(id) => {
            args.onRedo?.(id)
            setState("redoing")
          }}
        />
      </Surface>
    </div>
  )
}

/* The only image leaves the viewer on redo: the viewer closes and doesn't reopen on its own when the image is back. */
export const RedoFromViewer: Story = {
  name: "Redo from the viewer, with one image",
  render: (args) => <RedoAlone {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    tile(canvasElement, "Image 1 of 1").focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await userEvent.click(viewer.getByRole("button", { name: "Redo" }))
    await expect(args.onRedo).toHaveBeenCalledWith("1")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(tile(canvasElement, "Image 1 of 1, redoing")).toHaveFocus(),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish the redo" }),
    )
    await expect(tile(canvasElement, "Image 1 of 1")).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Story only: the app moves the image to `redoing` as soon as the person asks, as the server would. */
function RedoInPlace(args: React.ComponentProps<typeof GeneratedImages>) {
  const [state, setState] = React.useState<"ready" | "redoing">("ready")
  return (
    <Surface>
      <GeneratedImages
        {...args}
        images={[{ ...images[1], state }]}
        onRedo={() => setState("redoing")}
      />
    </Surface>
  )
}

/* The tile's Redo goes away when the image starts redoing: focus stays on the tile and doesn't fall to the body. */
export const RedoKeepsFocus: Story = {
  name: "Redo from the tile, with focus on the tile",
  render: (args) => <RedoInPlace {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Redo image 1" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(tile(canvasElement, "Image 1 of 1, redoing")).toHaveFocus(),
    )
  },
}

/* Story only: the app generates the images the credits can pay for, and they join the queue. */
function SpendLeftover(args: React.ComponentProps<typeof GeneratedImages>) {
  const [spent, setSpent] = React.useState(false)
  const queued = images
    .slice(0, 2)
    .map((image) => ({ ...image, state: "queued" as const }))
  return (
    <Surface width="w-[504px]">
      <GeneratedImages
        {...args}
        status={spent ? "generating" : "no-credits"}
        images={spent ? queued : []}
        count={spent ? 2 : 4}
        onGenerateAffordable={() => setSpent(true)}
      />
    </Surface>
  )
}

/* "Generate 2 images" goes away when the block starts generating: focus goes to the first tile. */
export const AffordableKeepsFocus: Story = {
  name: "Generate what the credits can pay for, with focus on the first tile",
  args: {
    affordable: 2,
    reason: "This request uses 4 credits and 2 are left.",
  },
  render: (args) => <SpendLeftover {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Generate 2 images" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(tile(canvasElement, "Image 1 of 2, queued")).toHaveFocus(),
    )
  },
}
