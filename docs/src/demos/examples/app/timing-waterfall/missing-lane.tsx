import { useState } from "react"

import {
  type TimingMark,
  TimingWaterfall,
} from "@/components/ui/app/timing-waterfall"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

const serverMarks: TimingMark[] = [
  { id: "auth", label: "Auth", at: 38 },
  { id: "query", label: "Query", at: 420 },
  { id: "render", label: "Render", at: 510 },
]

export default function TimingWaterfallMissingLane() {
  const [tracing, setTracing] = useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TimingWaterfall
        lanes={[
          {
            id: "server",
            label: "Server",
            description: "From when the request reached the server",
            marks: tracing ? serverMarks : [],
            emptyLabel: "Turn tracing on to see the server's steps.",
          },
          {
            id: "browser",
            label: "Browser",
            description: "From when the request left the browser",
            marks: [
              { id: "headers", label: "Headers", at: 560 },
              { id: "body", label: "Body", at: 640, tone: "success" },
            ],
          },
        ]}
      />
      <Field>
        <Switch checked={tracing} onCheckedChange={setTracing} />
        <FieldLabel>Tracing</FieldLabel>
      </Field>
    </div>
  )
}
