import { JsonView } from "@/components/ui/app/json-view"

const call = {
  name: "search_files",
  input: { query: "Q3 report", limit: 3 },
  output: [
    { file: "q3-revenue.pdf", score: 0.92 },
    { file: "q3-forecast.xlsx", score: 0.81 },
  ],
}

export default function JsonViewToolCall() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium">Arguments</p>
        <JsonView
          value={call.input}
          label={`Arguments of ${call.name}`}
          rootLabel="arguments"
          copyLabel="Copy the arguments"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium">Result</p>
        <JsonView
          value={call.output}
          label={`Result of ${call.name}`}
          rootLabel="result"
          copyLabel="Copy the result"
        />
      </div>
    </div>
  )
}
