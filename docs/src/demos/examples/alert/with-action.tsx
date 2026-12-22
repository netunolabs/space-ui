import { IconPlugConnected } from "@tabler/icons-react"
import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function AlertWithAction() {
  const [connected, setConnected] = useState(false)

  if (connected)
    return (
      <Alert
        variant="success"
        icon={<IconPlugConnected aria-hidden="true" />}
        className="max-w-sm"
      >
        <AlertDescription>Instagram is connected again.</AlertDescription>
      </Alert>
    )

  return (
    <Alert variant="warning" className="max-w-sm">
      <AlertTitle>Instagram disconnected</AlertTitle>
      <AlertDescription>Two posts are waiting to go out.</AlertDescription>
      <Button
        size="xs"
        variant="outline"
        className="mt-1.5 self-start"
        onClick={() => setConnected(true)}
      >
        Reconnect
      </Button>
    </Alert>
  )
}
