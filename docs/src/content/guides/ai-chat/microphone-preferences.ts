import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live-test",
      title: "A live test that follows the pick",
      description:
        "Right-click the microphone, or press Shift+F10 on it. Your app opens the chosen device and reports it in `status` and `levels`: here each pick goes through `connecting`, then `listening` with the wave moving, and the webcam comes back `silent`. `onPreferences` on the `VoiceButton` makes its tooltip mention the right click.",
    },
    {
      id: "unavailable-device",
      title: "From a settings button, with a device unplugged",
      description:
        "The child can be any button; with `open` in your state, a plain click can open the panel too. The preferred microphone, now unplugged, stays in the list with `available: false`, marked as unavailable and impossible to pick, while the test runs on the system default.",
    },
  ],
  api: [
    {
      component: "MicPreferences",
      description:
        "Wraps the microphone button and opens the panel above it: a live test and the list of inputs. The panel only shows what your app measures; it does not open the microphone itself.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The microphone button, usually the `VoiceButton`. A right click, Shift+F10 or the context menu key on it opens the panel, and focus returns to it on close.",
        },
        {
          name: "devices",
          type: "MicDevice[]",
          required: true,
          description: 'The inputs, listed under "Input".',
        },
        {
          name: "value",
          type: "string",
          description:
            "The chosen device id, to control it with `onValueChange`. Without a choice, the first available device is the current one.",
        },
        {
          name: "defaultValue",
          type: "string",
          description: "The device it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(id: string) => void",
          description:
            "Runs when the person picks a device. Open that device and report it in `status`.",
        },
        {
          name: "status",
          type: '"connecting" | "listening" | "silent" | "denied" | "device-error"',
          required: true,
          description: "What the live test says about the current device.",
          values: [
            {
              name: "connecting",
              description:
                'Opening the device: a spinner and "Opening the microphone…".',
            },
            {
              name: "listening",
              description:
                'It hears: the wave of `levels` and "Speak to test the microphone".',
            },
            {
              name: "silent",
              description:
                'Open but quiet, in amber: "We didn\'t hear anything. Try another microphone".',
            },
            {
              name: "denied",
              description:
                'The browser blocked the microphone, in red, with "No access" in place of the device.',
            },
            {
              name: "device-error",
              description:
                'This device failed to open, in red: "This microphone couldn\'t open".',
            },
          ],
        },
        {
          name: "levels",
          type: "number[]",
          default: "[]",
          description:
            "The recent volume from 0 to 1, the newest last, drawn as the wave while `listening`.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the panel is open, to control it with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description:
            "Runs when the panel opens or closes. Start the test when it opens and stop it when it closes.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"auto"',
          description:
            "`sheet` slides the panel up from the bottom of the screen; `auto` does that on small touch screens.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the panel, such as its width in a sheet.",
        },
      ],
    },
    {
      component: "MicDevice",
      description: "The shape of each item in `devices`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "What `value` and `onValueChange` carry.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description: 'The name of the device: "Ana\'s AirPods".',
        },
        {
          name: "kind",
          type: '"system" | "headset" | "microphone"',
          default: '"microphone"',
          description: "Picks the icon.",
          values: [
            { name: "system", description: "The system default, a laptop." },
            { name: "headset", description: "Headphones with a microphone." },
            { name: "microphone", description: "Any other microphone." },
          ],
        },
        {
          name: "available",
          type: "boolean",
          default: "true",
          description:
            'With `false`, the device stays listed as "(unavailable)" and cannot be picked, as a preferred one that is unplugged.',
        },
      ],
    },
  ],
  accessibility: [
    'The panel is a popover titled "Microphone", with a "Close" button. Escape or "Close" closes it and returns focus to the microphone button.',
    "While the panel is open, the `VoiceButton` tooltip stays closed, so it neither covers the panel nor takes the first Escape.",
    "Opening it moves focus to the chosen device, or to the first available one.",
    'The devices are a listbox labeled "Input": the arrows move and Enter or Space picks, so browsing does not switch the device under test.',
    'An unavailable device is `aria-disabled`, and its name ends in "(unavailable)".',
    "The result of the test is a `status` region, read when it changes without moving focus.",
    "The right click and Shift+F10 are hidden gestures: pass `onPreferences` to the `VoiceButton` so its tooltip says how to open the panel, or offer a visible button.",
  ],
}
