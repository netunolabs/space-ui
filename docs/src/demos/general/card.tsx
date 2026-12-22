import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function CardDemo() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle headingLevel={3}>Weekly report</CardTitle>
        <CardDescription>
          A summary of your campaigns, every Monday at 9:00.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm">
        The last one covered 3 campaigns and 12 posts.
      </CardContent>
      <CardFooter>
        <Button size="sm">Turn on</Button>
        <Button size="sm" variant="ghost">
          See an example
        </Button>
      </CardFooter>
    </Card>
  )
}
