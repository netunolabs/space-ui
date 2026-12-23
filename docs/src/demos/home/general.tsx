import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

export default function GeneralPreview() {
  const [format, setFormat] = useState("post")
  return (
    <div className="grid gap-5 p-5 text-sm">
      <SegmentedControl
        aria-label="Format"
        value={format}
        onValueChange={(next) => next && setFormat(next)}
      >
        <SegmentedControlItem value="post">Post</SegmentedControlItem>
        <SegmentedControlItem value="story">Story</SegmentedControlItem>
        <SegmentedControlItem value="reel">Reel</SegmentedControlItem>
      </SegmentedControl>
      <Field>
        <Slider
          defaultValue={0.6}
          max={1}
          step={0.05}
          format={{ style: "percent" }}
        >
          <div className="flex items-baseline justify-between">
            <FieldLabel>Creativity</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl />
        </Slider>
      </Field>
      <Field>
        <Switch defaultChecked />
        <FieldLabel>Ask before publishing</FieldLabel>
      </Field>
      <div className="flex justify-end gap-2">
        <Button variant="ghost">Discard</Button>
        <Button onClick={() => toast.success("Changes saved")}>Save</Button>
      </div>
    </div>
  )
}
