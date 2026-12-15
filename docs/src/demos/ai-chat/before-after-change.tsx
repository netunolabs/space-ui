import { IconPhoto } from "@tabler/icons-react"

import { ChangeDiff } from "@/components/ui/ai-chat/change-diff"

export default function ChangeDiffDemo() {
  return (
    <ChangeDiff
      className="w-full max-w-xl"
      kind="text"
      verb={{
        running: "Alterando a legenda do",
        done: "Alterou a legenda do",
        failed: "Alterar a legenda do",
      }}
      object="Carrossel Kit Natal"
      objectIcon={IconPhoto}
      tally={
        <>
          <span className="text-status-success-text">+2</span> hashtags
        </>
      }
      title="Alterou a legenda do Carrossel Kit Natal, mais 2 hashtags"
      defaultOpen
      text={{
        before: ["Presente ", { removed: "perfeito para" }, " quem você ama."],
        after: [
          "Presente ",
          { added: "que cuida de" },
          " quem você ama. ",
          { added: "#presentedenatal #lumicosmeticos" },
        ],
      }}
    />
  )
}
