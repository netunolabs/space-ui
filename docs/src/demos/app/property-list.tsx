import { PropertyList } from "@/components/ui/app/property-list"

export default function PropertyListDemo() {
  return (
    <PropertyList
      className="w-full max-w-xs"
      items={[
        { label: "Status", value: "200", mono: true },
        { label: "Duration", value: "1.42 s" },
        { label: "Input tokens", value: "1,284" },
        { label: "Output tokens", value: "312" },
        {
          label: "Request ID",
          value: "req_7f3a9c21",
          mono: true,
          copyText: "req_7f3a9c21",
        },
      ]}
    />
  )
}
