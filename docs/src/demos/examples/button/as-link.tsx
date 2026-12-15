import { Button } from "@/components/ui/button"

export default function ButtonAsLink() {
  return (
    <Button render={<a href="#example-as-link" />} variant="outline">
      Open campaigns
    </Button>
  )
}
