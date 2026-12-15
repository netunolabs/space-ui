import { IconBrandMeta } from "@tabler/icons-react"
import { useState } from "react"

import {
  ConnectAccount,
  ConnectAccountPicker,
  type ConnectAccountStatus,
} from "@/components/ui/ai-chat/connect-account"

const adAccounts = [
  { value: "act_1042", label: "Lumi Cosméticos", detail: "4 campanhas ativas" },
  { value: "act_2177", label: "Lumi Franquias", detail: "2 campanhas ativas" },
  { value: "act_0093", label: "Lumi Teste", detail: "pausada desde março" },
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
      title="Qual conta de anúncios a Mídia paga deve usar?"
      description="Seu login no Facebook dá acesso a 3 contas."
      actionLabel="Usar esta conta"
      dismissLabel={null}
      account={chosen?.label}
      announcement={chosen && `Meta Ads conectado com a conta ${chosen.label}.`}
      onAction={() => {
        if (chosen) setStatus("connected")
      }}
    >
      <ConnectAccountPicker
        label="Contas de anúncios"
        options={adAccounts}
        value={accountId}
        onValueChange={setAccountId}
      />
    </ConnectAccount>
  )
}
