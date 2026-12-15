import { Field, FieldLabel } from "@/components/ui/field"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"

export default function SliderRange() {
  return (
    <Field className="max-w-sm">
      <Slider
        defaultValue={[18, 44]}
        min={13}
        max={65}
        minStepsBetweenThumbs={5}
      >
        <div className="flex items-baseline justify-between">
          <FieldLabel>Audience age</FieldLabel>
          <SliderValue className="text-foreground" />
        </div>
        <SliderControl thumbLabels={["Youngest age", "Oldest age"]} />
      </Slider>
    </Field>
  )
}
