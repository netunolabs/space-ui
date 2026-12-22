import { IconPlugConnected } from "@tabler/icons-react"
import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function AlertWithAction() {
  const [connected, setConnected] = useState(false)

  return (
    <Alert
      variant={connected ? "success" : "warning"}
      icon={connected ? <IconPlugConnected aria-hidden="true" /> : undefined}
      className="max-w-sm"
    >
      <AlertTitle>
        {connected ? "Instagram connected" : "Instagram disconnected"}
      </AlertTitle>
      <AlertDescription>
        {connected
          ? "The two posts are on their way."
          : "Two posts are waiting to go out."}
      </AlertDescription>
      {!connected && (
        <Button
          size="xs"
          variant="outline"
          className="mt-1.5 self-start"
          onClick={() => setConnected(true)}
        >
          Reconnect
        </Button>
      )}
    </Alert>
  )
}
