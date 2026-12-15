import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"

export default function SliderDemo() {
  return (
    <Field className="max-w-sm">
      <Slider
        name="creativity"
        defaultValue={0.6}
        max={1}
        step={0.05}
        format={{ style: "percent" }}
      >
        <div className="flex items-baseline justify-between">
          <FieldLabel>Caption creativity</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <FieldDescription>
        Higher values try bolder hooks and more wordplay.
      </FieldDescription>
    </Field>
  )
}
