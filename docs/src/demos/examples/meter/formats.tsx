import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"

type Reading = {
  label: string
  value: number
  min?: number
  max?: number
  format: Intl.NumberFormatOptions | ((value: number) => string)
}

const readings: Reading[] = [
  {
    label: "Media library",
    value: 3.4,
    max: 5,
    format: { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 },
  },
  {
    label: "Ad spend this week",
    value: 1840,
    max: 2500,
    format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  },
  {
    label: "Brand health",
    value: 7.4,
    min: 1,
    max: 10,
    format: (score) => `${score.toFixed(1)} out of 10`,
  },
]

export default function MeterFormats() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      {readings.map(({ label, ...reading }) => (
        <Meter key={label} locale="en-US" {...reading}>
          <MeterLabel>{label}</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
}
