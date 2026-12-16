import { useState } from "react"

import {
  type RenderMarkdown,
  StreamingText,
} from "@/components/ui/ai-chat/streaming-text"
import { Field, FieldLabel } from "@/components/ui/field"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"

const reply = `I reviewed the **Holiday Kit** caption:

- Changed "buy now" to "get yours"
- Removed the repeated \`#holiday\` hashtag

Check the [final version](https://example.com/holiday-kit) before you schedule it.`

const markdownBox =
  "min-h-9 rounded-lg bg-surface-recessed px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap"

const showBlock: RenderMarkdown = (markdown) => (
  <pre className={markdownBox}>{markdown}</pre>
)

export default function StreamingMarkdownRendererInput() {
  const [length, setLength] = useState(reply.indexOf("holiday`") + 3)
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
            <FieldLabel>Characters received</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl />
        </Slider>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <p className="text-xs text-muted-foreground">The text so far</p>
          <pre className={markdownBox}>{received}</pre>
        </div>
        <div className="grid content-start gap-2">
          <p className="text-xs text-muted-foreground">
            Each renderMarkdown call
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
