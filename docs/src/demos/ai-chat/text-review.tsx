import { useEffect, useRef, useState } from "react"

import {
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"

const caption: CopySegment[] = [
  {
    id: "verbo",
    remove: "Nos presenteia",
    insert: "Presenteie",
    reason: "Concordância",
  },
  " quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. E tem ",
  {
    id: "frete",
    remove: "frete grátis",
    insert: "frete sem custo",
    reason: "Termo proibido no guia da marca: grátis",
  },
  " para todo o Brasil até 20/12. ",
  {
    id: "tom",
    remove: "Corre que acaba rápido!",
    insert: "São poucas unidades.",
    reason: "Tom da marca",
  },
]

export default function TextReviewDemo() {
  const [appliedAt, setAppliedAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = () =>
    new Promise<void>((resolve) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setAppliedAt(new Date())
        resolve()
      }, 800)
    })

  return (
    <CopyReview
      label="Revisão da legenda do Kit Natal"
      segments={caption}
      appliedAt={appliedAt}
      onApply={apply}
      className="w-full max-w-2xl"
    />
  )
}
