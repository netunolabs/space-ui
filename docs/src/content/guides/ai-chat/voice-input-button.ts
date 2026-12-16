import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "transcribing",
      title: "Transcribing into the draft or straight to send",
      description:
        '`state` follows your transcription. "Stop and put in the draft" sets `"transcribing"` and the text lands in the draft; the arrow sets `"sending"` and the message goes out without stopping in the field. Either way the text joins what was already typed, read when the transcription comes back. Canceling midway drops the late result.',
    },
    {
      id: "transcription-failed",
      title: "When the transcription fails",
      description:
        "`TranscriptionError` goes in the composer's `notice`, with the recording kept. Retrying here shows the bar frozen while it transcribes again, and the text joins what was typed meanwhile; discarding puts the focus back in the editor.",
    },
    {
      id: "mobile-primary",
      title: "The main button on a phone",
      description:
        "With `touch` and an empty draft, `primary` makes the microphone the 40px main button, where the send button would be. Once there is text, the `SendButton` takes its place.",
    },
  ],
  api: [
    {
      component: "VoiceButton",
      description:
        "The microphone in the action row. It only asks to start: your app records, reads the levels and shows the `RecordingBar`.",
      props: [
        {
          name: "status",
          type: '"idle" | "unsupported" | "warning"',
          default: '"idle"',
          description: "What the microphone can do now.",
          values: [
            { name: "idle", description: "Ready to dictate." },
            {
              name: "unsupported",
              description:
                "The browser does not allow the microphone: dimmed, and presses do nothing.",
            },
            {
              name: "warning",
              description:
                "Something went wrong last time: a badge on the icon, with `warning` in the tooltip. Dictating still works.",
            },
          ],
        },
        {
          name: "warning",
          type: "string",
          default:
            '"We heard nothing in the last dictation. Check the microphone"',
          description: 'The tooltip of the `"warning"` status.',
        },
        {
          name: "primary",
          type: "boolean",
          description:
            "The filled 40px main button, for a phone with an empty draft. Use it with `touch`.",
        },
        {
          name: "touch",
          type: "boolean",
          description: "Phone layout: a 40px button with a 20px icon.",
        },
        {
          name: "onStart",
          type: "() => void",
          description: "Runs on a press; start recording here.",
        },
        {
          name: "onPreferences",
          type: "() => void",
          description:
            "Runs on a right click or Shift+F10, to open the `MicPreferences`. With it, the tooltip mentions the right click.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the button.",
        },
      ],
    },
    {
      component: "RecordingBar",
      description:
        "Covers the composer's action row while recording, with cancel, the live waveform, the time, stop and send. Pass it to the composer's `overlay`.",
      props: [
        {
          name: "state",
          type: '"recording" | "transcribing" | "sending"',
          default: '"recording"',
          description: "Where the recording is.",
          values: [
            { name: "recording", description: "The waveform moves." },
            {
              name: "transcribing",
              description:
                "After stop: the waveform freezes under a shine and stop spins.",
            },
            {
              name: "sending",
              description: "After send: the same, with send spinning.",
            },
          ],
        },
        {
          name: "levels",
          type: "number[]",
          required: true,
          description:
            "The microphone levels from 0 to 1, the newest last. The bar draws the latest 180.",
        },
        {
          name: "elapsed",
          type: "number",
          required: true,
          description: "Seconds since the recording started.",
        },
        {
          name: "onCancel",
          type: "() => void",
          description:
            "Runs on the X or on Escape anywhere in the composer: drop the recording.",
        },
        {
          name: "onStop",
          type: "() => void",
          description:
            'Stop and put the text in the draft. Under one second, a toast says "Recording too short (minimum 1 s)" and `onCancel` runs instead.',
        },
        {
          name: "onSend",
          type: "() => void",
          description:
            "Stop and send the transcription. The same one-second minimum applies.",
        },
        {
          name: "autoFocus",
          type: "boolean",
          default: "true",
          description:
            "Moves the focus to stop when the bar mounts. Pass `false` for a bar restored already recording, so the focus stays where it is.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the bar's `fieldset`.",
        },
      ],
    },
    {
      component: "TranscriptionError",
      description:
        "An alert above the editor that reads \"Couldn't transcribe\", with the recording kept. Pass it to the composer's `notice`; each action shows only when you pass its handler.",
      props: [
        {
          name: "reason",
          type: "string",
          description:
            'Why it failed, after the message, such as "unstable network".',
        },
        {
          name: "onRetry",
          type: "() => void",
          description: 'Adds "Try again".',
        },
        {
          name: "onDownload",
          type: "() => void",
          description:
            'Adds "Download the audio", so the recording is not lost.',
        },
        {
          name: "onDiscard",
          type: "() => void",
          description: 'Adds "Discard the recording".',
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the alert.",
        },
      ],
    },
    {
      component: "Waveform",
      description:
        "The bars of the `RecordingBar`, also used in the microphone test. Mirrored on the center, with the newest on the right and the left edge faded.",
      props: [
        {
          name: "levels",
          type: "number[]",
          required: true,
          description: "Levels from 0 to 1, the newest last. Empty is silence.",
        },
        {
          name: "frozen",
          type: "boolean",
          default: "false",
          description:
            "Freezes the bars under a moving shine, while transcribing.",
        },
        {
          name: "height",
          type: "number",
          default: "28",
          description:
            "The height in pixels: 28 in the bar, 36 in the microphone test.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the box that holds the bars.",
        },
      ],
    },
  ],
  accessibility: [
    'The microphone is a button named "Dictate". Unsupported, it keeps its place in the Tab order with `aria-disabled`, and its tooltip says why.',
    "A right click or Shift+F10 on it calls `onPreferences`, as a context menu would, and closes its tooltip. Inside `MicPreferences`, the tooltip does not open while the panel is open.",
    'The `RecordingBar` is a group named "Recording". It mounts with the focus on "Stop and put in the draft", and when it starts transcribing with the focus inside, the focus moves to cancel.',
    "Escape anywhere in the composer cancels the recording, even with the focus in the editor. When the bar leaves with the focus inside, the focus returns to the editor.",
    '"Recording" and "Transcribing" are said in the composer\'s live region; outside a composer, the bar has a region of its own.',
    "While transcribing, the busy button sets `aria-busy` and the other one `aria-disabled`. The waveform is hidden from screen readers, and with reduced motion the bar does not rise and the shine stops.",
    "`TranscriptionError` is an alert, so the failure is said as soon as it shows.",
  ],
}
