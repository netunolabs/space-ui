import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"

export default function MeterBudgetUsed() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Meter value={6240} max={10000}>
        <MeterLabel>Holiday campaign budget</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <p className="text-xs text-muted-foreground">
        $6,240 of $10,000 spent. Resets on January 1.
      </p>
    </div>
  )
}
