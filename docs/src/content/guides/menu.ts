import type { Guide, GuideProp } from "../types"

const prop = (
  name: string,
  type: string,
  description: string,
  fallback?: string,
): GuideProp => ({ name, type, description, default: fallback })

const openState = [
  prop("open", "boolean", "Whether it is open. Pass it with `onOpenChange`."),
  prop("defaultOpen", "boolean", "Whether it starts open.", "false"),
  prop(
    "onOpenChange",
    "(open, details) => void",
    "Runs when it wants to open or close. `details.reason` says why and `details.cancel()` stops it.",
  ),
  prop(
    "onOpenChangeComplete",
    "(open) => void",
    "Runs once the open or close animation ends.",
  ),
]

const loop = prop("loop", "boolean", "Whether the arrows wrap around.", "true")

const triggerLink = [
  prop(
    "payload",
    "unknown",
    "Data the content reads from its state when this opens the menu, such as the row it belongs to.",
  ),
  prop(
    "controller",
    "MenuController",
    "The menu's controller, to connect a trigger placed outside the `Menu`.",
  ),
]

const disabledItem = prop(
  "disabled",
  "boolean",
  "Keeps it focusable, with `aria-disabled`, but it does nothing.",
)

const typeaheadLabel = prop(
  "label",
  "string",
  "The text typeahead matches when the children aren't plain text. It isn't the accessible name.",
)

const closes = "Whether choosing it closes the menu."

const placement = [
  prop(
    "side",
    '"top" | "right" | "bottom" | "left"',
    "Where it opens. It flips when there is no room.",
    '"bottom"',
  ),
  prop(
    "align",
    '"start" | "center" | "end"',
    "How it lines up along that side, in reading direction.",
    '"start"',
  ),
  prop("sideOffset", "number", "The gap to the trigger, in pixels.", "4"),
  prop("alignOffset", "number", "A shift along the trigger, in pixels."),
  prop("collisionPadding", "number", "Space to keep from the window's edges."),
  prop(
    "anchor",
    "element | selector | { x, y }",
    "Places it against this instead of the trigger.",
  ),
  prop(
    "finalFocus",
    '"trigger" | "none" | selector | element | () => element',
    "Where focus goes when it closes with focus inside, for an action that removes the trigger.",
    '"trigger"',
  ),
  prop("keepMounted", "boolean", "Keeps it in the page while closed.", "false"),
  prop(
    "grabber",
    "boolean",
    'Draws a handle at the top while the menu shows as a sheet (`presentation="sheet"`, or `"auto"` on a phone).',
    "false",
  ),
]

export const guide: Guide = {
  examples: [
    {
      id: "checkbox-and-radio",
      title: "Checkbox and radio items",
      description:
        "`MenuCheckboxItem` toggles on its own and `MenuRadioItem` picks one value of its `MenuRadioGroup`. Both keep the menu open, so several settings change in one go, and both draw their own check or dot.",
    },
    {
      id: "submenu",
      title: "Submenus",
      description:
        "`MenuSub` nests a `MenuSubTrigger` and a `MenuSubContent`. Hover or ArrowRight opens it, and Escape or ArrowLeft closes only that level. A disabled item stays focusable but can't run, like the campaign that ended.",
    },
    {
      id: "async-action",
      title: "Pending and failed actions",
      description:
        "When `onAction` returns a Promise, the item waits with the menu open: its state has `pending`, and after a second screen readers hear `pendingAnnouncement`. A rejection keeps the menu open with the reason in `error`; Boost fails on the first try to show it.",
    },
    {
      id: "context-menu",
      title: "Context menu",
      description:
        "`MenuContextTrigger` opens the menu at a right-click or a long press, where the pointer is. Give the area `tabIndex={0}` so Shift+F10 and the menu key open it from the keyboard.",
    },
  ],
  api: [
    {
      component: "Menu",
      description: "The root: holds the state and renders no element.",
      props: [
        prop(
          "onAction",
          "(value, details) => unknown",
          "Runs with the `value` of every plain item chosen, in submenus too. A Promise keeps the item pending and the menu open until it settles.",
        ),
        prop(
          "pendingAnnouncement",
          "string",
          "What screen readers hear once an item has been pending for a second. Write it in the page's language.",
          '"Loading"',
        ),
        ...openState,
        prop(
          "onCheckedChange",
          "(checked, details) => void",
          "Runs for any `MenuCheckboxItem` inside, with its value in `details.value`.",
        ),
        prop(
          "onValueChange",
          "(value, details) => void",
          "Runs for any `MenuRadioGroup` inside, with its `name` in `details.group`.",
        ),
        prop(
          "onPayloadChange",
          "(payload, details) => void",
          "Runs when a trigger with another `payload` opens the menu or takes it over.",
        ),
        {
          name: "modal",
          type: '"pointer" | boolean',
          default: '"pointer"',
          description:
            "What happens to the page while it is open. A sheet is always `true`.",
          values: [
            { name: "pointer", description: "A press outside only closes it." },
            {
              name: "true",
              description: "Also locks scrolling and makes the page inert.",
            },
            {
              name: "false",
              description: "A press outside closes it and reaches its target.",
            },
          ],
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"popover"',
          description: "How the menu shows up.",
          values: [
            { name: "popover", description: "A panel next to the trigger." },
            {
              name: "sheet",
              description:
                "Slides up from the bottom and swipes away; submenus replace the level.",
            },
            { name: "auto", description: "A sheet on small touch screens." },
          ],
        },
        loop,
        prop("delay", "number", "Hover delay of submenus, in ms.", "100"),
        prop(
          "dismissible",
          "boolean",
          "Whether Escape, a press outside or a swipe close it.",
          "true",
        ),
        prop(
          "onDismissAttempt",
          "({ reason, event }) => void",
          "Runs when `dismissible` refused a dismissal, to ask first.",
        ),
        prop(
          "items",
          "MenuData",
          "The menu as data: actions, groups, checkboxes, radio groups and submenus. It renders the content and runs the items' shortcuts.",
        ),
        prop(
          "itemShortcuts",
          "boolean",
          "Whether a data menu runs its shortcuts while closed.",
          "true",
        ),
        prop(
          "controller",
          "MenuController",
          "Opens and closes it from code and connects triggers outside it, such as one per table row. Create it with `createMenuController()` from `@ui-sdk/react/menu`.",
        ),
      ],
    },
    {
      component: "MenuTrigger",
      description:
        'The button that opens the menu, with `aria-haspopup` and `aria-expanded`. Like every part, it takes `render` to become another element, such as `<Button variant="ghost" size="icon-sm" />`, or style it with `buttonVariants`.',
      props: [
        prop("disabled", "boolean", "Stops it from opening the menu."),
        prop(
          "focusableWhenDisabled",
          "boolean",
          "Keeps a disabled trigger in the tab order with `aria-disabled`, so a tooltip can say why.",
        ),
        prop(
          "shortcut",
          "string",
          'A key that opens the menu from anywhere, such as `"mod+j"`. Sets `aria-keyshortcuts`.',
        ),
        ...triggerLink,
      ],
    },
    {
      component: "MenuContextTrigger",
      description:
        "An area that opens the menu at a right-click or a long press, at the pointer, or with Shift+F10, next to the area.",
      props: [
        prop("disabled", "boolean", "Leaves the browser's menu on the area."),
        ...triggerLink,
      ],
    },
    {
      component: "MenuContent",
      description:
        "The panel, in the top layer: rounded, at least 160px wide, and scrolling when it is taller than the space left.",
      props: placement,
    },
    {
      component: "MenuItem",
      description:
        "An action. Children can be a function of the state: `highlighted`, `disabled`, `pending` and `error`.",
      props: [
        prop("value", "string", "What `onAction` gets when the item runs."),
        prop(
          "onSelect",
          "(event) => unknown",
          "Runs when the item is chosen, before `onAction`. `event.preventDefault()` keeps the menu open and skips `onAction`; a Promise keeps the item pending.",
        ),
        {
          name: "variant",
          type: '"default" | "destructive"',
          default: '"default"',
          description: "The color of the item.",
          values: [
            { name: "default", description: "Every action that is not risky." },
            {
              name: "destructive",
              description:
                "Actions that delete or can't be undone, in the danger color, after a separator.",
            },
          ],
        },
        prop(
          "inset",
          "boolean",
          "Indents the text to line up with items that have an icon or a check.",
        ),
        prop(
          "shortcut",
          "string",
          'Shows a shortcut such as `"mod+d"` at the end: ⌘D on Apple platforms, Ctrl+D elsewhere. Sets `aria-keyshortcuts`; your app still handles the key.',
        ),
        disabledItem,
        prop("closeOnSelect", "boolean", closes, "true"),
        typeaheadLabel,
      ],
    },
    {
      component: "MenuItemIcon",
      description:
        "Wraps a decorative icon at the start of an item, kept out of its name and of typeahead.",
      props: [
        prop("mirror", "boolean", "Flips arrow icons in right-to-left text."),
      ],
    },
    {
      component: "MenuCheckboxItem",
      description: "An item that toggles a setting and shows a check while on.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "Identifies it in the menu's `onCheckedChange`.",
        },
        prop("checked", "boolean", "Whether it is on, with `onCheckedChange`."),
        prop("defaultChecked", "boolean", "Whether it starts on.", "false"),
        prop(
          "onCheckedChange",
          "(checked, details) => void",
          "Runs when it wants to toggle. `details.cancel()` stops it.",
        ),
        disabledItem,
        prop("closeOnSelect", "boolean", closes, "false"),
        typeaheadLabel,
      ],
    },
    {
      component: "MenuRadioGroup",
      description: "Groups radio items that share one value.",
      props: [
        prop("value", "string | null", "The chosen value, to control it."),
        prop("defaultValue", "string | null", "The value chosen at first."),
        prop(
          "onValueChange",
          "(value, details) => void",
          "Runs when the choice changes.",
        ),
        prop("name", "string", "The group's id in the menu's `onValueChange`."),
      ],
    },
    {
      component: "MenuRadioItem",
      description: "One choice of a `MenuRadioGroup`, with a dot while chosen.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The value the group takes when it is chosen.",
        },
        disabledItem,
        prop("closeOnSelect", "boolean", closes, "false"),
        typeaheadLabel,
      ],
    },
    {
      component: "MenuSub",
      description:
        "Holds a submenu: a `MenuSubTrigger` and a `MenuSubContent`.",
      props: [
        ...openState,
        loop,
        prop("delay", "number", "Hover delay of the submenus inside it."),
        prop("controller", "MenuController", "Opens and closes it from code."),
      ],
    },
    {
      component: "MenuSubTrigger",
      description:
        "The item that opens a submenu, with a chevron at the end and the highlight while its submenu is open.",
      props: [disabledItem],
    },
    {
      component: "MenuSubContent",
      description:
        "The panel of a submenu. It opens to the side and takes the same placement props as `MenuContent`, `grabber` included.",
      props: [],
    },
    {
      component: "MenuGroup",
      description:
        "Groups related items, named by the `MenuGroupLabel` inside.",
      props: [],
    },
    {
      component: "MenuGroupLabel",
      description: "The small muted title of a group. Arrow keys skip it.",
      props: [],
    },
    {
      component: "MenuSeparator",
      description: "A line between groups of items. Arrow keys skip it.",
      props: [],
    },
    {
      component: "MenuShortcut",
      description:
        "The muted hint at the end of an item. `shortcut` on `MenuItem` renders it for you; use it for a hint you write yourself.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA menu button pattern: the trigger has `aria-haspopup` and `aria-expanded`, the panel has the `menu` role, and items are `menuitem`, `menuitemcheckbox` or `menuitemradio`.",
    "Enter, Space or ArrowDown on the trigger open the menu on the first item, and ArrowUp on the last. The arrows move and wrap, Home and End jump to the ends, and typing moves to the item that starts with those letters.",
    "Escape or a press outside closes the menu and returns focus to the trigger. In a submenu, Escape or ArrowLeft closes only that level.",
    "Disabled items stay focusable, so people can find them, with `aria-disabled`; they don't run.",
    "`shortcut` shows the keys and sets `aria-keyshortcuts`, but in markup it is only a hint: your app handles the key.",
    "A pending item gets `aria-busy` and `aria-disabled`, and after a second screen readers hear `pendingAnnouncement`, “Loading” by default.",
    "Icons in `MenuItemIcon` stay out of the item's name and of typeahead, and the open and close animations turn off with reduced motion.",
  ],
}
