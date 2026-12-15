import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "composer-upload",
      title: "Uploading from the composer",
      description:
        "Before the message goes, `AudioChip` shows each file: `uploading` with its `progress`, then `ready` with a small waveform and the duration. The jingle failed: Tentar de novo calls `onRetry` and the focus waits on the remove button. Removing a chip is up to your app, which here returns the focus to the composer.",
    },
    {
      id: "over-limit",
      title: "Audio over the limit",
      description:
        "Above `maxDuration` the chip turns amber, but it blocks nothing: show `AudioLimitNotice` under it and turn off your send button, described by the notice. The limit here is 5 minutes, and keeping only the first five lets the message go.",
    },
  ],
  api: [
    {
      component: "AudioAttachment",
      description:
        "The audio in a sent message: play, a waveform to seek, the speed and the transcript.",
      props: [
        {
          name: "src",
          type: "string",
          description:
            "The audio file. Without it, Tocar stays off and says the audio is not available yet.",
        },
        {
          name: "duration",
          type: "number",
          required: true,
          description:
            "The length in seconds, as measured on upload. The clock and the bar count on it, so they are right before the file loads.",
        },
        {
          name: "peaks",
          type: "number[]",
          description:
            "The waveform, one value from 0 to 1 per bar. Without it, the bars are flat.",
        },
        {
          name: "transcript",
          type: "AudioTranscriptLine[]",
          description:
            "The transcript in timed passages, which is the audio's text alternative. Each passage plays from its time.",
        },
        {
          name: "transcribing",
          type: "boolean",
          description: "Shows Transcrevendo… until `transcript` arrives.",
        },
        {
          name: "transcriptOpen",
          type: "boolean",
          description: "Whether the transcript is open, when you control it.",
        },
        {
          name: "defaultTranscriptOpen",
          type: "boolean",
          description: "Whether the transcript starts open, when uncontrolled.",
        },
        {
          name: "onTranscriptOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the person opens or closes the transcript.",
        },
        {
          name: "defaultSpeed",
          type: "1 | 1.5 | 2",
          default: "1",
          description:
            "The speed it starts at. The speed button cycles through the three.",
        },
        {
          name: "ref",
          type: "React.Ref<AudioAttachmentHandle>",
          description:
            "Gives you `seek`, to take the player to a time from outside, as `AudioTimeLink` does in the agent's reply.",
        },
      ],
    },
    {
      component: "AudioTranscriptLine",
      description: "The shape of each passage in `transcript`.",
      props: [
        {
          name: "start",
          type: "number",
          required: true,
          description:
            "When the passage starts, in seconds from the beginning.",
        },
        {
          name: "text",
          type: "string",
          required: true,
          description: "What is said in it.",
        },
      ],
    },
    {
      component: "AudioAttachmentHandle",
      description: "What the `ref` of `AudioAttachment` gives you.",
      props: [
        {
          name: "seek",
          type: "(seconds: number, options?: { play?: boolean }) => void",
          description:
            "Takes the player to `seconds`, and with `play: true` plays from there.",
        },
      ],
    },
    {
      component: "AudioTimeLink",
      description:
        'A time the agent quotes in its reply, such as "em 0:18", as a link-like button.',
      props: [
        {
          name: "seconds",
          type: "number",
          required: true,
          description: "The time, shown as `0:18`.",
        },
        {
          name: "onSeek",
          type: "(seconds: number) => void",
          required: true,
          description:
            "Runs on click. Call the player's `seek` with `{ play: true }` from it.",
        },
      ],
    },
    {
      component: "AudioChip",
      description: "The audio in the composer, before the message is sent.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The file's name, cut when it is long.",
        },
        {
          name: "status",
          type: '"uploading" | "ready" | "failed"',
          default: '"ready"',
          description: "Where the upload stands.",
          values: [
            {
              name: "uploading",
              description: "A spinner and the percentage of `progress`.",
            },
            {
              name: "ready",
              description:
                "A small waveform and the duration, in amber above `maxDuration`.",
            },
            {
              name: "failed",
              description:
                "A red edge and Não enviou, with Tentar de novo when you pass `onRetry`.",
            },
          ],
        },
        {
          name: "progress",
          type: "number",
          description: "From 0 to 100, while `uploading`.",
        },
        {
          name: "duration",
          type: "number",
          description: "The length in seconds, shown when `ready`.",
        },
        {
          name: "maxDuration",
          type: "number",
          default: "600",
          description:
            "The limit in seconds. Above it the chip only warns; blocking the send is up to the composer.",
        },
        {
          name: "peaks",
          type: "number[]",
          description: "The small waveform, one value from 0 to 1 per bar.",
        },
        {
          name: "onRemove",
          type: "() => void",
          description: "Adds the remove button.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds Tentar de novo when `failed`.",
        },
      ],
    },
    {
      component: "AudioLimitNotice",
      description:
        "The warning under an audio that is too long, with what to do about it.",
      props: [
        {
          name: "duration",
          type: "number",
          required: true,
          description: "The audio's length in seconds.",
        },
        {
          name: "maxDuration",
          type: "number",
          default: "600",
          description: "The limit in seconds, the same you give the chip.",
        },
      ],
    },
  ],
  accessibility: [
    'Play is a button named "Tocar áudio" or "Pausar áudio". When the file fails or there is no `src`, it stays in the tab order with `aria-disabled`, and its tooltip says why.',
    'The waveform is a slider named "Posição no áudio" that reads "0:18 de 0:42". ← and → move 5 seconds, Home and End go to the ends, and Space plays or pauses.',
    'The speed button reads "Velocidade 1x". The transcript opens from a "Transcrição" button, each passage is a button, and the one playing has `aria-current`.',
    '`AudioTimeLink` is read as "Ouvir a partir de 0:18". Transcrevendo… is a `status`.',
    "If the audio fails while in use, the focus on the speed, the bar or a passage moves to the play button.",
    'In the chip, the upload is a progress bar named "Enviando recado-carla.m4a", and a failure is announced. Above the limit, screen readers hear ", acima do limite de 10 min" after the duration.',
  ],
}
