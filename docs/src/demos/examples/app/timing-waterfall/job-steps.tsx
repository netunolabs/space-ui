import { TimingWaterfall } from "@/components/ui/app/timing-waterfall"

const formatSeconds = (value: number) => `${value.toFixed(1)} s`

export default function TimingWaterfallJobSteps() {
  return (
    <TimingWaterfall
      className="w-full max-w-sm"
      total={96.5}
      totalLabel="Deploy"
      formatValue={formatSeconds}
      getBarLabel={(mark, { duration }) => `${mark.label} took ${duration}`}
      lanes={[
        {
          id: "deploy",
          label: "Steps",
          marks: [
            { id: "install", label: "Install", at: 18.2 },
            { id: "check", label: "Typecheck", at: 31.7 },
            { id: "build", label: "Build", at: 71.4 },
            { id: "upload", label: "Upload", at: 96.5, tone: "success" },
          ],
        },
      ]}
    />
  )
}
