import { useState } from "react"

import {
  type RenderMarkdown,
  StreamingText,
} from "@/components/ui/ai-chat/streaming-text"
import { Field, FieldLabel } from "@/components/ui/field"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"

const reply = `Revisei a legenda do **Kit Natal**:

- Troquei "compre já" por "garanta o seu"
- Tirei a hashtag \`#natal\` repetida

Confira a [versão final](https://example.com/kit-natal) antes de agendar.`

const markdownBox =
  "min-h-9 rounded-lg bg-surface-recessed px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap"

const showBlock: RenderMarkdown = (markdown) => (
  <pre className={markdownBox}>{markdown}</pre>
)

export default function StreamingMarkdownRendererInput() {
  const [length, setLength] = useState(reply.indexOf("natal`") + 3)
  const received = reply.slice(0, length)

  return (
    <div className="grid w-full max-w-2xl gap-5">
      <Field>
        <Slider
          value={length}
          onValueChange={setLength}
          min={0}
          max={reply.length}
        >
          <div className="flex items-baseline justify-between">
            <FieldLabel>Caracteres que chegaram</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl />
        </Slider>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <p className="text-xs text-muted-foreground">O texto até agora</p>
          <pre className={markdownBox}>{received}</pre>
        </div>
        <div className="grid content-start gap-2">
          <p className="text-xs text-muted-foreground">
            Cada chamada do renderMarkdown
          </p>
          <StreamingText
            text={received}
            streaming={length < reply.length}
            renderMarkdown={showBlock}
          />
        </div>
      </div>
    </div>
  )
}
