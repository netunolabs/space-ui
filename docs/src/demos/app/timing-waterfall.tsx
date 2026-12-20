import { TimingWaterfall } from "@/components/ui/app/timing-waterfall"

export default function TimingWaterfallDemo() {
  return (
    <TimingWaterfall
      className="w-full max-w-sm"
      total={2500}
      lanes={[
        {
          id: "server",
          label: "Server",
          marks: [
            { id: "auth", label: "Auth", at: 42 },
            { id: "context", label: "Context", at: 264 },
            { id: "token", label: "First token", at: 812, tone: "success" },
          ],
        },
        {
          id: "browser",
          label: "Browser",
          marks: [
            { id: "headers", label: "Headers", at: 96 },
            { id: "text", label: "First text", at: 905, tone: "success" },
            { id: "finish", label: "Finish", at: 2500, tone: "success" },
          ],
        },
      ]}
    />
  )
}
