import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "./button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "./combobox"

const accounts = [
  { value: "ig-aurorastore", label: "@aurorastore", network: "Instagram" },
  { value: "ig-auroraoutlet", label: "@aurora.outlet", network: "Instagram" },
  { value: "fb-aurorastore", label: "Aurora Store", network: "Facebook" },
  {
    value: "fb-aurora-sp",
    label: "Aurora Store São Paulo",
    network: "Facebook",
  },
  { value: "tt-aurorastore", label: "@aurorastore", network: "TikTok" },
  { value: "li-aurora", label: "Aurora Retail Inc.", network: "LinkedIn" },
]
const networks = ["Instagram", "Facebook", "TikTok", "LinkedIn"]
const labelOf = (value: string) => {
  const c = accounts.find((account) => account.value === value)
  return c ? `${c.label} · ${c.network}` : value
}

function Items() {
  return (
    <>
      <ComboboxEmpty>No accounts found.</ComboboxEmpty>
      <ComboboxList>
        {networks.map((network) => (
          <ComboboxGroup key={network}>
            <ComboboxGroupLabel>{network}</ComboboxGroupLabel>
            {accounts
              .filter((account) => account.network === network)
              .map((account) => (
                <ComboboxItem
                  key={account.value}
                  value={account.value}
                  label={`${account.label} · ${account.network}`}
                  keywords={[account.network]}
                >
                  {account.label}
                </ComboboxItem>
              ))}
          </ComboboxGroup>
        ))}
      </ComboboxList>
    </>
  )
}

const expectListOnTheBox = (root: HTMLElement) =>
  waitFor(() => {
    const box = root.querySelector("[data-slot=combobox-control]")
    const list = document.querySelector("[data-slot=combobox-content]")
    if (!box || !list) throw new Error("the box or the list is not on the page")
    for (const motion of list.getAnimations()) motion.finish()
    const boxRect = box.getBoundingClientRect()
    const listRect = list.getBoundingClientRect()
    expect(Math.abs(listRect.left - boxRect.left)).toBeLessThan(1)
    expect(Math.abs(listRect.width - boxRect.width)).toBeLessThan(1)
  })

/* The list keeps 8px from the window edge: with the box against it, the list shifts and the alignment test does not hold. */
const offTheEdge = (Story: () => React.ReactNode) => (
  <div className="flex flex-col gap-1.5 p-4">
    <Story />
  </div>
)

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="flex w-96 flex-col gap-1.5">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

/* Type "tik" or "paulo": the filter also looks at the network (keywords). */
export const OneAccount: Story = {
  render: () => (
    <Combobox>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Search for an account or page…" />
        <ComboboxClear aria-label="Clear account" />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
}

/* The list starts at the edge of the box and matches its width, with or without the clear button. */
export const ListInline: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox itemToLabel={labelOf}>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Search for an account or page…" />
        <ComboboxClear aria-label="Clear account" />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const page = within(document.body)
    await userEvent.click(canvas.getByRole("combobox", { name: "Publish as" }))
    await expectListOnTheBox(canvasElement)
    await userEvent.click(
      await page.findByRole("option", { name: "Aurora Store São Paulo" }),
    )
    await expect(
      await canvas.findByRole("button", { name: "Clear account" }),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Show accounts" }))
    await page.findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

/* Open on mount: the box does not exist on the first render, and the list still starts aligned to it. */
export const OpenOnMount: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox defaultOpen defaultValue="fb-aurora-sp" itemToLabel={labelOf}>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Search for an account or page…" />
        <ComboboxClear aria-label="Clear account" />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvasElement }) => {
    await within(document.body).findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

const expectListOnTheField = (root: HTMLElement, field: Element) =>
  waitFor(() => {
    const box = root.querySelector("[data-slot=combobox-control]")
    const list = document.querySelector("[data-slot=combobox-content]")
    if (!box || !list) throw new Error("the box or the list is not on the page")
    for (const motion of list.getAnimations()) motion.finish()
    const boxRect = box.getBoundingClientRect()
    const fieldRect = field.getBoundingClientRect()
    const listRect = list.getBoundingClientRect()
    expect(fieldRect.left - boxRect.left).toBeGreaterThan(8)
    expect(Math.abs(listRect.left - fieldRect.left)).toBeLessThan(1)
    expect(Math.abs(listRect.width - fieldRect.width)).toBeLessThan(1)
  })

/* With `anchor={null}`, the list goes back to the ui-sdk default: it aligns to the text field, inset in the box, and takes its width. */
export const AnchoredToField: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Search for an account or page…" />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent anchor={null}>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("combobox", { name: "Publish as" })
    await userEvent.click(input)
    await within(document.body).findAllByRole("option")
    await expectListOnTheField(canvasElement, input)
    await userEvent.keyboard("{Escape}")
  },
}

/* With chips and `anchor={null}`, the list aligns to the chips area, as in ui-sdk. */
export const AnchoredToChips: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox multiple defaultValue={["ig-aurorastore"]} itemToLabel={labelOf}>
      <ComboboxLabel>Accounts</ComboboxLabel>
      <ComboboxControl>
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((value, index) => (
                <ComboboxChip key={value} value={value}>
                  {state.labels[index]}
                  <ComboboxChipRemove
                    aria-label={`Remove ${state.labels[index]}`}
                  />
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput placeholder="Add account…" />
        </ComboboxChips>
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent anchor={null}>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const chips = canvasElement.querySelector("[data-slot=combobox-chips]")
    if (!chips) throw new Error("the chips are not on the page")
    await userEvent.click(canvas.getByRole("combobox", { name: "Accounts" }))
    await within(document.body).findAllByRole("option")
    await expectListOnTheField(canvasElement, chips)
    await userEvent.keyboard("{Escape}")
  },
}

/* Several accounts, as chips. Backspace in the empty input removes the last one; the list follows the box, not the chips area. */
export const SeveralAccounts: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox
      multiple
      defaultValue={["ig-aurorastore", "fb-aurorastore"]}
      itemToLabel={labelOf}
    >
      <ComboboxLabel>Accounts</ComboboxLabel>
      <ComboboxControl>
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((value, index) => (
                <ComboboxChip key={value} value={value}>
                  {state.labels[index]}
                  <ComboboxChipRemove
                    aria-label={`Remove ${state.labels[index]}`}
                  />
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput placeholder="Add account…" />
        </ComboboxChips>
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Accounts" }))
    await within(document.body).findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

/*
  In a <form>: FormData gets one "accounts" field per chosen value.
  Submit it empty to see `required` hold the submit.
*/
export const InForm: Story = {
  render: () => {
    const [submitted, setSubmitted] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(
            JSON.stringify(
              new FormData(event.currentTarget).getAll("accounts"),
            ),
          )
        }}
      >
        <Combobox multiple name="accounts" required itemToLabel={labelOf}>
          <div className="flex flex-col gap-1.5">
            <ComboboxLabel>Accounts</ComboboxLabel>
            <ComboboxControl>
              <ComboboxChips>
                <ComboboxValue>
                  {(state) =>
                    (state.value as string[]).map((value, index) => (
                      <ComboboxChip key={value} value={value}>
                        {state.labels[index]}
                        <ComboboxChipRemove
                          aria-label={`Remove ${state.labels[index]}`}
                        />
                      </ComboboxChip>
                    ))
                  }
                </ComboboxValue>
                <ComboboxInput placeholder="Add account…" />
              </ComboboxChips>
              <ComboboxTrigger aria-label="Show accounts" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <Items />
          </ComboboxContent>
        </Combobox>
        <div className="flex gap-2">
          <Button type="submit">Save</Button>
          <Button type="reset" variant="ghost">
            Clear
          </Button>
        </div>
        {submitted && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.accounts: {submitted}
          </output>
        )}
      </form>
    )
  },
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>("tt-aurorastore")
    return (
      <>
        <Combobox value={value} onValueChange={setValue} itemToLabel={labelOf}>
          <ComboboxLabel>Publish as</ComboboxLabel>
          <ComboboxControl>
            <ComboboxInput placeholder="Search for an account…" />
            <ComboboxTrigger aria-label="Show accounts" />
          </ComboboxControl>
          <ComboboxContent>
            <Items />
          </ComboboxContent>
        </Combobox>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(value)}
        </p>
      </>
    )
  },
}

/* ComboboxEmpty stays mounted as a live region: it only takes up space when nothing matches. */
export const NoResults: Story = {
  render: () => (
    <Combobox>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Search for an account…" />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas }) => {
    const page = within(document.body)
    const input = canvas.getByRole("combobox", { name: "Publish as" })
    await userEvent.click(input)
    await page.findAllByRole("option")
    const empty = document.querySelector<HTMLElement>(
      "[data-slot=combobox-empty]",
    )
    if (!empty) throw new Error("ComboboxEmpty is not on the page")
    await expect(empty.getBoundingClientRect().height).toBe(0)
    await userEvent.type(input, "zzz")
    await waitFor(() => {
      expect(page.getByText("No accounts found.")).toBeVisible()
      expect(empty.getBoundingClientRect().height).toBeGreaterThan(0)
    })
    await userEvent.keyboard("{Escape}")
  },
}

export const Disabled: Story = {
  render: () => (
    <Combobox disabled defaultValue="ig-aurorastore" itemToLabel={labelOf}>
      <ComboboxLabel>Publish as</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput />
        <ComboboxTrigger aria-label="Show accounts" />
      </ComboboxControl>
      <ComboboxContent>
        <Items />
      </ComboboxContent>
    </Combobox>
  ),
}
