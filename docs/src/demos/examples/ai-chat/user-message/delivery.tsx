import { useEffect, useState } from "react"

import {
  type Delivery,
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const question = "Qual foi o post com mais salvamentos em novembro?"

function sendToServer(attempt: number) {
  return new Promise<void>((resolve, reject) => {
    const outcome = attempt === 1 ? () => reject(new Error("offline")) : resolve
    setTimeout(outcome, 1600)
  })
}

export default function UserMessageDelivery() {
  const [attempt, setAttempt] = useState(1)
  const [delivery, setDelivery] = useState<Delivery>("sending")

  useEffect(() => {
    let current = true
    sendToServer(attempt).then(
      () => current && setDelivery("sent"),
      () => current && setDelivery("failed"),
    )
    return () => {
      current = false
    }
  }, [attempt])

  const retry = () => {
    setDelivery("sending")
    setAttempt((count) => count + 1)
  }

  return (
    <UserMessage
      className="w-full max-w-xl"
      text={question}
      delivery={delivery}
      onRetrySend={retry}
      actions={<UserMessageActions reveal="always" text={question} />}
    />
  )
}
