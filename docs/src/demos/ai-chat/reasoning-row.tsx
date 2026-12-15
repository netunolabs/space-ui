import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"

export default function ReasoningRowDemo() {
  return (
    <ReasoningRow className="w-full max-w-xl" duration={4} defaultOpen>
      <p>
        A pessoa quer tom leve e até 150 caracteres. O guia da marca evita a
        palavra barato.
      </p>
      <p>
        Começo pelas legendas do Kit Natal que mais salvaram em novembro: frase
        curta, um benefício e uma pergunta no fim.
      </p>
    </ReasoningRow>
  )
}
