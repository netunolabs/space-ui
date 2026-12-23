import { Field, FieldLabel } from "@/components/ui/field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/components/ui/slider"

const asClock = (seconds: number) => `0:${String(seconds).padStart(2, "0")}`

export default function SliderComposed() {
  return (
    <Field className="max-w-sm">
      <Slider
        defaultValue={7}
        max={29}
        thumbAlignment="edge"
        format={(seconds) => `${seconds} seconds`}
      >
        <div className="flex items-baseline justify-between">
          <FieldLabel>Reel cover frame</FieldLabel>
          <SliderValue className="font-mono">
            {({ value }) => asClock(Number(value))}
          </SliderValue>
        </div>
        <SliderControl className="h-8">
          <SliderTrack className="h-8 rounded-md bg-muted">
            <SliderIndicator className="rounded-md bg-emphasis/20" />
            <SliderThumb className="h-8 w-2.5 rounded-sm bg-emphasis" />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  )
}
