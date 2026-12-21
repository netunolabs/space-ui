import { JsonView } from "@/components/ui/app/json-view"

const job = {
  id: "job_8841",
  status: "running",
  input: { workspace: "northwind", files: 1284, language: "en" },
  steps: ["read", "split", "embed", "index"],
  retries: 0,
}

export default function JsonViewFolded() {
  return <JsonView className="w-full max-w-sm" value={job} collapsedDepth={1} />
}
