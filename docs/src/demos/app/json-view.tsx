import { JsonView } from "@/components/ui/app/json-view"

const response = {
  id: "run_01J9Z4K7Q2",
  status: "completed",
  tools: ["search_files", "calendar"],
  usage: { inputTokens: 1284, outputTokens: 312, cached: false },
  error: null,
}

export default function JsonViewDemo() {
  return <JsonView className="w-full max-w-md" value={response} />
}
