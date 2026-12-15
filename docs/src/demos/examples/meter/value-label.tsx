import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"

const approved = 42
const submitted = 48

export default function MeterValueLabel() {
  return (
    <Meter
      className="max-w-sm"
      value={approved}
      max={submitted}
      getValueLabel={(value, details) =>
        `${value} of ${details.max} ads approved, ${details.formatted}`
      }
    >
      <MeterLabel>Ads approved by Meta</MeterLabel>
      <MeterValue>
        {approved}/{submitted}
      </MeterValue>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
}
