import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent } from "storybook/test"

import { ThemePicker } from "./theme-picker"

const meta = {
  title: "App/Settings/Theme picker",
  component: ThemePicker,
  tags: ["autodocs"],
  args: {
    "aria-label": "Theme",
    defaultValue: "light",
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ThemePicker>

export default meta
type Story = StoryObj<typeof meta>

/* The previews keep their own colors: they are the same in the light and the dark page. */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const dark = canvas.getByRole("radio", { name: "Dark" })
    const scenes = ["Light", "Dark"].map((name) => {
      const scene = canvas
        .getByRole("radio", { name })
        .querySelector(".bg-background")
      if (!scene) throw new Error("scene missing")
      return getComputedStyle(scene).backgroundColor
    })
    await expect(scenes).toEqual(["rgb(255, 255, 255)", "rgb(10, 10, 10)"])
    await userEvent.click(dark)
    await expect(dark).toBeChecked()
    await expect(args.onValueChange).toHaveBeenCalledWith(
      "dark",
      expect.anything(),
    )
  },
}

/* One tab stop, and the arrow keys choose. */
export const Keyboard: Story = {
  play: async ({ canvas }) => {
    await userEvent.tab()
    await expect(canvas.getByRole("radio", { name: "Light" })).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(canvas.getByRole("radio", { name: "System" })).toBeChecked()
  },
}

export const Translated: Story = {
  args: {
    "aria-label": "Tema",
    labels: { light: "Claro", dark: "Escuro", system: "Sistema" },
  },
}

export const Disabled: Story = { args: { disabled: true } }
