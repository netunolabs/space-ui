import { IconBrandMeta } from "@tabler/icons-react"
import { useState } from "react"

import {
  ConnectAccount,
  ConnectAccountPicker,
  type ConnectAccountStatus,
} from "@/components/ui/ai-chat/connect-account"

const adAccounts = [
  { value: "act_1042", label: "Lumi Cosmetics", detail: "4 active campaigns" },
  { value: "act_2177", label: "Lumi Franchises", detail: "2 active campaigns" },
  { value: "act_0093", label: "Lumi Test", detail: "paused since March" },
]

export default function ConnectAccountChooseAccount() {
  const [accountId, setAccountId] = useState<string | null>("act_1042")
  const [status, setStatus] = useState<ConnectAccountStatus>("idle")
  const chosen = adAccounts.find((option) => option.value === accountId)

  return (
    <ConnectAccount
      className="w-full max-w-md"
      platform={{ name: "Meta Ads", icon: IconBrandMeta, brand: "meta" }}
      status={status}
      title="Which ad account should Paid media use?"
      description="Your Facebook login gives access to 3 accounts."
      actionLabel="Use this account"
      dismissLabel={null}
      account={chosen?.label}
      announcement={
        chosen && `Meta Ads connected with the ${chosen.label} account.`
      }
      onAction={() => {
        if (chosen) setStatus("connected")
      }}
    >
      <ConnectAccountPicker
        label="Ad accounts"
        options={adAccounts}
        value={accountId}
        onValueChange={setAccountId}
      />
    </ConnectAccount>
  )
}
