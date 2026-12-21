import { PropertyList } from "@/components/ui/app/property-list"

const endpoint = "https://api.example.com/v1/workspaces/northwind/runs"

export default function PropertyListCopyValues() {
  return (
    <PropertyList
      className="w-full max-w-xs"
      getCopyLabel={(label) => `Copy the ${label.toLowerCase()}`}
      copiedLabel="Copied to the clipboard"
      items={[
        {
          label: "Session",
          value: "sess_01J9Z4",
          mono: true,
          copyText: "sess_01J9Z4",
        },
        { label: "Endpoint", value: endpoint, mono: true, copyText: endpoint },
        { label: "Region", value: "us-east" },
      ]}
    />
  )
}
