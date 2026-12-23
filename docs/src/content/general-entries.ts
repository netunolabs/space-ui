import type { GeneralEntry } from "./types"

export const generalEntries: GeneralEntry[] = [
  {
    slug: "accordion",
    name: "Accordion",
    section: "layout",
    description:
      "A bordered list of headings that open to show their content, one at a time or several. For questions, licenses and other text people look up.",
    imports: [
      "Accordion",
      "AccordionItem",
      "AccordionTrigger",
      "AccordionPanel",
    ],
  },
  {
    slug: "alert",
    name: "Alert",
    section: "feedback",
    description:
      "A message that stays on the page, in a neutral tone or in one of four status tones. For news that comes and goes, use a toast.",
    imports: ["Alert", "AlertTitle", "AlertDescription"],
  },
  {
    slug: "alert-dialog",
    name: "Alert dialog",
    section: "overlays",
    description:
      "A modal that asks the user to confirm or cancel an action. Supports async confirm actions and a confirm() helper callable from anywhere.",
    imports: [
      "AlertDialog",
      "AlertDialogTrigger",
      "AlertDialogContent",
      "AlertDialogAction",
    ],
  },
  {
    slug: "auto-height",
    name: "Auto height",
    section: "layout",
    description:
      "A box that animates its height when the content changes. Put it inside a card or a dialog and the panel follows along.",
    imports: ["AutoHeight"],
  },
  {
    slug: "button",
    name: "Button",
    section: "actions",
    description:
      "A button with style variants and sizes. An onClick that returns a Promise puts it in a pending state until it resolves.",
    imports: ["Button"],
  },
  {
    slug: "card",
    name: "Card",
    section: "layout",
    description:
      "A bordered surface that groups a title, its content and its actions.",
    imports: [
      "Card",
      "CardHeader",
      "CardTitle",
      "CardDescription",
      "CardContent",
      "CardFooter",
    ],
  },
  {
    slug: "carousel",
    name: "Carousel",
    section: "layout",
    description:
      "Pages through slides with native scrolling, swipes and the arrow keys. Previous and Next, dot indicators and an autoplay toggle are optional parts.",
    imports: [
      "Carousel",
      "CarouselViewport",
      "CarouselContent",
      "CarouselItem",
      "CarouselPrevious",
      "CarouselNext",
    ],
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    section: "selection",
    description:
      "A checkbox for on, off and indeterminate choices. CheckboxGroup lets a parent checkbox select or clear the whole group.",
    imports: ["Checkbox", "CheckboxGroup"],
  },
  {
    slug: "combobox",
    name: "Combobox",
    section: "selection",
    description:
      "A text input that filters a list of options as the user types. Supports single selection or multiple selection shown as chips.",
    imports: [
      "Combobox",
      "ComboboxControl",
      "ComboboxInput",
      "ComboboxContent",
    ],
  },
  {
    slug: "command-palette",
    name: "Command palette",
    section: "overlays",
    description:
      "A search over everything in the app, usually behind a shortcut. It goes to a page, opens an item or runs an action.",
    imports: ["CommandPalette"],
  },
  {
    slug: "date-picker",
    name: "Date picker",
    section: "selection",
    description:
      "A date field with a typed input and a popup calendar. Supports date ranges, multiple months and preset shortcuts.",
    imports: [
      "DatePicker",
      "DatePickerField",
      "DatePickerInput",
      "DatePickerContent",
    ],
  },
  {
    slug: "dialog",
    name: "Dialog",
    section: "overlays",
    description:
      "A modal window for content or forms on top of the page. An action that returns a Promise keeps it open until the Promise resolves.",
    imports: ["Dialog", "DialogTrigger", "DialogContent", "DialogTitle"],
  },
  {
    slug: "drawer",
    name: "Drawer",
    section: "overlays",
    description:
      "A sheet that slides in from an edge of the screen. Drag it to close, rest it on snap points, or step through them with the handle and the keyboard.",
    imports: ["Drawer", "DrawerTrigger", "DrawerContent", "DrawerTitle"],
  },
  {
    slug: "emoji-picker",
    name: "Emoji picker",
    section: "overlays",
    description:
      "A short grid of emojis the app chooses, to react to a message or to pick the icon of a page.",
    imports: ["EmojiPicker"],
  },
  {
    slug: "empty-state",
    name: "Empty state",
    section: "feedback",
    description:
      "What a page, a list or a panel shows with nothing in it: what is missing, why, and the next step.",
    imports: ["EmptyState"],
  },
  {
    slug: "field",
    name: "Field",
    section: "fields",
    description:
      "Wraps a form control with a label, description and error message, and links them to the control for accessibility.",
    imports: ["Field", "FieldLabel", "FieldDescription", "FieldError"],
  },
  {
    slug: "file-input",
    name: "File input",
    section: "fields",
    description:
      "Lets users add files by drag and drop, paste or a button, with type, size and count limits and a preview grid.",
    imports: [
      "FileInput",
      "FileInputDropzone",
      "FileInputTrigger",
      "FileInputList",
    ],
  },
  {
    slug: "icon-tile",
    name: "Icon tile",
    section: "layout",
    description:
      "An icon or an emoji on a tint of one color, in three sizes, to tell pages, folders and projects apart.",
    imports: ["IconTile"],
  },
  {
    slug: "input",
    name: "Input",
    section: "fields",
    description:
      "A single-line text input. InputGroup and InputClear add a button that clears the value, for example in a search field.",
    imports: ["Input"],
  },
  {
    slug: "kbd",
    name: "Kbd",
    section: "actions",
    description:
      "Shows a key or a shortcut, such as ⌘ K. KbdGroup lines up the keys of a combination, and the inverse variant sits on dark surfaces like a tooltip.",
    imports: ["Kbd", "KbdGroup"],
  },
  {
    slug: "kit-text",
    name: "Kit text",
    section: "layout",
    description:
      "The fixed words of the components, in the language of your app. Translate the ones you need and the rest stays in English.",
    imports: ["KitTextProvider", "translate", "defineText", "useKitText"],
  },
  {
    slug: "menu",
    name: "Menu",
    section: "actions",
    description:
      "A dropdown or context menu of actions, with checkbox, radio and submenu items. An async onSelect keeps the item pending until it resolves.",
    imports: ["Menu", "MenuTrigger", "MenuContent", "MenuItem"],
  },
  {
    slug: "meter",
    name: "Meter",
    section: "feedback",
    description:
      "Shows a value within a known range, such as budget used. The bar turns red above a threshold, 90% by default.",
    imports: ["Meter", "MeterLabel", "MeterTrack", "MeterIndicator"],
  },
  {
    slug: "otp-input",
    name: "OTP input",
    section: "fields",
    description:
      "A field for a one-time code, with a slot per character. Pasting or autofill completes every slot at once.",
    imports: ["OTPInput", "OTPInputGroup", "OTPInputSlot", "OTPInputSeparator"],
  },
  {
    slug: "password-input",
    name: "Password input",
    section: "fields",
    description:
      "A password field with a button that shows and hides what was typed. Submitting the form hides the password again so the browser can offer to save it.",
    imports: ["PasswordInput"],
  },
  {
    slug: "platform-picker",
    name: "Platform picker",
    section: "selection",
    description:
      "A group of toggle chips for choosing one or more social platforms. With name, each selected platform is submitted with the form.",
    imports: ["PlatformPicker", "PlatformPickerItem"],
  },
  {
    slug: "popover",
    name: "Popover",
    section: "overlays",
    description:
      "A floating panel anchored to a trigger, for extra details or a short form. Esc closes it and returns focus to the trigger.",
    imports: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverTitle"],
  },
  {
    slug: "radio-group",
    name: "Radio group",
    section: "selection",
    description:
      "A set of options where only one can be chosen, with a single tab stop and arrow keys between them. RadioOption makes a whole row the option.",
    imports: ["RadioGroup", "Radio", "RadioOption"],
  },
  {
    slug: "segmented-control",
    name: "Segmented control",
    section: "selection",
    description:
      "A row of mutually exclusive options for switching a view or filter, such as a time period.",
    imports: ["SegmentedControl", "SegmentedControlItem"],
  },
  {
    slug: "select",
    name: "Select",
    section: "selection",
    description:
      "Picks one or more options from a popup list. Supports groups, multiple selection and a search field inside the popup.",
    imports: ["Select", "SelectTrigger", "SelectContent", "SelectItem"],
  },
  {
    slug: "separator",
    name: "Separator",
    section: "layout",
    description:
      'A horizontal or vertical line between groups of content. SeparatorLabel puts a word in the middle, such as "or".',
    imports: ["Separator", "SeparatorLabel"],
  },
  {
    slug: "slider",
    name: "Slider",
    section: "selection",
    description:
      "Picks a number or a range by dragging a thumb or with the arrow keys. The value can be formatted as currency or a percentage.",
    imports: ["Slider", "SliderControl", "SliderValue"],
  },
  {
    slug: "switch",
    name: "Switch",
    section: "selection",
    description:
      "A toggle for turning a setting on or off. The change can be canceled, for example to ask for confirmation first.",
    imports: ["Switch"],
  },
  {
    slug: "tabs",
    name: "Tabs",
    section: "layout",
    description:
      "Splits related content into panels and shows one at a time, with an indicator that slides under the active tab.",
    imports: ["Tabs", "TabsList", "TabsTab", "TabsPanel"],
  },
  {
    slug: "textarea",
    name: "Textarea",
    section: "fields",
    description:
      "A multi-line text input, such as a post caption. Can grow with its content using autoResize.",
    imports: ["Textarea"],
  },
  {
    slug: "time-input",
    name: "Time input",
    section: "selection",
    description:
      "A segmented field for entering a time of day, with keyboard stepping, min and max limits and 12 or 24 hour clocks.",
    imports: ["TimeInput"],
  },
  {
    slug: "toast",
    name: "Toast",
    section: "feedback",
    description:
      "Shows short, stacked notifications. Call toast() from anywhere, with types, action buttons and promise tracking.",
    imports: ["Toaster", "toast"],
  },
  {
    slug: "token-input",
    name: "Token input",
    section: "fields",
    description:
      "A text editor that turns typed triggers like # and @ into tokens, with a suggestions popup. hashtagTrigger suggests known hashtags.",
    imports: [
      "TokenInput",
      "TokenInputEditor",
      "TokenInputSuggestions",
      "hashtagTrigger",
    ],
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    section: "overlays",
    description:
      "A short label shown on hover or focus. It also gives an icon-only button its accessible name.",
    imports: ["Tooltip", "TooltipTrigger", "TooltipContent"],
  },
]
