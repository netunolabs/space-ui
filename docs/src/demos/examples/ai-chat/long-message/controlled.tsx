import { useState } from "react"

import { LongMessage } from "@/components/ui/ai-chat/long-message"
import { Button } from "@/components/ui/button"

const pasted = [
  {
    id: "reuniao",
    text: `Notas da reunião com a Marina (segunda, 9h)
Aprovado: carrossel de presentes na quarta e Reels de embrulho na sexta.
Trocar a foto 3 do carrossel, o fundo ficou escuro demais.
Os anúncios de frete grátis param no dia 20, à meia-noite.
Depois do dia 20, só retirada na loja da Rua XV.
Ela quer ver o texto dos stories antes de agendar.
Próxima conversa: quinta, 14h, para ver os números da semana.`,
  },
  {
    id: "fornecedor",
    text: `E-mail da gráfica sobre as caixas
As 800 caixas vermelhas saem da gráfica na terça.
O laço dourado atrasou e chega só na quinta.
Eles sugerem mandar as caixas sem laço e o laço depois, à parte.
O frete de duas entregas fica R$ 180 a mais.
A outra opção é esperar e receber tudo junto na sexta.
Precisam da resposta até amanhã, 12h.
Contato: Rogério, pelo WhatsApp da gráfica.`,
  },
]

export default function LongMessageControlled() {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const allOpen = pasted.every((item) => open[item.id])

  const setAll = (expanded: boolean) =>
    setOpen(Object.fromEntries(pasted.map((item) => [item.id, expanded])))

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Button
        size="compact"
        variant="outline"
        className="self-start"
        onClick={() => setAll(!allOpen)}
      >
        {allOpen ? "Recolher todas" : "Abrir todas"}
      </Button>
      {pasted.map((item) => (
        <LongMessage
          key={item.id}
          side="end"
          lines={4}
          expanded={open[item.id] ?? false}
          onExpandedChange={(expanded) =>
            setOpen((current) => ({ ...current, [item.id]: expanded }))
          }
          bodyClassName="ml-auto max-w-[80%] rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] whitespace-pre-line"
        >
          {item.text}
        </LongMessage>
      ))}
    </div>
  )
}
