import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandTiktok,
  IconMessageCircle,
  IconSearch,
  IconSun,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { type ContentIdea, ContentIdeas } from "./content-ideas"

const lastMinute: ContentIdea = {
  id: "last-minute",
  title: "Last-minute gifts",
  reason:
    "Searches for “last-minute gift” go up every week before the holidays, and Lumi delivers in 2 business days.",
  evidence: [
    { icon: IconTrendingUp, label: "searches +340% in 7 days", source: 1 },
    { icon: IconUsers, label: "12 competitors posted", source: 2 },
  ],
  fit: "high",
}

const secretSanta: ContentIdea = {
  id: "secret-santa",
  title: "Secret Santa up to $100",
  reason:
    "The Holiday Kit Mini costs $89.90 and fits the most common secret Santa limit.",
  evidence: [
    { icon: IconSearch, label: "“secret santa under 100” +120%", source: 1 },
    { icon: IconMessageCircle, label: "38 questions in DMs", source: 2 },
  ],
  fit: "high",
  saved: true,
}

const skincare: ContentIdea = {
  id: "skincare-heat",
  title: "Skincare ritual for the heat",
  reason:
    "December at 34 °C in São Paulo: a light routine becomes a topic and the oil-free moisturizer shows up.",
  evidence: [
    { icon: IconSun, label: "heat wave until Sun 20", source: 1 },
    { icon: IconTrendingUp, label: "“summer skincare” +85%", source: 2 },
  ],
  fit: "medium",
  post: {
    title: "Night ritual Reel",
    scheduledAt: "2026-12-14T18:00:00-03:00",
  },
}

const grwm: ContentIdea = {
  id: "grwm-new-year",
  title: "New Year's Eve get ready with me",
  reason:
    "Videos of people getting ready for New Year's Eve are growing on TikTok, but the peak has passed.",
  evidence: [
    { icon: IconBrandTiktok, label: "4.1M views on the tag", source: 1 },
  ],
  fit: "medium",
  cooling: "Falling since yesterday: searches down 28%",
}

const packaging: ContentIdea = {
  id: "packaging",
  title: "Sustainable gift packaging",
  fit: "low",
  discarded: true,
}

const meta = {
  title: "AI Chat/Media/Suggested ideas",
  component: ContentIdeas,
  tags: ["autodocs"],
  args: {
    ideas: [lastMinute],
    onCreatePost: fn(),
    onSavedChange: fn(),
    onDiscardedChange: fn(),
    onOpenPost: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContentIdeas>

export default meta
type Story = StoryObj<typeof meta>

/* A numbered list; each action has the idea in its name, and saving toggles with aria-pressed. */
export const New: Story = {
  name: "New",
  play: async ({ args, canvas }) => {
    const list = canvas.getByRole("list")
    await expect(list.tagName).toBe("OL")
    await expect(
      canvas.getByRole("button", {
        name: "Create post about Last-minute gifts",
      }),
    ).toBeEnabled()
    const save = canvas.getByRole("button", {
      name: "Save idea Last-minute gifts",
    })
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(save)
    await expect(save).toHaveAttribute("aria-pressed", "true")
    await expect(save).toHaveTextContent("Saved")
    await expect(save).toHaveAccessibleName("Save idea Last-minute gifts")
    await expect(args.onSavedChange).toHaveBeenLastCalledWith(lastMinute, true)
    await userEvent.click(save)
    await expect(save).toHaveAttribute("aria-pressed", "false")
    await expect(save).toHaveTextContent("Save idea")
    await expect(args.onSavedChange).toHaveBeenLastCalledWith(lastMinute, false)
    await expect(canvas.getByText("Strong fit")).toBeVisible()
    const searches = canvas.getByText("searches +340% in 7 days")
    const marker = searches.querySelector("sup")
    await expect(marker).toHaveTextContent("source 1")
    await expect(marker?.lastChild?.textContent).toBe("1")
    await expect(
      searches.querySelector(".tabler-icon-trending-up"),
    ).not.toBeNull()
  },
}

/* With saved on the idea, the app is in charge: the click only asks for the change. */
export const Saved: Story = {
  name: "Saved",
  args: { ideas: [secretSanta], start: 2 },
  play: async ({ args, canvas, canvasElement }) => {
    const save = canvas.getByRole("button", {
      name: "Save idea Secret Santa up to $100",
    })
    await expect(save).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(save)
    await expect(args.onSavedChange).toHaveBeenCalledWith(secretSanta, false)
    await expect(save).toHaveAttribute("aria-pressed", "true")
    save.blur()
    await expect(canvasElement.querySelector("ol")).toHaveAttribute(
      "start",
      "2",
    )
  },
}

/* Linked to the created post: the post title opens the preview, and the actions leave. */
export const Used: Story = {
  name: "Used (linked to the created post)",
  args: { ideas: [skincare], start: 3 },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText(/scheduled Mon, Dec 14, 18:00/)).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Night ritual Reel" }),
    )
    await expect(args.onOpenPost).toHaveBeenCalledWith(skincare)
    await expect(
      canvas.queryByRole("button", { name: /Create post/ }),
    ).not.toBeInTheDocument()
  },
}

export const Cooling: Story = {
  name: "Cooling off",
  args: { ideas: [grwm], start: 4 },
  play: async ({ canvas }) => {
    const cooling = canvas.getByText(
      "Falling since yesterday: searches down 28%",
    )
    await expect(cooling).toBeVisible()
    await expect(
      cooling.querySelector(".tabler-icon-trending-down"),
    ).toHaveAttribute("aria-hidden", "true")
    await expect(canvas.getByText("Medium fit")).toBeVisible()
  },
}

/* Dismissing leaves the title struck through with Undo, and focus goes back and forth between the two. */
export const Discarded: Story = {
  name: "Dismissed",
  args: { ideas: [packaging], start: 5 },
  render: function Render(args) {
    const [ideas, setIdeas] = React.useState(args.ideas)
    return (
      <ContentIdeas
        {...args}
        ideas={ideas}
        onDiscardedChange={(idea, discarded) => {
          args.onDiscardedChange?.(idea, discarded)
          setIdeas((list) =>
            list.map((item) =>
              item.id === idea.id ? { ...item, discarded } : item,
            ),
          )
        }}
      />
    )
  },
  play: async ({ args, canvas }) => {
    const undoName = "Undo the dismissal of Sustainable gift packaging"
    const undo = canvas.getByRole("button", { name: undoName })
    await expect(canvas.getByText("· discarded")).toBeVisible()
    await userEvent.click(undo)
    const discard = canvas.getByRole("button", {
      name: "Discard idea Sustainable gift packaging",
    })
    await waitFor(() => expect(discard).toHaveFocus())
    await expect(args.onDiscardedChange).toHaveBeenLastCalledWith(
      packaging,
      false,
    )
    await userEvent.click(discard)
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: undoName })).toHaveFocus(),
    )
    await expect(args.onDiscardedChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: packaging.id }),
      true,
    )
  },
}

/* Create post asks the agent for the post with the idea: the button stays on "Request sent". */
export const PostRequested: Story = {
  name: "Post request sent",
  play: async ({ args, canvas }) => {
    const create = canvas.getByRole("button", {
      name: "Create post about Last-minute gifts",
    })
    await userEvent.click(create)
    await expect(args.onCreatePost).toHaveBeenCalledWith(lastMinute)
    await expect(create).toHaveAccessibleName(
      "Request sent for the post about Last-minute gifts",
    )
    await expect(create).toHaveAttribute("aria-disabled", "true")
    await expect(create).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCreatePost).toHaveBeenCalledOnce()
  },
}

/* The finished post swaps the actions for the link: focus on Request sent goes to the link. */
export const PostReady: Story = {
  name: "Post ready after the request",
  args: { ideas: [grwm] },
  render: function Render(args) {
    const [post, setPost] = React.useState<ContentIdea["post"]>()
    const request = (idea: ContentIdea) => {
      args.onCreatePost?.(idea)
      window.setTimeout(
        () => setPost({ title: "New Year's Eve GRWM Reel" }),
        50,
      )
    }
    return (
      <ContentIdeas
        {...args}
        ideas={args.ideas.map((idea) => ({ ...idea, post }))}
        onCreatePost={request}
      />
    )
  },
  play: async ({ canvas }) => {
    canvas
      .getByRole("button", {
        name: "Create post about New Year's Eve get ready with me",
      })
      .focus()
    await userEvent.keyboard("{Enter}")
    const link = await canvas.findByRole("button", {
      name: "New Year's Eve GRWM Reel",
    })
    await waitFor(() => expect(link).toHaveFocus())
    link.blur()
  },
}

export const List: Story = {
  name: "List",
  args: { ideas: [lastMinute, secretSanta, skincare, grwm, packaging] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5)
  },
}
